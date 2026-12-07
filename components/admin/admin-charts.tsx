"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type BarChartPoint = {
  label: string;
  value: number;
};

type TrackingBarChartProps = {
  title: string;
  unit?: string;
  data: BarChartPoint[];
  emptyMessage?: string;
  valueFormatter?: (value: number) => string;
};

type TrackingPieChartProps = {
  title: string;
  data: BarChartPoint[];
  emptyMessage?: string;
};

const BRAND = "#6c33b3";
const AMBER = "#fcb40a";
const SKY = "#014b94";
const SLATE = "#64748b";
const PIE_COLORS = [BRAND, AMBER, SKY, "#bd9ae6", "#fb7185", SLATE];

function defaultValueFormatter(value: number, unit?: string) {
  if (unit) return `${value}${unit}`;
  return String(value);
}

function ChartShell({
  title,
  children,
  heightClass = "h-64",
}: {
  title: string;
  children: React.ReactNode;
  heightClass?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900">
        {title}
      </h3>
      <div className={`mt-4 ${heightClass}`}>{children}</div>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/80 text-sm text-slate-500">
      {message}
    </div>
  );
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid rgb(226 232 240)",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
  fontSize: 12,
};

export function TrackingBarChart({
  title,
  unit,
  data,
  emptyMessage = "No data yet",
  valueFormatter,
}: TrackingBarChartProps) {
  const formatValue =
    valueFormatter ?? ((value: number) => defaultValueFormatter(value, unit));
  const maxValue = Math.max(...data.map((point) => point.value), 0);
  const chartData = data.map((point) => ({
    name: point.label,
    value: point.value,
  }));

  if (data.length === 0 || maxValue <= 0) {
    return (
      <ChartShell title={title}>
        <EmptyChart message={emptyMessage} />
      </ChartShell>
    );
  }

  return (
    <ChartShell title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(226 232 240)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "rgb(100 116 139)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval={0}
            tickFormatter={(label: string) =>
              label.length > 12 ? `${label.slice(0, 11)}…` : label
            }
          />
          <YAxis
            tick={{ fill: "rgb(148 163 184)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
            tickFormatter={(value: number) => formatValue(value)}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => {
              const numeric = typeof value === "number" ? value : Number(value ?? 0);
              return [formatValue(numeric), title];
            }}
          />
          <Bar dataKey="value" fill={BRAND} radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function TrackingPieChart({
  title,
  data,
  emptyMessage = "No data yet",
}: TrackingPieChartProps) {
  const maxValue = Math.max(...data.map((point) => point.value), 0);
  const chartData = data.map((point) => ({
    name: point.label,
    value: point.value,
  }));

  if (data.length === 0 || maxValue <= 0) {
    return (
      <ChartShell title={title}>
        <EmptyChart message={emptyMessage} />
      </ChartShell>
    );
  }

  return (
    <ChartShell title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={78}
            innerRadius={36}
            paddingAngle={2}
            label={({ name, percent }) =>
              `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
            }
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`${entry.name}-${index}`}
                fill={PIE_COLORS[index % PIE_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
