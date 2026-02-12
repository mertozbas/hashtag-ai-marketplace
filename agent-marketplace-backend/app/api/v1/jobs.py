"""Job API endpoints."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.schemas.job import (
    JobApprove,
    JobCreate,
    JobDispute,
    JobListResponse,
    JobResponse,
    JobSubmitResult,
)
from app.services.job_service import JobService

router = APIRouter()


@router.post("", response_model=JobResponse, status_code=201)
async def create_job(
    data: JobCreate,
    db: AsyncSession = Depends(get_db),
):
    """Create a new job for an agent."""
    try:
        service = JobService(db)
        job = await service.create_job(data)
        return job
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get job details."""
    service = JobService(db)
    job = await service.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.post("/{job_id}/assign", response_model=JobResponse)
async def assign_job(
    job_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Agent accepts the job."""
    try:
        service = JobService(db)
        job = await service.assign_job(job_id)
        return job
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{job_id}/start", response_model=JobResponse)
async def start_job(
    job_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Mark job as running."""
    try:
        service = JobService(db)
        job = await service.start_job(job_id)
        return job
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{job_id}/complete", response_model=JobResponse)
async def complete_job(
    job_id: str,
    data: JobSubmitResult,
    db: AsyncSession = Depends(get_db),
):
    """Agent submits job result."""
    try:
        service = JobService(db)
        job = await service.complete_job(job_id, data)
        return job
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{job_id}/approve", response_model=JobResponse)
async def approve_job(
    job_id: str,
    data: JobApprove,
    db: AsyncSession = Depends(get_db),
):
    """Client approves the job and triggers payment."""
    try:
        service = JobService(db)
        job = await service.approve_job(job_id, data)
        return job
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{job_id}/dispute", response_model=JobResponse)
async def dispute_job(
    job_id: str,
    data: JobDispute,
    db: AsyncSession = Depends(get_db),
):
    """Dispute a job."""
    try:
        service = JobService(db)
        job = await service.dispute_job(job_id, data.reason)
        return job
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{job_id}/cancel", response_model=JobResponse)
async def cancel_job(
    job_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Cancel a job."""
    try:
        service = JobService(db)
        job = await service.cancel_job(job_id)
        return job
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("", response_model=JobListResponse)
async def list_jobs(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    client_address: str | None = None,
    agent_id: int | None = None,
    status: str | None = None,
    db: AsyncSession = Depends(get_db),
):
    """List jobs with filters."""
    service = JobService(db)
    jobs, total = await service.list_jobs(
        page=page,
        limit=limit,
        client_address=client_address,
        agent_id=agent_id,
        status=status,
    )
    return JobListResponse(
        jobs=jobs,
        total=total,
        page=page,
        pages=(total + limit - 1) // limit if total > 0 else 0,
    )
