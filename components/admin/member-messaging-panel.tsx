"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AdminCard,
  AdminSectionHeader,
  adminInputClass,
  adminPrimaryBtnClass,
  adminTextareaClass,
} from "@/components/admin/admin-ui";
import { Dropdown } from "@/components/ui/dropdown";
import { FlashBanner } from "@/components/flash-banner";
import type { UserNotificationItem, UserNotificationKind } from "@/lib/user-notifications";

type MemberOption = {
  id: number;
  name: string;
  email: string;
};

type MemberMessagingPanelProps = {
  memberUsers: MemberOption[];
};

function formatWhen(value: string) {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function MemberMessagingPanel({ memberUsers }: MemberMessagingPanelProps) {
  const [recipientType, setRecipientType] = useState<"all" | "single">("all");
  const [selectedUserId, setSelectedUserId] = useState(
    memberUsers.length > 0 ? String(memberUsers[0].id) : "",
  );
  const [kind, setKind] = useState<UserNotificationKind>("news");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [history, setHistory] = useState<UserNotificationItem[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const sortedMembers = useMemo(
    () => [...memberUsers].sort((a, b) => a.name.localeCompare(b.name)),
    [memberUsers],
  );

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/admin/user-notifications");
      if (!res.ok) {
        setHistory([]);
        return;
      }
      const data = (await res.json()) as UserNotificationItem[];
      setHistory(data);
    } catch {
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/user-notifications")
      .then((res) => (res.ok ? (res.json() as Promise<UserNotificationItem[]>) : []))
      .then((data) => {
        if (active) setHistory(data);
      })
      .catch(() => {
        if (active) setHistory([]);
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSend = async () => {
    setSending(true);
    setError("");
    setMessage("");

    const res = await fetch("/api/admin/user-notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipientType,
        userId: recipientType === "single" ? Number(selectedUserId) : undefined,
        kind,
        title,
        body,
      }),
    });

    setSending(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? "Could not send message.");
      return;
    }

    const data = (await res.json()) as { sentCount: number };
    setTitle("");
    setBody("");
    setMessage(
      recipientType === "all"
        ? `Message sent to ${data.sentCount} member${data.sentCount === 1 ? "" : "s"}.`
        : "Message sent to the selected member.",
    );
    void loadHistory();
  };

  return (
    <AdminCard padding="lg" className="!p-4 sm:!p-6 lg:!p-7">
      <AdminSectionHeader
        title="Student Messages"
        description="Send announcements or personal messages to one student or all approved Grade 9 students."
      />

      {message ? (
        <FlashBanner variant="success" onDismiss={() => setMessage("")} className="mb-4 rounded-xl">
          {message}
        </FlashBanner>
      ) : null}
      {error ? (
        <FlashBanner variant="error" onDismiss={() => setError("")} className="mb-4 rounded-xl">
          {error}
        </FlashBanner>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Compose message</h3>

          <div className="mt-4 grid gap-4">
            <label className="grid gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Send to
              </span>
              <Dropdown<"all" | "single">
                value={recipientType}
                onChange={setRecipientType}
                options={[
                  { value: "all", label: "All approved members" },
                  { value: "single", label: "Single member" },
                ]}
              />
            </label>

            {recipientType === "single" ? (
              <label className="grid gap-1.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Member
                </span>
                <Dropdown
                  value={selectedUserId}
                  onChange={setSelectedUserId}
                  placeholder="Select member"
                  searchable
                  searchPlaceholder="Search name or email…"
                  emptyMessage="No matching members"
                  options={sortedMembers.map((member) => ({
                    value: String(member.id),
                    label: member.name,
                    description: member.email,
                  }))}
                />
              </label>
            ) : null}

            <label className="grid gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Type
              </span>
              <Dropdown<UserNotificationKind>
                value={kind}
                onChange={setKind}
                options={[
                  { value: "news", label: "News / announcement" },
                  { value: "message", label: "Personal message" },
                ]}
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Title
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Monthly alumni update"
                className={adminInputClass}
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Message
              </span>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={6}
                placeholder="Write your message or news here…"
                className={adminTextareaClass}
              />
            </label>

            <button
              type="button"
              onClick={handleSend}
              disabled={
                sending ||
                !title.trim() ||
                !body.trim() ||
                (recipientType === "single" && !selectedUserId)
              }
              className={`${adminPrimaryBtnClass} w-full sm:w-auto`}
            >
              {sending ? "Sending…" : recipientType === "all" ? "Send to all members" : "Send message"}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Recent sent</h3>

          {loadingHistory ? (
            <p className="mt-4 text-sm text-slate-500">Loading history…</p>
          ) : history.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No messages sent yet.</p>
          ) : (
            <ul className="mt-4 max-h-[32rem] space-y-3 overflow-y-auto">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                      {item.kind}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.body}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    To {item.recipientName ?? "member"} · {formatWhen(item.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminCard>
  );
}
