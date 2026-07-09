"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, HelpCircle, Loader2 } from "lucide-react";
import FileViewer from "@/components/FileViewer";
import { buttonVariants } from "@/components/ui/button";
import type { Note } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PublicNoteViewerPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadNote() {
      try {
        const res = await fetch(`/api/notes/${id}`);
        if (res.ok) {
          const data = await res.json();
          // The API serves metadata when called as JSON (fetch headers ask for json or it resolves the response body)
          // Wait, the API GET `/api/notes/[id]` returns file buffer when called directly. But if called by client fetch,
          // wait, our API GET endpoint returns Response(buffer) or JSON if error.
          // Wait! Let's check how our `/api/notes/[id]` GET is implemented.
          // Ah! Our `/api/notes/[id]/route.ts` serves the file buffer directly if ok. It does NOT serve metadata when called.
          // How do we fetch the metadata for the file?
          // Let's look at `/api/notes/[id]/route.ts` we wrote earlier.
          // Yes: it downloads the buffer from storage and sets headers like Content-Type. It does NOT return a JSON metadata.
          // But wait, how do we get the filename and extension for the note?
          // Ah! In `getNoteById(id)` from `lib/db`, we have the metadata in database!
          // We can query all notes via `/api/notes` (which returns a list of notes with metadata) and find the one with `id`.
          // Yes! Let's do that. We fetch `/api/notes` and find the matching note. This is very simple and avoids making another API route.
          const listRes = await fetch("/api/notes");
          if (listRes.ok) {
            const listData: Note[] = await listRes.json();
            const found = listData.find((n) => n.id === id);
            if (found) {
              setNote(found);
            } else {
              setError(true);
            }
          } else {
            setError(true);
          }
        } else {
          setError(true);
        }
      } catch (e) {
        console.error("Failed to load note:", e);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    loadNote();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-background py-24">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="rounded-lg border border-foreground/10 bg-card p-8">
          <HelpCircle className="mx-auto size-12 text-destructive mb-4" />
          <h3 className="text-sm font-bold text-foreground mb-2 font-heading">Note Not Found</h3>
          <p className="text-xs text-muted-foreground mb-6 font-sans">
            The file you are looking for does not exist or has been removed.
          </p>
          <Link href="/" className={buttonVariants({ className: "bg-primary hover:bg-primary/90 font-semibold w-full rounded-full text-xs py-2 apple-active-scale" })}>
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wide text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Home
        </Link>
        <ChevronRight className="size-2.5" />
        {note.subject && (
          <>
            <Link href={`/subjects/${note.subject.slug}`} className="hover:text-primary transition-colors">
              {note.subject.name}
            </Link>
            <ChevronRight className="size-2.5" />
          </>
        )}
        <span className="text-foreground truncate max-w-[200px]" title={note.filename}>
          {note.filename}
        </span>
      </nav>

      {/* Back button */}
      {note.subject && (
        <Link
          href={`/subjects/${note.subject.slug}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline transition-colors apple-active-scale"
        >
          <ArrowLeft className="size-3.5" />
          Back to subject notes
        </Link>
      )}

      {/* File Viewer Container */}
      <div className="overflow-hidden rounded-lg border border-foreground/10 bg-card">
        <FileViewer noteId={note.id} filename={note.filename} extension={note.file_extension} />
      </div>
    </div>
  );
}
