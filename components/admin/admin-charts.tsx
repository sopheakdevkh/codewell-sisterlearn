"use client";

import {
  Area,
  AreaChart,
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

type MonthlyPoint = {
  monthKey: string;
  totalAmount: number;
  donationCount: number;
};

export type BarChartPoint = {
  label: string;
  value: number;
};

type DonationTrendChartProps = {
  data: MonthlyPoint[];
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

const EMERALD = "#059669";
const EMERALD_LIGHT = "#34d399";
const AMBER = "#f59e0b";
const SKY = "#0ea5e9";
const SLATE = "#64748b";
const PIE_COLORS = [EMERALD, AMBER, SKY, "#a78bfa", "#fb7185", SLATE];

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString(undefined, { month: "short" });
}

function defaultValueFormatter(value: number, unit?: string) {
  if (unit === "$") {
    if (value >= 1000) return `$${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
    return `$${value.toFixed(value % 1 === 0 ? 0 : 2)}`;
  }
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

/** Area chart — Ably/Recharts style, dual series for amount + count. */
export function DonationTrendChart({ data }: DonationTrendChartProps) {
  const points = [...data]
    .reverse()
    .slice(-6)
    .map((point) => ({
      month: formatMonthLabel(point.monthKey),
      amount: point.totalAmount,
      count: point.donationCount,
    }));

  if (points.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 text-sm text-slate-500">
        No donation data yet
      </div>
    );
  }

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="donationAmountFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={EMERALD} stopOpacity={0.35} />
              <stop offset="95%" stopColor={EMERALD} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="donationCountFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={EMERALD_LIGHT} stopOpacity={0.45} />
              <stop offset="95%" stopColor={EMERALD_LIGHT} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(226 232 240)" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "rgb(148 163 184)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "rgb(148 163 184)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value, name) => {
              const numeric = typeof value === "number" ? value : Number(value ?? 0);
              if (name === "amount") return [`$${numeric.toFixed(2)}`, "Amount"];
              return [numeric, "Donations"];
            }}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke={EMERALD}
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#donationAmountFill)"
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke={EMERALD_LIGHT}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#donationCountFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Bar chart — Ably/Recharts style. */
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
              label.length > 10 ? `${label.slice(0, 9)}…` : label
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
          <Bar dataKey="value" fill={EMERALD} radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

/** Pie chart — Ably/Recharts style. */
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

/** Compact bar snapshot for quick analytics. */
export function MiniDonationBars({ data }: DonationTrendChartProps) {
  const points = [...data]
    .slice(0, 14)
    .reverse()
    .map((point) => ({
      month: formatMonthLabel(point.monthKey),
      count: point.donationCount,
    }));

  if (points.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-xs text-slate-500">
        No data
      </div>
    );
  }

  return (
    <div className="h-32 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <XAxis dataKey="month" hide />
          <YAxis hide />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => {
              const numeric = typeof value === "number" ? value : Number(value ?? 0);
              return [numeric, "Donations"];
            }}
          />
          <Bar dataKey="count" fill={EMERALD} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
