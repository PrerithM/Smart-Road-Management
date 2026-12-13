"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { CompanyPsiBadge } from "@/components/ui/SeverityBadge";
import {
  apiFetch,
  SEVERITY_META,
  STATUS_META,
  type ContractorItem,
  type ReportSeverity,
  type ReportStatus,
  type StatsSummary,
} from "@/lib/api";

interface TimeseriesPoint {
  date: string;
  reported: number;
  fixed: number;
}

interface Breakdown {
  bySeverity: Array<{ severity: ReportSeverity; count: number }>;
  byStatus: Array<{ status: ReportStatus; count: number }>;
}

export default function DashboardOverviewPage() {
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  const [series, setSeries] = useState<TimeseriesPoint[]>([]);
  const [breakdown, setBreakdown] = useState<Breakdown | null>(null);
  const [contractors, setContractors] = useState<ContractorItem[]>([]);
  const [days, setDays] = useState<number>(14);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [sum, ts, bd, ctr] = await Promise.all([
        apiFetch<StatsSummary>("/api/stats/summary"),
        apiFetch<{ series: TimeseriesPoint[] }>(`/api/stats/timeseries?days=${days}`),
        apiFetch<Breakdown>("/api/stats/breakdown"),
        apiFetch<{ contractors: ContractorItem[] }>("/api/contractors"),
      ]);
      setSummary(sum);
      setSeries(ts.series || []);
      setBreakdown(bd);
      setContractors(ctr.contractors || []);
    } catch (err) {
      setError((err as Error).message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [days]);

  if (error) {
    return (
      <div className="glass-panel rounded-[26px] p-8 max-w-[520px] mx-auto text-center">
        <p className="font-mono-code text-[11px] text-[#ab3155] uppercase">DASHBOARD / ERROR</p>
        <h1 className="mt-2 text-[24px] font-extrabold text-[#101820]">Data couldn’t load</h1>
        <p className="mt-1 text-[14px] text-[#4c5a6d]">{error}</p>
        <button
          type="button"
          onClick={loadAll}
          className="btn-primary-pill mt-5 inline-flex h-[42px] items-center gap-2 px-5 text-[13px] font-bold"
        >
          <RefreshCw className="size-4" />
          Retry
        </button>
      </div>
    );
  }

  const maxSevCount = Math.max(1, ...(breakdown?.bySeverity.map((g) => g.count) || [1]));
  const maxStatusCount = Math.max(1, ...(breakdown?.byStatus.map((s) => s.count) || [1]));
  const maxSeriesVal = Math.max(1, ...series.map((p) => Math.max(p.reported, p.fixed)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">CITY OVERVIEW</p>
          <h1 className="mt-1 text-[32px] font-extrabold tracking-[-0.03em] text-[#101820]">
            Operations summary
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Date range"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="btn-secondary-pill h-[40px] px-4 text-[13px] font-bold focus:outline-none"
          >
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
          </select>
          <Link
            href="/dashboard/reports"
            className="btn-primary-pill inline-flex h-[40px] items-center gap-1.5 px-4 text-[13px] font-bold"
          >
            Triage reports
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Total reports", value: summary?.totalReports ?? "—" },
          { label: "Open reports", value: summary?.openReports ?? "—" },
          { label: "High severity", value: summary?.criticalReports ?? "—" },
          { label: "Resolved", value: summary?.resolvedReports ?? "—" },
          { label: "Avg repair time", value: summary ? `${summary.avgResolutionDays}d` : "—" },
          { label: "Avg PSI impact", value: summary ? summary.avgPsi : "—" },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-panel rounded-[20px] p-4 sm:p-5">
            {loading ? (
              <div className="h-8 w-16 animate-pulse rounded bg-[#dce3ed]" />
            ) : (
              <div className="text-[28px] font-extrabold leading-none text-[#101820]">
                {kpi.value}
              </div>
            )}
            <div className="mt-2 text-[12px] font-bold text-[#4c5a6d]">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Reports Over Time */}
        <div className="glass-panel rounded-[24px] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-extrabold text-[#101820]">Reports over time</h2>
              <p className="text-[12px] font-medium text-[#4c5a6d]">
                Daily incoming vs fixed reports ({days}d)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#1468d7]">
                <span className="size-2 rounded-full bg-[#1468d7]" /> Reported
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#168662]">
                <span className="size-2 rounded-full bg-[#168662]" /> Fixed
              </span>
            </div>
          </div>

          {loading ? (
            <div className="mt-6 h-[190px] animate-pulse rounded-[16px] bg-[#e9eef5]" />
          ) : series.length === 0 ? (
            <div className="mt-6 flex h-[190px] items-center justify-center rounded-[16px] bg-[#f1f3f6] text-[13px] font-medium text-[#4c5a6d]">
              No reports recorded in this period yet.
            </div>
          ) : (
            <div className="mt-6 flex h-[190px] items-end gap-2">
              {series.map((pt) => (
                <div key={pt.date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1 h-[150px]">
                    <div
                      title={`${pt.date}: ${pt.reported} reported`}
                      className="w-2.5 rounded-t bg-[#1468d7] transition-all"
                      style={{ height: `${Math.max(4, (pt.reported / maxSeriesVal) * 100)}%` }}
                    />
                    <div
                      title={`${pt.date}: ${pt.fixed} fixed`}
                      className="w-2.5 rounded-t bg-[#168662] transition-all"
                      style={{ height: `${Math.max(4, (pt.fixed / maxSeriesVal) * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono-code text-[10px] text-[#4c5a6d]">
                    {pt.date.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pothole Severity Distribution */}
        <div className="glass-panel rounded-[24px] p-6 lg:col-span-5">
          <h2 className="text-[18px] font-extrabold text-[#101820]">Pothole severity</h2>
          <p className="text-[12px] font-medium text-[#4c5a6d]">Reports by High, Medium, and Low</p>

          <div className="mt-5 space-y-4">
            {(breakdown?.bySeverity || []).map((item) => {
              const meta = SEVERITY_META[item.severity];
              const pct = Math.round((item.count / maxSevCount) * 100);
              return (
                <div key={item.severity} className="flex items-center gap-3">
                  <span className="w-16 text-[13px] font-extrabold text-[#101820]">
                    {item.severity}
                  </span>
                  <div className="flex-1 h-3.5 rounded-full bg-[#e6ebf2] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                  <span className="font-mono-code w-8 text-right text-[13px] font-bold text-[#101820]">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Funnel */}
        <div className="glass-panel rounded-[24px] p-6 lg:col-span-5">
          <h2 className="text-[18px] font-extrabold text-[#101820]">Status funnel</h2>
          <p className="text-[12px] font-medium text-[#4c5a6d]">Where reports are in the pipeline</p>

          <div className="mt-5 space-y-3.5">
            {(breakdown?.byStatus || []).map((item) => {
              const meta = STATUS_META[item.status];
              const pct = Math.round((item.count / maxStatusCount) * 100);
              return (
                <div key={item.status} className="flex items-center gap-3">
                  <span className="w-20 text-[12px] font-bold text-[#101820]">{item.status}</span>
                  <div className="flex-1 h-3.5 rounded-full bg-[#e6ebf2] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                  <span className="font-mono-code w-8 text-right text-[12px] font-bold text-[#101820]">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contractor PSI Ranking */}
        <div className="glass-panel rounded-[24px] p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] font-extrabold text-[#101820]">Contractor PSI ranking</h2>
              <p className="text-[12px] font-medium text-[#4c5a6d]">
                Company PSI grade (AAA–C) across assigned road segments
              </p>
            </div>
            <Link
              href="/dashboard/contractors"
              className="text-[12px] font-bold text-[#1468d7] hover:underline"
            >
              View all →
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {contractors.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-[16px] bg-white/75 px-4 py-3 border border-white"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-extrabold text-[#101820] truncate">{c.name}</div>
                  <div className="text-[11px] font-medium text-[#4c5a6d]">
                    {c.open_reports ?? 0} open · {c.avg_resolution_days}d avg fix
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-code text-[13px] font-bold text-[#101820]">
                    {c.score}/100
                  </span>
                  <CompanyPsiBadge grade={c.rating} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
