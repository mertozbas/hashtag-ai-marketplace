interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  icon?: React.ReactNode;
}

export function StatCard({ label, value, change, icon }: StatCardProps) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-wider">{label}</p>
          <p className="mt-2 text-2xl font-bold text-white">{value}</p>
          {change && (
            <p className={`mt-1 text-xs ${change.startsWith("+") ? "text-emerald-400" : "text-red-400"}`}>
              {change}
            </p>
          )}
        </div>
        {icon && <div className="text-zinc-500">{icon}</div>}
      </div>
    </div>
  );
}
