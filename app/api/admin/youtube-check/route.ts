import { requireAdminUser } from "@/lib/auth-server";
import {
  extractYouTubeVideoId,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/video-learning";

export async function GET(req: Request) {
  const auth = await requireAdminUser(req);
  if ("error" in auth) return auth.error;

  const url = new URL(req.url);
  const rawInput = url.searchParams.get("v") ?? "";
  const videoId = extractYouTubeVideoId(rawInput);

  if (!videoId) {
    return Response.json(
      { error: "Invalid YouTube URL or 11-character video ID." },
      { status: 400 },
    );
  }

  const fallbackThumbnail = getYouTubeThumbnailUrl(videoId, "mq");
  const watchUrl = getYouTubeWatchUrl(videoId);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
    const res = await fetch(oembedUrl, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);

    if (res.status === 401 || res.status === 403) {
      return Response.json({
        videoId,
        embeddable: false,
        status: "NON_EMBEDDABLE",
        message: "This YouTube video is private or embedding is disabled by the owner.",
        thumbnailUrl: fallbackThumbnail,
      });
    }

    if (res.status === 404) {
      return Response.json({
        videoId,
        embeddable: false,
        status: "UNAVAILABLE",
        message: "This YouTube video was not found or has been removed.",
        thumbnailUrl: fallbackThumbnail,
      });
    }

    if (!res.ok) {
      return Response.json({
        videoId,
        embeddable: true,
        status: "UNVERIFIED",
        message: "Video ID is valid, but live metadata could not be verified right now.",
        thumbnailUrl: fallbackThumbnail,
      });
    }

    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    return Response.json({
      videoId,
      embeddable: true,
      status: "AVAILABLE",
      title: data.title ?? "",
      authorName: data.author_name ?? "",
      thumbnailUrl: data.thumbnail_url || fallbackThumbnail,
    });
  } catch {
    return Response.json({
      videoId,
      embeddable: true,
      status: "UNVERIFIED",
      message: "Video ID format is valid (offline or slow network — live check skipped).",
      thumbnailUrl: fallbackThumbnail,
    });
  }
}

