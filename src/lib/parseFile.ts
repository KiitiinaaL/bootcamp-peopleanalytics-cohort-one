import * as XLSX from 'xlsx'
import type { CsvRow } from '../types'
import { parseCsvFile, type ParsedCsv } from './csv'

function isExcelFile(file: File): boolean {
  const name = file.name.toLowerCase()
  return name.endsWith('.xlsx') || name.endsWith('.xls')
}

async function parseExcelFile(file: File): Promise<ParsedCsv> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const rows = XLSX.utils.sheet_to_json<CsvRow>(sheet, { defval: '', raw: false })
  const headers = rows.length > 0 ? Object.keys(rows[0]) : []
  return { headers, rows }
}

export function parseSpreadsheetFile(file: File): Promise<ParsedCsv> {
  return isExcelFile(file) ? parseExcelFile(file) : parseCsvFile(file)
}
