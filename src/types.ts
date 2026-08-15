export type CsvRow = Record<string, string>

export type FieldKey =
  | 'employeeId'
  | 'fullName'
  | 'department'
  | 'managerId'
  | 'status'
  | 'hireDate'
  | 'terminationDate'

export type ColumnMapping = Partial<Record<FieldKey, string>>

export interface FieldSpec {
  key: FieldKey
  label: string
  required: boolean
  hint: string
}

export interface Metrics {
  totalEmployees: number
  totalTerminated: number
  turnoverRatePct: number | null
  spanOfControlAvg: number | null
  managerCount: number
}
