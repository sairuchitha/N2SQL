"use client"

import { Download } from "lucide-react"
import type { QueryResult } from "../lib/types"
import ConfidenceSignal from "./ConfidenceSignal"

interface Props {
  result: QueryResult
  sql: string
}

function downloadCSV(columns: string[], rows: (string | number | null)[][]) {
  const header = columns.join(",")
  const body = rows.map(r => r.map(v => (v === null ? "" : String(v))).join(",")).join("\n")
  const blob = new Blob([header + "\n" + body], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "query_results.csv"
  a.click()
  URL.revokeObjectURL(url)
}

export default function ResultsTable({ result, sql }: Props) {
  const { columns, rows, row_count, validation } = result

  return (
    <div className="space-y-4">
      <ConfidenceSignal validation={validation} />

      {/* SQL block */}
      <div className="rounded-lg bg-zinc-900 border border-zinc-700 p-3">
        <p className="text-xs text-zinc-500 mb-1 font-mono">Generated SQL</p>
        <pre className="text-xs text-indigo-300 font-mono whitespace-pre-wrap break-all">{sql}</pre>
      </div>

      {/* Results */}
      <div className="rounded-lg border border-zinc-700 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 bg-zinc-800 border-b border-zinc-700">
          <span className="text-xs text-zinc-400">{row_count} row{row_count !== 1 ? "s" : ""}</span>
          <button
            onClick={() => downloadCSV(columns, rows)}
            className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <Download className="w-3 h-3" />
            CSV
          </button>
        </div>
        <div className="overflow-auto max-h-96">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-zinc-800">
              <tr>
                {columns.map(col => (
                  <th
                    key={col}
                    className="px-3 py-2 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider whitespace-nowrap border-b border-zinc-700"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-zinc-800/50 transition-colors">
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-2 text-xs text-zinc-300 whitespace-nowrap">
                      {cell === null ? <span className="text-zinc-600 italic">null</span> : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-3 py-8 text-center text-zinc-500 text-xs">
                    No results returned
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
