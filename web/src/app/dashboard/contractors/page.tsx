"use client";

import { useEffect, useState } from "react";
import { CompanyPsiBadge, SeverityBadge } from "@/components/ui/SeverityBadge";
import { StatusChip } from "@/components/ui/StatusChip";
import { apiFetch, COMPANY_GRADE_META, type CompanyPsiGrade, type ContractorItem } from "@/lib/api";

const COMPANY_GRADES: CompanyPsiGrade[] = ["AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C"];

export default function DashboardContractorsPage() {
  const [contractors, setContractors] = useState<ContractorItem[]>([]);
  const [selected, setSelected] = useState<ContractorItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ contractors: ContractorItem[] }>("/api/contractors")
      .then((res) => setContractors(res.contractors || []))
      .catch((err) => setError((err as Error).message || "Failed to load contractors."));
  }, []);

  async function inspectContractor(id: string) {
    setError(null);
    try {
      const res = await apiFetch<{ contractor: ContractorItem }>(
        `/api/contractors/${encodeURIComponent(id)}`
      );
      setSelected(res.contractor);
    } catch (err) {
      setError((err as Error).message || "Failed to load contractor details.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">CONTRACTOR ACCOUNTABILITY</p>
        <h1 className="mt-1 text-[32px] font-extrabold tracking-[-0.03em] text-[#101820]">
          Contractors & road segments
        </h1>
        <p className="mt-1 text-[14px] font-medium text-[#4c5a6d]">
          Company PSI scale: AAA, AA, A, BBB, BB, B, CCC, CC, C. Click a contractor to inspect segments and pothole reports.
        </p>
      </div>

      <div className="glass-panel rounded-[20px] p-4 grid grid-cols-9 gap-1.5">
        {COMPANY_GRADES.map((g) => (
          <div key={g} className="text-center">
            <div className="h-2 w-full rounded-[4px]" style={{ backgroundColor: COMPANY_GRADE_META[g].color }} />
            <div className="mt-1.5 text-[11px] font-bold text-[#101820]">{g}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-[16px] bg-[#fbeaf0] px-4 py-3 text-[13px] font-bold text-[#ab3155] border border-[#efc1d0]">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {contractors.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => inspectContractor(c.id)}
            className="glass-panel rounded-[24px] p-6 text-left hover:scale-[1.01] transition"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono-code text-[11px] text-[#4c5a6d]">{c.code}</div>
                <div className="mt-1 text-[19px] font-extrabold text-[#101820]">{c.name}</div>
              </div>
              <CompanyPsiBadge grade={c.rating} showLabel />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#dce3ed] pt-3 text-[13px]">
              <div>
                <div className="text-[11px] font-bold text-[#4c5a6d]">Score</div>
                <div className="font-extrabold text-[#101820]">{c.score}/100</div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#4c5a6d]">Open / Total</div>
                <div className="font-extrabold text-[#101820]">
                  {c.open_reports ?? 0} / {c.total_reports ?? 0}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#4c5a6d]">Avg fix time</div>
                <div className="font-extrabold text-[#101820]">{c.avg_resolution_days}d</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="glass-panel rounded-[24px] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono-code text-[11px] text-[#1468d7]">CONTRACTOR DETAIL</div>
              <h2 className="text-[22px] font-extrabold text-[#101820]">{selected.name}</h2>
            </div>
            <CompanyPsiBadge grade={selected.rating} showLabel />
          </div>

          {selected.formula && (
            <div className="rounded-[14px] bg-white/80 p-3.5 border border-[#dce3ed] font-mono-code text-[12px] text-[#4c5a6d]">
              {selected.formula}
            </div>
          )}

          <div>
            <h3 className="text-[14px] font-extrabold text-[#101820] mb-2">Assigned road segments</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {(selected.segments || []).map((seg) => (
                <div key={seg.id} className="rounded-[16px] bg-white/80 p-4 border border-[#dce3ed]">
                  <div className="text-[14px] font-bold text-[#101820]">{seg.name}</div>
                  <div className="mt-1 text-[12px] text-[#4c5a6d]">
                    {seg.open_count} open · {seg.report_count} total reports
                  </div>
                </div>
              ))}
            </div>
          </div>

          {(selected.reports || []).length > 0 && (
            <div>
              <h3 className="text-[14px] font-extrabold text-[#101820] mb-2">Recent pothole reports</h3>
              <div className="space-y-2">
                {selected.reports!.slice(0, 8).map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-white/80 px-4 py-2.5 border border-[#dce3ed] text-[13px]">
                    <div className="min-w-0">
                      <span className="font-mono-code text-[11px] text-[#1468d7] mr-2">{r.id}</span>
                      <span className="font-bold text-[#101820]">{r.address}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <SeverityBadge severity={r.severity} size="sm" />
                      <StatusChip status={r.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
