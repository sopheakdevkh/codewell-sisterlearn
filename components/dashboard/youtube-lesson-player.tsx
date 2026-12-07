"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconPlay } from "@/components/admin/admin-icons";
import { useLanguage } from "@/components/language-provider";
import {
  formatDuration,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
} from "@/lib/video-learning";

type YTPlayerInstance = {
  destroy: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
};

type YTNamespace = {
  Player: new (
    elementId: HTMLElement | string,
    options: {
      host?: string;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number }) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(timeoutMs = 12000): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser only"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      ytApiPromise = null;
      reject(new Error("YouTube IFrame API load timeout"));
    }, timeoutMs);

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timeout);
      if (prevCallback) prevCallback();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error("YouTube Player missing"));
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeout);
        ytApiPromise = null;
        reject(new Error("Failed to load YouTube IFrame API script"));
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function mapYouTubeErrorReason(code: number): string {
  switch (code) {
    case 100:
      return "This video is unavailable, private, or has been removed.";
    case 101:
    case 150:
      return "The video owner has disabled embedded playback for this video.";
    case 2:
      return "Invalid YouTube video ID or configuration.";
    case 5:
      return "The video could not be played in this browser (HTML5 error).";
    default:
      return "Playback tracking or video embedding is currently unavailable.";
  }
}

type YouTubeLessonPlayerProps = {
  lessonId: number;
  youtubeVideoId: string;
  thumbnailUrl: string;
  durationSeconds: number;
  initialWatchedSeconds: number;
  initialPositionSeconds: number;
  dataSaver: boolean;
  onSyncProgress: (payload: {
    watchedSeconds: number;
    lastPositionSeconds: number;
    trackingAvailable: boolean;
  }) => Promise<void>;
  onTrackingUnavailable: (reason: string) => void;
};

