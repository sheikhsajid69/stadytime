"use client";

import React, { useState, useEffect, useRef } from "react";
import { UploadCloud, Trash2, FileText, Loader2, Search, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ALLOWED_EXTENSIONS, EXTENSION_COLORS } from "@/types";
import type { Subject, Note } from "@/types";

export default function UploadsAdminPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload states
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSubjectId, setFilterSubjectId] = useState("all");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [subjsRes, notesRes] = await Promise.all([
          fetch("/api/subjects"),
          fetch("/api/notes"),
        ]);
        if (subjsRes.ok && notesRes.ok) {
          const subjsData = await subjsRes.json();
          const notesData = await notesRes.json();
          setSubjects(subjsData);
          setNotes(notesData);
          if (subjsData.length > 0) {
            setSelectedSubjectId(subjsData[0].id);
          }
        }
      } catch (e) {
        console.error("Failed to load uploads data:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const refreshNotes = async () => {
    try {
      const res = await fetch("/api/notes");
      if (res.ok) {
        const data = await res.json();
        setNotes(data);
      }
    } catch (e) {
      console.error("Failed to refresh notes:", e);
    }
  };

  // Upload handler
  const handleUploadFile = async (file: File) => {
    if (!selectedSubjectId) {
      setUploadStatus({ type: "error", message: "Please select a subject first." });
      return;
    }

    const filename = file.name;
    const lastDot = filename.lastIndexOf(".");
    if (lastDot === -1) {
      setUploadStatus({ type: "error", message: "File has no extension." });
      return;
    }
    const ext = filename.substring(lastDot).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext as never)) {
      setUploadStatus({
        type: "error",
        message: `Extension ${ext} is not allowed. Choose: ${ALLOWED_EXTENSIONS.join(", ")}`,
      });
      return;
    }

    setUploadStatus(null);
    setUploadProgress(10);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("subject_id", selectedSubjectId);

    try {
      setUploadProgress(40);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      setUploadProgress(80);
      if (res.ok) {
        setUploadStatus({ type: "success", message: `Successfully uploaded ${filename}` });
        setUploadProgress(100);
        setTimeout(() => setUploadProgress(null), 1500);
        refreshNotes();
      } else {
        const data = await res.json();
        setUploadStatus({ type: "error", message: data.error || "Upload failed." });
        setUploadProgress(null);
      }
    } catch (err) {
      setUploadStatus({ type: "error", message: "Network error. Failed to upload file." });
      setUploadProgress(null);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadFile(e.target.files[0]);
    }
  };

  const handleDeleteNote = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete note "${name}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== id));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete file.");
      }
    } catch (e) {
      alert("Failed to delete file due to server error.");
    }
  };

  // Helper to format bytes
  const formatBytes = (bytes: number | null) => {
    if (bytes === null || bytes === undefined) return "Unknown size";
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  // Filter notes
  const filteredNotes = notes.filter((note) => {
    const matchesSearch = note.filename.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = filterSubjectId === "all" || note.subject_id === filterSubjectId;
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Upload Notes
        </h1>
        <p className="mt-2 text-sm text-white/50">
          Upload note files (.pdf, .docx, .xlsx, .pptx, .md) to subject categories.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {/* Upload Zone */}
        <div className="md:col-span-1 space-y-6">
          <Card className="border-white/10 bg-white/[0.01]">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold text-white">Upload Area</CardTitle>
              <CardDescription className="text-xs text-white/40">
                Select a subject and drop your files here.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Subject select */}
              <div className="space-y-1.5">
                <Label htmlFor="upload-subj" className="text-xs text-white/60">Target Subject</Label>
                {subjects.length === 0 ? (
                  <p className="text-xs text-red-400 italic">Please create a subject first.</p>
                ) : (
                  <Select value={selectedSubjectId} onValueChange={(val) => setSelectedSubjectId(val || "")}>
                    <SelectTrigger className="border-white/10 bg-white/[0.04] text-white text-xs">
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 border-white/10 text-white">
                      {subjects.map((sub) => (
                        <SelectItem key={sub.id} value={sub.id} className="text-xs focus:bg-white/5 focus:text-white">
                          {sub.icon} {sub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Drag n drop box */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                  dragActive
                    ? "border-indigo-500 bg-indigo-500/5"
                    : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.03]"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  accept={ALLOWED_EXTENSIONS.join(",")}
                  className="hidden"
                />
                <UploadCloud className={`mb-3 size-8 ${dragActive ? "text-indigo-400 animate-bounce" : "text-white/40"}`} />
                <p className="text-xs font-semibold text-white/80">Click or drag file to upload</p>
                <p className="mt-1 text-[10px] text-white/40">
                  PDF, DOCX, XLSX, PPTX, MD up to 25MB
                </p>
              </div>

              {/* Progress Bar */}
              {uploadProgress !== null && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-white/50">Uploading file...</span>
                    <span className="font-semibold text-indigo-400">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-1 bg-white/10 [&>div]:bg-indigo-500" />
                </div>
              )}

              {/* Status feedback */}
              {uploadStatus && (
                <div
                  className={`flex gap-2 rounded-lg border p-3 text-xs leading-relaxed ${
                    uploadStatus.type === "success"
                      ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                      : "border-red-500/20 bg-red-500/5 text-red-400"
                  }`}
                >
                  {uploadStatus.type === "success" ? (
                    <CheckCircle className="size-4 shrink-0" />
                  ) : (
                    <AlertCircle className="size-4 shrink-0" />
                  )}
                  <span>{uploadStatus.message}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Notes list */}
        <div className="md:col-span-2 space-y-4">
          <Card className="border-white/10 bg-white/[0.01]">
            <CardHeader className="pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="text-base font-bold text-white">Uploaded Files</CardTitle>
                <CardDescription className="text-xs text-white/40">
                  Manage the files listed in the database.
                </CardDescription>
              </div>

              {/* Filtering Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative max-w-[160px]">
                  <Search className="absolute left-2.5 top-2.5 size-3 text-white/40" />
                  <Input
                    placeholder="Search files..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-8 border-white/10 bg-white/[0.04] pl-8 text-xs text-white placeholder:text-white/20 focus:border-indigo-500/50 focus:bg-white/[0.08]"
                  />
                </div>

                <Select value={filterSubjectId} onValueChange={(val) => setFilterSubjectId(val || "all")}>
                  <SelectTrigger className="h-8 border-white/10 bg-white/[0.04] text-white text-xs w-[130px]">
                    <SelectValue placeholder="All Subjects" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-white/10 text-white">
                    <SelectItem value="all" className="text-xs">All Subjects</SelectItem>
                    {subjects.map((sub) => (
                      <SelectItem key={sub.id} value={sub.id} className="text-xs">
                        {sub.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent>
              {loading ? (
                <div className="flex h-48 items-center justify-center">
                  <Loader2 className="size-6 animate-spin text-indigo-500" />
                </div>
              ) : filteredNotes.length === 0 ? (
                <div className="py-12 text-center text-white/30 text-xs italic">
                  No notes found matching search filters.
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {filteredNotes.map((note) => (
                    <div key={note.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3 truncate pr-4">
                        <div
                          className="flex size-9 shrink-0 items-center justify-center rounded-lg border"
                          style={{
                            borderColor: `${EXTENSION_COLORS[note.file_extension]}25`,
                            backgroundColor: `${EXTENSION_COLORS[note.file_extension]}08`,
                          }}
                        >
                          <FileText
                            className="size-4.5"
                            style={{ color: EXTENSION_COLORS[note.file_extension] }}
                          />
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-semibold text-white/80 truncate leading-snug" title={note.filename}>
                            {note.filename}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-white/40">
                            <span>{formatBytes(note.file_size)}</span>
                            <span>•</span>
                            <span className="truncate">
                              {note.subject?.icon} {note.subject?.name}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteNote(note.id, note.filename)}
                        className="h-8 w-8 text-white/40 hover:bg-red-500/5 hover:text-red-400 p-0 rounded-lg shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
