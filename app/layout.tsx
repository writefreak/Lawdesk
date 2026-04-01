import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "LexDesk — Counsel's Private Toolkit",
  description: "Private utility dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen bg-cream">
        <Sidebar />
        <main className="flex-1 ml-64 min-h-screen relative z-10">
          {children}
        </main>
      </body>
    </html>
  );
}
