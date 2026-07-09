"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Mail, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { NewsletterPost } from "@/types";

export default function PublicNewsletterPage() {
  const [posts, setPosts] = useState<NewsletterPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const res = await fetch("/api/newsletter");
        if (res.ok) {
          const data = await res.json();
          setPosts(data);
        }
      } catch (e) {
        console.error("Failed to load newsletter:", e);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as any } },
  };

  return (
    <div className="mx-auto max-w-3xl w-full px-4 py-16 sm:px-6 lg:px-8 space-y-12">
      {/* Hero Header */}
      <div className="text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1 text-[10px] font-bold tracking-wider uppercase text-primary">
          <Sparkles className="size-3" />
          Newsletter Feed
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-heading" style={{ letterSpacing: "-0.28px" }}>
          Daily Announcements
        </h1>
        <p className="text-xs text-muted-foreground leading-relaxed font-sans">
          Stay up-to-date with course content, schedule alterations, and newly released resources.
        </p>
      </div>

      {/* Main Feed Content */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <div className="py-16 text-center rounded-lg border border-foreground/5 bg-secondary/20">
          <Mail className="mx-auto size-12 text-muted-foreground/30 mb-3" />
          <h4 className="text-sm font-bold text-foreground mb-1">Feed is empty</h4>
          <p className="text-xs text-muted-foreground italic">Check back later for announcements and newsletters.</p>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-12"
        >
          {posts.map((post) => (
            <motion.article key={post.id} variants={itemVariants} className="space-y-3">
              {/* Date */}
              <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-wider leading-none">
                <Calendar className="size-3.5" />
                <span>{formatDate(post.published_date)}</span>
              </div>

              {/* Card Container */}
              <div className="rounded-lg border border-foreground/10 bg-card p-6 sm:p-8 hover:apple-shadow transition-all duration-300">
                <h2 className="text-lg font-bold text-foreground sm:text-xl mb-4 leading-tight font-heading">
                  {post.title}
                </h2>

                {/* Body Content */}
                <div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-a:text-primary prose-code:text-primary/95 text-sm font-sans leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm as any]}>
                    {post.body}
                  </ReactMarkdown>
                </div>
              </div>
            </motion.article>
          ))}
        </motion.div>
      )}
    </div>
  );
}

