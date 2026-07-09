"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { AlertTriangle, VideoOff } from "lucide-react";
import {
  getActiveTracks,
  resolveCameraFeedSource,
  type DetectionPriority,
  type MotionTrack,
} from "@/components/dashboard/cctv/cctv-feed-catalog";

export interface FeedDetectionStats {
  count: number;
  fps: number;
  latency: number;
  processed: number;
  vehicleCount: number;
  pedestrianCount: number;
}

interface CCTVFeedViewportProps {
  cameraId: string;
  cameraLabel: string;
  location: string;
  city: string;
  isLive: boolean;
  showDetections?: boolean;
  hasAlert?: boolean;
  className?: string;
  onStatsChange?: (stats: FeedDetectionStats) => void;
}

function boxTone(priority: DetectionPriority, confidence: number) {
  if (priority === "emergency") return { border: "border-red-500", tag: "bg-red-600 text-white", glow: "shadow-[0_0_0_1px_rgba(239,68,68,0.45)]" };
  if (priority === "alert") return { border: "border-amber-400", tag: "bg-amber-500 text-black", glow: "shadow-[0_0_0_1px_rgba(251,191,36,0.35)]" };
  if (confidence >= 95) return { border: "border-emerald-400", tag: "bg-emerald-500 text-black", glow: "shadow-[0_0_0_1px_rgba(52,211,153,0.35)]" };
  return { border: "border-sky-400", tag: "bg-sky-500 text-black", glow: "shadow-[0_0_0_1px_rgba(56,189,248,0.35)]" };
}

function DetectionOverlay({ track }: { track: MotionTrack & { x: number } }) {
  const tone = boxTone(track.priority, track.confidence);

  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: `${track.x}%`,
        top: `${track.y}%`,
        width: `${track.w}%`,
        height: `${track.h}%`,
      }}
    >
      <div className={clsx("relative h-full w-full border", tone.border, tone.glow)}>
        <span className={clsx("absolute -top-5 left-0 px-1.5 py-0.5 text-[10px] font-semibold leading-none", tone.tag)}>
          {track.label} {track.confidence}%
        </span>
        <span className={clsx("absolute -left-px -top-px h-2.5 w-2.5 border-l-2 border-t-2", tone.border)} />
        <span className={clsx("absolute -right-px -top-px h-2.5 w-2.5 border-r-2 border-t-2", tone.border)} />
        <span className={clsx("absolute -bottom-px -left-px h-2.5 w-2.5 border-b-2 border-l-2", tone.border)} />
        <span className={clsx("absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2", tone.border)} />
      </div>
    </div>
  );
}

export default function CCTVFeedViewport({
  cameraId,
  cameraLabel,
  location,
  city,
  isLive,
  showDetections = true,
  hasAlert = false,
  className,
  onStatsChange,
}: CCTVFeedViewportProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const source = useMemo(() => resolveCameraFeedSource(cameraId, location, city), [cameraId, location, city]);

  const [activeTracks, setActiveTracks] = useState<Array<MotionTrack & { x: number }>>([]);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [clock, setClock] = useState("");
  const [processed, setProcessed] = useState(0);

  const publishStats = useCallback(
    (tracks: Array<MotionTrack & { x: number }>, fps: number) => {
      const vehicleCount = tracks.filter((t) => t.kind === "vehicle" || t.kind === "emergency").length;
      const pedestrianCount = tracks.filter((t) => t.kind === "pedestrian").length;
      const next: FeedDetectionStats = {
        count: showDetections ? tracks.length : 0,
        fps,
        latency: 18 + Math.floor(fps / 2),
        processed,
        vehicleCount,
        pedestrianCount,
      };
      onStatsChange?.(next);
    },
    [onStatsChange, processed, showDetections]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(
        new Date().toLocaleString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isLive) {
      setActiveTracks([]);
      onStatsChange?.({ count: 0, fps: 0, latency: 0, processed: 0, vehicleCount: 0, pedestrianCount: 0 });
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    let raf = 0;
    let frames = 0;
    let lastFpsTick = performance.now();

    const tick = () => {
      if (!video.duration || Number.isNaN(video.duration)) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const tracks = getActiveTracks(source.tracks, video.currentTime, video.duration);
      setActiveTracks(tracks);

      frames += 1;
      const now = performance.now();
      if (now - lastFpsTick >= 1000) {
        const fps = frames;
        frames = 0;
        lastFpsTick = now;
        setProcessed((p) => p + fps);
        publishStats(tracks, fps);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isLive, source.tracks, publishStats, onStatsChange]);

  useEffect(() => {
    setVideoReady(false);
    setVideoError(false);
    setProcessed(0);
  }, [cameraId, source.videoUrl]);

  if (!isLive) {
    return (
      <div className={clsx("relative flex h-full w-full items-center justify-center bg-[#0a0a0a]", className)}>
        <div className="text-center">
          <VideoOff className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-400">No Signal</p>
          <p className="mt-1 font-mono text-xs text-slate-600">
            {cameraLabel} · {location}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx("relative h-full w-full overflow-hidden bg-black", className)}>
      {videoError ? (
        <img src={source.posterUrl} alt={`${location} camera still`} className="h-full w-full object-cover opacity-80" />
      ) : (
        <video
          ref={videoRef}
          key={source.videoUrl}
          className="cctv-video h-full w-full object-cover"
          src={source.videoUrl}
          poster={source.posterUrl}
          autoPlay
          muted
          loop
          playsInline
          onLoadedData={() => setVideoReady(true)}
          onError={() => setVideoError(true)}
        />
      )}

      <div className="cctv-grain pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/50" />

      {hasAlert && (
        <div className="pointer-events-none absolute inset-0 border-2 border-red-500/70 cctv-alert-pulse" />
      )}

      {showDetections &&
        activeTracks.map((track) => <DetectionOverlay key={`${cameraId}-${track.id}`} track={track} />)}

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 font-mono text-[11px] text-white/90">
        <div className="space-y-0.5">
          <p className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
            REC
          </p>
          <p>{cameraLabel}</p>
          <p className="text-white/70">{location}</p>
        </div>
        <div className="text-right">
          <p>{clock}</p>
          <p className="text-white/70">{city}</p>
          {!videoReady && !videoError && <p className="text-amber-300">BUFFERING…</p>}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-3 font-mono text-[10px] text-white/85">
        <div>
          <p>CH-01 · H.264 · 1080p25</p>
          <p className="text-white/60">NEXORA-VMS · Edge Analytics</p>
        </div>
        <div className="text-right">
          {showDetections ? (
            activeTracks.length > 0 ? (
              <>
                <p>{activeTracks.length} target{activeTracks.length === 1 ? "" : "s"} tracked</p>
                <p className="text-white/60">
                  {activeTracks.filter((t) => t.kind !== "pedestrian").length} veh ·{" "}
                  {activeTracks.filter((t) => t.kind === "pedestrian").length} ped
                </p>
              </>
            ) : (
              <p className="text-white/55">No targets in frame</p>
            )
          ) : (
            <p className="text-white/55">Analytics overlay disabled</p>
          )}
        </div>
      </div>

      {hasAlert && (
        <div className="absolute left-1/2 top-12 z-10 flex -translate-x-1/2 items-center gap-2 rounded-md bg-red-600/90 px-3 py-1.5 font-mono text-xs font-bold text-white">
          <AlertTriangle className="h-3.5 w-3.5" />
          INCIDENT ALERT
        </div>
      )}
    </div>
  );
}
