"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  UploadCloud,
  Mail,
  Link2,
  LogOut,
  Menu,
  X,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import AdminGuard from "@/components/AdminGuard";
import { Button } from "@/components/ui/button";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/subjects", label: "Subjects", icon: BookOpen },
  { href: "/admin/uploads", label: "Upload Notes", icon: UploadCloud },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/references", label: "References", icon: Link2 },
] as const;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        router.push("/login");
        router.refresh();
      }
    } catch (e) {
      console.error("Logout failed", e);
    }
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-black text-white">
        {/* ─── 1. Desktop Sidebar ─── */}
        <aside className="hidden w-64 border-r border-white/10 bg-white/[0.01] backdrop-blur-md md:flex md:flex-col">
          <div className="flex h-16 items-center border-b border-white/10 px-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/25">
                <BookOpen className="size-4.5 text-white" />
              </div>
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-sm font-bold tracking-tight text-transparent">
                Admin Panel
              </span>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 px-4 py-6">
            {ADMIN_LINKS.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                    isActive(link.href)
                      ? "bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20"
                      : "text-white/60 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4.5 transition-colors duration-200",
                      isActive(link.href) ? "text-indigo-400" : "text-white/40 group-hover:text-white/70"
                    )}
                  />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-4">
            <div className="mb-4 flex items-center gap-3 px-2">
              <div className="flex size-9 items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/60">
                <User className="size-4.5" />
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-white/80">Admin Account</p>
                <p className="text-[10px] text-white/40">Status: Active</p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full justify-start gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-400/80 hover:bg-red-500/5 hover:text-red-400"
            >
              <LogOut className="size-4.5" />
              Sign Out
            </Button>
          </div>
        </aside>

        {/* ─── 2. Mobile Nav Header ─── */}
        <div className="flex flex-1 flex-col md:pl-0">
          <header className="flex h-16 items-center justify-between border-b border-white/10 bg-black/60 px-4 backdrop-blur-md md:hidden">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/25">
                <BookOpen className="size-4.5 text-white" />
              </div>
              <span className="text-sm font-bold tracking-tight">Admin Portal</span>
            </Link>

            <button
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="flex size-10 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            >
              {sidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </header>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {sidebarOpen && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSidebarOpen(false)}
                  className="fixed inset-0 z-40 bg-black md:hidden"
                />
                {/* Drawer Body */}
                <motion.aside
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-black p-6 md:hidden"
                >
                  <div className="mb-8 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/25">
                        <BookOpen className="size-4.5 text-white" />
                      </div>
                      <span className="text-sm font-bold tracking-tight">Admin Portal</span>
                    </Link>
                    <button
                      onClick={() => setSidebarOpen(false)}
                      className="flex size-8 items-center justify-center rounded-lg text-white/50 hover:bg-white/5 hover:text-white"
                    >
                      <X className="size-4.5" />
                    </button>
                  </div>

                  <nav className="flex-1 space-y-1">
                    {ADMIN_LINKS.map((link) => {
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setSidebarOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                            isActive(link.href)
                              ? "bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20"
                              : "text-white/60 hover:bg-white/5 hover:text-white"
                          )}
                        >
                          <Icon className="size-4.5 text-white/40" />
                          {link.label}
                        </Link>
                      );
                    })}
                  </nav>

                  <div className="mt-auto border-t border-white/10 pt-4">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setSidebarOpen(false);
                        handleLogout();
                      }}
                      className="w-full justify-start gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/5"
                    >
                      <LogOut className="size-4.5" />
                      Sign Out
                    </Button>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Main Area */}
          <main className="flex-1 overflow-auto bg-black p-6 md:p-8">
            <div className="mx-auto max-w-5xl">{children}</div>
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
