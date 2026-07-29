# Meridian Analytics — People Dashboard

A local people analytics dashboard for **Meridian Analytics**. Upload an employee master CSV to view headcount, turnover rate, and span of control.

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Upload a CSV

Click **Upload CSV or Excel** and select your employee master file. Supported formats: `.csv`, `.xlsx`, `.xls`.

| Column | Required | Purpose |
|--------|----------|---------|
| `employee_id` | Yes | Unique employee identifier |
| `manager_id` | Recommended | Direct manager's employee ID (for span of control) |
| `status` | Recommended | e.g. `Active`, `Terminated` (for turnover rate) |

Column names are matched flexibly (`emp_id`, `reports_to`, `employment_status`, etc.).

## Metrics

- **Total Employees** — count of all records in the file
- **Turnover Rate** — terminated employees ÷ total employees
- **Span of Control** — average number of direct reports per manager

## Sample data

Use `sample-data/employees.csv` to test locally (12 employees, 2 terminated, 3 managers with direct reports).

## Scripts

- `npm run dev` — start local dev server
- `npm run build` — production build
- `npm run preview` — preview production build
