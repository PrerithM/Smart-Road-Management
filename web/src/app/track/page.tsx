"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Search, ThumbsUp } from "lucide-react";
import { PublicNav } from "@/components/ui/PublicNav";
import { InteractiveMap } from "@/components/ui/InteractiveMap";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { StatusChip } from "@/components/ui/StatusChip";
import { apiFetch, getApiBase, type ReportItem } from "@/lib/api";

function TrackReportContent() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") || "";
  const [queryId, setQueryId] = useState(initialId);
  const [report, setReport] = useState<ReportItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function lookupReport(idToFind: string) {
    const clean = idToFind.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ report: ReportItem }>(`/api/reports/${encodeURIComponent(clean)}`);
      setReport(res.report);
    } catch {
      setReport(null);
      setError(`No report found with ID "${clean}". Check the ID and try again.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialId) {
      lookupReport(initialId);
    }
  }, [initialId]);

  async function handleUpvote() {
    if (!report) return;
    try {
      const res = await apiFetch<{ report: ReportItem }>(
        `/api/reports/${encodeURIComponent(report.id)}/upvote`,
        { method: "POST" }
      );
      setReport(res.report);
    } catch {}
  }

  return (
    <main className="mx-auto mt-8 max-w-[1140px] px-4 grid gap-8 lg:grid-cols-12 items-start">
      {/* Left Map / Context Card */}
      <div
        className="lg:col-span-6 rounded-[30px] border border-white/95 p-7 sm:p-8 shadow-[0_6px_17px_rgba(35,59,85,0.09)]"
        style={{
          background: "linear-gradient(117deg, rgba(255,255,255,0.65) 0%, rgba(234,242,255,0.85) 100%)",
        }}
      >
        <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">
          COMMUNITY ROAD REPORTING
        </p>
        <h1 className="mt-3 text-[38px] sm:text-[48px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#101820]">
          Follow the fix.
        </h1>
        <p className="mt-2.5 text-[16px] font-medium text-[#4c5a6d]">
          Find the latest status and repair timeline with your report ID.
        </p>

        <div className="mt-6">
          <InteractiveMap
            reports={report ? [report] : []}
            center={report ? [report.lat, report.lng] : [12.9716, 77.5946]}
            zoom={report ? 15 : 12}
            heightClass="h-[340px]"
          />
        </div>
      </div>

      {/* Right Search + Report Detail */}
      <div className="lg:col-span-6">
        <div className="glass-panel rounded-[28px] p-6 sm:p-8">
          <p className="font-mono-code text-[10px] text-[#1468d7] uppercase">TRACK REPORT</p>
          <h2 className="mt-2 text-[28px] font-extrabold tracking-[-0.03em] text-[#101820]">
            Find a report
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupReport(queryId);
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter report ID (e.g. PT-2026-A1B2C)"
              className="font-mono-code h-[44px] flex-1 rounded-[13px] border border-[#dce3ed] bg-white px-3.5 text-[13px] text-[#101820] focus:border-[#1468d7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-primary-pill inline-flex h-[44px] items-center gap-1.5 px-5 text-[13px] font-bold"
            >
              <Search className="size-4" />
              {loading ? "Searching…" : "Find"}
            </button>
          </form>

          {error && (
            <div className="mt-5 rounded-[16px] bg-[#fbeaf0] p-4 border border-[#efc1d0] text-[13px] font-medium text-[#ab3155]">
              {error}
            </div>
          )}

          {report && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dce3ed] pb-4">
                <div>
                  <div className="font-mono-code text-[13px] font-medium text-[#4c5a6d]">
                    {report.id}
                  </div>
                  <div className="mt-1 text-[16px] font-extrabold text-[#101820]">
                    {report.address}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={report.severity} />
                  <StatusChip status={report.status} />
                </div>
              </div>

              {report.imageUrl && (
                <img
                  src={`${getApiBase()}${report.imageUrl}`}
                  alt={`Road photo for ${report.id}`}
                  className="h-[190px] w-full rounded-[16px] object-cover border border-white"
                />
              )}

              <div className="grid grid-cols-2 gap-3 text-[13px]">
                <div className="rounded-[14px] bg-white/80 p-3 border border-[#dce3ed]">
                  <div className="text-[11px] font-bold text-[#4c5a6d]">Contractor</div>
                  <div className="mt-0.5 font-extrabold text-[#101820]">
                    {report.contractorName || "City Roadways"}
                  </div>
                </div>
                <div className="rounded-[14px] bg-white/80 p-3 border border-[#dce3ed] flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-[#4c5a6d]">Confirmations</div>
                    <div className="mt-0.5 font-extrabold text-[#101820]">{report.upvotes}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleUpvote}
                    className="btn-secondary-pill inline-flex h-[34px] items-center gap-1 px-3 text-[12px] font-bold"
                  >
                    <ThumbsUp className="size-3.5" />
                    +1
                  </button>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h3 className="text-[13px] font-extrabold text-[#101820] mb-3">Repair timeline</h3>
                <div className="space-y-3">
                  {(report.timeline || []).map((ev) => (
                    <div key={ev.id} className="flex gap-3 items-start">
                      <div className="mt-1.5 size-2.5 rounded-full bg-[#1468d7] shrink-0" />
                      <div>
                        <div className="text-[13px] font-bold text-[#101820]">{ev.title}</div>
                        {ev.detail && <div className="text-[12px] text-[#4c5a6d]">{ev.detail}</div>}
                        <div className="font-mono-code text-[11px] text-[#4c5a6d] mt-0.5">
                          {new Date(ev.created_at).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {!report && !error && !loading && (
            <div className="mt-6 rounded-[18px] bg-[#f1f3f6]/90 p-5 border border-[#dce3ed] flex items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-extrabold text-[#101820]">Need to report a new pothole?</div>
                <div className="text-[12px] text-[#4c5a6d] mt-0.5">
                  Upload a photo and pin the spot in under a minute.
                </div>
              </div>
              <Link
                href="/report"
                className="btn-secondary-pill inline-flex h-[38px] shrink-0 items-center gap-1.5 px-4 text-[12px] font-bold"
              >
                Report
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function TrackPage() {
  return (
    <div className="canvas-gradient-bg min-h-screen pb-16 pt-4">
      <PublicNav active="track" />
      <Suspense fallback={<div className="mx-auto max-w-[1140px] px-4 mt-12 text-[#4c5a6d]">Loading…</div>}>
        <TrackReportContent />
      </Suspense>
    </div>
  );
}
