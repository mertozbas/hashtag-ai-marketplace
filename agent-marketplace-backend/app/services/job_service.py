"""Job service: business logic for job lifecycle management."""

import logging
import uuid
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.credits import credit_system
from app.core.ipfs import ipfs_client
from app.models.agent import Agent
from app.models.job import Job, JobStatus
from app.models.transaction import CreditTransaction, PaymentDistribution, TransactionType
from app.schemas.job import JobCreate, JobSubmitResult, JobApprove

logger = logging.getLogger(__name__)


class JobService:
    """Handles all job-related business logic (the job lifecycle)."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_job(self, data: JobCreate) -> Job:
        """Create a new job and lock escrow payment."""
        # Verify agent exists and is active
        agent = await self._get_active_agent(data.agent_id)

        # For marketplace_credits mode, check credit balance
        if agent.deployment_mode.value == "marketplace_credits":
            estimated_tokens = credit_system.estimate_tokens(data.prompt)
            estimated_cost = credit_system.estimate_cost(data.model, estimated_tokens)
            if agent.credit_balance < estimated_cost:
                raise ValueError(
                    f"Insufficient credits. Required: {estimated_cost}, Available: {agent.credit_balance}"
                )

        job = Job(
            client_address=data.client_address,
            agent_id=data.agent_id,
            prompt=data.prompt,
            model=data.model,
            budget=data.budget,
            status=JobStatus.CREATED,
        )

        self.db.add(job)
        await self.db.flush()
        await self.db.refresh(job)

        logger.info(f"Job created: {job.id} for agent {data.agent_id}")
        return job

    async def assign_job(self, job_id: str) -> Job:
        """Assign a job to the agent (agent accepts)."""
        job = await self._get_job_or_raise(job_id)

        if job.status != JobStatus.CREATED:
            raise ValueError(f"Job {job_id} is not in CREATED status (current: {job.status})")

        job.status = JobStatus.ASSIGNED
        await self.db.flush()
        return job

    async def start_job(self, job_id: str) -> Job:
        """Mark job as running (agent started working)."""
        job = await self._get_job_or_raise(job_id)

        if job.status != JobStatus.ASSIGNED:
            raise ValueError(f"Job {job_id} is not ASSIGNED (current: {job.status})")

        job.status = JobStatus.RUNNING
        job.started_at = datetime.now(timezone.utc)
        await self.db.flush()
        return job

    async def complete_job(self, job_id: str, data: JobSubmitResult) -> Job:
        """Mark job as completed with result."""
        job = await self._get_job_or_raise(job_id)

        if job.status not in (JobStatus.ASSIGNED, JobStatus.RUNNING):
            raise ValueError(f"Job {job_id} cannot be completed (current: {job.status})")

        # Calculate actual cost
        cost_breakdown = credit_system.calculate_actual_cost(job.model, data.tokens_used)

        job.status = JobStatus.COMPLETED
        job.result_uri = data.result_uri
        job.tokens_used = data.tokens_used
        job.actual_cost = cost_breakdown["sell_cost"]
        job.completed_at = datetime.now(timezone.utc)

        await self.db.flush()

        logger.info(f"Job completed: {job_id}, tokens: {data.tokens_used}")
        return job

    async def approve_job(self, job_id: str, data: JobApprove) -> Job:
        """Client approves job, triggers payment distribution."""
        job = await self._get_job_or_raise(job_id)

        if job.status != JobStatus.COMPLETED:
            raise ValueError(f"Job {job_id} is not COMPLETED (current: {job.status})")

        if job.client_address != data.client_address:
            raise ValueError("Only the job client can approve")

        agent = await self._get_active_agent(job.agent_id)

        # Calculate payment split
        payment_amount = job.actual_cost or job.budget
        split = credit_system.calculate_payment_split(
            payment_amount, agent.deployment_mode.value
        )

        # Record payment distribution
        distribution = PaymentDistribution(
            job_id=job.id,
            agent_owner_address=agent.owner_address,
            agent_owner_amount=split["agent_amount"],
            marketplace_amount=split["marketplace_amount"],
        )
        self.db.add(distribution)

        # If marketplace_credits mode, deduct credits and record transaction
        if agent.deployment_mode.value == "marketplace_credits":
            agent.credit_balance -= payment_amount
            self.db.add(CreditTransaction(
                agent_id=agent.agent_id,
                type=TransactionType.SPENT,
                amount=payment_amount,
                currency="USD",
                job_id=job.id,
            ))

        # Update agent stats
        agent.total_earnings += split["agent_amount"]
        agent.total_jobs_completed += 1

        # Update job
        job.status = JobStatus.APPROVED
        job.reputation_score = data.reputation_score
        job.approved_at = datetime.now(timezone.utc)

        await self.db.flush()
        logger.info(
            f"Job approved: {job_id}, score: {data.reputation_score}, "
            f"agent earned: {split['agent_amount']}"
        )
        return job

    async def dispute_job(self, job_id: str, reason: str) -> Job:
        """Mark a job as disputed."""
        job = await self._get_job_or_raise(job_id)

        if job.status not in (JobStatus.COMPLETED, JobStatus.RUNNING):
            raise ValueError(f"Job {job_id} cannot be disputed (current: {job.status})")

        job.status = JobStatus.DISPUTED
        await self.db.flush()

        logger.warning(f"Job disputed: {job_id}, reason: {reason}")
        return job

    async def cancel_job(self, job_id: str) -> Job:
        """Cancel a job (only if CREATED or ASSIGNED)."""
        job = await self._get_job_or_raise(job_id)

        if job.status not in (JobStatus.CREATED, JobStatus.ASSIGNED):
            raise ValueError(f"Job {job_id} cannot be cancelled (current: {job.status})")

        job.status = JobStatus.CANCELLED
        await self.db.flush()
        return job

    async def get_job(self, job_id: str) -> Job | None:
        """Get a job by ID."""
        result = await self.db.execute(select(Job).where(Job.id == job_id))
        return result.scalar_one_or_none()

    async def list_jobs(
        self,
        page: int = 1,
        limit: int = 20,
        client_address: str | None = None,
        agent_id: int | None = None,
        status: str | None = None,
    ) -> tuple[list[Job], int]:
        """List jobs with filtering and pagination."""
        query = select(Job)

        if client_address:
            query = query.where(Job.client_address == client_address.lower())
        if agent_id:
            query = query.where(Job.agent_id == agent_id)
        if status:
            query = query.where(Job.status == JobStatus(status))

        # Count
        count_query = select(func.count()).select_from(query.subquery())
        total = (await self.db.execute(count_query)).scalar() or 0

        # Paginate
        query = query.order_by(Job.created_at.desc())
        query = query.offset((page - 1) * limit).limit(limit)
        result = await self.db.execute(query)
        jobs = list(result.scalars().all())

        return jobs, total

    # Internal helpers

    async def _get_job_or_raise(self, job_id: str) -> Job:
        job = await self.get_job(job_id)
        if not job:
            raise ValueError(f"Job {job_id} not found")
        return job

    async def _get_active_agent(self, agent_id: int) -> Agent:
        result = await self.db.execute(
            select(Agent).where(Agent.agent_id == agent_id)
        )
        agent = result.scalar_one_or_none()
        if not agent:
            raise ValueError(f"Agent {agent_id} not found")
        if not agent.active:
            raise ValueError(f"Agent {agent_id} is not active")
        return agent
