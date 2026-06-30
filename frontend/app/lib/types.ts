export type ProviderType = "ollama" | "anthropic" | "openai" | "gemini"

export interface ProviderConfig {
  type: ProviderType
  api_key?: string
  model?: string
}

export interface Interpretation {
  label: string
  hint: string
}

export interface AmbiguityResult {
  ambiguous: boolean
  score: number
  interpretations: Interpretation[]
  clarifying_question: string | null
}

export interface ValidationResult {
  valid: boolean
  confidence: number
  issues: string[]
  explanation: string
}

export interface QueryResult {
  sql: string
  columns: string[]
  rows: (string | number | null)[][]
  row_count: number
  validation: ValidationResult
}

export interface HistoryEntry {
  query: string
  sql: string
}

export interface SchemaColumn {
  name: string
  type: string
  nullable: boolean
  primary_key: boolean
}

export type Schema = Record<string, SchemaColumn[]>
