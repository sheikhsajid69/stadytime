"use client";

import React, { useState, useEffect } from "react";
import { PlusCircle, Edit, Trash2, Link2, Loader2, Video, Smartphone, ExternalLink, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Subject, Reference, ReferenceType } from "@/types";

export default function ReferencesAdminPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [references, setReferences] = useState<Reference[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog & Form States
  const [open, setOpen] = useState(false);
  const [editingRef, setEditingRef] = useState<Reference | null>(null);

  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [type, setType] = useState<ReferenceType>("link");
  const [url, setUrl] = useState("");
  const [embedCode, setEmbedCode] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subjsRes, refsRes] = await Promise.all([
        fetch("/api/subjects"),
        fetch("/api/references"),
      ]);
      if (subjsRes.ok && refsRes.ok) {
        const subjsData = await subjsRes.json();
        const refsData = await refsRes.json();
        setSubjects(subjsData);
        setReferences(refsData);
        if (subjsData.length > 0) {
          setSubjectId(subjsData[0].id);
        }
      }
    } catch (e) {
      console.error("Failed to load reference manager data:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingRef(null);
    setTitle("");
    if (subjects.length > 0) setSubjectId(subjects[0].id);
    setType("link");
    setUrl("");
    setEmbedCode("");
    setThumbnailUrl("");
    setFormError(null);
    setOpen(true);
  };

  const handleOpenEdit = (ref: Reference) => {
    setEditingRef(ref);
    setTitle(ref.title);
    setSubjectId(ref.subject_id);
    setType(ref.type);
    setUrl(ref.url);
    setEmbedCode(ref.embed_code || "");
    setThumbnailUrl(ref.thumbnail_url || "");
    setFormError(null);
    setOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    const payload = {
      subject_id: subjectId,
      title,
      type,
      url,
      embed_code: type === "link" ? null : embedCode || null,
      thumbnail_url: thumbnailUrl || null,
    };

    try {
      const urlEndpoint = editingRef ? `/api/references/${editingRef.id}` : "/api/references";
      const method = editingRef ? "PUT" : "POST";

      const res = await fetch(urlEndpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setOpen(false);
        loadData();
      } else {
        const data = await res.json();
        setFormError(data.error || "Failed to save reference.");
      }
    } catch (err) {
      setFormError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this reference?")) {
      return;
    }

    try {
      const res = await fetch(`/api/references/${id}`, { method: "DELETE" });
      if (res.ok) {
        loadData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete reference.");
      }
    } catch (e) {
      alert("An error occurred while deleting the reference.");
    }
  };

  const getIcon = (refType: ReferenceType) => {
    switch (refType) {
      case "video":
        return <Video className="size-4 text-indigo-400" />;
      case "short":
        return <Smartphone className="size-4 text-pink-400" />;
      default:
        return <Link2 className="size-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            References
          </h1>
          <p className="mt-2 text-sm text-white/50">
            Curate videos, Shorts, and external resource links organized by subject.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-indigo-500 hover:bg-indigo-600 font-semibold gap-2 self-start sm:self-center"
        >
          <PlusCircle className="size-4" />
          Add Reference
        </Button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-indigo-500" />
        </div>
      ) : references.length === 0 ? (
        <Card className="border-white/10 bg-white/[0.01] p-12 text-center">
          <Link2 className="mx-auto size-12 text-white/20 mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">No references curated</h3>
          <p className="text-sm text-white/40 mb-6 max-w-sm mx-auto">
            Get started by adding external links, YouTube videos, or vertical shorts.
          </p>
          <Button onClick={handleOpenCreate} className="bg-indigo-500 hover:bg-indigo-600 font-semibold">
            Add Reference
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {references.map((ref) => (
            <Card key={ref.id} className="border-white/10 bg-white/[0.02] overflow-hidden">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0 pr-4">
                  {/* Thumbnail / Image preview */}
                  <div className="relative size-12 rounded-lg bg-white/[0.03] border border-white/10 shrink-0 flex items-center justify-center overflow-hidden">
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
                      <div className="text-white/20">
                        <Image className="size-5" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 truncate">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-white/10 bg-white/5 text-[10px] uppercase font-semibold h-5 text-white/60 gap-1 pl-1.5 pr-2 rounded-full shrink-0">
                        {getIcon(ref.type)}
                        {ref.type}
                      </Badge>
                      <span className="text-[10px] text-white/40 truncate">
                        {ref.subject?.icon} {ref.subject?.name}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white truncate leading-snug" title={ref.title}>
                      {ref.title}
                    </h3>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-indigo-400 hover:underline inline-flex items-center gap-1 leading-none"
                    >
                      {ref.url}
                      <ExternalLink className="size-2.5" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEdit(ref)}
                    className="h-8 text-white/60 hover:bg-white/5 hover:text-white gap-1.5 text-xs"
                  >
                    <Edit className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(ref.id)}
                    className="h-8 text-red-400 hover:bg-red-500/5 hover:text-red-400 gap-1.5 text-xs"
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* CRUD dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border-white/10 bg-zinc-950 text-white max-w-md">
          <form onSubmit={handleFormSubmit}>
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">
                {editingRef ? "Edit Reference" : "Add Reference"}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {formError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-center text-xs font-medium text-red-400">
                  {formError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-xs text-white/60">Reference Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Intro to Quantum Computing Lecture"
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="subject" className="text-xs text-white/60">Target Subject</Label>
                {subjects.length === 0 ? (
                  <p className="text-xs text-red-400 italic">Please create a subject first.</p>
                ) : (
                  <Select value={subjectId} onValueChange={(val) => setSubjectId(val || "")}>
                    <SelectTrigger className="border-white/10 bg-white/[0.04] text-white">
                      <SelectValue placeholder="Select Subject" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-950 border-white/10 text-white">
                      {subjects.map((sub) => (
                        <SelectItem key={sub.id} value={sub.id} className="text-xs">
                          {sub.icon} {sub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="type" className="text-xs text-white/60">Reference Type</Label>
                <Select value={type} onValueChange={(val) => setType(val as ReferenceType)}>
                  <SelectTrigger className="border-white/10 bg-white/[0.04] text-white">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-white/10 text-white">
                    <SelectItem value="video" className="text-xs">Video Embed (YouTube, etc.)</SelectItem>
                    <SelectItem value="short" className="text-xs">Short (Vertical Video)</SelectItem>
                    <SelectItem value="link" className="text-xs">External Link (Websites, Articles)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="url" className="text-xs text-white/60">Reference URL</Label>
                <Input
                  id="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                  placeholder="e.g. https://youtube.com/watch?v=..."
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50"
                />
              </div>

              {type !== "link" && (
                <div className="space-y-1.5 animate-fadeIn">
                  <Label htmlFor="embed" className="text-xs text-white/60">Iframe Embed Code (Optional)</Label>
                  <Textarea
                    id="embed"
                    value={embedCode}
                    onChange={(e) => setEmbedCode(e.target.value)}
                    placeholder='e.g. <iframe width="560" height="315" src="..." frameborder="0"></iframe>'
                    rows={3}
                    className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50 resize-none font-mono text-xs"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="thumbnail" className="text-xs text-white/60">Thumbnail Image URL (Optional)</Label>
                <Input
                  id="thumbnail"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="e.g. https://images.unsplash.com/photo-..."
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                className="text-white/60 hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-indigo-500 hover:bg-indigo-600 font-semibold"
              >
                {submitting ? <Loader2 className="size-4 animate-spin" /> : editingRef ? "Save Changes" : "Add Reference"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
