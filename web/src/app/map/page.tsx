"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicNav } from "@/components/ui/PublicNav";
import { InteractiveMap } from "@/components/ui/InteractiveMap";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { StatusChip } from "@/components/ui/StatusChip";
import { apiFetch, type ReportItem, type ReportSeverity } from "@/lib/api";

const SEVERITIES: Array<ReportSeverity | "ALL"> = ["ALL", "High", "Medium", "Low"];

export default function PublicMapPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [severityFilter, setSeverityFilter] = useState<ReportSeverity | "ALL">("ALL");
  const [selected, setSelected] = useState<ReportItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams({ public: "true", limit: "200" });
    if (severityFilter !== "ALL") qs.set("severity", severityFilter);

    apiFetch<{ reports: ReportItem[]; total: number }>(`/api/reports?${qs.toString()}`)
      .then((res) => {
        setReports(res.reports || []);
        setTotal(res.total ?? (res.reports || []).length);
      })
      .catch((err) => {
        setReports([]);
        setError((err as Error).message || "Failed to load map reports.");
      })
      .finally(() => setLoading(false));
  }, [severityFilter]);

  return (
    <div className="canvas-gradient-bg min-h-screen pb-14 pt-4">
      <PublicNav active="map" />

      <main className="mx-auto mt-8 max-w-[1200px] px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">
              COMMUNITY ROAD REPORTING · {total} {total === 1 ? "REPORT" : "REPORTS"}
            </p>
            <h1 className="mt-1.5 text-[36px] sm:text-[44px] font-extrabold tracking-[-0.03em] text-[#101820]">
              Public report map
            </h1>
            <p className="mt-1 text-[15px] font-medium text-[#4c5a6d]">
              Explore reported potholes by severity (High, Medium, Low).
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="severity-filter" className="sr-only">Filter by severity</label>
            <select
              id="severity-filter"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as ReportSeverity | "ALL")}
              className="btn-secondary-pill h-[42px] px-4 text-[13px] font-bold focus:outline-none"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All severities" : `${s} severity`}
                </option>
              ))}
            </select>

            <Link
              href="/report"
              className="btn-primary-pill inline-flex h-[42px] items-center gap-1.5 px-4 text-[13px] font-bold"
            >
              Report a pothole
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-[16px] bg-[#fbeaf0] px-4 py-3 text-[13px] font-bold text-[#ab3155] border border-[#efc1d0]">
            {error}
          </div>
        )}

        <div className="mt-6 relative">
          <InteractiveMap
            reports={reports}
            onSelectReport={(r) => setSelected(r)}
            heightClass="h-[560px]"
          />

          {loading && (
            <div className="glass-panel absolute top-4 left-4 rounded-full px-4 py-1.5 text-[12px] font-bold text-[#4c5a6d]">
              Loading pins…
            </div>
          )}

          {selected && (
            <div className="glass-panel absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[360px] rounded-[22px] p-5 z-10">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono-code text-[11px] text-[#4c5a6d]">{selected.id}</div>
                  <div className="mt-0.5 text-[15px] font-extrabold text-[#101820]">
                    {selected.address}
                  </div>
                  <div className="font-mono-code text-[11px] text-[#4c5a6d] mt-0.5">
                    {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="text-[12px] font-bold text-[#4c5a6d] hover:text-[#101820]"
                >
                  Close
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <SeverityBadge severity={selected.severity} />
                <StatusChip status={selected.status} />
              </div>
              <div className="mt-4 flex items-center justify-between text-[12px] text-[#4c5a6d]">
                <span>{selected.upvotes} confirmation(s)</span>
                <Link
                  href={`/track?id=${encodeURIComponent(selected.id)}`}
                  className="font-bold text-[#1468d7] hover:underline"
                >
                  View timeline →
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
