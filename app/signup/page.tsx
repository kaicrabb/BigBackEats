import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Join BigBackers",
  description:
    "Create a free BigBacker account on KaiBigBackEats to rate local food spots, save favorites, and submit hidden gems.",
};

export default function SignupPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />
      <section className="flex flex-1 items-center justify-center px-6 py-16">
        <Suspense
          fallback={
            <div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-[#222222]" />
          }
        >
          <AuthForm mode="signup" />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
