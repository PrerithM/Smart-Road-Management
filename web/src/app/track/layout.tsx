import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Report",
  description:
    "Look up your road hazard report ID to check verification status, PSI severity grade, and repair timeline.",
  alternates: { canonical: "/track" },
  openGraph: {
    title: "Track Report | Smart Road Management",
    description:
      "Look up your road hazard report ID to check verification status, PSI severity grade, and repair timeline.",
    url: "/track",
  },
  twitter: {
    title: "Track Report | Smart Road Management",
    description:
      "Look up your road hazard report ID to check verification status, PSI severity grade, and repair timeline.",
  },
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
