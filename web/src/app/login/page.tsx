"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { apiFetch } from "@/lib/api";

export default function CitySignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("ops@city.gov");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ token: string; email: string }>("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("pt_admin_token", res.token);
      localStorage.setItem("pt_admin_email", res.email);
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="canvas-gradient-bg min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[492px]">
        <div className="mb-6">
          <BrandLogo href="/" />
        </div>

        <div className="glass-panel rounded-[28px] p-7 sm:p-8">
          <div className="flex size-[47px] items-center justify-center rounded-[16px] bg-[#eaf2ff] text-[#1468d7] border border-white shadow-sm">
            <Lock className="size-5" />
          </div>

          <h1 className="mt-5 text-[30px] font-extrabold tracking-[-0.03em] text-[#101820]">
            City team sign-in
          </h1>
          <p className="mt-1.5 text-[14px] font-medium text-[#4c5a6d]">
            Enter your work email and operations password to access the dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="work-email" className="block text-[13px] font-bold text-[#101820]">
                Work email
              </label>
              <input
                id="work-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@city.gov"
                className="mt-1.5 h-[44px] w-full rounded-[13px] border border-[#dce3ed] bg-[#f1f3f6]/80 px-3.5 text-[13px] font-medium text-[#101820] focus:border-[#1468d7] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ops-password" className="block text-[13px] font-bold text-[#101820]">
                Password
              </label>
              <input
                id="ops-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter dashboard password"
                className="mt-1.5 h-[44px] w-full rounded-[13px] border border-[#dce3ed] bg-[#f1f3f6]/80 px-3.5 text-[13px] font-medium text-[#101820] focus:border-[#1468d7] focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-[13px] bg-[#fbeaf0] px-3.5 py-2.5 text-[12px] font-bold text-[#ab3155] border border-[#efc1d0]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary-pill inline-flex h-[44px] w-full items-center justify-center gap-2 text-[13px] font-bold"
            >
              {loading ? "Signing in…" : "Continue to dashboard"}
              <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-[#dce3ed] pt-4 text-[13px] font-medium text-[#4c5a6d]">
            Dashboard access is restricted to authorized city staff.
          </div>
        </div>

        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1468d7] hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to public site
        </Link>
      </div>
    </div>
  );
}
