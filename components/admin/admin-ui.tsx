import type { ReactNode } from "react";
import {
  IconClock,
  IconStack,
  IconTrending,
  IconVideo,
} from "@/components/admin/admin-icons";
import type { ProgressStatusValue } from "@/lib/video-learning";

export const adminInputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

export const adminTextareaClass = `${adminInputClass} min-h-[6rem] resize-y`;

export const adminPrimaryBtnClass =
  "inline-flex items-center justify-center rounded-bl-xl rounded-tr-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 hover:shadow-brand-600/30 disabled:cursor-not-allowed disabled:opacity-60";

export const adminSecondaryBtnClass =
  "inline-flex items-center justify-center rounded-bl-xl rounded-tr-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";

export const adminGhostActionClass =
  "rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

type AdminCardProps = {
  children: ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
};

export function AdminCard({ children, className = "", padding = "md" }: AdminCardProps) {
  const paddingClass =
    padding === "sm" ? "p-4" : padding === "lg" ? "p-7" : "p-6";

  return (
    <article
      className={`rounded-[1.25rem] border border-slate-200/70 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)] ${paddingClass} ${className}`.trim()}
    >
      {children}
    </article>
  );
}

type AdminSectionHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function AdminSectionHeader({ title, description, action }: AdminSectionHeaderProps) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900">
          {title}
        </h2>
        {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

type AdminStatCardProps = {
  label: string;
  value: string | number;
  hint: string;
  variant?: "brand" | "amber" | "sky" | "slate";
};

const statVariants = {
  brand: {
    card: "border-brand-200/80 bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-lg shadow-brand-500/25",
    label: "text-brand-100",
    hint: "text-brand-100/90",
    icon: "bg-white/15 text-white",
  },
  amber: {
    card: "border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50 text-slate-900",
    label: "text-amber-700",
    hint: "text-slate-500",
    icon: "bg-amber-100 text-amber-700",
  },
  sky: {
    card: "border-sky-200/80 bg-gradient-to-br from-sky-50 to-white text-slate-900",
    label: "text-sky-700",
    hint: "text-slate-500",
    icon: "bg-sky-100 text-sky-700",
  },
  slate: {
    card: "border-slate-200/80 bg-gradient-to-br from-white to-slate-50 text-slate-900",
    label: "text-slate-500",
    hint: "text-slate-500",
    icon: "bg-slate-100 text-slate-600",
  },
} as const;

const statIconComponents = {
  brand: IconVideo,
  amber: IconClock,
  sky: IconStack,
  slate: IconTrending,
} as const;

export function AdminStatCard({
  label,
  value,
  hint,
  variant = "slate",
}: AdminStatCardProps) {
  const styles = statVariants[variant];
  const StatIcon = statIconComponents[variant];

  return (
    <article
      className={`group relative overflow-hidden rounded-[1.35rem] border p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:rounded-bl-[2rem] sm:rounded-tr-2xl sm:p-5 ${styles.card}`}
    >
      <div
        className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-2xl sm:right-4 sm:top-4 sm:h-10 sm:w-10 sm:rounded-bl-xl sm:rounded-tr-lg ${styles.icon}`}
        aria-hidden
      >
        <StatIcon className="h-4 w-4 sm:h-5 sm:w-5" />
      </div>
      <p className={`pr-10 text-xs font-medium sm:text-sm ${styles.label}`}>{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p>
      <p className={`mt-2 text-[11px] leading-snug sm:text-xs ${styles.hint}`}>{hint}</p>
    </article>
  );
}

type AdminPanelProps = {
  show: boolean;
  children: ReactNode;
  className?: string;
};

export function AdminPanelSection({ show, children, className = "" }: AdminPanelProps) {
  if (!show) return null;

  return (
    <div className={`admin-panel-in space-y-6 ${className}`.trim()}>{children}</div>
  );
}

type AdminStatusBadgeProps = {
  status: "PENDING" | "APPROVED" | "DISABLED";
};

export function AdminStatusBadge({ status }: AdminStatusBadgeProps) {
  const styles =
    status === "PENDING"
      ? "bg-amber-100 text-amber-800 ring-amber-200/60"
      : status === "DISABLED"
        ? "bg-slate-200 text-slate-700 ring-slate-300/60"
        : "bg-emerald-100 text-emerald-800 ring-emerald-200/60";

  const label =
    status === "PENDING" ? "Pending" : status === "DISABLED" ? "Disabled" : "Approved";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${styles}`}
    >
      {label}
    </span>
  );
}

type LessonProgressBadgeProps = {
  status: ProgressStatusValue;
  label?: string;
};

export function LessonProgressBadge({ status, label }: LessonProgressBadgeProps) {
  const styles =
    status === "COMPLETED"
      ? "bg-emerald-100 text-emerald-800 ring-emerald-200/70"
      : status === "IN_PROGRESS"
        ? "bg-amber-100 text-amber-800 ring-amber-200/70"
        : "bg-slate-100 text-slate-700 ring-slate-200/80";

  const text =
    label ??
    (status === "COMPLETED"
      ? "Completed"
      : status === "IN_PROGRESS"
        ? "In Progress"
        : "Not Started");

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${styles}`}
    >
      {text}
    </span>
  );
}

export function AdminTableShell({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-[1rem] border border-slate-200/70 bg-white">
      {children}
    </div>
  );
}

export function AdminEmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-12 text-center">
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}
