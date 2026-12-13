import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Report a Pothole",
  description:
    "Upload a road photo, drop a GPS pin, and get an instant AI Pothole Severity Index (PSI) assessment.",
  alternates: { canonical: "/report" },
  openGraph: {
    title: "Report a Pothole | Smart Road Management",
    description:
      "Upload a road photo, drop a GPS pin, and get an instant AI Pothole Severity Index (PSI) assessment.",
    url: "/report",
  },
  twitter: {
    title: "Report a Pothole | Smart Road Management",
    description:
      "Upload a road photo, drop a GPS pin, and get an instant AI Pothole Severity Index (PSI) assessment.",
  },
};

export default function ReportLayout({ children }: { children: React.ReactNode }) {
  return children;
}
