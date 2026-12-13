import type { Metadata } from "next";
import { PublicNav } from "@/components/ui/PublicNav";

export const metadata: Metadata = {
  title: "Privacy & Safety",
  description:
    "How Smart Road Management handles report photos, rounded public map coordinates, optional email updates, and rate-limiting.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy & Safety | Smart Road Management",
    description:
      "How Smart Road Management handles report photos, rounded public map coordinates, optional email updates, and rate-limiting.",
    url: "/privacy",
  },
  twitter: {
    title: "Privacy & Safety | Smart Road Management",
    description:
      "How Smart Road Management handles report photos, rounded public map coordinates, optional email updates, and rate-limiting.",
  },
};

export default function PrivacyPage() {
  return (
    <div className="canvas-gradient-bg min-h-screen pb-16 pt-4">
      <PublicNav active="home" />
      <main className="mx-auto mt-10 max-w-[820px] px-4">
        <div className="glass-panel rounded-[28px] p-8 sm:p-10">
          <p className="font-mono-code text-[11px] text-[#1468d7] uppercase">PRIVACY & SAFETY</p>
          <h1 className="mt-2 text-[34px] font-extrabold tracking-[-0.03em] text-[#101820]">
            How we handle report data
          </h1>
          <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-[#4c5a6d] list-disc pl-5">
            <li>Public map pins use rounded coordinates and never display personal contact details.</li>
            <li>Optional email addresses are stored in a separate table from public report records and used solely to send confirmation and repair status updates.</li>
            <li>Uploaded road photos are stored in Cloudflare R2 for municipal verification. Please avoid capturing faces or vehicle number plates when taking photos.</li>
            <li>IP addresses are hashed solely for spam rate-limiting and are never exposed publicly.</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
