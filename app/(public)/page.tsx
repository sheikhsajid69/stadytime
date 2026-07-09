"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, FileText, Mail, ArrowRight, Loader2, Sparkles, HelpCircle } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import SubjectCard from "@/components/SubjectCard";
import type { Subject, Note, NewsletterPost } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export default function PublicLandingPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [posts, setPosts] = useState<NewsletterPost[]>([]);
  const [loading, setLoading] = useState(true);

  // Search query state
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [subjsRes, notesRes, postsRes] = await Promise.all([
          fetch("/api/subjects"),
          fetch("/api/notes"),
          fetch("/api/newsletter"),
        ]);

        if (subjsRes.ok && notesRes.ok && postsRes.ok) {
          setSubjects(await subjsRes.json());
          setNotes(await notesRes.json());
          setPosts(await postsRes.json());
        }
      } catch (e) {
        console.error("Failed to load dashboard data:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter subjects based on query
  // A subject matches if its name matches, OR if it contains notes matching the query
  const filteredSubjects = subjects.filter((subj) => {
    const query = searchQuery.toLowerCase();
    if (!query) return true;

    const nameMatches = subj.name.toLowerCase().includes(query) || (subj.description || "").toLowerCase().includes(query);
    const hasMatchingNotes = notes.some(
      (note) => note.subject_id === subj.id && note.filename.toLowerCase().includes(query)
    );

    return nameMatches || hasMatchingNotes;
  });

  const getNoteCount = (subjectId: string) => {
    return notes.filter((note) => note.subject_id === subjectId).length;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as any } },
  };

  const latestPost = posts[0];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
      {/* ─── 1. Hero Section ─── */}
      <div className="relative text-center max-w-2xl mx-auto space-y-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-[10px] font-bold tracking-wider uppercase text-primary"
        >
          <Sparkles className="size-3" />
          Centralized Study Portal
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-heading leading-tight"
          style={{ letterSpacing: "-0.28px" }}
        >
          Study Notes <span className="text-primary font-bold">Hub</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-sm text-muted-foreground sm:text-base leading-relaxed max-w-lg mx-auto font-sans"
        >
          Your central space for notes, resources, reference videos, and daily newsletter announcements. Search and filter instantly below.
        </motion.p>
      </div>

      {/* ─── 2. Search & Stats Block ─── */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-12"
        >
          {/* Search bar */}
          <div className="max-w-md mx-auto">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search subjects or note filenames..."
            />
          </div>

          {/* Subjects Grid */}
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-foreground/10 pb-3">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2 font-heading uppercase tracking-wide">
                <BookOpen className="size-4 text-primary" />
                Subjects
              </h2>
              <span className="text-xs text-muted-foreground">
                Showing {filteredSubjects.length} of {subjects.length} subjects
              </span>
            </div>

            {filteredSubjects.length === 0 ? (
              <div className="py-16 text-center rounded-lg border border-foreground/5 bg-secondary/20">
                <HelpCircle className="mx-auto size-12 text-muted-foreground/30 mb-3" />
                <p className="text-xs text-muted-foreground italic">No subjects match your search filters.</p>
              </div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filteredSubjects.map((subj) => (
                  <motion.div key={subj.id} variants={itemVariants}>
                    <SubjectCard subject={subj} noteCount={getNoteCount(subj.id)} />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>

          {/* ─── 3. Stats & Newsletter Double Section ─── */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Quick Stats card */}
            <Card className="border-foreground/10 bg-card flex flex-col justify-between p-6 rounded-lg">
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-4 font-heading">Portal Statistics</h3>
                <div className="space-y-3.5 font-sans">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Subjects Categorized</span>
                    <span className="text-xs font-bold text-foreground">{subjects.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Uploaded Files</span>
                    <span className="text-xs font-bold text-foreground">{notes.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Newsletter Posts</span>
                    <span className="text-xs font-bold text-foreground">{posts.length}</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-foreground/5 mt-4 text-[10px] text-muted-foreground/75 italic">
                Active portal with real-time updates.
              </div>
            </Card>

            {/* Newsletter preview card */}
            <Card className="md:col-span-2 border-foreground/10 bg-card overflow-hidden flex flex-col justify-between rounded-lg">
              <div>
                <CardHeader className="pb-3 pt-6 px-6">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-heading">Latest Newsletter</CardTitle>
                    <Mail className="size-3.5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 px-6">
                  {latestPost ? (
                    <>
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide">
                        {formatDate(latestPost.published_date)}
                      </span>
                      <h4 className="text-sm font-bold text-foreground leading-tight line-clamp-1 font-heading">
                        {latestPost.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed font-sans">
                        {latestPost.body.replace(/[#*`_-]/g, "")}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">No newsletter posts written yet.</p>
                  )}
                </CardContent>
              </div>

              <div className="p-6 pt-0">
                <Link
                  href="/newsletter"
                  className={buttonVariants({
                    variant: "ghost",
                    className: "h-9 text-xs font-semibold text-primary hover:underline hover:bg-transparent gap-1.5 p-0 self-start inline-flex items-center apple-active-scale"
                  })}
                >
                  View Newsletter Archive
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}
