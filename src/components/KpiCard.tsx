interface KpiCardProps {
  label: string
  value: string
  sublabel?: string
}

export function KpiCard({ label, value, sublabel }: KpiCardProps) {
  return (
    <div className="kpi-card">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sublabel && <div className="kpi-sublabel">{sublabel}</div>}
    </div>
  )
}
