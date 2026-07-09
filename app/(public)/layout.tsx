import React from "react";
import Navbar from "@/components/Navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
      {/* Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Footer */}
      <footer className="border-t border-foreground/10 bg-secondary/30 py-10 font-sans">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-foreground/5 pb-6">
            <div className="text-left space-y-1">
              <p className="text-xs font-bold text-foreground font-heading">
                &copy; {new Date().getFullYear()} Study Notes Hub. All rights reserved.
              </p>
              <p className="text-[10px] text-muted-foreground">
                Centralized learning, notes distribution, and reference curation portal.
              </p>
            </div>
            <div className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
              Made by{" "}
              <a
                href="https://github.com/sheikhsajid69"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline apple-active-scale"
              >
                S4JID
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
            <a
              href="https://github.com/sheikhsajid69"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline apple-active-scale"
            >
              GitHub
            </a>
            <span className="text-foreground/20">•</span>
            <a
              href="https://linkedin.com/in/sheikhsajid69"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline apple-active-scale"
            >
              LinkedIn
            </a>
            <span className="text-foreground/20">•</span>
            <a
              href="https://leetcode.com/sheikhsajid69"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline apple-active-scale"
            >
              Leetcode
            </a>
            <span className="text-foreground/20">•</span>
            <a
              href="https://x.com/sheikhsajid69"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline apple-active-scale"
            >
              X
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
