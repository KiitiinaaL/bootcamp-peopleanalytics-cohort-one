import type { ColumnMapping, CsvRow, Metrics } from '../types'

const TERMINATED_KEYWORDS = ['terminated', 'inactive', 'separated', 'term', 'former', 'left']
const ACTIVE_KEYWORDS = ['active', 'current', 'employed']

function isBlank(value: string | undefined): boolean {
  return value === undefined || value.trim() === ''
}

export function isTerminated(row: CsvRow, mapping: ColumnMapping): boolean {
  const terminationDateCol = mapping.terminationDate
  if (terminationDateCol && !isBlank(row[terminationDateCol])) {
    return true
  }

  const statusCol = mapping.status
  if (statusCol) {
    const status = (row[statusCol] ?? '').trim().toLowerCase()
    if (TERMINATED_KEYWORDS.some((k) => status.includes(k))) return true
    if (ACTIVE_KEYWORDS.some((k) => status.includes(k))) return false
  }

  return false
}

export function computeMetrics(rows: CsvRow[], mapping: ColumnMapping): Metrics {
  const employeeIdCol = mapping.employeeId
  const managerIdCol = mapping.managerId

  let totalEmployees = 0
  let totalTerminated = 0
  const managerIdsInUse = new Set<string>()
  let directReportCount = 0

  for (const row of rows) {
    if (employeeIdCol && isBlank(row[employeeIdCol])) continue

    const terminated = isTerminated(row, mapping)
    if (terminated) {
      totalTerminated += 1
      continue
    }

    totalEmployees += 1

    if (managerIdCol) {
      const managerId = (row[managerIdCol] ?? '').trim()
      const ownId = employeeIdCol ? (row[employeeIdCol] ?? '').trim() : ''
      if (managerId && managerId !== ownId) {
        managerIdsInUse.add(managerId)
        directReportCount += 1
      }
    }
  }

  const totalConsidered = totalEmployees + totalTerminated
  const turnoverRatePct = totalConsidered > 0 ? (totalTerminated / totalConsidered) * 100 : null

  const managerCount = managerIdsInUse.size
  const spanOfControlAvg = managerCount > 0 ? directReportCount / managerCount : null

  return {
    totalEmployees,
    totalTerminated,
    turnoverRatePct,
    spanOfControlAvg,
    managerCount,
  }
}
