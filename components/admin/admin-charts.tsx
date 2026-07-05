"use client";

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

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString(undefined, { month: "short" });
}

function niceChartMax(value: number): number {
  if (value <= 0) return 10;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const nice =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
  return nice * magnitude;
}

function buildYAxisTicks(maxValue: number, tickCount = 5): number[] {
  const max = niceChartMax(maxValue);
  const step = max / tickCount;
  return Array.from({ length: tickCount + 1 }, (_, index) =>
    Math.round(step * index * 100) / 100,
  );
}

function defaultValueFormatter(value: number, unit?: string) {
  if (unit === "$") {
    if (value >= 1000) return `$${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
    return `$${value.toFixed(value % 1 === 0 ? 0 : 2)}`;
  }
  if (unit) return `${value}${unit}`;
  return String(value);
}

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
  const yMax = niceChartMax(maxValue);
  const yTicks = buildYAxisTicks(maxValue);

  if (data.length === 0 || maxValue <= 0) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900">
          {title}
        </h3>
        <div className="mt-6 flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/80 text-sm text-slate-500">
          {emptyMessage}
        </div>
      </div>
    );
  }

  const width = 640;
  const height = 260;
  const padLeft = 52;
  const padRight = 16;
  const padTop = 12;
  const padBottom = 44;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const barGap = 16;
  const barWidth = Math.min(
    56,
    (chartW - barGap * (data.length - 1)) / Math.max(data.length, 1),
  );
  const groupWidth = chartW / data.length;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900">
        {title}
      </h3>
      <div className="mt-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-64 w-full" role="img" aria-label={title}>
          {yTicks.map((tick) => {
            const y = padTop + chartH - (tick / yMax) * chartH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="rgb(226 232 240)"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[11px]"
                >
                  {formatValue(tick)}
                </text>
              </g>
            );
          })}

          {data.map((point, index) => {
            const barHeight = Math.max(4, (point.value / yMax) * chartH);
            const x = padLeft + index * groupWidth + (groupWidth - barWidth) / 2;
            const y = padTop + chartH - barHeight;
            const labelX = padLeft + index * groupWidth + groupWidth / 2;

            return (
              <g key={`${point.label}-${index}`}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="4"
                  fill="rgb(5 150 105)"
                  className="transition-opacity hover:opacity-85"
                >
                  <title>{`${point.label}: ${formatValue(point.value)}`}</title>
                </rect>
                <text
                  x={labelX}
                  y={height - 14}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-medium"
                >
                  {point.label.length > 10 ? `${point.label.slice(0, 9)}…` : point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function DonationTrendChart({ data }: DonationTrendChartProps) {
  const points = [...data].reverse().slice(-6);
  const maxAmount = Math.max(...points.map((p) => p.totalAmount), 1);

  if (points.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 text-sm text-slate-500">
        No donation data yet
      </div>
    );
  }

  const width = 560;
  const height = 180;
  const padX = 8;
  const padY = 16;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const coords = points.map((point, index) => {
    const x = padX + (index / Math.max(points.length - 1, 1)) * chartW;
    const y = padY + chartH - (point.totalAmount / maxAmount) * chartH;
    return { x, y, point };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1]?.x ?? padX} ${padY + chartH} L ${coords[0]?.x ?? padX} ${padY + chartH} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" aria-hidden>
        <defs>
          <linearGradient id="donation-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(16 185 129 / 0.25)" />
            <stop offset="100%" stopColor="rgb(16 185 129 / 0.02)" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={width - padX}
            y1={padY + chartH * ratio}
            y2={padY + chartH * ratio}
            stroke="rgb(226 232 240)"
            strokeWidth="1"
          />
        ))}
        <path d={areaPath} fill="url(#donation-area)" />
        <path d={linePath} fill="none" stroke="rgb(5 150 105)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map(({ x, y, point }) => (
          <g key={point.monthKey}>
            <circle cx={x} cy={y} r="5" fill="white" stroke="rgb(5 150 105)" strokeWidth="2" />
          </g>
        ))}
      </svg>
      <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-400">
        {points.map((point) => (
          <span key={point.monthKey}>{formatMonthLabel(point.monthKey)}</span>
        ))}
      </div>
    </div>
  );
}

export function MiniDonationBars({ data }: DonationTrendChartProps) {
  const points = [...data].slice(0, 14).reverse();
  const maxCount = Math.max(...points.map((p) => p.donationCount), 1);

  if (points.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-xs text-slate-500">
        No data
      </div>
    );
  }

  return (
    <div className="flex h-32 items-end gap-1.5">
      {points.map((point, index) => {
        const height = Math.max(12, (point.donationCount / maxCount) * 100);
        const shaded = index % 3 === 0;
        return (
          <div
            key={point.monthKey}
            className="flex-1 rounded-t-md transition hover:opacity-80"
            style={{ height: `${height}%` }}
            title={`${point.monthKey}: ${point.donationCount} donations`}
          >
            <div
              className={`h-full w-full rounded-t-md ${
                shaded ? "bg-emerald-600" : "bg-emerald-200"
              }`}
            />
          </div>
        );
      })}
    </div>
  );
}
