import Link from "next/link";
import { PublicNav } from "@/components/ui/PublicNav";

export default function NotFound() {
  return (
    <div className="canvas-gradient-bg min-h-screen flex flex-col pt-4">
      <PublicNav active="home" />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="glass-panel rounded-[28px] p-8 sm:p-10 max-w-[460px] text-center">
          <span className="font-mono-code text-[12px] font-bold uppercase tracking-wider text-[#1468d7]">
            404 · NOT FOUND
          </span>
          <h1 className="mt-2 text-[32px] font-extrabold tracking-[-0.03em] text-[#101820]">
            Page not found
          </h1>
          <p className="mt-2 text-[14px] font-medium text-[#4c5a6d]">
            The page you requested does not exist. Return to the home page or open the public map.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link href="/" className="btn-primary-pill inline-flex h-[42px] items-center px-5 text-[13px] font-bold">
              Back to home
            </Link>
            <Link href="/map" className="btn-secondary-pill inline-flex h-[42px] items-center px-5 text-[13px] font-bold">
              Public map
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
