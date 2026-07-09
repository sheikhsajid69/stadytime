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
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* ─── 1. Hero Section ─── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300"
        >
          <Sparkles className="size-3.5" />
          Centralized Study Portal
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl"
        >
          Study Notes <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">Hub</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-base text-white/50 sm:text-lg leading-relaxed max-w-2xl mx-auto"
        >
          Your central space for notes, resources, reference videos, and daily newsletter announcements. Search and filter instantly below.
        </motion.p>
      </div>

      {/* ─── 2. Search & Stats Block ─── */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-10"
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
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <BookOpen className="size-5 text-indigo-400" />
                Subjects
              </h2>
              <span className="text-xs text-white/40">
                Showing {filteredSubjects.length} of {subjects.length} subjects
              </span>
            </div>

            {filteredSubjects.length === 0 ? (
              <div className="py-16 text-center rounded-2xl border border-white/5 bg-white/[0.01]">
                <HelpCircle className="mx-auto size-12 text-white/10 mb-3" />
                <p className="text-sm text-white/40 italic">No subjects match your search filters.</p>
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
            <Card className="border-white/10 bg-white/[0.01] flex flex-col justify-between p-6">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4">Portal Statistics</h3>
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/60">Subjects Categorized</span>
                    <span className="text-sm font-bold text-white">{subjects.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/60">Uploaded Files</span>
                    <span className="text-sm font-bold text-white">{notes.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/60">Newsletter Posts</span>
                    <span className="text-sm font-bold text-white">{posts.length}</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-white/5 mt-4 text-[10px] text-white/30 italic">
                Active portal with real-time updates.
              </div>
            </Card>

            {/* Newsletter preview card */}
            <Card className="md:col-span-2 border-white/10 bg-white/[0.01] overflow-hidden flex flex-col justify-between">
              <div>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold uppercase tracking-wider text-white/40">Latest Newsletter</CardTitle>
                    <Mail className="size-4 text-purple-400" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {latestPost ? (
                    <>
                      <span className="text-[10px] font-semibold text-white/30 uppercase tracking-wide">
                        {formatDate(latestPost.published_date)}
                      </span>
                      <h4 className="text-base font-bold text-white leading-tight line-clamp-1">
                        {latestPost.title}
                      </h4>
                      <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">
                        {latestPost.body.replace(/[#*`_-]/g, "")}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-white/30 italic">No newsletter posts written yet.</p>
                  )}
                </CardContent>
              </div>

              <div className="p-6 pt-0">
                <Link
                  href="/newsletter"
                  className={buttonVariants({
                    variant: "ghost",
                    className: "h-9 px-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:bg-white/5 gap-1.5 p-0 self-start inline-flex items-center"
                  })}
                >
                  View Newsletter Archive
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}
