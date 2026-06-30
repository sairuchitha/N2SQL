"use client"

import { ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react"
import type { ValidationResult } from "../lib/types"

interface Props {
  validation: ValidationResult
}

export default function ConfidenceSignal({ validation }: Props) {
  const pct = Math.round(validation.confidence * 100)

  const { icon: Icon, color, bg, label } =
    validation.confidence >= 0.75
      ? { icon: ShieldCheck,  color: "text-emerald-400", bg: "bg-emerald-900/30 border-emerald-700/50", label: "High confidence" }
      : validation.confidence >= 0.45
      ? { icon: AlertTriangle, color: "text-amber-400",   bg: "bg-amber-900/30 border-amber-700/50",    label: "Medium confidence" }
      : { icon: ShieldAlert,  color: "text-red-400",     bg: "bg-red-900/30 border-red-700/50",         label: "Low confidence" }

  return (
    <div className={`rounded-lg border p-3 ${bg}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className={`text-sm font-medium ${color}`}>{label} · {pct}%</span>
      </div>
      <p className="text-xs text-zinc-400">{validation.explanation}</p>
      {validation.issues.length > 0 && (
        <ul className="mt-2 space-y-0.5">
          {validation.issues.map((issue, i) => (
            <li key={i} className="text-xs text-amber-300 flex gap-1.5">
              <span className="mt-0.5">•</span>
              <span>{issue}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
