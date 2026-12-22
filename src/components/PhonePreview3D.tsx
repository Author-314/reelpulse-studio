"use client";

import { useState } from "react";
import { Heart, MessageCircle, Share2, Bookmark } from "lucide-react";
import type { Platform } from "@/lib/types";
import { PlatformIcon } from "./PlatformBadge";

export function PhonePreview3D({
  videoObjectUrl,
  title,
  caption,
  hashtags,
  activePlatform,
  onSelectPlatform,
}: {
  videoObjectUrl: string | null;
  title: string;
  caption: string;
  hashtags: string;
  activePlatform: Platform;
  onSelectPlatform: (p: Platform) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 4, ry: -10 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 12, ry: px * 18 });
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex items-center gap-1 rounded-xl border border-white/10 bg-[#080C15] p-1">
        {(["youtube", "instagram", "facebook"] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onSelectPlatform(p)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
              activePlatform === p
                ? "bg-white/12 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <PlatformIcon platform={p} className="h-3.5 w-3.5" />
            {p}
          </button>
        ))}
      </div>

      <div
        className="perspective-stage py-4"
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 4, ry: -10 })}
      >
        <div
          className="relative h-[500px] w-[268px] rounded-[40px] border-[6px] border-[#1E293B] bg-[#06090F] shadow-[0_35px_70px_-15px_rgba(0,0,0,0.95),0_0_40px_-10px_rgba(255,59,92,0.3)] transition-transform duration-200 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transformStyle: "preserve-3d",
          }}
        >
          {/* Speaker notch */}
          <div className="absolute left-1/2 top-2.5 z-30 h-5 w-24 -translate-x-1/2 rounded-full bg-black border border-white/10" />

          {/* Screen */}
          <div className="relative h-full w-full overflow-hidden rounded-[34px] bg-gradient-to-br from-[#17122B] via-[#0B1220] to-[#081F2D]">
            {videoObjectUrl ? (
              <video
                src={videoObjectUrl}
                controls
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-slate-300">
                  <PlatformIcon platform={activePlatform} className="h-6 w-6" />
                </div>
                <p className="font-display text-sm font-semibold text-white">
                  9:16 Safe-Zone Preview
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Drop an MP4 / MOV reel to preview framing on {activePlatform}.
                </p>
              </div>
            )}

            {/* Overlay gradient & platform UI chrome */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

            <div className="pointer-events-none absolute bottom-14 right-3 flex flex-col items-center gap-3.5 text-white/90">
              <div className="flex flex-col items-center gap-0.5 text-[10px]">
                <Heart className="h-5 w-5" />
                <span>11.2K</span>
              </div>
              <div className="flex flex-col items-center gap-0.5 text-[10px]">
                <MessageCircle className="h-5 w-5" />
                <span>428</span>
              </div>
              <div className="flex flex-col items-center gap-0.5 text-[10px]">
                <Share2 className="h-5 w-5" />
                <span>Share</span>
              </div>
              {activePlatform !== "youtube" && (
                <div className="flex flex-col items-center gap-0.5 text-[10px]">
                  <Bookmark className="h-5 w-5" />
                  <span>Save</span>
                </div>
              )}
            </div>

            <div className="pointer-events-none absolute bottom-4 left-3.5 right-14">
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-white">
                <PlatformIcon platform={activePlatform} className="h-3.5 w-3.5" />
                <span>@yourchannel</span>
              </div>
              <p className="line-clamp-2 text-[11px] font-medium leading-snug text-white/95">
                {title || caption || "Your Reel hook & caption appears here..."}
              </p>
              {hashtags && (
                <p className="mt-1 line-clamp-1 text-[10px] text-sky-300/90">
                  {hashtags}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="text-[11px] text-slate-500">Move cursor over phone to tilt in 3D</p>
    </div>
  );
}
