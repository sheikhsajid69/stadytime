import React from "react";
import Navbar from "@/components/Navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-black text-white">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 -z-10 size-[500px] rounded-full bg-indigo-500/5 blur-3xl" />
      <div className="absolute bottom-0 left-0 -z-10 size-[500px] rounded-full bg-violet-500/5 blur-3xl" />

      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-white/[0.01] py-8">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} Study Notes Hub. All rights reserved.
          </p>
          <p className="mt-1 text-[10px] text-white/30">
            Built for centralized learning, notes distribution, and reference curation.
          </p>
        </div>
      </footer>
    </div>
  );
}
