import type { ColumnMapping, FieldKey, FieldSpec } from '../types'

export const FIELD_SPECS: FieldSpec[] = [
  { key: 'employeeId', label: 'Employee ID', required: true, hint: 'Unique identifier for each employee' },
  { key: 'managerId', label: 'Manager ID', required: true, hint: 'Employee ID of the person’s manager' },
  { key: 'status', label: 'Employment Status', required: false, hint: 'e.g. Active / Terminated (optional if you provide a termination date instead)' },
  { key: 'terminationDate', label: 'Termination Date', required: false, hint: 'Blank/empty for active employees' },
  { key: 'hireDate', label: 'Hire Date', required: false, hint: 'Used for context only in this basic version' },
  { key: 'fullName', label: 'Full Name', required: false, hint: 'Used for display only' },
  { key: 'department', label: 'Department', required: false, hint: 'Used for display only' },
]

const CANDIDATES: Record<FieldKey, string[]> = {
  employeeId: ['employeeid', 'employee_id', 'empid', 'emp_id', 'id', 'employeenumber', 'empno'],
  managerId: ['managerid', 'manager_id', 'supervisorid', 'supervisor_id', 'reportsto', 'reports_to', 'managerempid'],
  status: ['status', 'employmentstatus', 'employeestatus', 'active'],
  terminationDate: ['terminationdate', 'termination_date', 'enddate', 'end_date', 'separationdate', 'dateofterm', 'termdate'],
  hireDate: ['hiredate', 'hire_date', 'startdate', 'start_date', 'dateofhire'],
  fullName: ['name', 'fullname', 'full_name', 'employeename'],
  department: ['department', 'dept', 'division'],
}

function normalize(header: string): string {
  return header.toLowerCase().replace(/[\s_\-]/g, '')
}

export function autoDetectMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {}
  const normalizedHeaders = headers.map((h) => ({ raw: h, norm: normalize(h) }))

  for (const spec of FIELD_SPECS) {
    const candidates = CANDIDATES[spec.key]
    const match = normalizedHeaders.find((h) => candidates.includes(h.norm))
    if (match) {
      mapping[spec.key] = match.raw
    }
  }

  return mapping
}
