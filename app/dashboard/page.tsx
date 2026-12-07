import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthPayload, verifyToken } from "@/lib/auth";
import { DashboardWorkspace } from "@/components/dashboard-workspace";
import { prisma } from "@/lib/prisma";
import { getStudentVideoLearningData } from "@/lib/video-learning-db";

export default async function DashboardPage() {
  const token = (await cookies()).get("token")?.value;

  if (!token) {
    redirect("/");
  }

  let payload: AuthPayload;
  try {
    payload = verifyToken(token);
  } catch {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
    select: {
      id: true,
      name: true,
      email: true,
      profileImage: true,
      major: true,
      status: true,
    },
  });

  if (!user || user.status !== "APPROVED") {
    redirect("/");
  }

  const learningData = await getStudentVideoLearningData(user.id);

  return (
    <main className="h-screen w-full max-w-full overflow-hidden bg-canvas">
      <DashboardWorkspace
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          profileImage: user.profileImage,
          major: user.major,
        }}
        initialSubjects={learningData.subjects}
        initialLessons={learningData.lessons}
      />
    </main>
  );
}
