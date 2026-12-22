"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RetentionPoint } from "@/lib/types";

export function RetentionChart({
  data,
  stayedPct,
}: {
  data: RetentionPoint[];
  stayedPct: number;
}) {
  const hasHookMetric = stayedPct > 0;
  const swipedPct = hasHookMetric ? Number(Math.max(0, 100 - stayedPct).toFixed(1)) : 0;

  return (
    <div className="space-y-4">
      {/* Hook rate: Stayed to watch vs Swiped away */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#070B13]/65 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-white">
            How many chose to view (Hook Rate)
          </span>
          <span className="text-slate-400">
            Target Shorts benchmark: <strong className="text-emerald-400">70%+</strong>
          </span>
        </div>
        {hasHookMetric ? (
          <>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#10B981] to-[#38BDF8]"
                style={{ width: `${stayedPct}%` }}
              />
              <div
                className="h-full bg-white/15"
                style={{ width: `${swipedPct}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
              <div>
                <span className="font-display text-lg font-bold text-emerald-400">
                  {stayedPct.toFixed(1)}%
                </span>
                <span className="ml-2 text-slate-400">Stayed to watch</span>
              </div>
              <div>
                <span className="font-display text-lg font-bold text-slate-300">
                  {swipedPct.toFixed(1)}%
                </span>
                <span className="ml-2 text-slate-400">Swiped away</span>
              </div>
            </div>
          </>
        ) : (
          <p className="text-xs text-slate-400">
            Shorts swipe-away ratio is not exposed by the live API for this range — view inside YouTube Studio.
          </p>
        )}
      </div>

      {/* Curve */}
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="retGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF3B5C" stopOpacity={0.55} />
                <stop offset="95%" stopColor="#FF3B5C" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="benchGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#94A3B8" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
            <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickLine={false}
              domain={[0, 105]}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                background: "rgba(8, 13, 24, 0.94)",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: 12,
                fontSize: 12,
                color: "#F1F5F9",
              }}
            />
            <Area
              type="monotone"
              dataKey="benchmarkPct"
              name="Typical benchmark"
              stroke="#64748B"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              fill="url(#benchGrad)"
            />
            <Area
              type="monotone"
              dataKey="retentionPct"
              name="Your retention"
              stroke="#FF3B5C"
              strokeWidth={2.5}
              fill="url(#retGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
