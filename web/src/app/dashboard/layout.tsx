import type { Metadata } from "next";
import { DashboardNav } from "@/components/dashboard/DashboardNav";

export const metadata: Metadata = {
  title: "City Operations Dashboard",
  description: "Municipal operations dashboard for verifying and scheduling pothole repairs.",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="canvas-gradient-bg min-h-screen pb-16 pt-4">
      <DashboardNav />
      <main className="mx-auto mt-8 max-w-[1200px] px-4">{children}</main>
    </div>
  );
}
