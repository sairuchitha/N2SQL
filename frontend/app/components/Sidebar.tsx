"use client"

import { useState } from "react"
import {
  ChevronRight, ChevronDown, Table2, Key, Hash,
  Type, Clock, History, Layers, Loader2
} from "lucide-react"
import DatabaseSelector from "./DatabaseSelector"
import type { RegisteredDatabase } from "../lib/databases"
import type { Schema, SchemaColumn, HistoryEntry } from "../lib/types"

interface Props {
  selected: RegisteredDatabase | null
  onSelect: (db: RegisteredDatabase) => void
  schema: Schema | null
  schemaLoading: boolean
  history: HistoryEntry[]
  onHistoryClick: (query: string) => void
  onTableClick: (table: string) => void
  activeTable?: string | null
}

function colTypeIcon(col: SchemaColumn) {
  if (col.primary_key) return <Key className="w-3 h-3 text-amber-400 shrink-0" />
  const t = col.type.toLowerCase()
  if (t.includes("int") || t.includes("numeric") || t.includes("float") || t.includes("decimal") || t.includes("double"))
    return <Hash className="w-3 h-3 text-blue-400 shrink-0" />
  if (t.includes("date") || t.includes("time") || t.includes("timestamp"))
    return <Clock className="w-3 h-3 text-purple-400 shrink-0" />
  return <Type className="w-3 h-3 text-zinc-500 shrink-0" />
}

function shortType(type: string) {
  return type.split("(")[0].toLowerCase().replace("character varying", "varchar")
}

function TableRow({
  name,
  columns,
  active,
  onTableClick,
}: {
  name: string
  columns: SchemaColumn[]
  active: boolean
  onTableClick: (t: string) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <div className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md transition-colors group ${active ? "bg-indigo-600/20" : "hover:bg-zinc-800/60"}`}>
        <button onClick={() => setOpen(o => !o)} className="text-zinc-600 w-3 shrink-0">
          {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        <button
          onClick={() => onTableClick(name)}
          className="flex items-center gap-1.5 flex-1 min-w-0 text-left"
        >
          <Table2 className={`w-3 h-3 shrink-0 ${active ? "text-indigo-400" : "text-indigo-400/70"}`} />
          <span className={`text-xs font-mono truncate ${active ? "text-indigo-300" : "text-zinc-300 group-hover:text-zinc-100"}`}>{name}</span>
        </button>
        <span className="ml-auto text-xs text-zinc-600 shrink-0">{columns.length}</span>
      </div>
      {open && (
        <div className="ml-4 border-l border-zinc-800 pl-2 pb-1 space-y-0.5">
          {columns.map(col => (
            <div key={col.name} className="flex items-center gap-1.5 px-1 py-0.5 rounded hover:bg-zinc-800/40">
              {colTypeIcon(col)}
              <span className="text-xs text-zinc-400 font-mono truncate">{col.name}</span>
              <span className="ml-auto text-xs text-zinc-600 font-mono shrink-0">{shortType(col.type)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Sidebar({ selected, onSelect, schema, schemaLoading, history, onHistoryClick, onTableClick, activeTable }: Props) {
  const tableCount = schema ? Object.keys(schema).length : 0

  return (
    <aside className="w-64 shrink-0 border-r border-zinc-800/60 flex flex-col overflow-hidden bg-zinc-950">

      {/* Database picker */}
      <div className="p-3 border-b border-zinc-800/60">
        <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider mb-2 px-1">Database</p>
        <DatabaseSelector selected={selected} onSelect={onSelect} />
        {selected && (
          <div className="flex items-center gap-1.5 mt-2 px-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs text-zinc-500">Connected</span>
          </div>
        )}
      </div>

      {/* Schema explorer */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="p-3">
          <div className="flex items-center gap-1.5 px-1 mb-2">
            <Layers className="w-3 h-3 text-zinc-500" />
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Schema</p>
            {tableCount > 0 && (
              <span className="ml-auto text-xs text-zinc-600">{tableCount} tables</span>
            )}
          </div>

          {!selected && (
            <p className="text-xs text-zinc-600 px-1">Select a database to explore its schema</p>
          )}

          {selected && schemaLoading && (
            <div className="flex items-center gap-2 px-1 py-3">
              <Loader2 className="w-3 h-3 text-zinc-500 animate-spin" />
              <span className="text-xs text-zinc-500">Loading schema…</span>
            </div>
          )}

          {schema && !schemaLoading && (
            <div className="space-y-0.5">
              {Object.entries(schema).map(([table, cols]) => (
                <TableRow
                  key={table}
                  name={table}
                  columns={cols}
                  active={activeTable === table}
                  onTableClick={onTableClick}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Query history */}
      {history.length > 0 && (
        <div className="border-t border-zinc-800/60 p-3 max-h-56 overflow-y-auto">
          <div className="flex items-center gap-1.5 px-1 mb-2">
            <History className="w-3 h-3 text-zinc-500" />
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">History</p>
            <span className="ml-auto text-xs text-zinc-600">{history.length}</span>
          </div>
          <div className="space-y-0.5">
            {[...history].reverse().map((h, i) => (
              <button
                key={i}
                onClick={() => onHistoryClick(h.query)}
                className="w-full text-left px-2 py-1.5 rounded-md hover:bg-zinc-800/60 transition-colors group"
              >
                <p className="text-xs text-zinc-400 truncate group-hover:text-zinc-200 transition-colors">
                  {h.query}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}
