import { prisma } from "@/lib/prisma";
import { isLessonAccessibleToStudent } from "@/lib/video-learning";

export async function verifyStudentLessonAccess(studentId: number, lessonId: number) {
  const lesson = await prisma.videoLesson.findUnique({
    where: { id: lessonId },
    include: {
      studentTargets: {
        where: { studentId },
        select: { studentId: true },
      },
    },
  });

  if (!lesson) {
    return { error: Response.json({ error: "Lesson not found." }, { status: 404 }) };
  }

  if (!isLessonAccessibleToStudent(lesson, studentId)) {
    return {
      error: Response.json(
        { error: "You do not have access to this lesson." },
        { status: 403 },
      ),
    };
  }

  return { lesson };
}

