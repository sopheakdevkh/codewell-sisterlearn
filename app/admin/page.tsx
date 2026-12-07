import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminWorkspace } from "@/components/admin-workspace";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAdminVideoLearningWorkspaceData } from "@/lib/video-learning-db";

export default async function AdminPage() {
  const token = (await cookies()).get("token")?.value;

  if (!token) {
    redirect("/");
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    redirect("/");
  }

  if (payload.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [adminUser, studentListRaw, learningData] = await Promise.all([
    prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, name: true, email: true, major: true, profileImage: true },
    }),
    prisma.user.findMany({
      where: { role: "MEMBER" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        major: true,
        profileImage: true,
        status: true,
        createdAt: true,
      },
    }),
    getAdminVideoLearningWorkspaceData(),
  ]);

  const approvedStudents = studentListRaw
    .filter((s) => s.status === "APPROVED")
    .map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      profileImage: s.profileImage,
    }));

  return (
    <AdminWorkspace
      adminName={adminUser?.name ?? "Admin"}
      adminEmail={adminUser?.email ?? ""}
      adminMajor={adminUser?.major ?? null}
      adminProfileImage={adminUser?.profileImage ?? null}
      subjects={learningData.subjects}
      lessons={learningData.lessons}
      studentProgress={learningData.studentProgress}
      studentManagementList={studentListRaw.map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        major: s.major,
        profileImage: s.profileImage,
        status: s.status,
        createdAt: s.createdAt.toISOString(),
      }))}
      approvedStudents={approvedStudents}
    />
  );
}
