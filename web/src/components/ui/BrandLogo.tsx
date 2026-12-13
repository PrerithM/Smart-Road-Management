import Link from "next/link";

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 shrink-0 group focus:outline-none">
      <img
        src="/assets/figma/logo-pin.svg"
        alt="Smart Road Management"
        width={41}
        height={52}
        className="h-[44px] w-auto transition-transform duration-150 group-hover:scale-[1.03]"
      />
      <span className="flex flex-col leading-none" style={{ fontFamily: "var(--font-brand)" }}>
        <span className="text-[15.5px] font-extrabold tracking-[-0.02em] text-[#0b1f3a]">
          Smart
        </span>
        <span className="text-[15.5px] font-extrabold tracking-[-0.02em] text-[#0b1f3a]">
          Road
        </span>
        <span className="text-[11px] font-bold tracking-[-0.01em] text-[#2d6e6b] mt-[1px]">
          Management
        </span>
      </span>
    </Link>
  );
}
