"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, MapPin, ShieldCheck } from "lucide-react";
import { PublicNav } from "@/components/ui/PublicNav";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { InteractiveMap } from "@/components/ui/InteractiveMap";
import { apiFetch, type ReportItem, type StatsSummary } from "@/lib/api";

const COMPANY_PSI_SCALE = [
  { grade: "AAA", color: "#168662" },
  { grade: "AA", color: "#19847e" },
  { grade: "A", color: "#286dbd" },
  { grade: "BBB", color: "#3d6b99" },
  { grade: "BB", color: "#7a6522" },
  { grade: "B", color: "#94650c" },
  { grade: "CCC", color: "#b6532c" },
  { grade: "CC", color: "#a83d3d" },
  { grade: "C", color: "#ab3155" },
];

export default function HomePage() {
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [publicReports, setPublicReports] = useState<ReportItem[]>([]);

  useEffect(() => {
    apiFetch<StatsSummary>("/api/stats/summary")
      .then(setStats)
      .catch(() => {});

    apiFetch<{ reports: ReportItem[] }>("/api/reports?public=true&limit=30")
      .then((res) => setPublicReports(res.reports || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section with 64px architectural grid */}
      <section className="hero-grid-bg relative pb-14 pt-4">
        <PublicNav active="home" />

        <div className="mx-auto mt-8 max-w-[1245px] px-4">
          <div className="glass-panel rounded-[32px] p-6 sm:p-10 lg:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="font-mono-code text-[12px] tracking-[0.06em] text-[#1468d7] uppercase">
                  COMMUNITY ROAD REPORTING
                </p>
                <h1 className="mt-4 text-[42px] sm:text-[58px] lg:text-[72px] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#101820]">
                  Better roads start with one report.
                </h1>
                <p className="mt-5 max-w-[520px] text-[17px] sm:text-[19px] font-medium leading-[1.45] text-[#4c5a6d]">
                  Upload a photo, pin the pothole, and follow the fix.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/report"
                    className="btn-primary-pill inline-flex h-[44px] items-center gap-2 px-6 text-[13px] font-bold"
                  >
                    Report a pothole
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/map"
                    className="btn-secondary-pill inline-flex h-[44px] items-center gap-2 px-5 text-[13px] font-bold"
                  >
                    View live map
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>

              <div className="relative lg:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[460px]">
                  <img
                    src="/assets/figma/road-network.png"
                    alt="City road network illustration"
                    className="w-full h-auto rounded-[24px] object-cover"
                  />

                  <div className="glass-panel absolute top-3 -left-2 sm:left-0 rounded-[20px] p-3.5 pr-5 flex items-center gap-3">
                    <div className="flex size-[42px] items-center justify-center rounded-[10px] bg-[#dcebff] text-[#1468d7]">
                      <Camera className="size-5" />
                    </div>
                    <div>
                      <div className="text-[14px] font-extrabold text-[#101820] leading-tight">
                        Photo scored
                      </div>
                      <div className="text-[12px] font-medium text-[#4c5a6d] mt-0.5">
                        High severity · Pothole
                      </div>
                    </div>
                  </div>

                  <div className="glass-panel absolute -right-2 bottom-2 sm:right-2 rounded-[20px] p-3.5 pr-5 flex items-center gap-3">
                    <div className="flex size-[42px] items-center justify-center rounded-[10px] bg-[#eee7ff] text-[#6943ba]">
                      <MapPin className="size-5" />
                    </div>
                    <div>
                      <div className="text-[14px] font-extrabold text-[#101820] leading-tight">
                        Pin added to map
                      </div>
                      <div className="text-[12px] font-medium text-[#4c5a6d] mt-0.5">
                        Bengaluru · Live
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Counter Strip */}
      <section className="canvas-gradient-bg py-8 border-t border-white/60">
        <div className="mx-auto max-w-[1200px] px-4">
          <p className="font-mono-code mb-3 text-[11px] tracking-[0.06em] text-[#4c5a6d] uppercase">
            CITY SNAPSHOT · LIVE DATA
          </p>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="glass-panel rounded-[20px] p-5">
              <div className="text-[32px] font-extrabold leading-none text-[#101820]">
                {stats ? stats.totalReports.toLocaleString() : "—"}
              </div>
              <div className="mt-2 text-[14px] font-medium text-[#4c5a6d]">Total reports</div>
            </div>
            <div className="glass-panel rounded-[20px] p-5">
              <div className="text-[32px] font-extrabold leading-none text-[#101820]">
                {stats ? stats.resolvedReports.toLocaleString() : "—"}
              </div>
              <div className="mt-2 text-[14px] font-medium text-[#4c5a6d]">Potholes fixed</div>
            </div>
            <div className="glass-panel rounded-[20px] p-5">
              <div className="text-[32px] font-extrabold leading-none text-[#101820]">
                {stats ? `${stats.avgResolutionDays} days` : "—"}
              </div>
              <div className="mt-2 text-[14px] font-medium text-[#4c5a6d]">Average repair time</div>
            </div>
            <div className="glass-panel rounded-[20px] p-5">
              <div className="text-[32px] font-extrabold leading-none text-[#101820]">
                {stats ? stats.segmentsCovered.toLocaleString() : "—"}
              </div>
              <div className="mt-2 text-[14px] font-medium text-[#4c5a6d]">Road corridors tracked</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="canvas-gradient-bg py-14">
        <div className="mx-auto max-w-[1200px] px-4">
          <p className="font-mono-code text-[12px] text-[#1468d7] uppercase">HOW IT WORKS</p>
          <h2 className="mt-2 text-[34px] sm:text-[43px] font-extrabold tracking-[-0.04em] text-[#101820]">
            From photo to fix.
          </h2>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="glass-panel rounded-[24px] p-6">
              <div className="inline-flex h-[36px] w-[42px] items-center justify-center rounded-[10px] bg-[#d9eaff] font-mono-code text-[14px] text-[#1468d7]">
                01
              </div>
              <h3 className="mt-5 text-[21px] font-extrabold text-[#101820]">Snap</h3>
              <p className="mt-1.5 text-[14px] font-medium text-[#4c5a6d]">
                Take or upload a clear photo directly from your browser.
              </p>
            </div>

            <div className="glass-panel rounded-[24px] p-6">
              <div className="inline-flex h-[36px] w-[42px] items-center justify-center rounded-[10px] bg-[#f0e8ff] font-mono-code text-[14px] text-[#6943ba]">
                02
              </div>
              <h3 className="mt-5 text-[21px] font-extrabold text-[#101820]">Pin</h3>
              <p className="mt-1.5 text-[14px] font-medium text-[#4c5a6d]">
                Confirm where the pothole is with GPS, EXIF, or a draggable pin.
              </p>
            </div>

            <div className="glass-panel rounded-[24px] p-6">
              <div className="inline-flex h-[36px] w-[42px] items-center justify-center rounded-[10px] bg-[#dcf6eb] font-mono-code text-[14px] text-[#168662]">
                03
              </div>
              <h3 className="mt-5 text-[21px] font-extrabold text-[#101820]">Track</h3>
              <p className="mt-1.5 text-[14px] font-medium text-[#4c5a6d]">
                Save your report ID or add your email for status updates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Road Condition / PSI & For City Teams */}
      <section className="canvas-gradient-bg py-12">
        <div className="mx-auto max-w-[1200px] px-4 grid gap-6 lg:grid-cols-2">
          {/* AI Severity Card */}
          <div className="glass-panel rounded-[25px] p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-mono-code text-[12px] text-[#1468d7] uppercase">
                CONTRACTOR PSI RATINGS
              </p>
              <h2 className="mt-3 text-[28px] sm:text-[32px] font-extrabold tracking-[-0.03em] text-[#101820]">
                Severity for potholes. PSI for companies.
              </h2>
              <p className="mt-2.5 text-[15px] font-medium leading-[1.45] text-[#4c5a6d]">
                AI classifies each pothole as High, Medium, or Low severity. Road contractors are graded from AAA to C based on open defects and repair speed.
              </p>

              <div className="mt-7 grid grid-cols-9 gap-1.5">
                {COMPANY_PSI_SCALE.map((item) => (
                  <div key={item.grade} className="text-center">
                    <div
                      className="h-2 w-full rounded-[4px]"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="mt-2 text-[11px] sm:text-[12px] font-bold text-[#101820]">
                      {item.grade}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between text-[12px] font-medium text-[#4c5a6d]">
                <span>Top contractor rating</span>
                <span>Lowest contractor rating</span>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-4 rounded-[16px] bg-white/70 p-3 border border-white">
              <img
                src="/assets/figma/sample-road.png"
                alt="Sample road damage"
                className="h-[58px] w-[91px] rounded-[12px] object-cover shrink-0"
              />
              <div>
                <div className="text-[14px] font-extrabold text-[#101820]">
                  Sample pothole · High severity
                </div>
                <div className="text-[12px] font-medium text-[#4c5a6d] mt-0.5">
                  Potholes: High / Medium / Low · Companies: PSI AAA–C
                </div>
              </div>
            </div>
          </div>

          {/* For City Teams Dark Card */}
          <div
            className="rounded-[25px] border border-white/60 p-7 sm:p-8 text-white flex flex-col justify-between shadow-[0_6px_17px_rgba(35,59,85,0.16)]"
            style={{
              background:
                "linear-gradient(133deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 45%, rgba(16,24,32,0.5) 100%), #222b38",
            }}
          >
            <div>
              <p className="font-mono-code text-[12px] text-[#b5d8ff] uppercase">
                FOR CITY TEAMS
              </p>
              <h2 className="mt-3 text-[32px] sm:text-[40px] font-extrabold leading-[1.1] tracking-[-0.04em]">
                Know where crews are needed first.
              </h2>
              <p className="mt-3 text-[15px] font-medium leading-[1.45] text-[#e3edf9]">
                Prioritise repairs by PSI grade, monitor live status funnels, and track contractor performance across road segments.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="btn-secondary-pill inline-flex h-[44px] items-center gap-2 px-5 text-[13px] font-bold"
                >
                  Open city dashboard
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/contractors"
                  className="inline-flex h-[44px] items-center gap-2 rounded-[22px] border border-white/25 px-5 text-[13px] font-bold text-white hover:bg-white/10 transition"
                >
                  Contractor ratings
                </Link>
              </div>
            </div>

            <div className="mt-7 rounded-[14px] bg-[#344559]/90 p-4 grid grid-cols-3 gap-4">
              <div>
                <div className="text-[11px] font-medium text-[#e3edf9]">Critical</div>
                <div className="mt-2 h-2 w-full rounded bg-[#b5d8ff]" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#e3edf9]">Scheduled</div>
                <div className="mt-2 h-2 w-3/4 rounded bg-[#b5d8ff]" />
              </div>
              <div>
                <div className="text-[11px] font-medium text-[#e3edf9]">Verified</div>
                <div className="mt-2 h-2 w-1/2 rounded bg-[#b5d8ff]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public Map Preview */}
      <section className="canvas-gradient-bg py-14">
        <div className="mx-auto max-w-[1200px] px-4 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono-code text-[12px] text-[#1468d7] uppercase">COMMUNITY MAP</p>
            <h2 className="mt-2 text-[34px] sm:text-[42px] font-extrabold leading-[1.14] tracking-[-0.03em] text-[#101820]">
              See what’s been reported nearby.
            </h2>
            <p className="mt-3 text-[15px] font-medium text-[#4c5a6d]">
              Explore reported hazards across the city without sharing personal details.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/map"
                className="btn-secondary-pill inline-flex h-[44px] items-center gap-2 px-5 text-[13px] font-bold"
              >
                Open public map
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/contractors"
                className="inline-flex h-[44px] items-center gap-2 rounded-[22px] px-4 text-[13px] font-bold text-[#1468d7] hover:bg-white/60"
              >
                <ShieldCheck className="size-4" />
                Contractor accountability
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InteractiveMap reports={publicReports} heightClass="h-[320px]" />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="canvas-gradient-bg py-12">
        <div className="mx-auto max-w-[1200px] px-4">
          <div className="glass-panel rounded-[30px] py-14 px-6 text-center">
            <h2 className="text-[38px] sm:text-[54px] font-extrabold tracking-[-0.04em] text-[#101820]">
              Spot a pothole?
            </h2>
            <p className="mt-3 text-[17px] font-medium text-[#4c5a6d]">
              A quick report helps crews find it sooner.
            </p>
            <div className="mt-7">
              <Link
                href="/report"
                className="btn-primary-pill inline-flex h-[44px] items-center gap-2 px-7 text-[13px] font-bold"
              >
                Report a pothole
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="canvas-gradient-bg border-t border-white/60 py-10 mt-auto">
        <div className="mx-auto max-w-[1200px] px-4 flex flex-col sm:flex-row items-center justify-between gap-6">
          <BrandLogo href="/" />
          <div className="flex flex-wrap items-center justify-center gap-6 text-[14px] font-bold text-[#4c5a6d]">
            <Link href="/map" className="hover:text-[#101820]">Live map</Link>
            <Link href="/track" className="hover:text-[#101820]">Track report</Link>
            <Link href="/contractors" className="hover:text-[#101820]">Contractors</Link>
            <Link href="/about" className="hover:text-[#101820]">About</Link>
            <Link href="/privacy" className="hover:text-[#101820]">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
