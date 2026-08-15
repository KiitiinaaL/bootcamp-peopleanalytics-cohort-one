# Meridian Analytics — People Dashboard

A local people analytics dashboard. Upload an employee master file to view headcount, turnover rate, and span of control.

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Upload a file

Click **Upload Employee CSV or Excel** and select your employee master file. Supported formats: `.csv`, `.xlsx`, `.xls`.

After upload, columns are auto-detected and mapped to the fields below — review and adjust the mapping before confirming.

| Field | Required | Purpose |
|-------|----------|---------|
| Employee ID | Yes | Unique identifier for each employee |
| Manager ID | Yes | Employee ID of the person's manager (for span of control) |
| Employment Status | No | e.g. `Active`, `Terminated` (for turnover rate) |
| Termination Date | No | Blank/empty for active employees |
| Hire Date | No | Used for context only in this basic version |
| Full Name | No | Used for display only |
| Department | No | Used for display only |

Column names are matched flexibly (e.g. `emp_id`, `reports_to`, `employment_status`).

## Metrics

- **Total Employees** — active headcount from the file
- **Turnover Rate** — terminated employees ÷ total records
- **Span of Control** — average number of direct reports per manager

## Sample data

Use `sample-data/employees.csv` to test locally (12 employees, 2 terminated, 3 managers with direct reports).

## Scripts

- `npm run dev` — start local dev server
- `npm run build` — production build
- `npm run preview` — preview production build
