"use client"

import { useState, useRef, KeyboardEvent } from "react"
import { Send, Database, RotateCcw } from "lucide-react"
import ModelSelector from "./components/ModelSelector"
import DatabaseSelector from "./components/DatabaseSelector"
import AmbiguityResolver from "./components/AmbiguityResolver"
import ResultsTable from "./components/ResultsTable"
import { checkAmbiguity, runQuery } from "./lib/api"
import type { ProviderConfig, AmbiguityResult, QueryResult, HistoryEntry } from "./lib/types"
import type { RegisteredDatabase } from "./lib/databases"

type Stage =
  | { type: "idle" }
  | { type: "checking" }
  | { type: "ambiguous"; data: AmbiguityResult }
  | { type: "loading" }
  | { type: "result"; data: QueryResult }
  | { type: "error"; message: string }

export default function Home() {
  const [selectedDb, setSelectedDb] = useState<RegisteredDatabase | null>(null)
  const [provider, setProvider] = useState<ProviderConfig>({ type: "ollama", model: "llama3.1" })
  const [query, setQuery] = useState("")
  const [stage, setStage] = useState<Stage>({ type: "idle" })
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function handleSelectDb(db: RegisteredDatabase) {
    setSelectedDb(db)
    setStage({ type: "idle" })
    setHistory([])
  }

  async function submitQuery(clarification?: string) {
    if (!query.trim() || !selectedDb) return

    setStage({ type: "checking" })

    try {
      if (!clarification) {
        const amb = await checkAmbiguity(query, selectedDb.connection_string, provider)
        if (amb.ambiguous && amb.score > 0.35) {
          setStage({ type: "ambiguous", data: amb })
          return
        }
      }

      setStage({ type: "loading" })
      const result = await runQuery(query, selectedDb.connection_string, provider, clarification, history)
      setHistory(prev => [...prev, { query, sql: result.sql }])
      setStage({ type: "result", data: result })
    } catch (err) {
      setStage({ type: "error", message: (err as Error).message })
    }
  }

  function reset() {
    setQuery("")
    setStage({ type: "idle" })
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      submitQuery()
    }
  }

  const isLoading = stage.type === "checking" || stage.type === "loading"
  const ready = !!selectedDb

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Database className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-100">N2SQL</h1>
            <p className="text-xs text-zinc-500">Natural language analytics</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <DatabaseSelector selected={selectedDb} onSelect={handleSelectDb} />
          <ModelSelector config={provider} onChange={setProvider} />
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">

        {!ready && (
          <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-5 text-center space-y-2">
            <p className="text-sm text-zinc-400">Select a database from the header to get started</p>
            <p className="text-xs text-zinc-600">Your 4 Docker databases are pre-loaded in the picker</p>
          </div>
        )}

        <div className="rounded-xl border border-zinc-700 bg-zinc-900 overflow-hidden focus-within:border-indigo-500 transition-colors">
          <textarea
            ref={textareaRef}
            rows={3}
            placeholder={ready
              ? `Ask anything about ${selectedDb!.name}… e.g. "Show me total revenue by month"`
              : "Select a database first"}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading || !ready}
            className="w-full px-4 pt-4 pb-2 bg-transparent text-sm text-zinc-200 placeholder-zinc-500 resize-none focus:outline-none disabled:opacity-50"
          />
          <div className="flex items-center justify-between px-4 pb-3">
            <div>
              {history.length > 0 && (
                <span className="text-xs text-zinc-600">
                  {history.length} previous quer{history.length === 1 ? "y" : "ies"} in context
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {stage.type !== "idle" && (
                <button
                  onClick={reset}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
              <button
                onClick={() => submitQuery()}
                disabled={isLoading || !query.trim() || !ready}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-medium transition-colors"
              >
                {isLoading ? (
                  <>
                    <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin inline-block" />
                    {stage.type === "checking" ? "Analyzing…" : "Querying…"}
                  </>
                ) : (
                  <>
                    <Send className="w-3 h-3" />
                    Run
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {stage.type === "ambiguous" && (
          <AmbiguityResolver
            ambiguity={stage.data}
            onClarify={hint => submitQuery(hint)}
            onProceed={() => submitQuery(undefined)}
          />
        )}

        {stage.type === "result" && (
          <ResultsTable result={stage.data} sql={stage.data.sql} />
        )}

        {stage.type === "error" && (
          <div className="rounded-lg border border-red-700/50 bg-red-900/20 p-4">
            <p className="text-sm font-medium text-red-400">Error</p>
            <p className="text-xs text-zinc-400 mt-1">{stage.message}</p>
          </div>
        )}

        {history.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Session history</p>
            {history.map((h, i) => (
              <button
                key={i}
                onClick={() => setQuery(h.query)}
                className="w-full text-left px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-all"
              >
                <p className="text-xs text-zinc-300">{h.query}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
