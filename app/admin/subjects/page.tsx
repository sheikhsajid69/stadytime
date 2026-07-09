"use client";

import React, { useState, useEffect } from "react";
import { PlusCircle, Edit, Trash2, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import type { Subject } from "@/types";

const COLOR_PRESETS = [
  "#6366f1", // Indigo
  "#3b82f6", // Blue
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#ec4899", // Pink
  "#8b5cf6", // Violet
  "#14b8a6", // Teal
];

const ICON_PRESETS = ["📘", "📐", "🔬", "💻", "🎨", "🌍", "🧬", "📜", "💼", "🧠"];

export default function SubjectsAdminPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog & Form States
  const [open, setOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📘");
  const [color, setColor] = useState("#6366f1");

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/subjects");
      if (res.ok) {
        const data = await res.json();
        setSubjects(data);
      }
    } catch (e) {
      console.error("Failed to fetch subjects:", e);
    } finally {
      setLoading(false);
    }
  };

  // Auto-slugify name when creating a new subject
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!editingSubject) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      );
    }
  };

  const handleOpenCreate = () => {
    setEditingSubject(null);
    setName("");
    setSlug("");
    setDescription("");
    setIcon("📘");
    setColor("#6366f1");
    setFormError(null);
    setOpen(true);
  };

  const handleOpenEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setName(subject.name);
    setSlug(subject.slug);
    setDescription(subject.description || "");
    setIcon(subject.icon);
    setColor(subject.color);
    setFormError(null);
    setOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    const payload = { name, slug, description, icon, color };

    try {
      const url = editingSubject ? `/api/subjects/${editingSubject.id}` : "/api/subjects";
      const method = editingSubject ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setOpen(false);
        fetchSubjects();
      } else {
        const data = await res.json();
        setFormError(data.error || "Something went wrong.");
      }
    } catch (err) {
      setFormError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this subject? All associated notes and references will be deleted!")) {
      return;
    }

    try {
      const res = await fetch(`/api/subjects/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchSubjects();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete subject.");
      }
    } catch (e) {
      alert("An error occurred while deleting the subject.");
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Subjects
          </h1>
          <p className="mt-2 text-sm text-white/50">
            Create and edit subject areas to categorize notes and files.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-indigo-500 hover:bg-indigo-600 font-semibold gap-2 self-start sm:self-center"
        >
          <PlusCircle className="size-4" />
          Add Subject
        </Button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-indigo-500" />
        </div>
      ) : subjects.length === 0 ? (
        <Card className="border-white/10 bg-white/[0.01] p-12 text-center">
          <BookOpen className="mx-auto size-12 text-white/20 mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">No subjects created</h3>
          <p className="text-sm text-white/40 mb-6 max-w-sm mx-auto">
            Get started by creating your first subject to organize notes.
          </p>
          <Button onClick={handleOpenCreate} className="bg-indigo-500 hover:bg-indigo-600 font-semibold">
            Add Subject
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subj) => (
            <Card key={subj.id} className="relative overflow-hidden border-white/10 bg-white/[0.02] flex flex-col justify-between">
              {/* Colored top bar */}
              <div className="h-1.5 w-full" style={{ backgroundColor: subj.color }} />

              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex size-10 items-center justify-center rounded-lg text-lg"
                    style={{ backgroundColor: `${subj.color}20`, border: `1px solid ${subj.color}45` }}
                  >
                    {subj.icon}
                  </div>
                  <div className="truncate">
                    <CardTitle className="text-base font-bold text-white truncate">{subj.name}</CardTitle>
                    <CardDescription className="text-xs text-white/30 truncate">/{subj.slug}</CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 pb-4">
                {subj.description ? (
                  <p className="line-clamp-3 text-xs leading-relaxed text-white/50 mb-4">{subj.description}</p>
                ) : (
                  <p className="text-xs italic text-white/30 mb-4">No description provided.</p>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEdit(subj)}
                    className="h-8 text-white/60 hover:bg-white/5 hover:text-white gap-1.5 text-xs"
                  >
                    <Edit className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(subj.id)}
                    className="h-8 text-red-400 hover:bg-red-500/5 hover:text-red-400 gap-1.5 text-xs"
                  >
                    <Trash2 className="size-3.5" />
                    Delete
                  </Button>
                </div>
              </CardContent>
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
                {editingSubject ? "Edit Subject" : "Create New Subject"}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {formError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-center text-xs font-medium text-red-400">
                  {formError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs text-white/60">Subject Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={handleNameChange}
                  required
                  placeholder="e.g. Physics, Web Development"
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slug" className="text-xs text-white/60">Slug (URL friendly)</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                  required
                  placeholder="e.g. physics, web-dev"
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs text-white/60">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a brief overview of this subject..."
                  rows={3}
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50 resize-none"
                />
              </div>

              {/* Icon presets */}
              <div className="space-y-2">
                <Label className="text-xs text-white/60">Choose Icon Preset</Label>
                <div className="flex flex-wrap gap-2">
                  {ICON_PRESETS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setIcon(p)}
                      className={`flex size-8 items-center justify-center rounded-lg text-base border transition-all ${
                        icon === p
                          ? "border-indigo-500 bg-indigo-500/20 scale-110 shadow-lg"
                          : "border-white/10 bg-white/[0.03] hover:border-white/30"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <Input
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    placeholder="Or type custom emoji/char"
                    maxLength={4}
                    className="h-8 max-w-[130px] border-white/10 bg-white/[0.04] text-xs"
                  />
                </div>
              </div>

              {/* Color presets */}
              <div className="space-y-2">
                <Label className="text-xs text-white/60">Theme Color</Label>
                <div className="flex flex-wrap gap-2.5 items-center">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`size-6 rounded-full border transition-all ${
                        color === c
                          ? "border-white scale-115 ring-2 ring-indigo-500/40"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="size-7 rounded bg-transparent border-0 cursor-pointer p-0"
                  />
                </div>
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
                {submitting ? <Loader2 className="size-4 animate-spin" /> : editingSubject ? "Save Changes" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
