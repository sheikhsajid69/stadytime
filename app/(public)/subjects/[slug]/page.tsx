"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Search, FileText, Calendar, HelpCircle, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { Subject, Note } from "@/types";
import { EXTENSION_COLORS } from "@/types";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function PublicSubjectDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [subject, setSubject] = useState<Subject | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Filter note search state
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch all subjects first to find the one matching our slug
        const subjsRes = await fetch("/api/subjects");
        if (!subjsRes.ok) throw new Error();

        const subjectsData: Subject[] = await subjsRes.json();
        const found = subjectsData.find((s) => s.slug === slug);

        if (!found) {
          setError(true);
          setLoading(false);
          return;
        }

        setSubject(found);

        // Fetch notes for this specific subject
        const notesRes = await fetch(`/api/notes?subject_id=${found.id}`);
        if (notesRes.ok) {
          const notesData = await notesRes.json();
          // The API route getNotes filters on subject_id if passed
          const filtered = notesData.filter((n: Note) => n.subject_id === found.id);
          setNotes(filtered);
        }
      } catch (e) {
        console.error("Failed to load subject details:", e);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [slug]);

  // Format Bytes helper
  const formatBytes = (bytes: number | null) => {
    if (bytes === null || bytes === undefined) return "Unknown size";
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // Format Date helper
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  // Filter notes based on filename query
  const filteredNotes = notes.filter((note) =>
    note.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-black py-24">
        <Loader2 className="size-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="rounded-xl border border-white/10 bg-white/[0.01] p-8">
          <HelpCircle className="mx-auto size-12 text-red-400 mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">Subject Not Found</h3>
          <p className="text-sm text-white/50 mb-6">
            The subject category you are trying to view does not exist or has been removed.
          </p>
          <Link href="/" className={buttonVariants({ className: "bg-indigo-500 hover:bg-indigo-600 font-semibold w-full" })}>
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl w-full px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Back button */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-white/40 hover:text-white/80 transition-colors"
      >
        <ArrowLeft className="size-4" />
        Back to subjects
      </Link>

      {/* Header Banner */}
      <div
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-6 sm:p-8"
        style={
          {
            "--subject-color": subject.color,
          } as React.CSSProperties
        }
      >
        {/* Glow */}
        <div
          className="absolute -inset-px opacity-30 blur-2xl"
          style={{
            background: `radial-gradient(300px circle at 0% 0%, ${subject.color}15, transparent 60%)`,
          }}
        />

        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div
            className="flex size-14 items-center justify-center rounded-xl text-3xl shrink-0"
            style={{
              backgroundColor: `${subject.color}20`,
              boxShadow: `0 0 0 1px ${subject.color}35`,
            }}
          >
            {subject.icon}
          </div>
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl font-extrabold text-white sm:text-3xl truncate">
              {subject.name}
            </h1>
            {subject.description ? (
              <p className="text-sm text-white/60 leading-relaxed max-w-2xl">{subject.description}</p>
            ) : (
              <p className="text-sm italic text-white/40">No description provided.</p>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Notes list */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="size-5 text-indigo-400" />
            Subject Files
          </h2>

          {/* Search notes */}
          {notes.length > 0 && (
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 size-4 text-white/40" />
              <Input
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 border-white/10 bg-white/[0.04] pl-9 text-xs text-white placeholder:text-white/20 focus:border-indigo-500/50"
              />
            </div>
          )}
        </div>

        {notes.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-white/5 bg-white/[0.01]">
            <HelpCircle className="mx-auto size-12 text-white/15 mb-3" />
            <h4 className="text-sm font-bold text-white/60 mb-1">No notes uploaded</h4>
            <p className="text-xs text-white/40 italic">Notes and files for this subject will appear here once added by the admin.</p>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="py-12 text-center text-white/30 text-xs italic">
            No notes match your search.
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredNotes.map((note) => (
              <Link key={note.id} href={`/notes/${note.id}`} className="group block">
                <motion.div
                  whileHover={{ scale: 1.01, x: 2 }}
                  whileTap={{ scale: 0.99 }}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-colors duration-300 hover:border-white/15 hover:bg-white/[0.04]"
                >
                  <div className="flex items-center gap-3.5 min-w-0 pr-4">
                    <div
                      className="flex size-10 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold uppercase"
                      style={{
                        borderColor: `${EXTENSION_COLORS[note.file_extension]}25`,
                        backgroundColor: `${EXTENSION_COLORS[note.file_extension]}08`,
                        color: EXTENSION_COLORS[note.file_extension],
                      }}
                    >
                      {note.file_extension.replace(".", "")}
                    </div>

                    <div className="truncate space-y-0.5">
                      <h3 className="text-sm font-semibold text-white/80 group-hover:text-white truncate" title={note.filename}>
                        {note.filename}
                      </h3>
                      <div className="flex items-center gap-3 text-[10px] text-white/40 leading-none">
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3 text-white/30" />
                          {formatDate(note.created_at)}
                        </span>
                        <span>•</span>
                        <span>{formatBytes(note.file_size)}</span>
                      </div>
                    </div>
                  </div>

                  <Badge variant="outline" className="border-indigo-500/20 bg-indigo-500/5 text-[10px] text-indigo-300 px-2 py-0.5 rounded-full shrink-0 group-hover:bg-indigo-500/10 group-hover:text-indigo-200">
                    View File
                  </Badge>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
