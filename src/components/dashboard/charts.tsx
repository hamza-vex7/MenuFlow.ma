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
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { formatChartDate } from "@/lib/ranges";

type Point = { date: string; value: number };

/**
 * Recharts needs concrete color strings for SVG attributes, so the theme tokens
 * are read from the computed styles instead of being hardcoded.
 */
function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const [tokens, setTokens] = useState({
    primary: "#E53935",
    secondary: "#2563EB",
    grid: "#E5E7EB",
    axis: "#94A3B8",
    tooltipBg: "#FFFFFF",
    tooltipText: "#111827",
    radius: "12px",
  });

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
    setTokens({
      primary: read("--mf-chart-primary", "#E53935"),
      secondary: read("--mf-chart-secondary", "#2563EB"),
      grid: read("--mf-chart-grid", "#E5E7EB"),
      axis: read("--mf-chart-axis", "#94A3B8"),
      tooltipBg: read("--mf-chart-tooltip-bg", "#FFFFFF"),
      tooltipText: read("--mf-chart-tooltip-text", "#111827"),
      radius: read("--mf-radius", "12px"),
    });
  }, [resolvedTheme]);

  return {
    ...tokens,
    tooltip: {
      borderRadius: tokens.radius,
      border: `1px solid ${tokens.grid}`,
      background: tokens.tooltipBg,
      color: tokens.tooltipText,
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
              <stop offset="0%" stopColor={theme.primary} stopOpacity={0.28} />
              <stop offset="100%" stopColor={theme.primary} stopOpacity={0.02} />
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
            stroke={theme.primary}
            strokeWidth={2.5}
            fill="url(#menuflow-area)"
            activeDot={{ r: 4, strokeWidth: 2, stroke: theme.tooltipBg }}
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
            cursor={{ fill: theme.primary, fillOpacity: 0.06 }}
            contentStyle={theme.tooltip}
            labelFormatter={(value) => formatChartDate(String(value))}
            formatter={tooltipFormatter(label)}
          />
          <Bar dataKey="value" fill={theme.primary} radius={[6, 6, 0, 0]} maxBarSize={28} />
        </ReBarChart>
      </ResponsiveContainer>
    </div>
  );
}
