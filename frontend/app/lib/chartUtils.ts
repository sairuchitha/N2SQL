export type ChartType = "bar" | "line" | "area" | "pie" | "none"

export interface ChartConfig {
  type: ChartType
  xKey: string
  yKeys: string[]
  data: Record<string, unknown>[]
}

const DATE_KEYWORDS = ["date", "month", "year", "time", "day", "week", "quarter", "period", "created", "updated"]
const CHART_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#ec4899"]

export { CHART_COLORS }

function isNumericCol(col: string, data: Record<string, unknown>[]): boolean {
  return data.slice(0, 10).every(row => row[col] === null || !isNaN(Number(row[col])))
}

function isDateCol(col: string): boolean {
  return DATE_KEYWORDS.some(k => col.toLowerCase().includes(k))
}

export function detectChart(
  columns: string[],
  rows: (string | number | null)[][]
): ChartConfig {
  const data: Record<string, unknown>[] = rows.map(row =>
    Object.fromEntries(columns.map((col, i) => [col, row[i]]))
  )

  if (rows.length === 0 || columns.length < 2) {
    return { type: "none", xKey: columns[0] ?? "", yKeys: [], data }
  }

  const numericCols = columns.filter(c => isNumericCol(c, data))
  const dateCols    = columns.filter(c => isDateCol(c))
  const catCols     = columns.filter(c => !isNumericCol(c, data))

  // Time series → line / area
  if (dateCols.length > 0 && numericCols.length > 0) {
    return {
      type: rows.length > 25 ? "area" : "line",
      xKey: dateCols[0],
      yKeys: numericCols.slice(0, 3),
      data,
    }
  }

  // Few categories + 1 numeric → pie / donut
  if (catCols.length > 0 && numericCols.length === 1 && rows.length <= 8) {
    return {
      type: "pie",
      xKey: catCols[0],
      yKeys: numericCols,
      data,
    }
  }

  // Category + numeric → bar
  if (catCols.length > 0 && numericCols.length > 0) {
    return {
      type: "bar",
      xKey: catCols[0],
      yKeys: numericCols.slice(0, 4),
      data,
    }
  }

  return { type: "none", xKey: columns[0], yKeys: [], data }
}

export function formatValue(v: unknown): string {
  if (v === null || v === undefined) return "—"
  const n = Number(v)
  if (!isNaN(n)) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`
    if (n % 1 !== 0)    return n.toFixed(2)
    return n.toLocaleString()
  }
  return String(v)
}
