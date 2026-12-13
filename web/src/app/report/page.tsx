"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, LocateFixed, Mail, RotateCcw, Search, Upload } from "lucide-react";
import { PublicNav } from "@/components/ui/PublicNav";
import { InteractiveMap } from "@/components/ui/InteractiveMap";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { apiFetch, type ReportItem } from "@/lib/api";
import { compressImage, extractExifGps } from "@/lib/imageUtils";

type Step = 1 | 2 | 3 | 4;

export default function ReportPage() {
  const [step, setStep] = useState<Step>(1);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [lat, setLat] = useState<number>(12.9716);
  const [lng, setLng] = useState<number>(77.5946);
  const [locationSource, setLocationSource] = useState<"gps" | "exif" | "manual">("manual");
  const [address, setAddress] = useState<string>("Bengaluru, Karnataka");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<{
    type: "upload" | "not_a_road" | "duplicate" | "offline";
    message: string;
    duplicate?: { id: string; address: string; distanceMeters: number };
  } | null>(null);
  const [createdReport, setCreatedReport] = useState<ReportItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude);
          setLng(pos.coords.longitude);
          setLocationSource("gps");
          reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        },
        () => {},
        { enableHighAccuracy: true, timeout: 6000 }
      );
    }
  }, []);

  async function reverseGeocode(latitude: number, longitude: number) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.display_name) {
          setAddress(data.display_name.split(",").slice(0, 3).join(", "));
        }
      }
    } catch {
      setAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
    }
  }

  async function handleAddressSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      );
      if (res.ok) {
        const items = await res.json();
        if (items && items[0]) {
          const newLat = Number(items[0].lat);
          const newLng = Number(items[0].lon);
          setLat(newLat);
          setLng(newLng);
          setLocationSource("manual");
          setAddress(items[0].display_name.split(",").slice(0, 3).join(", "));
        }
      }
    } catch {}
  }

  async function handleFileSelect(selected: File | null) {
    if (!selected) return;
    setErrorState(null);
    const exif = await extractExifGps(selected);
    if (exif && locationSource !== "gps") {
      setLat(exif.lat);
      setLng(exif.lng);
      setLocationSource("exif");
      reverseGeocode(exif.lat, exif.lng);
    }
    const compressed = await compressImage(selected);
    setFile(compressed);
    setPreviewUrl(URL.createObjectURL(compressed));
  }

  async function submitReport(force = false) {
    if (!file) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setErrorState({
        type: "offline",
        message: "You're offline. Your report hasn't been sent. Try again when you're connected.",
      });
      return;
    }

    setSubmitting(true);
    setErrorState(null);

    try {
      const form = new FormData();
      form.append("photo", file);
      form.append("lat", String(lat));
      form.append("lng", String(lng));
      form.append("address", address);
      if (note.trim()) form.append("note", note.trim());
      if (email.trim()) form.append("email", email.trim());
      if (force) form.append("force", "true");

      const res = await apiFetch<{ report: ReportItem }>("/api/reports", {
        method: "POST",
        body: form,
      });

      setCreatedReport(res.report);
      setStep(4);
    } catch (err) {
      const e = err as Error & { code?: string; payload?: { duplicate?: { id: string; address: string; distanceMeters: number } } };
      if (e.code === "not_a_road") {
        setErrorState({
          type: "not_a_road",
          message: "This doesn't look like a road. Retake the photo with the road and pothole in view.",
        });
      } else if (e.code === "duplicate_nearby") {
        setErrorState({
          type: "duplicate",
          message: "Already reported nearby. Add a +1 to the existing report instead of sending a duplicate.",
          duplicate: e.payload?.duplicate,
        });
      } else {
        setErrorState({
          type: "upload",
          message: e.message || "Upload couldn't finish. Your photo is still here. Check your connection and try again.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpvoteDuplicate(dupId: string) {
    setSubmitting(true);
    try {
      const res = await apiFetch<{ report: ReportItem }>(`/api/reports/${encodeURIComponent(dupId)}/upvote`, {
        method: "POST",
      });
      setCreatedReport(res.report);
      setErrorState(null);
      setStep(4);
    } catch {
      setErrorState({
        type: "upload",
        message: "Could not add +1 right now. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="canvas-gradient-bg min-h-screen pb-16 pt-4">
      <PublicNav active="report" />

      <main className="mx-auto mt-8 max-w-[1140px] px-4 grid gap-8 lg:grid-cols-12 items-start">
        {/* Left Context Panel (matches Figma Web report / Photo left card) */}
        <div
          className="hidden lg:flex lg:col-span-6 flex-col justify-between rounded-[30px] border border-white/95 p-8 shadow-[0_6px_17px_rgba(35,59,85,0.09)]"
          style={{
            background:
              "linear-gradient(117deg, rgba(255,255,255,0.65) 0%, rgba(234,242,255,0.85) 100%)",
          }}
        >
          <div>
            <p className="font-mono-code text-[11px] tracking-[0.06em] text-[#1468d7] uppercase">
              COMMUNITY ROAD REPORTING
            </p>
            <h1 className="mt-3 text-[44px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#101820]">
              {step === 4 ? "Follow the fix." : "Better roads start with one report."}
            </h1>
            <p className="mt-3 text-[16px] font-medium text-[#4c5a6d]">
              {step === 4
                ? "Your report is logged and scored. Track its progress anytime."
                : "A photo and a location help crews find the right spot."}
            </p>
          </div>
          <img
            src="/assets/figma/road-network.png"
            alt="Road network"
            className="mt-8 w-full max-w-[460px] mx-auto rounded-[20px] object-cover"
          />
        </div>

        {/* Right Form Card (390px-480px card matching Figma) */}
        <div className="lg:col-span-6">
          <div className="glass-panel rounded-[28px] p-6 sm:p-8 max-w-[480px] mx-auto">
            {/* Visible 3-Step Progress Bar */}
            {step < 4 && (
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { num: 1, label: "1  Photo" },
                  { num: 2, label: "2  Location" },
                  { num: 3, label: "3  Review" },
                ].map((s) => (
                  <div key={s.num}>
                    <div
                      className={`h-1 rounded-full transition-colors ${
                        step >= s.num ? "bg-[#1468d7]" : "bg-[#dce3ed]"
                      }`}
                    />
                    <p
                      className={`mt-2 text-[12px] font-bold ${
                        step === s.num ? "text-[#222b38]" : "text-[#4c5a6d]"
                      }`}
                    >
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Step 1: Photo */}
            {step === 1 && (
              <div>
                <p className="font-mono-code text-[10px] text-[#1468d7] uppercase">
                  REPORT A POTHOLE
                </p>
                <h2 className="mt-2 text-[28px] font-extrabold tracking-[-0.03em] text-[#101820]">
                  Add a road photo
                </h2>
                <p className="mt-1 text-[14px] font-medium text-[#4c5a6d]">
                  Take a clear photo from a safe spot.
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                />

                {!previewUrl ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFileSelect(e.dataTransfer.files?.[0] || null);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
                    className="mt-5 cursor-pointer rounded-[20px] border-2 border-dashed border-[#c7d3e3] bg-[#f1f3f6]/90 p-7 text-center hover:border-[#1468d7] transition"
                  >
                    <div className="mx-auto flex size-[52px] items-center justify-center rounded-[16px] bg-[#eaf2ff] text-[#1468d7] shadow-sm">
                      <Upload className="size-6" />
                    </div>
                    <p className="mt-4 text-[18px] font-extrabold text-[#101820]">Upload a photo</p>
                    <p className="mt-1 text-[13px] font-medium text-[#4c5a6d]">
                      Tap to choose a file or drag and drop
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 relative overflow-hidden rounded-[20px] border border-white shadow-sm">
                    <img
                      src={previewUrl}
                      alt="Road photo preview"
                      className="h-[240px] w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setPreviewUrl(null);
                      }}
                      className="btn-secondary-pill absolute bottom-3 right-3 inline-flex h-[36px] items-center gap-1.5 px-3.5 text-[12px] font-bold"
                    >
                      <RotateCcw className="size-3.5" />
                      Retake
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="btn-secondary-pill mt-4 inline-flex h-[44px] w-full items-center justify-center gap-2 text-[13px] font-bold"
                >
                  <Camera className="size-4" />
                  Take photo with camera
                </button>

                <button
                  type="button"
                  disabled={!file}
                  onClick={() => setStep(2)}
                  className="btn-primary-pill mt-3 inline-flex h-[44px] w-full items-center justify-center gap-2 text-[13px] font-bold"
                >
                  Continue to location
                  <ArrowRight className="size-4" />
                </button>
              </div>
            )}

            {/* Step 2: Location */}
            {step === 2 && (
              <div>
                <p className="font-mono-code text-[10px] text-[#1468d7] uppercase">
                  STEP 2 · PIN LOCATION
                </p>
                <h2 className="mt-2 text-[28px] font-extrabold tracking-[-0.03em] text-[#101820]">
                  Where is the pothole?
                </h2>
                <p className="mt-1 text-[14px] font-medium text-[#4c5a6d]">
                  Drag the pin or search an address to adjust.
                </p>

                <form onSubmit={handleAddressSearch} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search street or landmark..."
                    className="h-[42px] flex-1 rounded-[13px] border border-[#dce3ed] bg-white px-3 text-[13px] font-medium text-[#101820] focus:border-[#1468d7] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Search address"
                    className="btn-secondary-pill inline-flex h-[42px] items-center justify-center px-3.5"
                  >
                    <Search className="size-4" />
                  </button>
                </form>

                <div className="mt-3">
                  <InteractiveMap
                    draggablePin={{ lat, lng }}
                    onPinMove={(newLat, newLng) => {
                      setLat(newLat);
                      setLng(newLng);
                      setLocationSource("manual");
                      reverseGeocode(newLat, newLng);
                    }}
                    heightClass="h-[230px]"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-[14px] bg-white/80 px-3.5 py-2.5 border border-[#dce3ed]">
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-bold text-[#101820]">{address}</div>
                    <div className="font-mono-code text-[11px] text-[#4c5a6d]">
                      {lat.toFixed(5)}, {lng.toFixed(5)} · {locationSource.toUpperCase()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.geolocation?.getCurrentPosition((pos) => {
                        setLat(pos.coords.latitude);
                        setLng(pos.coords.longitude);
                        setLocationSource("gps");
                        reverseGeocode(pos.coords.latitude, pos.coords.longitude);
                      });
                    }}
                    aria-label="Use my current location"
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#eaf2ff] text-[#1468d7]"
                  >
                    <LocateFixed className="size-4" />
                  </button>
                </div>

                <div className="mt-3">
                  <label htmlFor="report-note" className="block text-[12px] font-bold text-[#101820]">
                    Optional note
                  </label>
                  <input
                    id="report-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Near bus stop, deep edge"
                    className="mt-1 h-[42px] w-full rounded-[13px] border border-[#dce3ed] bg-white px-3 text-[13px] font-medium text-[#101820] focus:border-[#1468d7] focus:outline-none"
                  />
                </div>

                <div className="mt-5 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-secondary-pill inline-flex h-[44px] items-center justify-center gap-1.5 px-4 text-[13px] font-bold"
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="btn-primary-pill inline-flex h-[44px] flex-1 items-center justify-center gap-2 text-[13px] font-bold"
                  >
                    Review report
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review & Send */}
            {step === 3 && (
              <div>
                <p className="font-mono-code text-[10px] text-[#1468d7] uppercase">
                  STEP 3 · REVIEW & SEND
                </p>
                <h2 className="mt-2 text-[28px] font-extrabold tracking-[-0.03em] text-[#101820]">
                  Ready to submit
                </h2>
                <p className="mt-1 text-[14px] font-medium text-[#4c5a6d]">
                  AI will score the road surface as soon as you send.
                </p>

                <div className="mt-4 flex items-center gap-3.5 rounded-[16px] bg-white/80 p-3 border border-[#dce3ed]">
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Selected pothole"
                      className="size-[64px] rounded-[12px] object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-extrabold text-[#101820]">{address}</div>
                    <div className="font-mono-code text-[11px] text-[#4c5a6d] mt-0.5">
                      {lat.toFixed(5)}, {lng.toFixed(5)}
                    </div>
                    {note && <div className="text-[12px] text-[#4c5a6d] mt-0.5 truncate">{note}</div>}
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="citizen-email" className="flex items-center gap-1.5 text-[12px] font-bold text-[#101820]">
                    <Mail className="size-3.5 text-[#1468d7]" />
                    Email for status updates (optional)
                  </label>
                  <input
                    id="citizen-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 h-[42px] w-full rounded-[13px] border border-[#dce3ed] bg-white px-3 text-[13px] font-medium text-[#101820] focus:border-[#1468d7] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[#4c5a6d]">
                    Stored separately from public map data. Used only to send confirmation & repair updates.
                  </p>
                </div>

                {/* Edge / Error States */}
                {submitting && (
                  <div className="mt-4 rounded-[16px] bg-[#eaf2ff] p-4 border border-[#c6ddff]">
                    <div className="text-[13px] font-extrabold text-[#101820]">Checking the photo…</div>
                    <div className="text-[12px] text-[#4c5a6d] mt-0.5">
                      Uploading photo and computing PSI severity grade.
                    </div>
                    <div className="mt-3 h-2.5 w-2/3 animate-pulse rounded-full bg-[#c6ddff]" />
                  </div>
                )}

                {errorState && (
                  <div className="mt-4 rounded-[16px] bg-[#fbeaf0] p-4 border border-[#efc1d0]">
                    <div className="text-[13px] font-extrabold text-[#ab3155]">
                      {errorState.type === "not_a_road"
                        ? "This doesn't look like a road"
                        : errorState.type === "duplicate"
                        ? "Already reported nearby"
                        : errorState.type === "offline"
                        ? "You're offline"
                        : "Upload couldn't finish"}
                    </div>
                    <p className="mt-1 text-[12px] text-[#4c5a6d]">{errorState.message}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {errorState.type === "not_a_road" && (
                        <button
                          type="button"
                          onClick={() => {
                            setErrorState(null);
                            setStep(1);
                          }}
                          className="btn-primary-pill px-4 py-2 text-[12px] font-bold"
                        >
                          Take another photo
                        </button>
                      )}
                      {errorState.type === "duplicate" && errorState.duplicate && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpvoteDuplicate(errorState.duplicate!.id)}
                            className="btn-primary-pill px-4 py-2 text-[12px] font-bold"
                          >
                            Add a +1 ({errorState.duplicate.id})
                          </button>
                          <button
                            type="button"
                            onClick={() => submitReport(true)}
                            className="btn-secondary-pill px-4 py-2 text-[12px] font-bold"
                          >
                            Submit anyway
                          </button>
                        </>
                      )}
                      {(errorState.type === "upload" || errorState.type === "offline") && (
                        <button
                          type="button"
                          onClick={() => submitReport(false)}
                          className="btn-primary-pill px-4 py-2 text-[12px] font-bold"
                        >
                          Retry upload
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-5 flex gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep(2)}
                    className="btn-secondary-pill inline-flex h-[44px] items-center justify-center gap-1.5 px-4 text-[13px] font-bold"
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => submitReport(false)}
                    className="btn-primary-pill inline-flex h-[44px] flex-1 items-center justify-center gap-2 text-[13px] font-bold"
                  >
                    {submitting ? "Submitting…" : "Submit report"}
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Confirmation + PSI Reveal */}
            {step === 4 && createdReport && (
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex size-[44px] items-center justify-center rounded-full bg-[#e8f7f1] text-[#168662]">
                    <CheckCircle2 className="size-6" />
                  </div>
                  <div>
                    <p className="font-mono-code text-[11px] text-[#168662] uppercase">REPORT SAVED</p>
                    <h2 className="text-[24px] font-extrabold text-[#101820] leading-tight">
                      {createdReport.id}
                    </h2>
                  </div>
                </div>

                <div className="mt-5 rounded-[18px] bg-white/85 p-4 border border-[#dce3ed]">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-bold text-[#4c5a6d]">AI Pothole Severity</span>
                    <SeverityBadge severity={createdReport.severity} />
                  </div>
                  <div className="mt-3 text-[13px] font-medium text-[#101820]">
                    {createdReport.address}
                  </div>
                  <div className="font-mono-code text-[11px] text-[#4c5a6d] mt-1">
                    {createdReport.lat.toFixed(5)}, {createdReport.lng.toFixed(5)}
                  </div>
                  <p className="mt-2 text-[12px] text-[#4c5a6d]">
                    City teams review verified reports and schedule repair crews.
                    {email ? " A confirmation email has been sent." : ""}
                  </p>
                </div>

                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    href={`/track?id=${encodeURIComponent(createdReport.id)}`}
                    className="btn-primary-pill inline-flex h-[44px] items-center justify-center gap-2 text-[13px] font-bold"
                  >
                    Track report status
                    <ArrowRight className="size-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setPreviewUrl(null);
                      setNote("");
                      setCreatedReport(null);
                      setStep(1);
                    }}
                    className="btn-secondary-pill inline-flex h-[44px] items-center justify-center text-[13px] font-bold"
                  >
                    Submit another report
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
