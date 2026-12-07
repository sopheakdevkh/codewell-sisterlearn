"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminOverview } from "@/components/admin/admin-overview";
import { AdminLessonsPanel, type LessonEditorState } from "@/components/admin/admin-lessons-panel";
import { AdminSubjectsPanel } from "@/components/admin/admin-subjects-panel";
import { AdminStudentProgressPanel } from "@/components/admin/admin-student-progress-panel";
import type { AdminPanel } from "@/components/admin/admin-sidebar";
import {
  AdminCard,
  AdminPanelSection,
  AdminSectionHeader,
  AdminStatusBadge,
  AdminTableShell,
  adminGhostActionClass,
} from "@/components/admin/admin-ui";
import { MemberMessagingPanel } from "@/components/admin/member-messaging-panel";
import { DashboardProfileSection } from "@/components/dashboard-profile-section";
import { buildAdminSearchResults } from "@/lib/admin-search";
import { runBottomSheetEnter } from "@/lib/bottom-sheet";
import type { ActionFlashHandler } from "@/lib/action-flash";
import type {
  AdminLessonDTO,
  StudentProgressRowDTO,
  SubjectDTO,
} from "@/lib/video-learning-db";

type StudentOption = {
  id: number;
  name: string;
  email: string;
  profileImage?: string | null;
};

type StudentManagementRow = {
  id: number;
  name: string;
  email: string;
  major: string | null;
  profileImage: string | null;
  status: "PENDING" | "APPROVED" | "DISABLED";
  createdAt: string;
};

type AdminWorkspaceProps = {
  adminName: string;
  adminEmail: string;
  adminMajor: string | null;
  adminProfileImage: string | null;
  subjects: SubjectDTO[];
  lessons: AdminLessonDTO[];
  studentProgress: StudentProgressRowDTO[];
  studentManagementList: StudentManagementRow[];
  approvedStudents: StudentOption[];
};

const STUDENT_STATUS_SORT: Record<StudentManagementRow["status"], number> = {
  PENDING: 0,
  DISABLED: 1,
  APPROVED: 2,
};

