"use client";

import React, { useState, useEffect } from "react";
import { PlusCircle, Edit, Trash2, Calendar, FileText, Loader2, Eye, PenTool } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { NewsletterPost } from "@/types";

export default function NewsletterAdminPage() {
  const [posts, setPosts] = useState<NewsletterPost[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog & Form States
  const [open, setOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<NewsletterPost | null>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [publishedDate, setPublishedDate] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);


  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter");
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (e) {
      console.error("Failed to fetch newsletter posts:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingPost(null);
    setTitle("");
    setBody("");
    // Today's date in YYYY-MM-DD
    const today = new Date().toISOString().split("T")[0];
    setPublishedDate(today);
    setFormError(null);
    setOpen(true);
  };

  const handleOpenEdit = (post: NewsletterPost) => {
    setEditingPost(post);
    setTitle(post.title);
    setBody(post.body);
    // Extract date substring from ISO date
    const dateStr = post.published_date.split("T")[0];
    setPublishedDate(dateStr);
    setFormError(null);
    setOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    const payload = {
      title,
      body,
      published_date: publishedDate,
    };

    try {
      const url = editingPost ? `/api/newsletter/${editingPost.id}` : "/api/newsletter";
      const method = editingPost ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setOpen(false);
        fetchPosts();
      } else {
        const data = await res.json();
        setFormError(data.error || "Failed to save post.");
      }
    } catch (err) {
      setFormError("Server error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this newsletter post?")) {
      return;
    }

    try {
      const res = await fetch(`/api/newsletter/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchPosts();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete post.");
      }
    } catch (e) {
      alert("An error occurred while deleting the post.");
    }
  };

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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Newsletter Posts
          </h1>
          <p className="mt-2 text-sm text-white/50">
            Write daily posts and updates to keep subscribers informed.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-indigo-500 hover:bg-indigo-600 font-semibold gap-2 self-start sm:self-center"
        >
          <PlusCircle className="size-4" />
          Create Post
        </Button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-indigo-500" />
        </div>
      ) : posts.length === 0 ? (
        <Card className="border-white/10 bg-white/[0.01] p-12 text-center">
          <FileText className="mx-auto size-12 text-white/20 mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">No posts written</h3>
          <p className="text-sm text-white/40 mb-6 max-w-sm mx-auto">
            Get started by composing your first daily newsletter entry.
          </p>
          <Button onClick={handleOpenCreate} className="bg-indigo-500 hover:bg-indigo-600 font-semibold">
            Create Post
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id} className="border-white/10 bg-white/[0.02] overflow-hidden">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 truncate">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-white/40 uppercase tracking-wider">
                    <Calendar className="size-3 text-indigo-400" />
                    <span>{formatDate(post.published_date)}</span>
                  </div>
                  <h3 className="text-base font-bold text-white truncate" title={post.title}>
                    {post.title}
                  </h3>
                  <p className="text-xs text-white/50 line-clamp-1 max-w-xl">
                    {post.body.replace(/[#*`_-]/g, "")}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEdit(post)}
                    className="h-8 text-white/60 hover:bg-white/5 hover:text-white gap-1.5 text-xs"
                  >
                    <Edit className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(post.id)}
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
        <DialogContent className="border-white/10 bg-zinc-950 text-white max-w-2xl h-[90vh] flex flex-col justify-between">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {editingPost ? "Edit Newsletter Post" : "Compose Newsletter Post"}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="editor" className="flex-1 flex flex-col min-h-0 py-2">
            <TabsList className="bg-white/5 border border-white/10 w-fit rounded-lg h-9">
              <TabsTrigger value="editor" className="text-xs gap-1.5 focus:text-white data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
                <PenTool className="size-3.5" />
                Write
              </TabsTrigger>
              <TabsTrigger value="preview" className="text-xs gap-1.5 focus:text-white data-[state=active]:bg-indigo-500 data-[state=active]:text-white">
                <Eye className="size-3.5" />
                Preview
              </TabsTrigger>
            </TabsList>

            {formError && (
              <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-center text-xs font-medium text-red-400">
                {formError}
              </div>
            )}

            {/* Writer Tab */}
            <TabsContent value="editor" className="flex-1 flex flex-col gap-4 mt-4 min-h-0 overflow-y-auto pr-1">
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-xs text-white/60">Post Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Weekly Updates & Resource Releases"
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="date" className="text-xs text-white/60">Publish Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={publishedDate}
                  onChange={(e) => setPublishedDate(e.target.value)}
                  required
                  className="border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50 text-xs w-[180px]"
                />
              </div>

              <div className="flex-1 flex flex-col space-y-1.5 min-h-[220px]">
                <Label htmlFor="body" className="text-xs text-white/60">Markdown Body</Label>
                <Textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  required
                  placeholder="Write your newsletter body using markdown formatting... (headings, lists, code, tables supported)"
                  className="flex-1 border-white/10 bg-white/[0.04] text-white focus:border-indigo-500/50 resize-none font-mono text-xs p-3 leading-relaxed"
                />
              </div>
            </TabsContent>

            {/* Preview Tab */}
            <TabsContent value="preview" className="flex-1 mt-4 border border-white/10 rounded-xl bg-white/[0.02] p-5 overflow-y-auto min-h-0">
              <div className="prose prose-invert max-w-none prose-headings:text-white prose-p:text-white/80 prose-li:text-white/80">
                <h1 className="text-xl font-extrabold text-white mb-2">{title || "Untitled Post"}</h1>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-white/40 uppercase tracking-wider mb-6">
                  <Calendar className="size-3" />
                  <span>{publishedDate ? formatDate(publishedDate) : "Today"}</span>
                </div>
                {body ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm as any]}>{body}</ReactMarkdown>
                ) : (
                  <p className="text-xs text-white/30 italic">No content written yet. Use the Write tab to begin typing.</p>
                )}
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="pt-4 border-t border-white/5">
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
              onClick={handleFormSubmit}
              className="bg-indigo-500 hover:bg-indigo-600 font-semibold"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : editingPost ? "Save Changes" : "Publish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
