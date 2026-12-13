import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "City Operations Login",
  description: "Sign in to the Smart Road Management municipal operations dashboard.",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
