import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { ParseResult } from "../types/employee";
import { mapRowToEmployee } from "./metrics";

const ACCEPTED_EXTENSIONS = [".csv", ".xlsx", ".xls"];

function isExcelFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    name.endsWith(".xlsx") ||
    name.endsWith(".xls") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    file.type === "application/vnd.ms-excel"
  );
}

function normalizeRow(row: Record<string, unknown>): Record<string, string> {
  const normalized: Record<string, string> = {};

  for (const [key, value] of Object.entries(row)) {
    if (!key.trim()) continue;
    normalized[key.trim()] =
      value === null || value === undefined ? "" : String(value).trim();
  }

  return normalized;
}

function rowsToEmployees(
  rows: Record<string, string>[],
  fileLabel: string,
): ParseResult {
  const warnings: string[] = [];
  const employees = rows
    .map((row) => mapRowToEmployee(row))
    .filter((employee): employee is NonNullable<typeof employee> => {
      return employee !== null;
    });

  const skippedRows = rows.length - employees.length;
  if (skippedRows > 0) {
    warnings.push(
      `${skippedRows} row(s) skipped — each row needs an employee ID.`,
    );
  }

  if (employees.length === 0) {
    throw new Error(
      `No valid employee records found. Your ${fileLabel} needs at least an employee_id column.`,
    );
  }

  return { employees, warnings };
}

function parseEmployeeCsv(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        try {
          const result = rowsToEmployees(results.data, "file");
          if (results.errors.length > 0) {
            result.warnings.push(
              `${results.errors.length} parsing warning(s) in CSV.`,
            );
          }
          resolve(result);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });
}

async function parseEmployeeExcel(file: File): Promise<ParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });

  if (workbook.SheetNames.length === 0) {
    throw new Error("The Excel file has no worksheets.");
  }

  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  });

  const rows = rawRows
    .map(normalizeRow)
    .filter((row) => Object.values(row).some((value) => value.length > 0));

  return rowsToEmployees(rows, "file");
}

export function isSupportedEmployeeFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((extension) => name.endsWith(extension));
}

export function parseEmployeeFile(file: File): Promise<ParseResult> {
  if (!isSupportedEmployeeFile(file)) {
    return Promise.reject(
      new Error("Unsupported file type. Please upload a CSV or Excel file."),
    );
  }

  if (isExcelFile(file)) {
    return parseEmployeeExcel(file);
  }

  return parseEmployeeCsv(file);
}