export function AdminWorkspace({
  adminName,
  adminEmail,
  adminMajor,
  adminProfileImage,
  subjects: initialSubjects,
  lessons: initialLessons,
  studentProgress: initialProgress,
  studentManagementList: initialStudentManagementList,
  approvedStudents,
}: AdminWorkspaceProps) {
  const [activePanel, setActivePanel] = useState<AdminPanel>("overview");
  const [adminDisplayName, setAdminDisplayName] = useState(adminName);
  const [adminDisplayProfileImage, setAdminDisplayProfileImage] = useState(adminProfileImage);
  const [searchQuery, setSearchQuery] = useState("");
  const [subjects, setSubjects] = useState<SubjectDTO[]>(initialSubjects);
  const [lessons, setLessons] = useState<AdminLessonDTO[]>(initialLessons);
  const [studentProgress, setStudentProgress] = useState<StudentProgressRowDTO[]>(initialProgress);
  const [students, setStudents] = useState<StudentManagementRow[]>(initialStudentManagementList);

  const [lessonEditor, setLessonEditor] = useState<LessonEditorState>(null);
  const [studentBusyId, setStudentBusyId] = useState<number | null>(null);
  const [deleteSheetStudentId, setDeleteSheetStudentId] = useState<number | null>(null);
  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [deleteSheetEntered, setDeleteSheetEntered] = useState(false);
  const [deleteSheetError, setDeleteSheetError] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

  const refreshLearningData = useCallback(async () => {
    const res = await fetch("/api/admin/lessons", { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as {
      subjects: SubjectDTO[];
      lessons: AdminLessonDTO[];
      studentProgress: StudentProgressRowDTO[];
    };
    setSubjects(data.subjects);
    setLessons(data.lessons);
    setStudentProgress(data.studentProgress);
  }, []);

  useEffect(() => {
    if (!deleteSheetOpen) {
      return;
    }
    return runBottomSheetEnter(() => setDeleteSheetEntered(true));
  }, [deleteSheetOpen]);

  const closeDeleteSheet = () => {
    setDeleteSheetEntered(false);
    setDeleteSheetOpen(false);
  };

  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) => {
        const rank = STUDENT_STATUS_SORT[a.status] - STUDENT_STATUS_SORT[b.status];
        if (rank !== 0) return rank;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [students],
  );

  const pendingStudentCount = useMemo(
    () => students.filter((s) => s.status === "PENDING").length,
    [students],
  );

  const manualRequestCount = useMemo(
    () =>
      studentProgress.filter(
        (p) =>
          p.manualCompletionRequested &&
          !p.manualCompletionApproved &&
          p.status !== "COMPLETED",
      ).length,
    [studentProgress],
  );

  const searchResults = useMemo(
    () => buildAdminSearchResults(searchQuery, students, lessons),
    [searchQuery, students, lessons],
  );

  const handleApproveManualCompletion = async (studentId: number, lessonId: number) => {
    setMessage("");
    setError("");
    const res = await fetch("/api/admin/learning-progress", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, lessonId, action: "approve_manual" }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error || "Could not approve manual completion.");
      return;
    }
    setMessage("Manual completion approved.");
    await refreshLearningData();
  };

  const handleApproveStudent = async (userId: number) => {
    setStudentBusyId(userId);
    try {
      const res = await fetch("/api/admin/approve-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        setError("Could not approve student.");
        return;
      }
      setStudents((prev) =>
        prev.map((s) => (s.id === userId ? { ...s, status: "APPROVED" } : s)),
      );
      setMessage("Student account approved.");
    } finally {
      setStudentBusyId(null);
    }
  };

  const handleDisableStudent = async (userId: number) => {
    setStudentBusyId(userId);
    try {
      const res = await fetch("/api/admin/disable-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, disabled: true }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Could not disable student.");
        return;
      }
      setStudents((prev) =>
        prev.map((s) => (s.id === userId ? { ...s, status: "DISABLED" } : s)),
      );
      setMessage("Student account disabled.");
    } finally {
      setStudentBusyId(null);
    }
  };

  const handleEnableStudent = async (userId: number) => {
    setStudentBusyId(userId);
    try {
      const res = await fetch("/api/admin/disable-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, disabled: false }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Could not enable student.");
        return;
      }
      setStudents((prev) =>
        prev.map((s) => (s.id === userId ? { ...s, status: "APPROVED" } : s)),
      );
      setMessage("Student account enabled.");
    } finally {
      setStudentBusyId(null);
    }
  };

  const confirmStudentDelete = async () => {
    if (!deleteSheetStudentId) return;
    setStudentBusyId(deleteSheetStudentId);
    setDeleteSheetError("");
    try {
      const res = await fetch("/api/admin/delete-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: deleteSheetStudentId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteSheetError(data?.error || "Could not delete student.");
        return;
      }
      setStudents((prev) => prev.filter((s) => s.id !== deleteSheetStudentId));
      closeDeleteSheet();
      setDeleteSheetStudentId(null);
      setMessage("Student account deleted.");
    } finally {
      setStudentBusyId(null);
    }
  };

  const deleteTarget =
    deleteSheetStudentId !== null
      ? students.find((s) => s.id === deleteSheetStudentId) ?? null
      : null;

  return (
    <AdminLayout
      adminName={adminDisplayName}
      adminProfileImage={adminDisplayProfileImage}
      activePanel={activePanel}
      onPanelChange={setActivePanel}
      onCreateLessonShortcut={() => {
        setActivePanel("lessons");
        setLessonEditor({ mode: "create", key: Date.now() });
      }}
      manualRequestCount={manualRequestCount}
      pendingStudentCount={pendingStudentCount}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      searchResults={searchResults}
      onSearchResultSelect={(result) => {
        setActivePanel(result.panel);
        if (result.lessonId) {
          setLessonEditor({ mode: "edit", lessonId: result.lessonId, key: Date.now() });
        }
      }}
      actionMessage={message}
      actionError={error}
      onDismissActionMessage={() => setMessage("")}
      onDismissActionError={() => setError("")}
    >
      <AdminPanelSection show={activePanel === "overview"}>
        <AdminOverview
          subjects={subjects}
          lessons={lessons}
          studentProgress={studentProgress}
          studentCount={approvedStudents.length}
          onApproveManualCompletion={handleApproveManualCompletion}
          onNavigate={setActivePanel}
          onCreateLesson={() => {
            setActivePanel("lessons");
            setLessonEditor({ mode: "create", key: Date.now() });
          }}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "lessons"}>
        <AdminLessonsPanel
          subjects={subjects}
          lessons={lessons}
          students={approvedStudents}
          editorState={lessonEditor}
          onOpenCreate={() => setLessonEditor({ mode: "create", key: Date.now() })}
          onOpenEdit={(lessonId) =>
            setLessonEditor({ mode: "edit", lessonId, key: Date.now() })
          }
          onCloseEditor={() => setLessonEditor(null)}
          onRefreshData={refreshLearningData}
          onGoToSubjects={() => setActivePanel("subjects")}
          onFlash={handleFlash}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "subjects"}>
        <AdminSubjectsPanel
          subjects={subjects}
          onRefreshData={refreshLearningData}
          onFlash={handleFlash}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "studentProgress"}>
        <AdminStudentProgressPanel
          students={approvedStudents}
          lessons={lessons}
          progressRows={studentProgress}
          onRefreshData={refreshLearningData}
          onFlash={handleFlash}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "memberManagement"}>
        <AdminCard>
          <AdminSectionHeader
            title="Grade 9 Student Accounts"
            description="Manage registered students, approve pending accounts, and control portal access."
          />
          <AdminTableShell>
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-slate-600">
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Grade / Class</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedStudents.length === 0 ? (
                  <tr>
                    <td className="px-4 py-10 text-center text-slate-500" colSpan={6}>
                      No students registered yet.
                    </td>
                  </tr>
                ) : (
                  sortedStudents.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-slate-100 bg-white/80 transition last:border-0 hover:bg-brand-50/40"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {row.profileImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={row.profileImage}
                              alt=""
                              className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover ring-2 ring-white"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sky-200/80 bg-sky-100 text-sm font-semibold text-slate-700">
                              {row.name.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <span className="font-medium text-slate-900">{row.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.email}</td>
                      <td className="px-4 py-3 text-slate-600">{row.major ?? "Grade 9"}</td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={row.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {new Date(row.createdAt).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {row.status === "PENDING" ? (
                            <button
                              type="button"
                              onClick={() => handleApproveStudent(row.id)}
                              disabled={studentBusyId === row.id}
                              className={`${adminGhostActionClass} border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100`}
                            >
                              Approve
                            </button>
                          ) : row.status === "DISABLED" ? (
                            <button
                              type="button"
                              onClick={() => handleEnableStudent(row.id)}
                              disabled={studentBusyId === row.id}
                              className={`${adminGhostActionClass} border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100`}
                            >
                              Enable
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleDisableStudent(row.id)}
                              disabled={studentBusyId === row.id}
                              className={`${adminGhostActionClass} border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100`}
                            >
                              Disable
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteSheetStudentId(row.id);
                              setDeleteSheetError("");
                              setDeleteSheetOpen(true);
                            }}
                            disabled={studentBusyId === row.id}
                            className={`${adminGhostActionClass} border-red-200 bg-red-50 text-red-800 hover:bg-red-100`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </AdminTableShell>
        </AdminCard>
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "memberMessaging"}>
        <MemberMessagingPanel
          memberUsers={approvedStudents.map((student) => ({
            id: student.id,
            name: student.name,
            email: student.email,
          }))}
        />
      </AdminPanelSection>

      <AdminPanelSection show={activePanel === "profile"}>
        <DashboardProfileSection
          key={`${adminDisplayName}:${adminMajor ?? ""}:${adminDisplayProfileImage ?? ""}`}
          initialName={adminDisplayName}
          initialEmail={adminEmail}
          initialMajor={adminMajor}
          initialProfileImage={adminDisplayProfileImage}
          embedded
          description="Update your display name, role title, and photo for the SisterLearn admin console."
          onProfileUpdated={(profile) => {
            setAdminDisplayName(profile.name);
            setAdminDisplayProfileImage(profile.profileImage);
          }}
          onActionFlash={handleActionFlash}
        />
      </AdminPanelSection>

      {deleteSheetOpen && deleteTarget ? (
        <div
          className="fixed inset-0 z-[100] flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
              deleteSheetEntered ? "opacity-100" : "opacity-0"
            }`}
            onClick={closeDeleteSheet}
            aria-label="Close"
          />
          <div
            className={`relative max-h-[min(90dvh,520px)] w-full overflow-y-auto rounded-t-[1.75rem] border border-slate-200 border-b-0 bg-white px-5 pb-8 pt-3 shadow-[0_-8px_40px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-out ${
              deleteSheetEntered ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-slate-200" />
            <h3 className="text-lg font-semibold text-slate-900">Delete student account?</h3>
            <p className="mt-1 text-sm text-slate-500">
              Students with learning progress or assignment submissions cannot be deleted—disable their account instead.
            </p>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">{deleteTarget.name}</p>
              <p className="text-xs text-slate-500">{deleteTarget.email}</p>
            </div>
            {deleteSheetError ? (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {deleteSheetError}
              </p>
            ) : null}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={studentBusyId !== null}
                onClick={confirmStudentDelete}
                className="rounded-bl-xl rounded-tr-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {studentBusyId !== null ? "Deleting…" : "Delete Student"}
              </button>
              <button
                type="button"
                onClick={closeDeleteSheet}
                className="rounded-bl-xl rounded-tr-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AdminLayout>
  );
}
