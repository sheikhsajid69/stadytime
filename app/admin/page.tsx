"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  UploadCloud,
  Mail,
  Link2,
  ArrowUpRight,
  PlusCircle,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

interface Stats {
  subjects: number;
  notes: number;
  newsletter: number;
  references: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1] as any,
      },
    }),
  };

  const statItems = [
    {
      title: "Subjects",
      value: stats?.subjects ?? 0,
      description: "Academic subject categories",
      icon: BookOpen,
      color: "from-blue-500 to-indigo-600",
      href: "/admin/subjects",
    },
    {
      title: "Uploaded Notes",
      value: stats?.notes ?? 0,
      description: "PDF, Word, Excel, PPTX, MD files",
      icon: UploadCloud,
      color: "from-emerald-500 to-teal-600",
      href: "/admin/uploads",
    },
    {
      title: "Newsletter Posts",
      value: stats?.newsletter ?? 0,
      description: "Daily announcements & feed items",
      icon: Mail,
      color: "from-purple-500 to-pink-600",
      href: "/admin/newsletter",
    },
    {
      title: "References",
      value: stats?.references ?? 0,
      description: "Videos, shorts, and external links",
      icon: Link2,
      color: "from-amber-500 to-orange-600",
      href: "/admin/references",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-white/50">
          Welcome back. Here is an overview of your Study Notes Hub content.
        </p>
      </div>

      {/* Grid Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              custom={index}
              initial="hidden"
              animate={loading ? "hidden" : "visible"}
              variants={cardVariants}
            >
              <Card className="relative overflow-hidden border-white/10 bg-white/[0.02] transition-all hover:border-white/20">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-white/40">
                    {item.title}
                  </CardTitle>
                  <div className={`rounded-lg bg-gradient-to-br ${item.color} p-2 shadow-lg shadow-indigo-500/10`}>
                    <Icon className="size-4 text-white" />
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="text-3xl font-extrabold text-white">
                    {loading ? "..." : item.value}
                  </div>
                  <p className="mt-1 text-[11px] text-white/40">{item.description}</p>

                  <Link
                    href={item.href}
                    className="absolute bottom-4 right-4 flex size-7 items-center justify-center rounded-full bg-white/5 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions & Recent Info */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Quick Actions */}
        <Card className="border-white/10 bg-white/[0.01]">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-white">Quick Actions</CardTitle>
            <CardDescription className="text-white/40">
              Create and manage content across pages immediately.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/admin/subjects"
              className={buttonVariants({
                variant: "outline",
                className: "h-14 justify-start border-white/10 bg-white/[0.02] text-white hover:bg-white/5 hover:border-white/25 rounded-xl gap-3"
              })}
            >
              <PlusCircle className="size-5 text-indigo-400" />
              <div className="text-left">
                <p className="text-sm font-semibold leading-none mb-1">New Subject</p>
                <p className="text-[10px] text-white/40 leading-none">Configure slugs/color</p>
              </div>
            </Link>
            <Link
              href="/admin/uploads"
              className={buttonVariants({
                variant: "outline",
                className: "h-14 justify-start border-white/10 bg-white/[0.02] text-white hover:bg-white/5 hover:border-white/25 rounded-xl gap-3"
              })}
            >
              <UploadCloud className="size-5 text-emerald-400" />
              <div className="text-left">
                <p className="text-sm font-semibold leading-none mb-1">Upload File</p>
                <p className="text-[10px] text-white/40 leading-none">Allowed: PDF, docx, etc.</p>
              </div>
            </Link>
            <Link
              href="/admin/newsletter"
              className={buttonVariants({
                variant: "outline",
                className: "h-14 justify-start border-white/10 bg-white/[0.02] text-white hover:bg-white/5 hover:border-white/25 rounded-xl gap-3"
              })}
            >
              <Mail className="size-5 text-purple-400" />
              <div className="text-left">
                <p className="text-sm font-semibold leading-none mb-1">Newsletter Post</p>
                <p className="text-[10px] text-white/40 leading-none">Compose custom markdown</p>
              </div>
            </Link>
            <Link
              href="/admin/references"
              className={buttonVariants({
                variant: "outline",
                className: "h-14 justify-start border-white/10 bg-white/[0.02] text-white hover:bg-white/5 hover:border-white/25 rounded-xl gap-3"
              })}
            >
              <Link2 className="size-5 text-amber-400" />
              <div className="text-left">
                <p className="text-sm font-semibold leading-none mb-1">Add Reference</p>
                <p className="text-[10px] text-white/40 leading-none">YouTube & iframe links</p>
              </div>
            </Link>
          </CardContent>
        </Card>

        {/* Tips / Instructions */}
        <Card className="border-white/10 bg-white/[0.01]">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="size-5 text-indigo-400" />
              Usage Guidelines
            </CardTitle>
            <CardDescription className="text-white/40">
              Tips for managing your portal effectively.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-white/70">
            <div className="rounded-lg bg-indigo-500/5 border border-indigo-500/10 p-3.5 leading-relaxed">
              <p className="font-semibold text-indigo-300 mb-1">Single Admin Account</p>
              This portal is designed for one admin. You control all content that is publicly visible to students. No public signup means your data is fully secure.
            </div>
            <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/10 p-3.5 leading-relaxed">
              <p className="font-semibold text-emerald-300 mb-1">Supported Formats</p>
              When uploading notes under a subject, only <code className="text-xs bg-white/10 px-1 rounded">.pdf</code>, <code className="text-xs bg-white/10 px-1 rounded">.md</code>, <code className="text-xs bg-white/10 px-1 rounded">.xlsx</code>, <code className="text-xs bg-white/10 px-1 rounded">.docx</code>, and <code className="text-xs bg-white/10 px-1 rounded">.pptx</code> files are allowed. Other extensions are blocked server-side.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
