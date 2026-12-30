import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />
      <div className="flex-1">
        <AdminDashboard />
      </div>
      <Footer />
    </main>
  );
}
