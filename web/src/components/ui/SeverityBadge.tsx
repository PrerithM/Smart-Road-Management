import {
  COMPANY_GRADE_META,
  SEVERITY_META,
  type CompanyPsiGrade,
  type ReportSeverity,
} from "@/lib/api";

export function SeverityBadge({
  severity,
  size = "md",
}: {
  severity: ReportSeverity;
  size?: "sm" | "md";
}) {
  const meta = SEVERITY_META[severity] || SEVERITY_META.Medium;
  const pad = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-[12px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-extrabold tracking-tight border ${pad}`}
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        borderColor: meta.border,
      }}
    >
      <span
        aria-hidden="true"
        className="size-2 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      <span>{severity}</span>
    </span>
  );
}

export function CompanyPsiBadge({
  grade,
  showLabel = false,
  size = "md",
}: {
  grade: CompanyPsiGrade;
  showLabel?: boolean;
  size?: "sm" | "md";
}) {
  const meta = COMPANY_GRADE_META[grade] || COMPANY_GRADE_META.B;
  const pad = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-[12px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-extrabold tracking-tight border ${pad}`}
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        borderColor: meta.border,
      }}
    >
      <span
        aria-hidden="true"
        className="size-2 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
      />
      <span>PSI {grade}</span>
      {showLabel && <span className="font-semibold opacity-85">· {meta.label}</span>}
    </span>
  );
}
