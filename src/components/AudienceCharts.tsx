"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ActiveHourCell, DemographicBucket, DeviceItem, GeographyItem } from "@/lib/types";
import { formatCompact, formatDuration } from "@/lib/format";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function AudienceCharts({
  demographics,
  geographies,
  devices,
  activeHours,
  bestSlot,
}: {
  demographics: DemographicBucket[];
  geographies: GeographyItem[];
  devices: DeviceItem[];
  activeHours: ActiveHourCell[];
  bestSlot: { dayLabel: string; hourLabel: string; score: number };
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Age & Gender */}
        <div className="glass-panel rounded-3xl p-5">
          <h3 className="font-display mb-1 text-base font-semibold text-white">
            Age &amp; Gender Distribution
          </h3>
          <p className="mb-4 text-xs text-slate-400">Share of engaged viewers across demographics</p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demographics} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" />
                <XAxis dataKey="ageGroup" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    background: "rgba(8,13,24,0.95)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="male" name="Male" stackId="a" fill="#38BDF8" radius={[0, 0, 0, 0]} />
                <Bar dataKey="female" name="Female" stackId="a" fill="#FF3B5C" radius={[0, 0, 0, 0]} />
                <Bar dataKey="other" name="Other" stackId="a" fill="#F97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Devices & Geographies */}
        <div className="glass-panel rounded-3xl p-5 space-y-5">
          <div>
            <h3 className="font-display mb-1 text-base font-semibold text-white">
              Device Types
            </h3>
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-white/10">
              {devices.map((d) => (
                <div
                  key={d.device}
                  style={{ width: `${d.sharePct}%`, backgroundColor: d.color }}
                  title={`${d.device}: ${d.sharePct}%`}
                />
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs">
              {devices.map((d) => (
                <span key={d.device} className="flex items-center gap-1.5 text-slate-300 tabular-nums">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  {d.device}: <strong className="text-white">{d.sharePct}%</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-white/[0.07] pt-4">
            <h3 className="font-display mb-3 text-base font-semibold text-white">
              Top Geographies
            </h3>
            <div className="space-y-2.5">
              {geographies.map((g) => (
                <div key={g.code} className="text-xs">
                  <div className="mb-1 flex items-center justify-between tabular-nums">
                    <span className="font-medium text-slate-200">{g.country}</span>
                    <div className="flex items-center gap-3 text-slate-400">
                      <span>Avg {formatDuration(g.avgDurationSec)}</span>
                      <span>{formatCompact(g.views)}</span>
                      <span className="w-10 text-right font-semibold text-white">
                        {g.sharePct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#FF3B5C]"
                      style={{ width: `${Math.max(2, g.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 7x24 Heatmap: When your viewers are on */}
      <div className="glass-panel rounded-3xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              When your viewers are on (7 × 24 IST Heatmap)
            </h3>
            <p className="text-xs text-slate-400">
              Schedule uploads 1–2 hours before dark/bright peak bands
            </p>
          </div>
          <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1.5 text-xs text-emerald-300">
            Best slot: <strong>{bestSlot.dayLabel} · {bestSlot.hourLabel}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[680px] space-y-1.5">
            {DAY_LABELS.map((dayName, dayIdx) => (
              <div key={dayName} className="flex items-center gap-1.5">
                <span className="w-9 text-[11px] font-medium text-slate-400">{dayName}</span>
                <div className="grid flex-1 gap-1" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                  {Array.from({ length: 24 }, (_, hour) => {
                    const cell = activeHours.find((c) => c.day === dayIdx && c.hour === hour);
                    const score = cell?.score ?? 10;
                    const alpha = (score / 100) * 0.88 + 0.08;
                    const bg =
                      score > 78
                        ? `rgba(255, 59, 92, ${alpha})`
                        : score > 52
                        ? `rgba(249, 115, 22, ${alpha})`
                        : `rgba(56, 189, 248, ${alpha * 0.7})`;
                    return (
                      <div
                        key={hour}
                        title={`${dayName} ${hour}:00 — Activity score ${score}/100`}
                        className="h-5 rounded-[4px] transition-transform hover:scale-125 hover:ring-1 hover:ring-white/60"
                        style={{ backgroundColor: bg }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex items-center gap-1.5 pt-1 text-[10px] text-slate-500">
              <span className="w-9" />
              <div className="grid flex-1 grid-cols-6 text-center">
                <span>12am</span>
                <span>4am</span>
                <span>8am</span>
                <span>12pm</span>
                <span>4pm</span>
                <span>8pm</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
