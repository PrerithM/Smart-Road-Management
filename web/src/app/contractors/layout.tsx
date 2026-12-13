import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contractor Accountability",
  description:
    "Public scorecard of municipal road contractors, average repair turnaround, and completed pothole fixes.",
  alternates: { canonical: "/contractors" },
  openGraph: {
    title: "Contractor Accountability | Smart Road Management",
    description:
      "Public scorecard of municipal road contractors, average repair turnaround, and completed pothole fixes.",
    url: "/contractors",
  },
  twitter: {
    title: "Contractor Accountability | Smart Road Management",
    description:
      "Public scorecard of municipal road contractors, average repair turnaround, and completed pothole fixes.",
  },
};

export default function ContractorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
