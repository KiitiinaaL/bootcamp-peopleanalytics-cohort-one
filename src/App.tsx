import { useMemo, useState } from 'react'
import { FileUpload } from './components/FileUpload'
import { ColumnMapper } from './components/ColumnMapper'
import { KpiCard } from './components/KpiCard'
import { DataPreviewTable } from './components/DataPreviewTable'
import { parseSpreadsheetFile } from './lib/parseFile'
import { autoDetectMapping } from './lib/columnDetect'
import { computeMetrics } from './lib/metrics'
import type { ColumnMapping, CsvRow } from './types'

type Stage = 'empty' | 'mapping' | 'results'

export default function App() {
  const [stage, setStage] = useState<Stage>('empty')
  const [fileName, setFileName] = useState<string | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<CsvRow[]>([])
  const [mapping, setMapping] = useState<ColumnMapping>({})
  const [error, setError] = useState<string | null>(null)

  const metrics = useMemo(() => {
    if (stage !== 'results') return null
    return computeMetrics(rows, mapping)
  }, [stage, rows, mapping])

  async function handleFileSelected(file: File) {
    setError(null)
    setFileName(file.name)
    try {
      const parsed = await parseSpreadsheetFile(file)
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setError('The file appears to be empty or has no header row.')
        return
      }
      setHeaders(parsed.headers)
      setRows(parsed.rows)
      setMapping(autoDetectMapping(parsed.headers))
      setStage('mapping')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse the uploaded file.')
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Meridian Analytics</h1>
        <p>People Analytics Dashboard</p>
      </header>

      <FileUpload onFileSelected={handleFileSelected} fileName={fileName} />

      {error && <div className="error-banner">{error}</div>}

      {stage === 'mapping' && (
        <ColumnMapper
          headers={headers}
          mapping={mapping}
          onChange={setMapping}
          onConfirm={() => setStage('results')}
        />
      )}

      {stage === 'results' && metrics && (
        <>
          <div className="kpi-grid">
            <KpiCard label="Total Employees" value={metrics.totalEmployees.toLocaleString()} sublabel="Active headcount" />
            <KpiCard
              label="Turnover Rate"
              value={metrics.turnoverRatePct !== null ? `${metrics.turnoverRatePct.toFixed(1)}%` : '—'}
              sublabel={`${metrics.totalTerminated.toLocaleString()} terminated of ${(
                metrics.totalEmployees + metrics.totalTerminated
              ).toLocaleString()} total records`}
            />
            <KpiCard
              label="Span of Control"
              value={metrics.spanOfControlAvg !== null ? metrics.spanOfControlAvg.toFixed(1) : '—'}
              sublabel={`Avg. direct reports across ${metrics.managerCount.toLocaleString()} managers`}
            />
          </div>
          <button className="btn-secondary" onClick={() => setStage('mapping')}>
            Adjust column mapping
          </button>
          <DataPreviewTable headers={headers} rows={rows} />
        </>
      )}
    </div>
  )
}
