import type { Metadata } from "next";
import Link from "next/link";
import { PublicNav } from "@/components/ui/PublicNav";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn how Smart Road Management combines citizen road reporting, AI PSI severity grading, and municipal contractor tracking.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About | Smart Road Management",
    description:
      "Learn how Smart Road Management combines citizen road reporting, AI PSI severity grading, and municipal contractor tracking.",
    url: "/about",
  },
  twitter: {
    title: "About | Smart Road Management",
    description:
      "Learn how Smart Road Management combines citizen road reporting, AI PSI severity grading, and municipal contractor tracking.",
  },
};

export default function AboutPage() {
  return (
    <div className="canvas-gradient-bg min-h-screen pb-16 pt-4">
      <PublicNav active="home" />
      <main className="mx-auto mt-10 max-w-[820px] px-4">
        <div className="glass-panel rounded-[28px] p-8 sm:p-10">
          <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">ABOUT</p>
          <h1 className="mt-2 text-[34px] font-extrabold tracking-[-0.03em] text-[#101820]">
            Pothole Tracker Web
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#4c5a6d]">
            Pothole Tracker is a web-first civic reporting and road maintenance platform. Citizens snap a photo from their browser, confirm the location on a map, and receive a standardized Pothole Severity Index (PSI) grade powered by AI vision.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4c5a6d]">
            City engineering teams use the operations dashboard to verify reports, schedule repairs, send automatic Gmail status updates to residents, and monitor contractor accountability across road segments.
          </p>
          <div className="mt-6">
            <Link href="/report" className="btn-primary-pill inline-flex h-[42px] items-center px-5 text-[13px] font-bold">
              Report a pothole
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
