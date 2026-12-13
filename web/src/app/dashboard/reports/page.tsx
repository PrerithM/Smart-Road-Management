"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { InteractiveMap } from "@/components/ui/InteractiveMap";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { StatusChip } from "@/components/ui/StatusChip";
import {
  apiFetch,
  getApiBase,
  type ReportItem,
  type ReportSeverity,
  type ReportStatus,
} from "@/lib/api";

const STATUSES: ReportStatus[] = ["Reported", "Verified", "Scheduled", "Fixed"];
const SEVERITIES: ReportSeverity[] = ["High", "Medium", "Low"];

export default function DashboardReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [severityFilter, setSeverityFilter] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeReport, setActiveReport] = useState<ReportItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadReports() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ limit: "100" });
      if (statusFilter) qs.set("status", statusFilter);
      if (severityFilter) qs.set("severity", severityFilter);
      if (search.trim()) qs.set("search", search.trim());

      const res = await apiFetch<{ reports: ReportItem[] }>(`/api/reports?${qs.toString()}`);
      setReports(res.reports || []);
    } catch (err) {
      setReports([]);
      setError((err as Error).message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, [statusFilter, severityFilter]);

  async function openDetail(id: string) {
    try {
      const res = await apiFetch<{ report: ReportItem }>(`/api/reports/${encodeURIComponent(id)}`);
      setActiveReport(res.report);
    } catch (err) {
      setError((err as Error).message || "Failed to load report details.");
    }
  }

  async function handleStatusChange(id: string, status: ReportStatus) {
    setUpdating(true);
    setError(null);
    try {
      const res = await apiFetch<{ report: ReportItem }>(`/api/reports/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setActiveReport(res.report);
      setReports((prev) => prev.map((r) => (r.id === id ? res.report : r)));
    } catch (err) {
      setError((err as Error).message || "Failed to update status.");
    } finally {
      setUpdating(false);
    }
  }

  async function handleBulkStatus(status: ReportStatus) {
    if (selectedIds.length === 0) return;
    setUpdating(true);
    setError(null);
    try {
      await apiFetch("/api/reports/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, status }),
      });
      setSelectedIds([]);
      await loadReports();
    } catch (err) {
      setError((err as Error).message || "Bulk update failed.");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">REPORTS TRIAGE</p>
          <h1 className="mt-1 text-[32px] font-extrabold tracking-[-0.03em] text-[#101820]">
            All road reports
          </h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadReports();
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative">
            <Search className="size-4 text-[#4c5a6d] absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID or street..."
              className="h-[40px] rounded-[20px] border border-[#dce3ed] bg-white pl-9 pr-4 text-[13px] font-medium focus:border-[#1468d7] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="btn-secondary-pill h-[40px] px-3.5 text-[13px] font-bold focus:outline-none"
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="btn-secondary-pill h-[40px] px-3.5 text-[13px] font-bold focus:outline-none"
          >
            <option value="">All severities</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>{s} severity</option>
            ))}
          </select>
        </form>
      </div>

      {error && (
        <div className="rounded-[16px] bg-[#fbeaf0] px-4 py-3 text-[13px] font-bold text-[#ab3155] border border-[#efc1d0]">
          {error}
        </div>
      )}

      {/* Bulk action bar */}
      {selectedIds.length > 0 && (
        <div className="glass-panel rounded-[18px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] font-extrabold text-[#101820]">
            {selectedIds.length} report(s) selected
          </span>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                disabled={updating}
                onClick={() => handleBulkStatus(s)}
                className="btn-secondary-pill h-[34px] px-3.5 text-[12px] font-bold"
              >
                Mark {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="glass-panel rounded-[24px] overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[14px] font-medium text-[#4c5a6d]">
            Loading report data…
          </div>
        ) : reports.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-mono-code text-[11px] text-[#4c5a6d] uppercase">DASHBOARD / EMPTY</p>
            <h2 className="mt-2 text-[20px] font-extrabold text-[#101820]">
              No reports match these filters
            </h2>
            <p className="mt-1 text-[13px] text-[#4c5a6d]">
              Change your status, severity, or search filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("");
                setSeverityFilter("");
                setSearch("");
              }}
              className="btn-secondary-pill mt-4 h-[38px] px-4 text-[12px] font-bold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#dce3ed] text-[11px] font-mono-code uppercase text-[#4c5a6d]">
                  <th className="p-4 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all"
                      checked={selectedIds.length === reports.length && reports.length > 0}
                      onChange={(e) =>
                        setSelectedIds(e.target.checked ? reports.map((r) => r.id) : [])
                      }
                    />
                  </th>
                  <th className="p-4">Report</th>
                  <th className="p-4">Severity</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Contractor</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dce3ed]/60 text-[13px]">
                {reports.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => openDetail(r.id)}
                    className="cursor-pointer hover:bg-white/70 transition"
                  >
                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${r.id}`}
                        checked={selectedIds.includes(r.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked ? [...prev, r.id] : prev.filter((id) => id !== r.id)
                          )
                        }
                      />
                    </td>
                    <td className="p-4">
                      <div className="font-mono-code text-[12px] font-bold text-[#1468d7]">{r.id}</div>
                      <div className="font-bold text-[#101820]">{r.address}</div>
                    </td>
                    <td className="p-4">
                      <SeverityBadge severity={r.severity} size="sm" />
                    </td>
                    <td className="p-4">
                      <StatusChip status={r.status} />
                    </td>
                    <td className="p-4 font-medium text-[#4c5a6d]">
                      {r.contractorName || "Unassigned"}
                    </td>
                    <td className="p-4 font-mono-code text-[12px] text-[#4c5a6d]">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Side Detail Drawer */}
      {activeReport && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#101820]/30 backdrop-blur-xs">
          <div className="glass-panel h-full w-full max-w-[460px] overflow-y-auto rounded-l-[28px] p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono-code text-[12px] text-[#1468d7]">{activeReport.id}</div>
                <h2 className="mt-1 text-[20px] font-extrabold text-[#101820]">
                  {activeReport.address}
                </h2>
                <div className="font-mono-code text-[11px] text-[#4c5a6d] mt-0.5">
                  {activeReport.lat.toFixed(5)}, {activeReport.lng.toFixed(5)}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close detail"
                onClick={() => setActiveReport(null)}
                className="btn-secondary-pill inline-flex size-9 items-center justify-center"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <SeverityBadge severity={activeReport.severity} />
              <StatusChip status={activeReport.status} />
            </div>

            {activeReport.imageUrl && (
              <img
                src={`${getApiBase()}${activeReport.imageUrl}`}
                alt={activeReport.id}
                className="mt-4 h-[200px] w-full rounded-[16px] object-cover border border-white"
              />
            )}

            <div className="mt-4">
              <label htmlFor="status-select" className="block text-[12px] font-bold text-[#101820]">
                Update status (sends email update if citizen provided email)
              </label>
              <select
                id="status-select"
                disabled={updating}
                value={activeReport.status}
                onChange={(e) => handleStatusChange(activeReport.id, e.target.value as ReportStatus)}
                className="mt-1.5 h-[42px] w-full rounded-[13px] border border-[#dce3ed] bg-white px-3 text-[13px] font-bold text-[#101820]"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <InteractiveMap
                reports={[activeReport]}
                center={[activeReport.lat, activeReport.lng]}
                zoom={15}
                heightClass="h-[180px]"
              />
            </div>

            <div className="mt-5">
              <h3 className="text-[13px] font-extrabold text-[#101820] mb-2">Timeline</h3>
              <div className="space-y-2.5">
                {(activeReport.timeline || []).map((ev) => (
                  <div key={ev.id} className="rounded-[12px] bg-white/80 p-3 border border-[#dce3ed]">
                    <div className="text-[13px] font-bold text-[#101820]">{ev.title}</div>
                    {ev.detail && <div className="text-[12px] text-[#4c5a6d]">{ev.detail}</div>}
                    <div className="font-mono-code text-[10px] text-[#4c5a6d] mt-1">
                      {new Date(ev.created_at).toLocaleString()} · {ev.actor}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
