"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function PublicNav({ active = "home" }: { active?: "home" | "map" | "track" | "report" | "contractors" }) {
  const [open, setOpen] = useState(false);

  const navItems = [
    { key: "home", label: "How it works", href: "/#how-it-works" },
    { key: "map", label: "Live map", href: "/map" },
    { key: "track", label: "Track report", href: "/track" },
    { key: "contractors", label: "Contractors", href: "/contractors" },
  ];

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-[1200px] px-4">
      <nav
        aria-label="Primary navigation"
        className="glass-nav flex h-[64px] items-center justify-between rounded-[32px] px-4 md:px-5"
      >
        <BrandLogo href="/" />

        <div className="hidden md:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = active === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-[19px] px-3.5 py-2 text-[14px] font-bold transition-all ${
                  isActive
                    ? "bg-white text-[#101820] shadow-[0_2px_5px_rgba(35,59,85,0.1)] border border-white"
                    : "text-[#4c5a6d] hover:text-[#101820] hover:bg-white/60 border border-transparent"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/report"
            className="btn-secondary-pill inline-flex h-[42px] items-center gap-1.5 px-4 text-[13px] font-bold"
          >
            Report a pothole
          </Link>
          <Link
            href="/dashboard"
            className="btn-primary-pill inline-flex h-[42px] items-center gap-1.5 px-4 text-[13px] font-bold"
          >
            City dashboard
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="md:hidden inline-flex size-10 items-center justify-center rounded-full bg-white/70 text-[#101820] border border-white"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div className="glass-panel mt-2 rounded-[24px] p-4 md:hidden flex flex-col gap-2">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-2.5 text-[14px] font-bold text-[#101820] hover:bg-white/70"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-2 flex flex-col gap-2 border-t border-[#dce3ed] pt-3">
            <Link
              href="/report"
              onClick={() => setOpen(false)}
              className="btn-primary-pill inline-flex h-[44px] items-center justify-center gap-2 text-[13px] font-bold"
            >
              Report a pothole
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="btn-secondary-pill inline-flex h-[44px] items-center justify-center text-[13px] font-bold"
            >
              City dashboard
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
