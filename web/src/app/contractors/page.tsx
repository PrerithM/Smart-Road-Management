"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { PublicNav } from "@/components/ui/PublicNav";
import { CompanyPsiBadge } from "@/components/ui/SeverityBadge";
import { apiFetch, COMPANY_GRADE_META, type CompanyPsiGrade, type ContractorItem } from "@/lib/api";

const COMPANY_GRADES: CompanyPsiGrade[] = ["AAA", "AA", "A", "BBB", "BB", "B", "CCC", "CC", "C"];

export default function PublicContractorsPage() {
  const [contractors, setContractors] = useState<ContractorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ contractors: ContractorItem[] }>("/api/contractors")
      .then((res) => setContractors(res.contractors || []))
      .catch((err) => {
        setContractors([]);
        setError((err as Error).message || "Failed to load contractor ratings.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="canvas-gradient-bg min-h-screen pb-16 pt-4">
      <PublicNav active="contractors" />

      <main className="mx-auto mt-8 max-w-[1200px] px-4">
        <div className="max-w-[720px]">
          <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">
            PUBLIC ACCOUNTABILITY
          </p>
          <h1 className="mt-2 text-[36px] sm:text-[44px] font-extrabold tracking-[-0.03em] text-[#101820]">
            Contractor PSI ratings
          </h1>
          <p className="mt-2 text-[15px] font-medium text-[#4c5a6d]">
            Companies are graded from AAA to C based on open High/Medium/Low pothole reports and repair turnaround time.
          </p>
        </div>

        <div className="glass-panel mt-6 rounded-[20px] p-5 space-y-4">
          <div className="grid grid-cols-9 gap-1.5">
            {COMPANY_GRADES.map((g) => (
              <div key={g} className="text-center">
                <div
                  className="h-2 w-full rounded-[4px]"
                  style={{ backgroundColor: COMPANY_GRADE_META[g].color }}
                />
                <div className="mt-1.5 text-[11px] font-bold text-[#101820]">{g}</div>
              </div>
            ))}
          </div>
          <div className="flex items-start gap-3 border-t border-[#dce3ed] pt-3">
            <ShieldCheck className="size-5 text-[#1468d7] shrink-0 mt-0.5" />
            <div className="text-[13px] text-[#4c5a6d]">
              <strong className="text-[#101820]">How company PSI is calculated:</strong>{" "}
              <span className="font-mono-code text-[12px]">
                Score = 100 − (9 × open High reports) − (2.5 × open reports) − (3 × max(0, avg repair days − 2)) + (8 × resolution rate)
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-[16px] bg-[#fbeaf0] px-4 py-3 text-[13px] font-bold text-[#ab3155] border border-[#efc1d0]">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {loading ? (
            <div className="glass-panel rounded-[24px] p-6 text-[14px] text-[#4c5a6d]">
              Loading contractor ratings…
            </div>
          ) : (
            contractors.map((c) => (
              <div key={c.id} className="glass-panel rounded-[24px] p-6 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-mono-code text-[11px] text-[#4c5a6d]">{c.code}</div>
                    <h2 className="mt-1 text-[20px] font-extrabold text-[#101820]">{c.name}</h2>
                  </div>
                  <CompanyPsiBadge grade={c.rating} showLabel />
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#dce3ed] pt-4">
                  <div>
                    <div className="text-[11px] font-bold text-[#4c5a6d]">Score</div>
                    <div className="text-[18px] font-extrabold text-[#101820]">{c.score}/100</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#4c5a6d]">Open / Total</div>
                    <div className="text-[18px] font-extrabold text-[#101820]">
                      {c.open_reports ?? 0} / {c.total_reports ?? 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#4c5a6d]">Avg fix time</div>
                    <div className="text-[18px] font-extrabold text-[#101820]">
                      {c.avg_resolution_days}d
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
