"use client"

import { useState } from "react"
import { Settings, ChevronDown, ChevronUp, Check } from "lucide-react"
import type { ProviderConfig, ProviderType } from "../lib/types"

interface Props {
  config: ProviderConfig
  onChange: (config: ProviderConfig) => void
}

const PROVIDERS: { type: ProviderType; label: string; needsKey: boolean; placeholder: string }[] = [
  { type: "ollama",    label: "Open Source (Ollama)",  needsKey: false, placeholder: "" },
  { type: "anthropic", label: "Claude (Anthropic)",    needsKey: true,  placeholder: "sk-ant-..." },
  { type: "openai",    label: "GPT-4o (OpenAI)",       needsKey: true,  placeholder: "sk-..." },
  { type: "gemini",    label: "Gemini (Google)",        needsKey: true,  placeholder: "AIza..." },
]

const OLLAMA_MODELS = ["llama3.1:8b", "llama3.2:3b", "gemma3:4b", "mistral", "codellama", "sqlcoder"]
const ANTHROPIC_MODELS = ["claude-sonnet-4-6", "claude-haiku-4-5-20251001", "claude-opus-4-8"]
const OPENAI_MODELS = ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"]
const GEMINI_MODELS = ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.0-flash"]

function modelsFor(type: ProviderType) {
  switch (type) {
    case "anthropic": return ANTHROPIC_MODELS
    case "openai":    return OPENAI_MODELS
    case "gemini":    return GEMINI_MODELS
    default:          return OLLAMA_MODELS
  }
}

export default function ModelSelector({ config, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  const currentProvider = PROVIDERS.find(p => p.type === config.type)!

  function selectProvider(type: ProviderType) {
    const models = modelsFor(type)
    onChange({ type, api_key: keys[type] || undefined, model: models[0] })
  }

  function handleKeyChange(type: string, val: string) {
    setKeys(prev => ({ ...prev, [type]: val }))
    setSaved(false)
  }

  function saveKey(type: ProviderType) {
    onChange({ ...config, type, api_key: keys[type] || undefined })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm text-zinc-200 transition-colors"
      >
        <Settings className="w-4 h-4 text-zinc-400" />
        <span>{currentProvider.label}</span>
        {open ? <ChevronUp className="w-3 h-3 text-zinc-400" /> : <ChevronDown className="w-3 h-3 text-zinc-400" />}
      </button>

      {open && (
        <div className="absolute right-0 top-10 z-50 w-80 rounded-xl bg-zinc-900 border border-zinc-700 shadow-2xl p-4 space-y-4">
          <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Model Provider</p>

          {PROVIDERS.map(p => (
            <div key={p.type} className="space-y-2">
              <button
                onClick={() => selectProvider(p.type)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                  config.type === p.type
                    ? "bg-indigo-600 text-white"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                <span>{p.label}</span>
                {config.type === p.type && <Check className="w-4 h-4" />}
              </button>

              {p.needsKey && (
                <div className="pl-2 flex gap-2">
                  <input
                    type="password"
                    placeholder={p.placeholder}
                    value={keys[p.type] || ""}
                    onChange={e => handleKeyChange(p.type, e.target.value)}
                    className="flex-1 px-2 py-1.5 text-xs rounded-md bg-zinc-800 border border-zinc-600 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => saveKey(p.type)}
                    className="px-2 py-1.5 text-xs rounded-md bg-zinc-700 hover:bg-zinc-600 text-zinc-200 transition-colors"
                  >
                    {saved && config.type === p.type ? "Saved!" : "Use"}
                  </button>
                </div>
              )}
            </div>
          ))}

          <div className="border-t border-zinc-700 pt-3">
            <p className="text-xs text-zinc-400 font-medium mb-2">Model</p>
            <select
              value={config.model || modelsFor(config.type)[0]}
              onChange={e => onChange({ ...config, model: e.target.value })}
              className="w-full px-2 py-1.5 text-xs rounded-md bg-zinc-800 border border-zinc-600 text-zinc-200 focus:outline-none focus:border-indigo-500"
            >
              {modelsFor(config.type).map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          {config.type === "ollama" && (
            <p className="text-xs text-zinc-500">
              Requires <span className="text-zinc-300">Ollama</span> running locally on port 11434.
              Run: <code className="text-indigo-400">ollama pull {config.model || "llama3.1"}</code>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
