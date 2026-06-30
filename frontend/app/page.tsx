"use client"

import { useState, useRef, useEffect, KeyboardEvent } from "react"
import { Send, RotateCcw, Zap, Database, Sparkles, Code2, Table2, ExternalLink } from "lucide-react"
import ModelSelector from "./components/ModelSelector"
import Sidebar from "./components/Sidebar"
import AmbiguityResolver from "./components/AmbiguityResolver"
import ResultsTable from "./components/ResultsTable"
import EmptyState from "./components/EmptyState"
import SqlEditor from "./components/SqlEditor"
import { checkAmbiguity, runQuery, fetchSchema, previewTable } from "./lib/api"
import type { ProviderConfig, AmbiguityResult, QueryResult, HistoryEntry, Schema } from "./lib/types"
import type { PreviewResult } from "./lib/api"
import type { RegisteredDatabase } from "./lib/databases"

type Mode = "ai" | "sql"

type AiStage =
  | { type: "idle" }
  | { type: "checking" }
  | { type: "ambiguous"; data: AmbiguityResult }
  | { type: "loading" }
  | { type: "result"; data: QueryResult }
  | { type: "error"; message: string }

type PreviewState =
  | { status: "idle" }
  | { status: "loading"; table: string }
  | { status: "ready"; data: PreviewResult }
  | { status: "error"; table: string; message: string }

