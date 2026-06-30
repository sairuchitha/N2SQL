"use client"

import { HelpCircle } from "lucide-react"
import type { AmbiguityResult } from "../lib/types"

interface Props {
  ambiguity: AmbiguityResult
  onClarify: (clarification: string) => void
  onProceed: () => void
}

export default function AmbiguityResolver({ ambiguity, onClarify, onProceed }: Props) {
  return (
    <div className="rounded-xl border border-amber-700/50 bg-amber-900/20 p-4 space-y-3">
      <div className="flex items-start gap-2">
        <HelpCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-medium text-amber-300">Ambiguous query detected</p>
          {ambiguity.clarifying_question && (
            <p className="text-sm text-zinc-300 mt-1">{ambiguity.clarifying_question}</p>
          )}
        </div>
      </div>

      {ambiguity.interpretations.length > 0 && (
        <div className="space-y-2">
          {ambiguity.interpretations.map((interp, i) => (
            <button
              key={i}
              onClick={() => onClarify(interp.hint)}
              className="w-full text-left px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 hover:border-indigo-500 transition-all group"
            >
              <p className="text-sm font-medium text-zinc-200 group-hover:text-indigo-300">{interp.label}</p>
              <p className="text-xs text-zinc-500 mt-0.5">{interp.hint}</p>
            </button>
          ))}
        </div>
      )}

      <button
        onClick={onProceed}
        className="text-xs text-zinc-500 hover:text-zinc-300 underline transition-colors"
      >
        Proceed anyway with best guess
      </button>
    </div>
  )
}
