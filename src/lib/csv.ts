import Papa from 'papaparse'
import type { CsvRow } from '../types'

export interface ParsedCsv {
  headers: string[]
  rows: CsvRow[]
}

export function parseCsvFile(file: File): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields ?? []
        resolve({ headers, rows: results.data })
      },
      error: (error: Error) => reject(error),
    })
  })
}
