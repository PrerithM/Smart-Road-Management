import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Pothole Map",
  description:
    "Explore reported potholes, AI PSI severity grades, and repair statuses across city roads in real time.",
  alternates: { canonical: "/map" },
  openGraph: {
    title: "Live Pothole Map | Smart Road Management",
    description:
      "Explore reported potholes, AI PSI severity grades, and repair statuses across city roads in real time.",
    url: "/map",
  },
  twitter: {
    title: "Live Pothole Map | Smart Road Management",
    description:
      "Explore reported potholes, AI PSI severity grades, and repair statuses across city roads in real time.",
  },
};

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
