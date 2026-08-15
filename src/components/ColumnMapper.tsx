import { FIELD_SPECS } from '../lib/columnDetect'
import type { ColumnMapping, FieldKey } from '../types'

interface ColumnMapperProps {
  headers: string[]
  mapping: ColumnMapping
  onChange: (mapping: ColumnMapping) => void
  onConfirm: () => void
}

export function ColumnMapper({ headers, mapping, onChange, onConfirm }: ColumnMapperProps) {
  const requiredMissing = FIELD_SPECS.filter((s) => s.required && !mapping[s.key])

  function setField(key: FieldKey, value: string) {
    onChange({ ...mapping, [key]: value || undefined })
  }

  return (
    <div className="mapper-card">
      <h2>Confirm column mapping</h2>
      <p className="mapper-subtitle">
        We auto-detected as many columns as we could. Please confirm or fix the mapping below before
        calculating metrics.
      </p>
      <div className="mapper-grid">
        {FIELD_SPECS.map((spec) => (
          <div className="mapper-row" key={spec.key}>
            <label>
              {spec.label}
              {spec.required && <span className="required-star"> *</span>}
            </label>
            <select
              value={mapping[spec.key] ?? ''}
              onChange={(e) => setField(spec.key, e.target.value)}
            >
              <option value="">— none —</option>
              {headers.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
            <span className="mapper-hint">{spec.hint}</span>
          </div>
        ))}
      </div>
      {requiredMissing.length > 0 && (
        <p className="mapper-warning">
          Missing required field(s): {requiredMissing.map((s) => s.label).join(', ')}
        </p>
      )}
      <button className="btn-primary" disabled={requiredMissing.length > 0} onClick={onConfirm}>
        Calculate metrics
      </button>
    </div>
  )
}
