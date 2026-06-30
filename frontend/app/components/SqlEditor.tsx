"use client"

import { useState, useRef, useEffect } from "react"
import { Play, RotateCcw, Download, Copy, Check, AlertCircle, BarChart2, Table } from "lucide-react"
import { runSql, type RawQueryResult } from "../lib/api"
import ChartView from "./ChartView"
import { detectChart } from "../lib/chartUtils"

interface Props {
  connectionString: string
  initialSql?: string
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

export default function SqlEditor({ connectionString, initialSql = "" }: Props) {
  const [sql, setSql] = useState(initialSql)
  const [result, setResult] = useState<RawQueryResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [execMs, setExecMs] = useState<number | null>(null)
  const [view, setView] = useState<"chart" | "table">("chart")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Update SQL if parent passes a new initialSql (e.g. from table preview)
  useEffect(() => {
    if (initialSql) setSql(initialSql)
  }, [initialSql])

  async function execute() {
    if (!sql.trim() || !connectionString) return
    setLoading(true)
    setError(null)
    setResult(null)
    const t0 = Date.now()
    try {
      const res = await runSql(sql, connectionString)
      setExecMs(Date.now() - t0)
      setResult(res)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Ctrl/Cmd + Enter to run
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault()
      execute()
    }
    // Tab inserts 2 spaces
    if (e.key === "Tab") {
      e.preventDefault()
      const el = e.currentTarget
      const start = el.selectionStart
      const end = el.selectionEnd
      const next = sql.substring(0, start) + "  " + sql.substring(end)
      setSql(next)
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2
      })
    }
  }

  function copy() {
    navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function clear() {
    setSql("")
    setResult(null)
    setError(null)
    setExecMs(null)
    textareaRef.current?.focus()
  }

  return (
    <div className="flex flex-col h-full">

      {/* Editor */}
      <div className="flex flex-col border border-zinc-800 rounded-xl overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-b border-zinc-800">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
            <span className="ml-2 text-xs text-zinc-500 font-medium">SQL Editor</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={copy} className="flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors">
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button onClick={clear} className="flex items-center gap-1 px-2 py-1 rounded text-xs text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors">
              <RotateCcw className="w-3 h-3" />
              Clear
            </button>
            <button
              onClick={execute}
              disabled={loading || !sql.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors ml-1"
            >
              {loading
                ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                : <Play className="w-3 h-3 fill-white" />}
              Run
            </button>
          </div>
        </div>

        {/* Code area */}
        <div className="relative bg-zinc-950">
          <textarea
            ref={textareaRef}
            value={sql}
            onChange={e => setSql(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={"SELECT *\nFROM your_table\nLIMIT 100;"}
            spellCheck={false}
            className="w-full min-h-48 max-h-72 px-4 py-4 bg-transparent text-sm text-zinc-200 font-mono leading-relaxed resize-none focus:outline-none placeholder-zinc-700"
          />
        </div>

        <div className="flex items-center justify-between px-4 py-1.5 bg-zinc-900/50 border-t border-zinc-800/60">
          <p className="text-xs text-zinc-600">
            <kbd className="font-mono bg-zinc-800 px-1 py-0.5 rounded text-zinc-500">⌘ Enter</kbd> to run
            · <kbd className="font-mono bg-zinc-800 px-1 py-0.5 rounded text-zinc-500">Tab</kbd> to indent
            · SELECT only
          </p>
          {execMs !== null && (
            <p className="text-xs text-zinc-600">{execMs}ms</p>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <p className="text-xs text-zinc-300 font-mono leading-relaxed">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (() => {
        const chartConfig = detectChart(result.columns, result.rows)
        const hasChart = chartConfig.type !== "none"
        return (
          <div className="mt-3 rounded-xl border border-zinc-800 overflow-hidden flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800 shrink-0">
              <div className="flex items-center gap-1">
                {hasChart && (
                  <button
                    onClick={() => setView("chart")}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      view === "chart"
                        ? "bg-emerald-700/20 text-emerald-300 border border-emerald-700/30"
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
                  <span className="text-zinc-300 font-medium">{result.row_count.toLocaleString()}</span>
                  {" "}row{result.row_count !== 1 ? "s" : ""}
                  {execMs !== null && <span className="text-zinc-600 ml-2">· {execMs}ms</span>}
                </span>
                <button onClick={() => downloadCSV(result.columns, result.rows)} className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-200 transition-colors">
                  <Download className="w-3 h-3" />
                  CSV
                </button>
              </div>
            </div>

            {view === "chart" && hasChart && (
              <div className="px-4 pt-4 pb-2 bg-zinc-950">
                <ChartView config={chartConfig} />
              </div>
            )}

            {view === "table" && (
              <div className="overflow-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="sticky top-0 bg-zinc-900">
                    <tr>
                      {result.columns.map((col, i) => (
                        <th key={i} className="px-4 py-2.5 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider whitespace-nowrap border-b border-zinc-800">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row, i) => (
                      <tr key={i} className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${i % 2 === 0 ? "bg-zinc-950" : "bg-zinc-900/30"}`}>
                        {row.map((cell, j) => (
                          <td key={j} className="px-4 py-2.5 text-xs text-zinc-300 whitespace-nowrap font-mono">
                            {cell === null ? <span className="text-zinc-600 italic font-sans">null</span> : String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {result.rows.length === 0 && (
                      <tr>
                        <td colSpan={result.columns.length} className="px-4 py-10 text-center text-xs text-zinc-600">
                          Query returned no rows
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )
      })()}
    </div>
  )
}
