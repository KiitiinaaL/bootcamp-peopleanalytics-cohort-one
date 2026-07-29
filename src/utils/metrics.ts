import type { DashboardMetrics, Employee } from "../types/employee";

const TERMINATED_STATUSES = new Set([
  "terminated",
  "term",
  "inactive",
  "separated",
  "resigned",
  "left",
  "offboarded",
]);

const ACTIVE_STATUSES = new Set([
  "active",
  "current",
  "employed",
  "on leave",
  "leave",
]);

function normalizeStatus(value: string | undefined): Employee["status"] {
  const normalized = value?.trim().toLowerCase() ?? "";

  if (!normalized) return "active";
  if (TERMINATED_STATUSES.has(normalized)) return "terminated";
  if (ACTIVE_STATUSES.has(normalized)) return "active";
  return "unknown";
}

function findColumnKey(
  row: Record<string, string>,
  candidates: string[],
): string | undefined {
  const keys = Object.keys(row);
  const normalizedKeys = new Map(
    keys.map((key) => [key.trim().toLowerCase().replace(/\s+/g, "_"), key]),
  );

  for (const candidate of candidates) {
    const match = normalizedKeys.get(candidate);
    if (match) return match;
  }

  return undefined;
}

export function mapRowToEmployee(row: Record<string, string>): Employee | null {
  const employeeIdKey = findColumnKey(row, [
    "employee_id",
    "emp_id",
    "id",
    "employeeid",
    "worker_id",
  ]);
  const managerIdKey = findColumnKey(row, [
    "manager_id",
    "manager_employee_id",
    "reports_to",
    "supervisor_id",
    "managerid",
  ]);
  const statusKey = findColumnKey(row, [
    "status",
    "employment_status",
    "employee_status",
    "active_status",
  ]);

  if (!employeeIdKey) return null;

  const employeeId = row[employeeIdKey]?.trim();
  if (!employeeId) return null;

  const managerId = managerIdKey ? row[managerIdKey]?.trim() || null : null;
  const status = normalizeStatus(statusKey ? row[statusKey] : undefined);

  return {
    employeeId,
    managerId: managerId && managerId !== employeeId ? managerId : null,
    status,
    raw: row,
  };
}

export function calculateMetrics(employees: Employee[]): DashboardMetrics {
  const activeEmployees = employees.filter(
    (employee) => employee.status !== "terminated",
  ).length;
  const terminatedEmployees = employees.filter(
    (employee) => employee.status === "terminated",
  ).length;
  const totalEmployees = employees.length;

  const turnoverRate =
    totalEmployees > 0 ? (terminatedEmployees / totalEmployees) * 100 : 0;

  const activeEmployeeIds = new Set(
    employees
      .filter((employee) => employee.status !== "terminated")
      .map((employee) => employee.employeeId),
  );

  const directReports = new Map<string, number>();

  for (const employee of employees) {
    if (employee.status === "terminated") continue;
    if (!employee.managerId) continue;
    if (!activeEmployeeIds.has(employee.managerId)) continue;

    directReports.set(
      employee.managerId,
      (directReports.get(employee.managerId) ?? 0) + 1,
    );
  }

  const managerCounts = [...directReports.values()];
  const spanOfControl =
    managerCounts.length > 0
      ? managerCounts.reduce((sum, count) => sum + count, 0) /
        managerCounts.length
      : 0;

  return {
    totalEmployees,
    activeEmployees,
    terminatedEmployees,
    turnoverRate,
    spanOfControl,
    managerCount: managerCounts.length,
  };
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatNumber(value: number, decimals = 1): string {
  return value.toFixed(decimals);
}
