import { STATUS_META, type ReportStatus } from "@/lib/api";

export function StatusChip({ status }: { status: ReportStatus }) {
  const meta = STATUS_META[status] || STATUS_META.Reported;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold border"
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        borderColor: meta.border,
      }}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {status}
    </span>
  );
}
