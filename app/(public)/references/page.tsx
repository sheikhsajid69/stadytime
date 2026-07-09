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
      <div className="text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-[10px] font-bold tracking-wider uppercase text-primary">
          <Sparkles className="size-3" />
          Curated Resources
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-heading" style={{ letterSpacing: "-0.28px" }}>
          Study References
        </h1>
        <p className="text-xs text-muted-foreground leading-relaxed font-sans">
          Curated collection of instructional videos, vertical Shorts, and external resource articles.
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-10">
          {/* Subject Tab Selectors */}
          <div className="flex justify-center">
            <div className="flex flex-wrap gap-2 justify-center max-w-3xl">
              <button
                onClick={() => setActiveSubjectId("all")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-all apple-active-scale ${
                  activeSubjectId === "all"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-foreground/10 bg-secondary/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                }`}
              >
                All Subjects
              </button>
              {subjects.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setActiveSubjectId(sub.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-all flex items-center gap-1.5 apple-active-scale ${
                    activeSubjectId === sub.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-foreground/10 bg-secondary/80 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                  }`}
                >
                  <span>{sub.icon}</span>
                  <span>{sub.name}</span>
                </button>
              ))}
            </div>
          </div>

          {currentRefs.length === 0 ? (
            <div className="py-24 text-center rounded-lg border border-foreground/5 bg-secondary/20">
              <HelpCircle className="mx-auto size-12 text-muted-foreground/30 mb-3" />
              <p className="text-xs text-muted-foreground italic">No curated references found for this subject selection.</p>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Video embeds section */}
              {videoRefs.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-xs font-bold text-foreground flex items-center gap-2 border-b border-foreground/10 pb-2 font-heading uppercase tracking-wide">
                    <Video className="size-4 text-primary" />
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
                        <Card className="border-foreground/10 bg-card overflow-hidden group rounded-lg hover:apple-shadow transition-all duration-300">
                          {/* 16:9 Video Box */}
                          <div className="relative aspect-video w-full bg-black/40 border-b border-foreground/10">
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
                          <div className="p-4 space-y-1 font-sans">
                            <span className="text-[10px] text-muted-foreground">
                              {ref.subject?.icon} {ref.subject?.name}
                            </span>
                            <h3 className="text-xs font-bold text-foreground leading-snug group-hover:text-primary transition-colors font-sans">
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
                  <h2 className="text-xs font-bold text-foreground flex items-center gap-2 border-b border-foreground/10 pb-2 font-heading uppercase tracking-wide">
                    <Smartphone className="size-4 text-primary" />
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
                        <Card className="border-foreground/10 bg-card overflow-hidden flex flex-col justify-between h-full group rounded-lg hover:apple-shadow transition-all duration-300">
                          {/* 9:16 Shorts Box */}
                          <div className="relative aspect-[9/16] w-full bg-black/40 border-b border-foreground/10">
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
                          <div className="p-3.5 space-y-0.5 font-sans">
                            <span className="text-[9px] text-muted-foreground">
                              {ref.subject?.icon} {ref.subject?.name}
                            </span>
                            <h3 className="text-[11px] font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-1">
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
                  <h2 className="text-xs font-bold text-foreground flex items-center gap-2 border-b border-foreground/10 pb-2 font-heading uppercase tracking-wide">
                    <Link2 className="size-4 text-primary" />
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
                          className="group block apple-active-scale"
                        >
                          <Card className="border-foreground/10 bg-card overflow-hidden hover:border-foreground/15 hover:apple-shadow transition-all duration-300 h-full flex flex-col justify-between rounded-lg">
                            <div className="p-4 flex gap-3">
                              {/* Left side Thumbnail */}
                              <div className="relative size-14 rounded-md bg-secondary border border-foreground/5 shrink-0 flex items-center justify-center overflow-hidden">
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
                                  <Link2 className="size-5 text-muted-foreground/30" />
                                )}
                              </div>

                              <div className="space-y-1 truncate font-sans">
                                <span className="text-[9px] text-muted-foreground">
                                  {ref.subject?.icon} {ref.subject?.name}
                                </span>
                                <h3 className="text-xs font-bold text-foreground truncate leading-snug group-hover:text-primary transition-colors font-sans">
                                  {ref.title}
                                </h3>
                                <p className="text-[10px] text-primary truncate flex items-center gap-1 font-semibold group-hover:underline">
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
