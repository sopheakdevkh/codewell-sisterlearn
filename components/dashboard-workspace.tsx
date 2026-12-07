"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { IconBookmark } from "@/components/admin/admin-icons";
import {
  AdminCard,
  AdminEmptyState,
  AdminPanelSection,
  AdminSectionHeader,
  AdminTableShell,
  LessonProgressBadge,
} from "@/components/admin/admin-ui";
import { Dropdown } from "@/components/ui/dropdown";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import type { DashboardPanel } from "@/components/dashboard/dashboard-sidebar";
import { StudentLessonViewer } from "@/components/dashboard/student-lesson-viewer";
import { DashboardProfileSection } from "@/components/dashboard-profile-section";
import { useLanguage } from "@/components/language-provider";
import type { ActionFlashHandler } from "@/lib/action-flash";
import { buildDashboardSearchResults } from "@/lib/dashboard-search";
import {
  mapServerNotifications,
  type DashboardNotification,
  type UserNotificationItem,
} from "@/lib/user-notifications";
import {
  formatDuration,
  pickLocalizedText,
  type ProgressStatusValue,
} from "@/lib/video-learning";
import type { StudentLessonDTO, SubjectDTO } from "@/lib/video-learning-db";

type DashboardWorkspaceProps = {
  user: {
    id: number;
    name: string;
    email: string;
    profileImage: string | null;
    major: string | null;
  };
  initialSubjects: SubjectDTO[];
  initialLessons: StudentLessonDTO[];
};

const DATA_SAVER_KEY = "kapov-data-saver";
const DATA_SAVER_EVENT = "kapov-data-saver-change";
const PROGRESS_QUEUE_KEY = "kapov-pending-progress-sync";

function readDataSaverPreference(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(DATA_SAVER_KEY);
    if (saved === "true") return true;
    if (saved === "false") return false;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    return Boolean(
      nav.connection?.saveData ||
        nav.connection?.effectiveType === "2g" ||
        nav.connection?.effectiveType === "slow-2g",
    );
  } catch {
    return false;
  }
}

