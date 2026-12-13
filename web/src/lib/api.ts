export type ReportSeverity = "High" | "Medium" | "Low";
export type CompanyPsiGrade = "AAA" | "AA" | "A" | "BBB" | "BB" | "B" | "CCC" | "CC" | "C";
export type ReportStatus = "Reported" | "Verified" | "Scheduled" | "Fixed";

export interface TimelineEvent {
  id: number;
  status: string;
  title: string;
  detail: string | null;
  actor: string;
  created_at: string;
}

export interface ReportItem {
  id: string;
  status: ReportStatus;
  severity: ReportSeverity;
  psi: number;
  potholes: { low: number; medium: number; high: number };
  isRoad: boolean;
  lat: number;
  lng: number;
  address: string;
  note: string | null;
  imageUrl: string | null;
  contractorId: string | null;
  contractorName: string | null;
  contractorCode: string | null;
  contractorRating: CompanyPsiGrade | null;
  segmentId: string | null;
  segmentName: string | null;
  upvotes: number;
  createdAt: string;
  verifiedAt: string | null;
  scheduledAt: string | null;
  resolvedAt: string | null;
  timeline?: TimelineEvent[];
}

export interface StatsSummary {
  totalReports: number;
  openReports: number;
  criticalReports: number;
  resolvedReports: number;
  avgPsi: number;
  avgResolutionDays: number;
  segmentsCovered: number;
}

export interface ContractorItem {
  id: string;
  name: string;
  code: string;
  rating: CompanyPsiGrade;
  score: number;
  active_segments: number;
  avg_resolution_days: number;
  total_reports?: number;
  open_reports?: number;
  fixed_reports?: number;
  segments?: Array<{
    id: string;
    name: string;
    lat: number;
    lng: number;
    rating: CompanyPsiGrade;
    report_count: number;
    open_count: number;
  }>;
  reports?: ReportItem[];
  formula?: string;
}

export const SEVERITY_META: Record<
  ReportSeverity,
  { color: string; bg: string; border: string; short: string }
> = {
  High: { color: "#b6532c", bg: "#fcedea", border: "#f2c6ba", short: "H" },
  Medium: { color: "#94650c", bg: "#fbf4e6", border: "#edd8ad", short: "M" },
  Low: { color: "#168662", bg: "#e8f7f1", border: "#b7e8d6", short: "L" },
};

export const COMPANY_GRADE_META: Record<
  CompanyPsiGrade,
  { color: string; bg: string; border: string; label: string }
> = {
  AAA: { color: "#168662", bg: "#e8f7f1", border: "#b7e8d6", label: "Exceptional" },
  AA: { color: "#19847e", bg: "#e8f6f5", border: "#b9e5e2", label: "Excellent" },
  A: { color: "#286dbd", bg: "#eaf2ff", border: "#c3dafc", label: "Good" },
  BBB: { color: "#3d6b99", bg: "#eef4fa", border: "#cbdcf0", label: "Adequate" },
  BB: { color: "#7a6522", bg: "#f9f5e6", border: "#eadcb2", label: "Fair" },
  B: { color: "#94650c", bg: "#fbf4e6", border: "#edd8ad", label: "Poor" },
  CCC: { color: "#b6532c", bg: "#fcedea", border: "#f2c6ba", label: "Very Poor" },
  CC: { color: "#a83d3d", bg: "#fbeaea", border: "#f0c2c2", label: "Critical" },
  C: { color: "#ab3155", bg: "#fbeaf0", border: "#efc1d0", label: "Failing" },
};

export const STATUS_META: Record<ReportStatus, { color: string; bg: string; border: string }> = {
  Reported: { color: "#1468d7", bg: "#eaf2ff", border: "#c6ddff" },
  Verified: { color: "#6943ba", bg: "#f2ecff", border: "#d8c7ff" },
  Scheduled: { color: "#94650c", bg: "#fbf4e6", border: "#edd8ad" },
  Fixed: { color: "#168662", bg: "#e8f7f1", border: "#b7e8d6" },
};

export function getApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    return "http://127.0.0.1:8787";
  }
  return "";
}

function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("pt_admin_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = getApiBase();
  const res = await fetch(`${base}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || data.error || `Request failed (${res.status})`) as Error & {
      status?: number;
      code?: string;
      payload?: unknown;
    };
    err.status = res.status;
    err.code = data.error;
    err.payload = data;
    throw err;
  }
  return data as T;
}
