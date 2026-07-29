export interface Employee {
  employeeId: string;
  managerId: string | null;
  status: "active" | "terminated" | "unknown";
  raw: Record<string, string>;
}

export interface DashboardMetrics {
  totalEmployees: number;
  activeEmployees: number;
  terminatedEmployees: number;
  turnoverRate: number;
  spanOfControl: number;
  managerCount: number;
}

export interface ParseResult {
  employees: Employee[];
  warnings: string[];
}
