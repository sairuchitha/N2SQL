"use client"

import { useState } from "react"
import { Download, Copy, Check, ChevronDown, ChevronUp, BarChart2, Table } from "lucide-react"
import type { QueryResult } from "../lib/types"
import ConfidenceSignal from "./ConfidenceSignal"
import ChartView from "./ChartView"
import { detectChart } from "../lib/chartUtils"

interface Props {
  result: QueryResult
}

function downloadCSV(columns: string[], rows: (string | number | null)[][]) {
  const header = columns.join(",")
  const body = rows.map(r =>
    r.map(v => (v === null ? "" : `"${String(v).replace(/"/g, '""')}"`)).join(",")
  ).join("\n")
  const blob = new Blob([header + "\n" + body], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "results.csv"
  a.click()
  URL.revokeObjectURL(url)
}

function SqlBlock({ sql }: { sql: string }) {
  const [open, setOpen] = useState(true)
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl border border-zinc-800 overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 cursor-pointer hover:bg-zinc-800/80 transition-colors"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
          </div>
          <span className="text-xs text-zinc-500 font-medium">Generated SQL</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={e => { e.stopPropagation(); copy() }}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700 transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
          {open ? <ChevronUp className="w-3.5 h-3.5 text-zinc-500" /> : <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />}
        </div>
      </div>
      {open && (
        <div className="px-4 py-3 bg-zinc-950">
          <pre className="text-xs text-indigo-300 font-mono whitespace-pre-wrap break-all leading-relaxed">{sql}</pre>
        </div>
      )}
    </div>
  )
}

export default function ResultsTable({ result }: Props) {
  const { sql, columns, rows, row_count, validation } = result
  const chartConfig = detectChart(columns, rows)
  const hasChart = chartConfig.type !== "none"
  const [view, setView] = useState<"chart" | "table">(hasChart ? "chart" : "table")

  return (
    <div className="space-y-3">
      <ConfidenceSignal validation={validation} />
      <SqlBlock sql={sql} />

      {/* Results panel */}
      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
          <div className="flex items-center gap-1">
            {hasChart && (
              <button
                onClick={() => setView("chart")}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  view === "chart"
                    ? "bg-indigo-600/20 text-indigo-300 border border-indigo-600/30"
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                Chart
              </button>
            )}
            <button
              onClick={() => setView("table")}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                view === "table"
                  ? "bg-zinc-700/50 text-zinc-200 border border-zinc-600/30"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              Table
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-500">
              <span className="text-zinc-300 font-medium">{row_count.toLocaleString()}</span> row{row_count !== 1 ? "s" : ""}
            </span>
            <button
              onClick={() => downloadCSV(columns, rows)}
              className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-200 transition-colors"
            >
              <Download className="w-3 h-3" />
              CSV
            </button>
          </div>
        </div>

        {/* Chart view */}
        {view === "chart" && hasChart && (
          <div className="px-4 pt-4 pb-2 bg-zinc-950">
            <ChartView config={chartConfig} />
          </div>
        )}

        {/* Table view */}
        {view === "table" && (
          <div className="overflow-auto max-h-80">
            <table className="w-full text-sm border-collapse">
              <thead className="sticky top-0 bg-zinc-900">
                <tr>
                  {columns.map((col, i) => (
                    <th key={i} className="px-4 py-2.5 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider whitespace-nowrap border-b border-zinc-800">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${i % 2 === 0 ? "bg-zinc-950" : "bg-zinc-900/30"}`}>
                    {row.map((cell, j) => (
                      <td key={j} className="px-4 py-2.5 text-xs text-zinc-300 whitespace-nowrap">
                        {cell === null ? <span className="text-zinc-600 italic">null</span> : String(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className="px-4 py-10 text-center text-xs text-zinc-600">
                      No results returned
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