export default function Home() {
  const [selectedDb, setSelectedDb] = useState<RegisteredDatabase | null>(null)
  const [schema, setSchema] = useState<Schema | null>(null)
  const [schemaLoading, setSchemaLoading] = useState(false)
  const [provider, setProvider] = useState<ProviderConfig>({ type: "ollama", model: "llama3.1:8b" })

  const [mode, setMode] = useState<Mode>("ai")

  // AI mode state
  const [query, setQuery] = useState("")
  const [aiStage, setAiStage] = useState<AiStage>({ type: "idle" })
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // SQL editor seed (when user clicks "open in editor" from preview)
  const [sqlSeed, setSqlSeed] = useState("")

  // Table preview state
  const [preview, setPreview] = useState<PreviewState>({ status: "idle" })
  const [activeTable, setActiveTable] = useState<string | null>(null)

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  async function handleSelectDb(db: RegisteredDatabase) {
    setSelectedDb(db)
    setAiStage({ type: "idle" })
    setHistory([])
    setQuery("")
    setSchema(null)
    setSchemaLoading(true)
    setPreview({ status: "idle" })
    setActiveTable(null)
    try {
      const data = await fetchSchema(db.connection_string)
      setSchema(data.schema)
    } catch {
      setSchema(null)
    } finally {
      setSchemaLoading(false)
    }
  }

  async function handleTableClick(table: string) {
    if (!selectedDb) return
    setActiveTable(table)
    setPreview({ status: "loading", table })
    try {
      const data = await previewTable(table, selectedDb.connection_string)
      setPreview({ status: "ready", data })
    } catch (err) {
      setPreview({ status: "error", table, message: (err as Error).message })
    }
  }

  function openInSqlEditor(table: string) {
    setSqlSeed(`SELECT *\nFROM "${table}"\nLIMIT 100;`)
    setMode("sql")
    setPreview({ status: "idle" })
    setActiveTable(null)
  }

  async function submitQuery(q?: string, clarification?: string) {
    const activeQuery = q ?? query
    if (!activeQuery.trim() || !selectedDb) return
    if (q) setQuery(q)
    setActiveTable(null)
    setPreview({ status: "idle" })

    setAiStage({ type: "checking" })
    try {
      if (!clarification) {
        const amb = await checkAmbiguity(activeQuery, selectedDb.connection_string, provider)
        if (amb.ambiguous && amb.score > 0.35) {
          setAiStage({ type: "ambiguous", data: amb })
          return
        }
      }
      setAiStage({ type: "loading" })
      const result = await runQuery(activeQuery, selectedDb.connection_string, provider, clarification, history)
      setHistory(prev => [...prev, { query: activeQuery, sql: result.sql }])
      setAiStage({ type: "result", data: result })
    } catch (err) {
      setAiStage({ type: "error", message: (err as Error).message })
    }
  }

  function resetAi() {
    setQuery("")
    setAiStage({ type: "idle" })
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      submitQuery()
    }
  }

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = Math.min(el.scrollHeight, 160) + "px"
  }, [query])

  const isLoading = aiStage.type === "checking" || aiStage.type === "loading"
  const showAiEmpty = mode === "ai" && aiStage.type === "idle" && selectedDb && !query && preview.status === "idle"

  // ── Table preview panel ────────────────────────────────────────────────────
  const TablePreviewPanel = () => {
    if (preview.status === "idle") return null

    if (preview.status === "loading") {
      return (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800">
          <div className="w-4 h-4 border border-zinc-600 border-t-indigo-400 rounded-full animate-spin" />
          <p className="text-sm text-zinc-400">Loading preview for <span className="font-mono text-zinc-300">{preview.table}</span>…</p>
        </div>
      )
    }

    if (preview.status === "error") {
      return (
        <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-4">
          <p className="text-sm font-medium text-red-400">Preview failed</p>
          <p className="text-xs text-zinc-400 mt-1">{preview.message}</p>
        </div>
      )
    }

    const { data } = preview
    return (
      <div className="rounded-xl border border-zinc-800 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Table2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-sm font-medium text-zinc-200 font-mono">{data.table}</span>
            <span className="text-xs text-zinc-500">— top 5 rows</span>
          </div>
          <button
            onClick={() => openInSqlEditor(data.table)}
            className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            <ExternalLink className="w-3 h-3" />
            Open in SQL editor
          </button>
        </div>
        <div className="overflow-auto max-h-64">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 bg-zinc-900">
              <tr>
                {data.columns.map((col, i) => (
                  <th key={i} className="px-4 py-2.5 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider whitespace-nowrap border-b border-zinc-800">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, i) => (
                <tr key={i} className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${i % 2 === 0 ? "bg-zinc-950" : "bg-zinc-900/30"}`}>
                  {row.map((cell, j) => (
                    <td key={j} className="px-4 py-2.5 text-xs text-zinc-300 whitespace-nowrap font-mono">
                      {cell === null ? <span className="text-zinc-600 italic font-sans">null</span> : String(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden">

      {/* Header */}
      <header className="shrink-0 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Database className="w-3.5 h-3.5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-zinc-100 leading-none">N2SQL</h1>
              <p className="text-xs text-zinc-500 leading-none mt-0.5">Natural language analytics</p>
            </div>
          </div>
          <ModelSelector config={provider} onChange={setProvider} />
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <Sidebar
          selected={selectedDb}
          onSelect={handleSelectDb}
          schema={schema}
          schemaLoading={schemaLoading}
          history={history}
          onHistoryClick={q => { setMode("ai"); submitQuery(q) }}
          onTableClick={handleTableClick}
          activeTable={activeTable}
        />

        {/* Main */}
        <main className="flex-1 flex flex-col overflow-hidden">

          {/* Mode tabs — only shown when a DB is selected */}
          {selectedDb && (
            <div className="shrink-0 flex items-center gap-1 px-4 pt-3 pb-0 border-b border-zinc-800/60">
              <button
                onClick={() => { setMode("ai"); setActiveTable(null); setPreview({ status: "idle" }) }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg border-b-2 transition-colors ${
                  mode === "ai"
                    ? "border-indigo-500 text-indigo-300 bg-indigo-950/30"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                AI Query
              </button>
              <button
                onClick={() => { setMode("sql"); setActiveTable(null); setPreview({ status: "idle" }) }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg border-b-2 transition-colors ${
                  mode === "sql"
                    ? "border-emerald-500 text-emerald-300 bg-emerald-950/20"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Code2 className="w-3 h-3" />
                SQL Editor
              </button>
            </div>
          )}

          {/* No DB selected */}
          {!selectedDb && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-8">
              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                <Database className="w-5 h-5 text-zinc-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-400">No database selected</p>
                <p className="text-xs text-zinc-600 mt-1">Choose one from the sidebar to get started</p>
              </div>
            </div>
          )}

          {/* ── SQL EDITOR MODE ── */}
          {selectedDb && mode === "sql" && (
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <SqlEditor connectionString={selectedDb.connection_string} initialSql={sqlSeed} />
            </div>
          )}

          {/* ── AI MODE ── */}
          {selectedDb && mode === "ai" && (
            <>
              {/* Empty state */}
              {showAiEmpty && (
                <div className="flex-1 overflow-y-auto">
                  <EmptyState dbName={selectedDb.name} onQuery={q => submitQuery(q)} />
                </div>
              )}

              {/* Table preview */}
              {preview.status !== "idle" && aiStage.type === "idle" && (
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <TablePreviewPanel />
                </div>
              )}

              {/* AI results area */}
              {(aiStage.type !== "idle" || query) && (
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
                  {aiStage.type === "checking" && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800">
                      <div className="w-4 h-4 border border-zinc-600 border-t-indigo-400 rounded-full animate-spin" />
                      <p className="text-sm text-zinc-400">Analyzing query…</p>
                    </div>
                  )}
                  {aiStage.type === "loading" && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800">
                      <div className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                      </div>
                      <p className="text-sm text-zinc-400">Generating and validating SQL…</p>
                    </div>
                  )}
                  {aiStage.type === "ambiguous" && (
                    <AmbiguityResolver
                      ambiguity={aiStage.data}
                      onClarify={hint => submitQuery(undefined, hint)}
                      onProceed={() => submitQuery(undefined, undefined)}
                    />
                  )}
                  {aiStage.type === "result" && <ResultsTable result={aiStage.data} />}
                  {aiStage.type === "error" && (
                    <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-4">
                      <p className="text-sm font-medium text-red-400">Something went wrong</p>
                      <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{aiStage.message}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Query input bar */}
              <div className="shrink-0 border-t border-zinc-800/60 bg-zinc-950 px-4 py-3">
                <div className="max-w-3xl mx-auto">
                  <div className="flex items-end gap-3 bg-zinc-900 rounded-xl border border-zinc-800 focus-within:border-zinc-600 transition-colors px-4 py-3">
                    <textarea
                      ref={textareaRef}
                      rows={1}
                      placeholder={`Ask anything about ${selectedDb.name}…`}
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      onKeyDown={handleKeyDown}
                      disabled={isLoading}
                      className="flex-1 bg-transparent text-sm text-zinc-200 placeholder-zinc-500 resize-none focus:outline-none disabled:opacity-50 min-h-[20px] max-h-40 leading-relaxed"
                      style={{ height: "20px" }}
                    />
                    <div className="flex items-center gap-2 shrink-0 pb-0.5">
                      {(aiStage.type !== "idle" || query) && (
                        <button onClick={resetAi} className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors" title="Reset">
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => submitQuery()}
                        disabled={isLoading || !query.trim()}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors"
                      >
                        {isLoading
                          ? <div className="w-3.5 h-3.5 border border-white/30 border-t-white rounded-full animate-spin" />
                          : <Send className="w-3.5 h-3.5" />}
                        Run
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-1.5 px-1">
                    <p className="text-xs text-zinc-600">
                      <kbd className="font-mono bg-zinc-800 px-1 py-0.5 rounded text-zinc-500">Enter</kbd> to run
                      · <kbd className="font-mono bg-zinc-800 px-1 py-0.5 rounded text-zinc-500">Shift+Enter</kbd> for new line
                    </p>
                    {history.length > 0 && (
                      <p className="text-xs text-zinc-600 flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        {history.length} quer{history.length === 1 ? "y" : "ies"} in context
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
