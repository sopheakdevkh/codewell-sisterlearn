import { requireStudentOrAdminUser } from "@/lib/auth-server";
import { getStudentVideoLearningData } from "@/lib/video-learning-db";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, context: RouteContext) {
  const auth = await requireStudentOrAdminUser(req);
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const lessonId = Number(id);
  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return Response.json({ error: "Invalid lesson ID" }, { status: 400 });
  }

  const data = await getStudentVideoLearningData(auth.user.id);
  const lesson = data.lessons.find((l) => l.id === lessonId);
  if (!lesson) {
    return Response.json(
      { error: "Lesson not found or not assigned to your account." },
      { status: 404 },
    );
  }

  return Response.json(lesson);
}

