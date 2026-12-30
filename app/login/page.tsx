import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to KaiBigBackEats to save favorite Omaha spots, drop BigBack Scores, and submit hidden gems.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />
      <section className="flex flex-1 items-center justify-center px-6 py-16">
        <Suspense
          fallback={
            <div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-[#222222]" />
          }
        >
          <AuthForm mode="login" />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