function subscribeDataSaver(onStoreChange: () => void) {
  window.addEventListener(DATA_SAVER_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(DATA_SAVER_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

type QueuedProgressItem = {
  lessonId: number;
  watchedSeconds?: number;
  lastPositionSeconds?: number;
  trackingAvailable?: boolean;
};

export function DashboardWorkspace({
  user,
  initialSubjects,
  initialLessons,
}: DashboardWorkspaceProps) {
  const { locale, t } = useLanguage();
  const [activePanel, setActivePanel] = useState<DashboardPanel>("overview");
  const [subjects, setSubjects] = useState<SubjectDTO[]>(initialSubjects);
  const [lessons, setLessons] = useState<StudentLessonDTO[]>(initialLessons);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);

  const [filterSubjectId, setFilterSubjectId] = useState<string>("all");
  const [filterChapterId, setFilterChapterId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | ProgressStatusValue>("all");

  const dataSaver = useSyncExternalStore(
    subscribeDataSaver,
    readDataSaverPreference,
    () => false,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [serverNotifications, setServerNotifications] = useState<UserNotificationItem[]>([]);
  const [serverUnreadCount, setServerUnreadCount] = useState(0);

  const toggleDataSaver = () => {
    const next = !dataSaver;
    try {
      window.localStorage.setItem(DATA_SAVER_KEY, String(next));
      window.dispatchEvent(new Event(DATA_SAVER_EVENT));
    } catch {
      // ignore
    }
  };

  const handleFlash = (type: "success" | "error", text: string) => {
    if (type === "success") {
      setError("");
      setMessage(text);
    } else {
      setMessage("");
      setError(text);
    }
  };

  const handleActionFlash: ActionFlashHandler = (type, text) => {
    handleFlash(type, text);
  };

  const refreshLessons = useCallback(async () => {
    try {
      const res = await fetch("/api/lessons", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        subjects: SubjectDTO[];
        lessons: StudentLessonDTO[];
      };
      setSubjects(data.subjects);
      setLessons(data.lessons);
    } catch {
      // keep current state gracefully on slow/offline network
    }
  }, []);

  const refreshSingleLesson = useCallback(async (lessonId: number) => {
    try {
      const res = await fetch(`/api/lessons/${lessonId}`, { cache: "no-store" });
      if (!res.ok) return;
      const updated = (await res.json()) as StudentLessonDTO;
      setLessons((prev) => prev.map((l) => (l.id === lessonId ? updated : l)));
    } catch {
      // ignore
    }
  }, []);

  // Retry any offline/slow-network queued progress updates when back online
  useEffect(() => {
    const flushQueue = async () => {
      try {
        const raw = window.localStorage.getItem(PROGRESS_QUEUE_KEY);
        if (!raw) return;
        const queue = JSON.parse(raw) as Record<string, QueuedProgressItem>;
        const entries = Object.values(queue);
        if (entries.length === 0) return;

        for (const item of entries) {
          const res = await fetch(`/api/lessons/${item.lessonId}/progress`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
          });
          if (res.ok) {
            delete queue[String(item.lessonId)];
          }
        }
        window.localStorage.setItem(PROGRESS_QUEUE_KEY, JSON.stringify(queue));
        await refreshLessons();
      } catch {
        // retry later
      }
    };

    void flushQueue();
    window.addEventListener("online", flushQueue);
    return () => window.removeEventListener("online", flushQueue);
  }, [refreshLessons]);

  useEffect(() => {
    let cancelled = false;

    const refreshNotifications = async () => {
      try {
        const res = await fetch("/api/user-notifications");
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          notifications: UserNotificationItem[];
          unreadCount: number;
        };
        if (cancelled) return;
        setServerNotifications(data.notifications);
        setServerUnreadCount(data.unreadCount);
      } catch {
        // ignore polling errors
      }
    };

    void refreshNotifications();
    const intervalId = window.setInterval(refreshNotifications, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const notifications = useMemo(
    () => mapServerNotifications(serverNotifications),
    [serverNotifications],
  );

  const inProgressCount = useMemo(
    () => lessons.filter((l) => l.progress.status === "IN_PROGRESS").length,
    [lessons],
  );

  const bookmarkedLessons = useMemo(
    () => lessons.filter((l) => l.isBookmarked),
    [lessons],
  );

  const searchResults = useMemo(
    () => buildDashboardSearchResults(searchQuery, lessons),
    [searchQuery, lessons],
  );

  const filterChapters = useMemo(() => {
    if (filterSubjectId === "all") return [];
    return subjects.find((s) => String(s.id) === filterSubjectId)?.chapters ?? [];
  }, [subjects, filterSubjectId]);

  const filteredLessons = useMemo(() => {
    return lessons.filter((l) => {
      if (filterSubjectId !== "all" && l.subjectId !== Number(filterSubjectId)) return false;
      if (filterChapterId !== "all" && l.chapterId !== Number(filterChapterId)) return false;
      if (filterStatus !== "all" && l.progress.status !== filterStatus) return false;
      return true;
    });
  }, [lessons, filterSubjectId, filterChapterId, filterStatus]);

  const activeLesson = useMemo(
    () => (activeLessonId ? lessons.find((l) => l.id === activeLessonId) ?? null : null),
    [lessons, activeLessonId],
  );

  const handleOpenLesson = (lessonId: number) => {
    setActiveLessonId(lessonId);
    setActivePanel("lessons");
  };

  const handleSyncProgress = useCallback(
    async (
      lessonId: number,
      payload: {
        watchedSeconds?: number;
        lastPositionSeconds?: number;
        trackingAvailable?: boolean;
        manualCompletionRequested?: boolean;
        manualCompletionReason?: string;
      },
    ) => {
      // Optimistically update local UI immediately
      setLessons((prev) =>
        prev.map((l) => {
          if (l.id !== lessonId) return l;
          const nextWatched =
            typeof payload.watchedSeconds === "number"
              ? Math.max(l.progress.watchedSeconds, Math.min(l.durationSeconds, payload.watchedSeconds))
              : l.progress.watchedSeconds;
          const nextPos =
            typeof payload.lastPositionSeconds === "number"
              ? Math.max(0, Math.min(l.durationSeconds, payload.lastPositionSeconds))
              : l.progress.lastPositionSeconds;
          const nextPct =
            l.progress.status === "COMPLETED"
              ? 100
              : Math.min(100, Math.round((nextWatched / Math.max(1, l.durationSeconds)) * 1000) / 10);
          const nextTracking =
            typeof payload.trackingAvailable === "boolean"
              ? payload.trackingAvailable
              : l.progress.trackingAvailable;
          const nextStatus =
            l.progress.status === "COMPLETED"
              ? "COMPLETED"
              : nextWatched > 0 || nextPos > 0 || !nextTracking
                ? "IN_PROGRESS"
                : "NOT_STARTED";
          return {
            ...l,
            progress: {
              ...l.progress,
              status: nextStatus,
              watchedSeconds: nextWatched,
              lastPositionSeconds: nextPos,
              completionPercentage: nextPct,
              trackingAvailable: nextTracking,
              manualCompletionRequested:
                payload.manualCompletionRequested ?? l.progress.manualCompletionRequested,
              manualCompletionReason:
                payload.manualCompletionReason ?? l.progress.manualCompletionReason,
              lastWatchedAt: new Date().toISOString(),
            },
          };
        }),
      );

      try {
        const res = await fetch(`/api/lessons/${lessonId}/progress`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error("Sync failed");
        }
      } catch {
        // Queue for retry on slow/offline mobile network
        try {
          const raw = window.localStorage.getItem(PROGRESS_QUEUE_KEY);
          const queue = raw ? (JSON.parse(raw) as Record<string, QueuedProgressItem>) : {};
          queue[String(lessonId)] = {
            lessonId,
            watchedSeconds: payload.watchedSeconds,
            lastPositionSeconds: payload.lastPositionSeconds,
            trackingAvailable: payload.trackingAvailable,
          };
          window.localStorage.setItem(PROGRESS_QUEUE_KEY, JSON.stringify(queue));
        } catch {
          // ignore storage quota errors
        }
      }
    },
    [],
  );

  const handleCompleteLesson = async (lessonId: number) => {
    const target = lessons.find((l) => l.id === lessonId);
    const res = await fetch(`/api/lessons/${lessonId}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        watchedSeconds: target?.progress.watchedSeconds,
        lastPositionSeconds: target?.progress.lastPositionSeconds,
        trackingAvailable: target?.progress.trackingAvailable,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      handleFlash("error", data?.error || "Could not complete lesson.");
      return;
    }

    handleFlash("success", "Lesson marked as completed! Assignments are now unlocked.");
    await refreshSingleLesson(lessonId);
  };

  const handleToggleBookmark = async (lessonId: number) => {
    const res = await fetch(`/api/lessons/${lessonId}/bookmark`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      handleFlash("error", data?.error || "Could not update bookmark.");
      return;
    }
    setLessons((prev) =>
      prev.map((l) => (l.id === lessonId ? { ...l, isBookmarked: Boolean(data.isBookmarked) } : l)),
    );
  };

  const handleNotificationsOpened = async () => {
    if (serverUnreadCount === 0) return;
    setServerUnreadCount(0);
    setServerNotifications((prev) =>
      prev.map((n) => (n.readAt ? n : { ...n, readAt: new Date().toISOString() })),
    );
    await fetch("/api/user-notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    }).catch(() => {});
  };

  const handleNotificationSelect = (notification: DashboardNotification) => {
    setActivePanel(notification.panel);
  };

  const handleNotificationToggleRead = async (notification: DashboardNotification) => {
    if (!notification.serverId) return;
    const markRead = Boolean(notification.isUnread);
    await fetch("/api/user-notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: notification.serverId, read: markRead }),
    }).catch(() => {});
    setServerNotifications((prev) =>
      prev.map((n) =>
        n.id === notification.serverId
          ? { ...n, readAt: markRead ? new Date().toISOString() : null }
          : n,
      ),
    );
    setServerUnreadCount((prev) => Math.max(0, prev + (markRead ? -1 : 1)));
  };

  const renderLessonCard = (lesson: StudentLessonDTO) => (
    <article
      key={lesson.id}
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      {!dataSaver ? (
        <button
          type="button"
          onClick={() => handleOpenLesson(lesson.id)}
          className="relative aspect-video w-full overflow-hidden bg-slate-900 text-left"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lesson.thumbnailUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
          />
          <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white">
            {formatDuration(lesson.durationSeconds)}
          </span>
        </button>
      ) : null}

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-brand-700">
            {pickLocalizedText(lesson.subjectTitleEn, lesson.subjectTitleKm, locale)} ·{" "}
            {pickLocalizedText(lesson.chapterTitleEn, lesson.chapterTitleKm, locale)}
          </span>
          <button
            type="button"
            onClick={() => handleToggleBookmark(lesson.id)}
            aria-label={lesson.isBookmarked ? "Remove bookmark" : "Bookmark lesson"}
            className={`shrink-0 rounded-lg p-1 transition ${
              lesson.isBookmarked
                ? "text-amber-500 hover:bg-amber-50"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            }`}
          >
            <IconBookmark className="h-4 w-4" filled={lesson.isBookmarked} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleOpenLesson(lesson.id)}
          className="mt-1.5 text-left"
        >
          <h3 className="line-clamp-2 font-semibold text-slate-900 hover:text-brand-700">
            {pickLocalizedText(lesson.titleEn, lesson.titleKm, locale)}
          </h3>
        </button>

        <div className="mt-auto pt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <LessonProgressBadge
              status={lesson.progress.status}
              label={t.student.status[lesson.progress.status]}
            />
            <span className="text-xs font-semibold text-slate-600">
              {lesson.progress.completionPercentage.toFixed(0)}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-600"
              style={{ width: `${Math.min(100, lesson.progress.completionPercentage)}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>{formatDuration(lesson.durationSeconds)}</span>
            <span>
              {lesson.materials.length} materials · {lesson.assignments.length} assignments
            </span>
          </div>
        </div>
      </div>
    </article>
  );

  return (
    <DashboardLayout
      userName={user.name}
      profileImage={user.profileImage}
      activePanel={activePanel}
      onPanelChange={(panel) => {
        setActivePanel(panel);
        if (panel !== "lessons") {
          setActiveLessonId(null);
        }
      }}
      inProgressCount={inProgressCount}
      bookmarkCount={bookmarkedLessons.length}
      dataSaver={dataSaver}
      onToggleDataSaver={toggleDataSaver}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      searchResults={searchResults}
      onSearchResultSelect={(result) => {
        if (result.lessonId) {
          handleOpenLesson(result.lessonId);
        } else {
          setActivePanel(result.panel);
        }
      }}
      notifications={notifications}
      unreadNotificationCount={serverUnreadCount}
      onNotificationsOpened={handleNotificationsOpened}
      onNotificationSelect={handleNotificationSelect}
      onNotificationToggleRead={handleNotificationToggleRead}
      actionMessage={message}
      actionError={error}
      onDismissActionMessage={() => setMessage("")}
      onDismissActionError={() => setError("")}
    >
      <AdminPanelSection show={activePanel === "overview"}>
        <DashboardOverview
          subjects={subjects}
          lessons={lessons}
          dataSaver={dataSaver}
          onOpenLesson={handleOpenLesson}
          onNavigate={(panel) => {
            setActiveLessonId(null);
            setActivePanel(panel);
          }}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "lessons"}>
        {activeLesson ? (
          <StudentLessonViewer
            lesson={activeLesson}
            dataSaver={dataSaver}
            onBack={() => setActiveLessonId(null)}
            onSelectLesson={(lessonId) => setActiveLessonId(lessonId)}
            onSyncProgress={handleSyncProgress}
            onCompleteLesson={handleCompleteLesson}
            onToggleBookmark={handleToggleBookmark}
            onRefreshLesson={refreshSingleLesson}
            onFlash={handleFlash}
          />
        ) : (
          <AdminCard>
            <AdminSectionHeader
              title={t.student.nav.lessons}
              description="Browse Grade 9 YouTube lessons organized by subject, chapter, and completion status."
            />

            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <Dropdown
                aria-label={t.student.filters.allSubjects}
                value={filterSubjectId}
                onChange={(next) => {
                  setFilterSubjectId(next);
                  setFilterChapterId("all");
                }}
                options={[
                  { value: "all", label: t.student.filters.allSubjects },
                  ...subjects.map((s) => ({
                    value: String(s.id),
                    label: pickLocalizedText(s.titleEn, s.titleKm, locale),
                  })),
                ]}
              />

              <Dropdown
                aria-label={t.student.filters.allChapters}
                value={filterChapterId}
                onChange={setFilterChapterId}
                disabled={filterSubjectId === "all"}
                options={[
                  { value: "all", label: t.student.filters.allChapters },
                  ...filterChapters.map((c) => ({
                    value: String(c.id),
                    label: pickLocalizedText(c.titleEn, c.titleKm, locale),
                  })),
                ]}
              />

              <Dropdown<"all" | ProgressStatusValue>
                aria-label={t.student.filters.allStatuses}
                value={filterStatus}
                onChange={setFilterStatus}
                options={[
                  { value: "all", label: t.student.filters.allStatuses },
                  { value: "NOT_STARTED", label: t.student.status.NOT_STARTED },
                  { value: "IN_PROGRESS", label: t.student.status.IN_PROGRESS },
                  { value: "COMPLETED", label: t.student.status.COMPLETED },
                ]}
              />
            </div>

            {filteredLessons.length === 0 ? (
              <AdminEmptyState message="No video lessons match your current filters." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredLessons.map(renderLessonCard)}
              </div>
            )}
          </AdminCard>
        )}
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "bookmarks"}>
        <AdminCard>
          <AdminSectionHeader
            title={t.student.nav.bookmarks}
            description="Quick access to your favorite saved Grade 9 video lessons."
          />
          {bookmarkedLessons.length === 0 ? (
            <AdminEmptyState message="No bookmarked lessons yet. Tap the bookmark icon on any lesson to save it here." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {bookmarkedLessons.map(renderLessonCard)}
            </div>
          )}
        </AdminCard>
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "progress"}>
        <AdminCard>
          <AdminSectionHeader
            title={t.student.nav.progress}
            description="Your watched duration, saved resume position, and completion status per lesson."
          />
          <AdminTableShell>
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-slate-600">
                  <th className="px-4 py-3 font-semibold">Lesson</th>
                  <th className="px-4 py-3 font-semibold">Subject / Chapter</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Watched</th>
                  <th className="px-4 py-3 font-semibold">Completion</th>
                </tr>
              </thead>
              <tbody>
                {lessons.length === 0 ? (
                  <tr>
                    <td className="px-4 py-10 text-center text-slate-500" colSpan={5}>
                      No lessons assigned yet.
                    </td>
                  </tr>
                ) : (
                  lessons.map((lesson) => (
                    <tr
                      key={lesson.id}
                      className="border-b border-slate-100 bg-white/80 transition last:border-0 hover:bg-brand-50/40"
                    >
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleOpenLesson(lesson.id)}
                          className="text-left font-semibold text-slate-900 hover:text-brand-700"
                        >
                          {pickLocalizedText(lesson.titleEn, lesson.titleKm, locale)}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {pickLocalizedText(lesson.subjectTitleEn, lesson.subjectTitleKm, locale)} ·{" "}
                        {pickLocalizedText(lesson.chapterTitleEn, lesson.chapterTitleKm, locale)}
                      </td>
                      <td className="px-4 py-3">
                        <LessonProgressBadge
                          status={lesson.progress.status}
                          label={t.student.status[lesson.progress.status]}
                        />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatDuration(lesson.progress.watchedSeconds)} /{" "}
                        {formatDuration(lesson.durationSeconds)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-brand-700">
                        {lesson.progress.completionPercentage.toFixed(0)}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </AdminTableShell>
        </AdminCard>
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "profile"}>
        <DashboardProfileSection
          initialName={user.name}
          initialEmail={user.email}
          initialMajor={user.major}
          initialProfileImage={user.profileImage}
          embedded
          description="Update your student profile name, class/track, and photo."
          onActionFlash={handleActionFlash}
        />
      </AdminPanelSection>
    </DashboardLayout>
  );
}
