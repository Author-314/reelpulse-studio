export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${sign}${(abs / 1_000).toFixed(1)}K`;
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(2)}K`;
  return `${sign}${Math.round(abs).toLocaleString("en-US")}`;
}

export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatHours(hours: number): string {
  if (hours >= 10_000) return `${(hours / 1000).toFixed(1)}K h`;
  if (hours >= 1_000) return `${hours.toLocaleString("en-US", { maximumFractionDigits: 0 })} h`;
  return `${hours.toFixed(1)} h`;
}

export function formatPct(pct: number, decimals = 1): string {
  return `${pct.toFixed(decimals)}%`;
}

export function formatSignedPct(pct: number, decimals = 1): string {
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(decimals)}%`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDateTimeInTz(iso: string, tz = "Asia/Kolkata"): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: tz,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const abs = Math.abs(diffMs);
  const past = diffMs >= 0;
  const mins = Math.round(abs / 60_000);
  if (mins < 1) return past ? "just now" : "in <1m";
  if (mins < 60) return past ? `${mins}m ago` : `in ${mins}m`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return past ? `${hrs}h ago` : `in ${hrs}h`;
  const days = Math.round(hrs / 24);
  return past ? `${days}d ago` : `in ${days}d`;
}

export const PLATFORM_META = {
  youtube: {
    label: "YouTube Shorts",
    shortLabel: "YouTube",
    color: "#FF3B5C",
    glow: "rgba(255, 59, 92, 0.35)",
    bgClass: "bg-[#FF3B5C]/15 text-[#FF6B85] border-[#FF3B5C]/30",
  },
  instagram: {
    label: "Instagram Reels",
    shortLabel: "Instagram",
    color: "#F97316",
    glow: "rgba(249, 115, 22, 0.35)",
    bgClass: "bg-[#F97316]/15 text-[#FB923C] border-[#F97316]/30",
  },
  facebook: {
    label: "Facebook Reels",
    shortLabel: "Facebook",
    color: "#38BDF8",
    glow: "rgba(56, 189, 248, 0.35)",
    bgClass: "bg-[#38BDF8]/15 text-[#7DD3FC] border-[#38BDF8]/30",
  },
} as const;
