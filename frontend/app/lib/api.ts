import type { ProviderConfig, AmbiguityResult, QueryResult } from "./types"

const BASE = "http://localhost:8000"

export async function fetchSchema(connectionString: string) {
  const res = await fetch(`${BASE}/schema`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ connection_string: connectionString }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.detail || "Failed to fetch schema")
  }
  return res.json()
}

export async function checkAmbiguity(
  query: string,
  connectionString: string,
  provider: ProviderConfig
): Promise<AmbiguityResult> {
  const res = await fetch(`${BASE}/ambiguity`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, connection_string: connectionString, provider }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.detail || "Ambiguity check failed")
  }
  return res.json()
}

export async function runQuery(
  query: string,
  connectionString: string,
  provider: ProviderConfig,
  clarification?: string,
  history?: { query: string; sql: string }[]
): Promise<QueryResult> {
  const res = await fetch(`${BASE}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      connection_string: connectionString,
      provider,
      clarification,
      history,
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.detail || "Query failed")
  }
  return res.json()
}
