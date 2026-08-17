"use client";

import {
  Area,
  AreaChart as ReAreaChart,
  Bar,
  BarChart as ReBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";
import { formatChartDate } from "@/lib/ranges";

type Point = { date: string; value: number };

const BRAND = "#E53935";

function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return {
    grid: dark ? "#1E293B" : "#E5E7EB",
    axis: dark ? "#64748B" : "#94A3B8",
    tooltip: {
      borderRadius: 12,
      border: `1px solid ${dark ? "#1E293B" : "#E5E7EB"}`,
      background: dark ? "#0F172A" : "#FFFFFF",
      color: dark ? "#F8FAFC" : "#111827",
      boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
      fontSize: 12,
    } as React.CSSProperties,
  };
}

function tooltipFormatter(label: string) {
  return (value: unknown) => [`${value ?? 0}`, label] as [string, string];
}

export function AreaChart({
  data,
  label = "Scans",
  height = 288,
}: {
  data: Point[];
  label?: string;
  height?: number;
}) {
  const theme = useChartTheme();

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer>
        <ReAreaChart data={data} margin={{ left: -16, right: 8, top: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="menuflow-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND} stopOpacity={0.28} />
              <stop offset="100%" stopColor={BRAND} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={theme.grid} />
          <XAxis
            dataKey="date"
            tickFormatter={formatChartDate}
            tick={{ fontSize: 11, fill: theme.axis }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis tick={{ fontSize: 11, fill: theme.axis }} axisLine={false} tickLine={false} width={44} />
          <Tooltip
            contentStyle={theme.tooltip}
            labelFormatter={(value) => formatChartDate(String(value))}
            formatter={tooltipFormatter(label)}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={BRAND}
            strokeWidth={2.5}
            fill="url(#menuflow-area)"
            activeDot={{ r: 4, strokeWidth: 2, stroke: "#FFFFFF" }}
          />
        </ReAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarChart({
  data,
  label = "Commandes",
  height = 288,
}: {
  data: Point[];
  label?: string;
  height?: number;
}) {
  const theme = useChartTheme();

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer>
        <ReBarChart data={data} margin={{ left: -16, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={theme.grid} />
          <XAxis
            dataKey="date"
            tickFormatter={formatChartDate}
            tick={{ fontSize: 11, fill: theme.axis }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis tick={{ fontSize: 11, fill: theme.axis }} axisLine={false} tickLine={false} width={44} />
          <Tooltip
            cursor={{ fill: "rgba(229,57,53,0.06)" }}
            contentStyle={theme.tooltip}
            labelFormatter={(value) => formatChartDate(String(value))}
            formatter={tooltipFormatter(label)}
          />
          <Bar dataKey="value" fill={BRAND} radius={[6, 6, 0, 0]} maxBarSize={28} />
        </ReBarChart>
      </ResponsiveContainer>
    </div>
  );
}
