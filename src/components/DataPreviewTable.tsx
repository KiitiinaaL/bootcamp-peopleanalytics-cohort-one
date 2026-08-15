import type { CsvRow } from '../types'

interface DataPreviewTableProps {
  headers: string[]
  rows: CsvRow[]
  maxRows?: number
}

export function DataPreviewTable({ headers, rows, maxRows = 5 }: DataPreviewTableProps) {
  const preview = rows.slice(0, maxRows)

  return (
    <div className="preview-card">
      <h3>Data preview</h3>
      <p className="preview-subtitle">
        Showing {preview.length} of {rows.length} rows
      </p>
      <div className="preview-table-wrap">
        <table className="preview-table">
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.map((row, i) => (
              <tr key={i}>
                {headers.map((h) => (
                  <td key={h}>{row[h]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
