import { requireStudentOrAdminUser } from "@/lib/auth-server";
import { getStudentVideoLearningData } from "@/lib/video-learning-db";

export async function GET(req: Request) {
  const auth = await requireStudentOrAdminUser(req);
  if ("error" in auth) return auth.error;

  const data = await getStudentVideoLearningData(auth.user.id);
  return Response.json(data);
}

