"use client";

import { useEffect, useState } from "react";
import { InteractiveMap } from "@/components/ui/InteractiveMap";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { StatusChip } from "@/components/ui/StatusChip";
import { apiFetch, type ReportItem, type ReportSeverity, type ReportStatus } from "@/lib/api";

const SEVERITIES: Array<ReportSeverity | ""> = ["", "High", "Medium", "Low"];

export default function DashboardMapPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [severity, setSeverity] = useState<string>("");
  const [selected, setSelected] = useState<ReportItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    const qs = new URLSearchParams({ limit: "200" });
    if (severity) qs.set("severity", severity);
    apiFetch<{ reports: ReportItem[]; total: number }>(`/api/reports?${qs.toString()}`)
      .then((res) => {
        setReports(res.reports || []);
        setTotal(res.total ?? (res.reports || []).length);
      })
      .catch((err) => {
        setReports([]);
        setError((err as Error).message || "Failed to load map pins.");
      });
  }, [severity]);

  async function quickUpdate(status: ReportStatus) {
    if (!selected) return;
    try {
      const res = await apiFetch<{ report: ReportItem }>(
        `/api/reports/${encodeURIComponent(selected.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      setSelected(res.report);
      setReports((prev) => prev.map((r) => (r.id === res.report.id ? res.report : r)));
    } catch (err) {
      setError((err as Error).message || "Failed to update status.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">
            OPERATIONS MAP · {total} {total === 1 ? "PIN" : "PINS"}
          </p>
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-[#101820]">
            Live hazard pins
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SEVERITIES.map((s) => (
            <button
              key={s || "ALL"}
              type="button"
              onClick={() => setSeverity(s)}
              className={
                severity === s
                  ? "btn-primary-pill h-[36px] px-3.5 text-[12px] font-bold"
                  : "btn-secondary-pill h-[36px] px-3.5 text-[12px] font-bold"
              }
            >
              {s ? `${s} severity` : "All"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-[16px] bg-[#fbeaf0] px-4 py-3 text-[13px] font-bold text-[#ab3155] border border-[#efc1d0]">
          {error}
        </div>
      )}

      <div className="relative">
        <InteractiveMap
          reports={reports}
          onSelectReport={(r) => setSelected(r)}
          heightClass="h-[620px]"
        />

        {selected && (
          <div className="glass-panel absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[360px] rounded-[22px] p-5 z-10">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono-code text-[11px] text-[#1468d7]">{selected.id}</div>
                <div className="mt-0.5 text-[15px] font-extrabold text-[#101820]">
                  {selected.address}
                </div>
                <div className="font-mono-code text-[11px] text-[#4c5a6d] mt-0.5">
                  {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-[12px] font-bold text-[#4c5a6d]"
              >
                Close
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <SeverityBadge severity={selected.severity} />
              <StatusChip status={selected.status} />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(["Verified", "Scheduled", "Fixed"] as ReportStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => quickUpdate(s)}
                  className="btn-secondary-pill h-[32px] px-3 text-[11px] font-bold"
                >
                  Mark {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
