import { Logo } from "@/components/shared/logo";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-neutral-900 via-neutral-900 to-brand-900 px-4">
      <div className="w-full max-w-sm rounded-lg border-t-8 border-brand-500 bg-white p-6 shadow-xl">
        <Logo className="mx-auto mb-6 h-24 w-auto" />
        {children}
      </div>
    </main>
  );
}
