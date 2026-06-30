"use client"

import { useState, useEffect } from "react"
import { Database, Plus, Trash2, Check, ChevronDown } from "lucide-react"
import { loadDatabases, addDatabase, removeDatabase, type RegisteredDatabase } from "../lib/databases"

interface Props {
  selected: RegisteredDatabase | null
  onSelect: (db: RegisteredDatabase) => void
}

const PRESETS = [
  { name: "Analytics (e-commerce)", connection_string: "postgresql://n2sql:n2sql123@localhost:5432/analytics" },
  { name: "Pagila (DVD rental)",     connection_string: "postgresql://n2sql:n2sql123@localhost:5432/pagila" },
  { name: "Northwind (business)",    connection_string: "postgresql://n2sql:n2sql123@localhost:5432/northwind" },
  { name: "Chinook (music store)",   connection_string: "postgresql://n2sql:n2sql123@localhost:5432/chinook" },
]

export default function DatabaseSelector({ selected, onSelect }: Props) {
  const [dbs, setDbs] = useState<RegisteredDatabase[]>([])
  const [open, setOpen] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState("")
  const [connStr, setConnStr] = useState("")

  useEffect(() => {
    const stored = loadDatabases()
    if (stored.length === 0) {
      // Seed the 4 Docker databases on first load
      const seeded = PRESETS.map(p => {
        const db = { id: crypto.randomUUID(), name: p.name, connection_string: p.connection_string }
        return db
      })
      import("../lib/databases").then(({ saveDatabases }) => saveDatabases(seeded))
      setDbs(seeded)
      onSelect(seeded[0])
    } else {
      setDbs(stored)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function refresh() {
    setDbs(loadDatabases())
  }

  function handleAdd() {
    if (!name.trim() || !connStr.trim()) return
    const db = addDatabase(name.trim(), connStr.trim())
    refresh()
    onSelect(db)
    setName("")
    setConnStr("")
    setShowAdd(false)
    setOpen(false)
  }

  function handleRemove(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    removeDatabase(id)
    refresh()
    if (selected?.id === id) {
      const remaining = loadDatabases()
      if (remaining.length > 0) onSelect(remaining[0])
    }
  }

  function handleSelect(db: RegisteredDatabase) {
    onSelect(db)
    setOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm text-zinc-200 transition-colors max-w-xs"
      >
        <Database className="w-4 h-4 text-emerald-400 shrink-0" />
        <span className="truncate">{selected?.name ?? "Select database"}</span>
        <ChevronDown className="w-3 h-3 text-zinc-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 top-11 z-50 w-80 rounded-xl bg-zinc-900 border border-zinc-700 shadow-2xl overflow-hidden">
          <div className="p-2 space-y-1 max-h-72 overflow-y-auto">
            {dbs.map(db => (
              <div
                key={db.id}
                onClick={() => handleSelect(db)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors group ${
                  selected?.id === db.id
                    ? "bg-indigo-600 text-white"
                    : "hover:bg-zinc-800 text-zinc-300"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{db.name}</p>
                  <p className={`text-xs truncate mt-0.5 ${selected?.id === db.id ? "text-indigo-200" : "text-zinc-500"}`}>
                    {db.connection_string.replace(/:([^:@]+)@/, ":***@")}
                  </p>
                </div>
                <div className="flex items-center gap-1 ml-2 shrink-0">
                  {selected?.id === db.id && <Check className="w-4 h-4" />}
                  <button
                    onClick={e => handleRemove(db.id, e)}
                    className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity ${
                      selected?.id === db.id ? "hover:bg-indigo-500" : "hover:bg-zinc-700"
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}

            {dbs.length === 0 && (
              <p className="text-xs text-zinc-500 text-center py-4">No databases added yet</p>
            )}
          </div>

          <div className="border-t border-zinc-700">
            {showAdd ? (
              <div className="p-3 space-y-2">
                <input
                  autoFocus
                  type="text"
                  placeholder="Display name (e.g. Production DB)"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md bg-zinc-800 border border-zinc-600 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="postgresql://user:pass@host:5432/db"
                  value={connStr}
                  onChange={e => setConnStr(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAdd()}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md bg-zinc-800 border border-zinc-600 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAdd}
                    disabled={!name.trim() || !connStr.trim()}
                    className="flex-1 py-1.5 text-xs rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-medium transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAdd(false)}
                    className="px-3 py-1.5 text-xs rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAdd(true)}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add database
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