export function YouTubeLessonPlayer({
  lessonId,
  youtubeVideoId,
  thumbnailUrl,
  durationSeconds,
  initialWatchedSeconds,
  initialPositionSeconds,
  dataSaver,
  onSyncProgress,
  onTrackingUnavailable,
}: YouTubeLessonPlayerProps) {
  const { t } = useLanguage();
  const [playerActivated, setPlayerActivated] = useState(false);
  const [loadingPlayer, setLoadingPlayer] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const watchedRef = useRef(initialWatchedSeconds);
  const positionRef = useRef(initialPositionSeconds);
  const isPlayingRef = useRef(false);
  const dirtySecondsRef = useRef(0);

  // Reset tracking refs when lesson prop changes
  useEffect(() => {
    watchedRef.current = initialWatchedSeconds;
    positionRef.current = initialPositionSeconds;
  }, [lessonId, initialWatchedSeconds, initialPositionSeconds]);

  const flushProgress = useCallback(
    async (trackingAvailable = true) => {
      try {
        await onSyncProgress({
          watchedSeconds: watchedRef.current,
          lastPositionSeconds: positionRef.current,
          trackingAvailable,
        });
        dirtySecondsRef.current = 0;
      } catch {
        // Parent queues offline/slow-network retry safely
      }
    },
    [onSyncProgress],
  );

  useEffect(() => {
    if (!playerActivated) return;

    let cancelled = false;
    let tickInterval: number | null = null;

    loadYouTubeIframeAPI(12000)
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        containerRef.current.innerHTML = "";
        const mountNode = document.createElement("div");
        containerRef.current.appendChild(mountNode);

        const resumeAt =
          initialPositionSeconds > 0 && initialPositionSeconds < durationSeconds - 3
            ? Math.floor(initialPositionSeconds)
            : 0;

        playerRef.current = new YT.Player(mountNode, {
          host: "https://www.youtube-nocookie.com",
          videoId: youtubeVideoId,
          playerVars: {
            autoplay: 0, // Strictly never autoplay
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            start: resumeAt,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setLoadingPlayer(false);
              if (resumeAt > 0) {
                try {
                  event.target.seekTo(resumeAt, true);
                } catch {
                  // ignore seek failures on restricted devices
                }
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const currentPos = Math.floor(event.target.getCurrentTime?.() ?? positionRef.current);
              positionRef.current = Math.max(0, Math.min(durationSeconds, currentPos));

              if (event.data === YT.PlayerState.PLAYING) {
                isPlayingRef.current = true;
              } else if (event.data === YT.PlayerState.PAUSED) {
                isPlayingRef.current = false;
                void flushProgress(true);
              } else if (event.data === YT.PlayerState.ENDED) {
                isPlayingRef.current = false;
                watchedRef.current = Math.max(watchedRef.current, durationSeconds);
                positionRef.current = durationSeconds;
                void flushProgress(true);
              } else {
                isPlayingRef.current = false;
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setLoadingPlayer(false);
              isPlayingRef.current = false;
              const reason = mapYouTubeErrorReason(event.data);
              setPlayerError(reason);
              onTrackingUnavailable(reason);
              void flushProgress(false);
            },
          },
        });

        tickInterval = window.setInterval(() => {
          if (cancelled || !isPlayingRef.current || !playerRef.current) return;
          try {
            const pos = Math.floor(playerRef.current.getCurrentTime?.() ?? positionRef.current);
            positionRef.current = Math.max(0, Math.min(durationSeconds, pos));
          } catch {
            // keep last known position
          }
          watchedRef.current = Math.min(durationSeconds, watchedRef.current + 1);
          dirtySecondsRef.current += 1;

          if (dirtySecondsRef.current >= 10) {
            void flushProgress(true);
          }
        }, 1000);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setLoadingPlayer(false);
        const reason =
          err.message === "YouTube IFrame API load timeout"
            ? "Connection is too slow to load the YouTube player."
            : "YouTube player failed to load in this browser.";
        setPlayerError(reason);
        onTrackingUnavailable(reason);
        void flushProgress(false);
      });

    const handleVisibility = () => {
      if (document.visibilityState === "hidden" && dirtySecondsRef.current > 0) {
        void flushProgress(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      if (tickInterval !== null) {
        window.clearInterval(tickInterval);
      }
      if (dirtySecondsRef.current > 0) {
        void flushProgress(true);
      }
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, [
    playerActivated,
    youtubeVideoId,
    durationSeconds,
    initialPositionSeconds,
    retryCounter,
    flushProgress,
    onTrackingUnavailable,
  ]);

  const lightweightThumb = thumbnailUrl || getYouTubeThumbnailUrl(youtubeVideoId, "mq");

  if (!playerActivated) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-md">
        <div className="relative aspect-video w-full">
          {!dataSaver ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={lightweightThumb}
              alt="Lesson thumbnail"
              loading="lazy"
              className="h-full w-full object-cover opacity-75"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-950 to-slate-900">
              <p className="px-4 text-center text-xs font-medium text-brand-200">
                {t.student.player.dataSaverLabel} active — thumbnail skipped to save data
              </p>
            </div>
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/45 p-4 text-center">
            <button
              type="button"
              onClick={() => {
                setLoadingPlayer(true);
                setPlayerError(null);
                setPlayerActivated(true);
              }}
              className="inline-flex items-center gap-2.5 rounded-full bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-950/50 transition hover:scale-[1.02] hover:bg-brand-500"
            >
              <IconPlay className="h-5 w-5" />
              {initialPositionSeconds > 5 && initialPositionSeconds < durationSeconds - 5
                ? `${t.student.player.resumeVideo} ${formatDuration(initialPositionSeconds)}`
                : t.student.player.loadVideo}
            </button>
            <p className="mt-3 rounded-full bg-black/50 px-3 py-1 text-[11px] font-medium text-white/90">
              {t.student.player.noAutoplayHint}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (playerError) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
        <h3 className="text-base font-bold text-amber-950">{t.student.player.unavailableTitle}</h3>
        <p className="mt-1.5 text-sm text-amber-900">{playerError}</p>
        <p className="mt-1 text-xs text-amber-800/80">{t.student.player.unavailableBody}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setLoadingPlayer(true);
              setPlayerError(null);
              setRetryCounter((c) => c + 1);
            }}
            className="rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100"
          >
            {t.student.player.retryPlayer}
          </button>
          <a
            href={getYouTubeWatchUrl(youtubeVideoId)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800"
          >
            {t.student.player.openOnYoutube}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-md">
      {loadingPlayer ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/80 text-sm font-medium text-white">
          Loading YouTube player…
        </div>
      ) : null}
      <div
        ref={containerRef}
        className="aspect-video w-full [&>iframe]:h-full [&>iframe]:w-full"
      />
    </div>
  );
}
