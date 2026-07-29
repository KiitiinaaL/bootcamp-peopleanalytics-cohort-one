import { useRef, useState } from "react";
import type { DashboardMetrics } from "../types/employee";
import { calculateMetrics, formatNumber, formatPercent } from "../utils/metrics";
import { parseEmployeeFile } from "../utils/parseFile";

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  accent: "teal" | "amber" | "slate";
}

function MetricCard({ label, value, detail, accent }: MetricCardProps) {
  return (
    <article className={`metric-card metric-card--${accent}`}>
      <p className="metric-card__label">{label}</p>
      <p className="metric-card__value">{value}</p>
      <p className="metric-card__detail">{detail}</p>
    </article>
  );
}

export default function Dashboard() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setWarnings([]);

    try {
      const result = await parseEmployeeFile(file);
      setMetrics(calculateMetrics(result.employees));
      setFileName(file.name);
      setWarnings(result.warnings);
    } catch (err) {
      setMetrics(null);
      setFileName(null);
      setError(
        err instanceof Error ? err.message : "Failed to read the uploaded file.",
      );
    } finally {
      setIsLoading(false);
      event.target.value = "";
    }
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <div>
          <p className="dashboard__eyebrow">People Analytics</p>
          <h1 className="dashboard__title">Meridian Analytics</h1>
          <p className="dashboard__subtitle">
            Upload your employee master data to view headcount, turnover, and
            span of control.
          </p>
        </div>

        <div className="upload-area">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            className="upload-area__input"
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="upload-area__button"
            onClick={openFilePicker}
            disabled={isLoading}
          >
            {isLoading ? "Processing…" : "Upload CSV or Excel"}
          </button>
          {fileName && (
            <p className="upload-area__filename">Loaded: {fileName}</p>
          )}
        </div>
      </header>

      {error && (
        <div className="dashboard__alert dashboard__alert--error" role="alert">
          {error}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="dashboard__alert dashboard__alert--warning" role="status">
          {warnings.join(" ")}
        </div>
      )}

      <section className="metrics-grid">
        <MetricCard
          label="Total Employees"
          value={metrics ? String(metrics.totalEmployees) : "—"}
          detail={
            metrics
              ? `${metrics.activeEmployees} active · ${metrics.terminatedEmployees} terminated`
              : "Upload a file to calculate headcount"
          }
          accent="teal"
        />
        <MetricCard
          label="Turnover Rate"
          value={metrics ? formatPercent(metrics.turnoverRate) : "—"}
          detail={
            metrics
              ? "Terminated employees ÷ total records"
              : "Requires a status column in your file"
          }
          accent="amber"
        />
        <MetricCard
          label="Span of Control"
          value={metrics ? formatNumber(metrics.spanOfControl) : "—"}
          detail={
            metrics
              ? `Avg. direct reports across ${metrics.managerCount} manager(s)`
              : "Requires manager_id in your file"
          }
          accent="slate"
        />
      </section>

      <section className="dashboard__help">
        <h2>Expected file columns</h2>
        <div className="help-grid">
          <div>
            <h3>Required</h3>
            <ul>
              <li>
                <code>employee_id</code> — unique identifier for each employee
              </li>
            </ul>
          </div>
          <div>
            <h3>Recommended</h3>
            <ul>
              <li>
                <code>manager_id</code> — employee ID of the direct manager
              </li>
              <li>
                <code>status</code> — e.g. Active, Terminated
              </li>
            </ul>
          </div>
        </div>
        <p className="dashboard__help-note">
          Supported formats: CSV (.csv) and Excel (.xlsx, .xls). A sample CSV is
          included at <code>sample-data/employees.csv</code> for local testing.
        </p>
      </section>
    </div>
  );
}
