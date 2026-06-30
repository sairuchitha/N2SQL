"use client"

import { ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react"
import type { ValidationResult } from "../lib/types"

interface Props {
  validation: ValidationResult
}

export default function ConfidenceSignal({ validation }: Props) {
  const pct = Math.round(validation.confidence * 100)

  const config =
    validation.confidence >= 0.75
      ? {
          Icon: ShieldCheck,
          label: "High confidence",
          color: "text-emerald-400",
          bg: "bg-emerald-950/40",
          border: "border-emerald-800/50",
          bar: "bg-emerald-500",
        }
      : validation.confidence >= 0.45
      ? {
          Icon: AlertTriangle,
          label: "Medium confidence",
          color: "text-amber-400",
          bg: "bg-amber-950/40",
          border: "border-amber-800/50",
          bar: "bg-amber-500",
        }
      : {
          Icon: ShieldAlert,
          label: "Low confidence",
          color: "text-red-400",
          bg: "bg-red-950/40",
          border: "border-red-800/50",
          bar: "bg-red-500",
        }

  const { Icon, label, color, bg, border, bar } = config

  return (
    <div className={`rounded-xl border ${bg} ${border} p-4 space-y-2.5`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${color}`} />
          <span className={`text-sm font-medium ${color}`}>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-24 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className={`h-full rounded-full ${bar} transition-all`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className={`text-xs font-mono font-medium ${color}`}>{pct}%</span>
        </div>
      </div>

      <p className="text-xs text-zinc-400 leading-relaxed">{validation.explanation}</p>

      {validation.issues.length > 0 && (
        <div className="space-y-1 pt-0.5">
          {validation.issues.map((issue, i) => (
            <div key={i} className="flex gap-2 text-xs text-amber-300">
              <span className="shrink-0 mt-0.5">•</span>
              <span>{issue}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
