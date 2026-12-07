import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/uploaded-files";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["application/pdf", "pdf"],
  ["text/plain", "txt"],
  ["application/msword", "doc"],
  [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "docx",
  ],
  ["application/vnd.ms-powerpoint", "ppt"],
  [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "pptx",
  ],
]);

export async function POST(req: Request) {
  const token = getTokenFromCookieHeader(req.headers.get("cookie"));
  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    verifyToken(token);
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "File is required." }, { status: 400 });
  }

  const mappedExt = ALLOWED_TYPES.get(file.type);
  if (!mappedExt) {
    return Response.json(
      {
        error:
          "Unsupported file type. Use jpg, png, webp, gif, pdf, doc, docx, ppt, pptx, or txt.",
      },
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "File too large (max 10MB)." }, { status: 400 });
  }

  const rawExt = file.name.includes(".") ? file.name.split(".").pop() : mappedExt;
  const safeExt = (rawExt ?? mappedExt).replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || mappedExt;
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${safeExt}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const saved = await saveUploadedFile(filename, file.type, buffer);
    return Response.json(saved);
  } catch (error) {
    console.error("Upload save failed:", error);
    return Response.json({ error: "Could not save uploaded file." }, { status: 500 });
  }
}
