"use client";

import React, { useEffect, useState } from "react";
import { Video, Smartphone, Link2, ExternalLink, Loader2, Sparkles, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Subject, Reference } from "@/types";

export default function PublicReferencesPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [references, setReferences] = useState<Reference[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected subject filter state
  const [activeSubjectId, setActiveSubjectId] = useState<string>("all");

  useEffect(() => {
    async function loadData() {
      try {
        const [subjsRes, refsRes] = await Promise.all([
          fetch("/api/subjects"),
          fetch("/api/references"),
        ]);

        if (subjsRes.ok && refsRes.ok) {
          const subjsData: Subject[] = await subjsRes.json();
          const refsData: Reference[] = await refsRes.json();

          setSubjects(subjsData);
          setReferences(refsData);
        }
      } catch (e) {
        console.error("Failed to load reference listings:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const getFilteredReferences = () => {
    if (activeSubjectId === "all") return references;
    return references.filter((ref) => ref.subject_id === activeSubjectId);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  // Helper to extract clean youtube video ID if no embed code is supplied
  const getYoutubeEmbedUrl = (url: string) => {
    try {
      const parsed = new URL(url);
      let videoId = "";
      if (parsed.hostname.includes("youtube.com")) {
        videoId = parsed.searchParams.get("v") || "";
      } else if (parsed.hostname.includes("youtu.be")) {
        videoId = parsed.pathname.substring(1);
      }
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
      return url;
    } catch {
      return url;
    }
  };

  const currentRefs = getFilteredReferences();

  // Divide into Video, Shorts, and Links for structured grids
  const videoRefs = currentRefs.filter((r) => r.type === "video");
  const shortRefs = currentRefs.filter((r) => r.type === "short");
  const linkRefs = currentRefs.filter((r) => r.type === "link");

  return (
    <div className="mx-auto max-w-6xl w-full px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* Hero Header */}
      <div className="text-center max-w-xl mx-auto space-y-3.5">
        <div className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
          <Sparkles className="size-3.5" />
          Curated Resources
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Study References
        </h1>
        <p className="text-sm text-white/50 leading-relaxed">
          Curated collection of instructional videos, vertical Shorts, and external resource articles.
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-emerald-500" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Subject Tab Selectors */}
          <div className="flex justify-center">
            <div className="flex flex-wrap gap-2 justify-center max-w-3xl">
              <button
                onClick={() => setActiveSubjectId("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-all ${
                  activeSubjectId === "all"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                    : "border-white/10 bg-white/[0.02] text-white/60 hover:border-white/20 hover:text-white"
                }`}
              >
                All Subjects
              </button>
              {subjects.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubjectId(sub.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                    activeSubjectId === sub.id
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                      : "border-white/10 bg-white/[0.02] text-white/60 hover:border-white/20 hover:text-white"
                  }`}
                >
                  <span>{sub.icon}</span>
                  <span>{sub.name}</span>
                </button>
              ))}
            </div>
          </div>

          {currentRefs.length === 0 ? (
            <div className="py-24 text-center rounded-2xl border border-white/5 bg-white/[0.01]">
              <HelpCircle className="mx-auto size-12 text-white/10 mb-3" />
              <p className="text-sm text-white/40 italic">No curated references found for this subject selection.</p>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Video embeds section */}
              {videoRefs.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
                    <Video className="size-4.5 text-indigo-400" />
                    Lecture Videos & Tutorials
                  </h2>

                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid gap-6 sm:grid-cols-2"
                  >
                    {videoRefs.map((ref) => (
                      <motion.div key={ref.id} variants={cardVariants}>
                        <Card className="border-white/10 bg-white/[0.01] overflow-hidden group">
                          {/* 16:9 Video Box */}
                          <div className="relative aspect-video w-full bg-black/40 border-b border-white/5">
                            {ref.embed_code ? (
                              <div
                                className="w-full h-full [&_iframe]:w-full [&_iframe]:h-full"
                                dangerouslySetInnerHTML={{ __html: ref.embed_code }}
                              />
                            ) : (
                              <iframe
                                src={getYoutubeEmbedUrl(ref.url)}
                                className="w-full h-full border-0"
                                allowFullScreen
                                title={ref.title}
                              />
                            )}
                          </div>
                          <div className="p-4 space-y-1">
                            <span className="text-[10px] text-white/40">
                              {ref.subject?.icon} {ref.subject?.name}
                            </span>
                            <h3 className="text-sm font-bold text-white leading-snug group-hover:text-indigo-300 transition-colors">
                              {ref.title}
                            </h3>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              )}

              {/* Shorts section */}
              {shortRefs.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
                    <Smartphone className="size-4.5 text-pink-400" />
                    Short & Quick Concepts
                  </h2>

                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
                  >
                    {shortRefs.map((ref) => (
                      <motion.div key={ref.id} variants={cardVariants}>
                        <Card className="border-white/10 bg-white/[0.01] overflow-hidden flex flex-col justify-between h-full group">
                          {/* 9:16 Shorts Box */}
                          <div className="relative aspect-[9/16] w-full bg-black/40 border-b border-white/5">
                            {ref.embed_code ? (
                              <div
                                className="w-full h-full [&_iframe]:w-full [&_iframe]:h-full"
                                dangerouslySetInnerHTML={{ __html: ref.embed_code }}
                              />
                            ) : (
                              <iframe
                                src={getYoutubeEmbedUrl(ref.url)}
                                className="w-full h-full border-0"
                                allowFullScreen
                                title={ref.title}
                              />
                            )}
                          </div>
                          <div className="p-3.5 space-y-0.5">
                            <span className="text-[9px] text-white/40">
                              {ref.subject?.icon} {ref.subject?.name}
                            </span>
                            <h3 className="text-xs font-bold text-white leading-snug group-hover:text-pink-300 transition-colors line-clamp-1">
                              {ref.title}
                            </h3>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              )}

              {/* Links section */}
              {linkRefs.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
                    <Link2 className="size-4.5 text-emerald-400" />
                    External Resources & Readings
                  </h2>

                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                  >
                    {linkRefs.map((ref) => (
                      <motion.div key={ref.id} variants={cardVariants}>
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group block"
                        >
                          <Card className="border-white/10 bg-white/[0.01] overflow-hidden hover:border-white/20 transition-all duration-300 h-full flex flex-col justify-between">
                            <div className="p-4 flex gap-3">
                              {/* Left side Thumbnail */}
                              <div className="relative size-14 rounded-lg bg-white/[0.03] border border-white/10 shrink-0 flex items-center justify-center overflow-hidden">
                                {ref.thumbnail_url ? (
                                  <img
                                    src={ref.thumbnail_url}
                                    alt=""
                                    className="size-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <Link2 className="size-5 text-white/25" />
                                )}
                              </div>

                              <div className="space-y-1 truncate">
                                <span className="text-[9px] text-white/40">
                                  {ref.subject?.icon} {ref.subject?.name}
                                </span>
                                <h3 className="text-xs font-bold text-white truncate leading-snug group-hover:text-emerald-300 transition-colors">
                                  {ref.title}
                                </h3>
                                <p className="text-[10px] text-indigo-400 truncate flex items-center gap-1">
                                  Go to reference
                                  <ExternalLink className="size-2.5" />
                                </p>
                              </div>
                            </div>
                          </Card>
                        </a>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
