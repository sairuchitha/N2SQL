"use client"

import { Sparkles } from "lucide-react"

const EXAMPLE_QUERIES: Record<string, string[]> = {
  analytics: [
    "Show total revenue by month for 2024",
    "Who are the top 10 customers by spend?",
    "Which products are running low on stock?",
    "Show order status breakdown as percentages",
  ],
  pagila: [
    "Which film categories generate the most rental revenue?",
    "Who are the top 10 customers by total payments?",
    "What are the most rented films of all time?",
    "Show monthly rental counts for 2022",
  ],
  northwind: [
    "Show total sales revenue by employee",
    "Which customers have placed the most orders?",
    "What are the top 5 selling products?",
    "Show revenue broken down by country",
  ],
  chinook: [
    "Who are the top 5 artists by total invoice amount?",
    "What are the most popular music genres by track count?",
    "Show monthly invoice totals across all time",
    "Which tracks have never been purchased?",
  ],
}

function dbKey(name: string): string {
  const n = name.toLowerCase()
  if (n.includes("pagila") || n.includes("dvd") || n.includes("rental")) return "pagila"
  if (n.includes("northwind") || n.includes("business")) return "northwind"
  if (n.includes("chinook") || n.includes("music")) return "chinook"
  return "analytics"
}

interface Props {
  dbName: string
  onQuery: (q: string) => void
}

export default function EmptyState({ dbName, onQuery }: Props) {
  const examples = EXAMPLE_QUERIES[dbKey(dbName)] ?? EXAMPLE_QUERIES.analytics

  return (
    <div className="flex flex-col items-center justify-center h-full px-8 text-center space-y-8">
      <div className="space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto">
          <Sparkles className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">
            Ask anything about {dbName}
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Type a question in plain English — the system generates SQL, runs it, and validates the result.
          </p>
        </div>
      </div>

      <div className="w-full max-w-lg space-y-2">
        <p className="text-xs text-zinc-600 uppercase tracking-wider font-medium">Try asking</p>
        <div className="grid grid-cols-1 gap-2">
          {examples.map((q, i) => (
            <button
              key={i}
              onClick={() => onQuery(q)}
              className="text-left px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-all group"
            >
              <span className="text-sm text-zinc-400 group-hover:text-zinc-200 transition-colors">
                {q}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
