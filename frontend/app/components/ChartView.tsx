"use client"

import {
  BarChart, Bar,
  LineChart, Line,
  AreaChart, Area,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
  type PieLabelRenderProps,
} from "recharts"
import type { ChartConfig } from "../lib/chartUtils"
import { CHART_COLORS, formatValue } from "../lib/chartUtils"

interface TooltipPayload {
  name: string
  value: unknown
  color: string
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 shadow-2xl text-xs space-y-1">
      {label && <p className="text-zinc-400 font-medium mb-1.5">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-zinc-400">{p.name}:</span>
          <span className="text-zinc-100 font-medium">{formatValue(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

function PieLabel(props: PieLabelRenderProps) {
  const { cx, cy, midAngle, innerRadius, outerRadius, percent } = props
  if ((percent ?? 0) < 0.05) return null
  const RADIAN = Math.PI / 180
  const cxN = Number(cx ?? 0)
  const cyN = Number(cy ?? 0)
  const irN = Number(innerRadius ?? 0)
  const orN = Number(outerRadius ?? 0)
  const maN = Number(midAngle ?? 0)
  const pct = Number(percent ?? 0)
  const r = irN + (orN - irN) * 0.5
  const x = cxN + r * Math.cos(-maN * RADIAN)
  const y = cyN + r * Math.sin(-maN * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={500}>
      {`${(pct * 100).toFixed(0)}%`}
    </text>
  )
}

const AXIS_STYLE = { fill: "#71717a", fontSize: 11 }
const GRID_COLOR = "#27272a"

export default function ChartView({ config }: { config: ChartConfig }) {
  const { type, xKey, yKeys, data } = config

  const truncatedLabel = (val: string) =>
    typeof val === "string" && val.length > 14 ? val.slice(0, 14) + "…" : val

  if (type === "bar") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey={xKey} tick={AXIS_STYLE} tickFormatter={truncatedLabel} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} tickFormatter={v => formatValue(v)} width={56} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
          {yKeys.length > 1 && <Legend wrapperStyle={{ fontSize: 11, color: "#a1a1aa" }} />}
          {yKeys.map((key, i) => (
            <Bar key={key} dataKey={key} fill={CHART_COLORS[i % CHART_COLORS.length]} radius={[4, 4, 0, 0]} maxBarSize={48} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    )
  }

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey={xKey} tick={AXIS_STYLE} tickFormatter={truncatedLabel} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} tickFormatter={v => formatValue(v)} width={56} />
          <Tooltip content={<CustomTooltip />} />
          {yKeys.length > 1 && <Legend wrapperStyle={{ fontSize: 11, color: "#a1a1aa" }} />}
          {yKeys.map((key, i) => (
            <Line
              key={key} dataKey={key} stroke={CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={2} dot={{ r: 3, fill: CHART_COLORS[i % CHART_COLORS.length] }}
              activeDot={{ r: 5 }} type="monotone"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    )
  }

  if (type === "area") {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 8 }}>
          <defs>
            {yKeys.map((key, i) => (
              <linearGradient key={key} id={`grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
          <XAxis dataKey={xKey} tick={AXIS_STYLE} tickFormatter={truncatedLabel} axisLine={false} tickLine={false} />
          <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} tickFormatter={v => formatValue(v)} width={56} />
          <Tooltip content={<CustomTooltip />} />
          {yKeys.length > 1 && <Legend wrapperStyle={{ fontSize: 11, color: "#a1a1aa" }} />}
          {yKeys.map((key, i) => (
            <Area
              key={key} dataKey={key} stroke={CHART_COLORS[i % CHART_COLORS.length]}
              fill={`url(#grad-${i})`} strokeWidth={2} type="monotone"
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  if (type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data} dataKey={yKeys[0]} nameKey={xKey}
            cx="50%" cy="50%" outerRadius={100} innerRadius={50}
            labelLine={false} label={PieLabel}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span style={{ color: "#a1a1aa", fontSize: 11 }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    )
  }

  return null
}
