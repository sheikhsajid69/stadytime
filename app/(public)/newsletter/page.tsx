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
    <div className="mx-auto max-w-3xl w-full px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {/* Hero Header */}
      <div className="text-center max-w-xl mx-auto space-y-3.5">
        <div className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-medium text-purple-300">
          <Sparkles className="size-3.5" />
          Newsletter Feed
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Daily Announcements
        </h1>
        <p className="text-sm text-white/50 leading-relaxed">
          Stay up-to-date with course content, schedule alterations, and newly released resources.
        </p>
      </div>

      {/* Main Feed Content */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-purple-500" />
        </div>
      ) : posts.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-white/5 bg-white/[0.01]">
          <Mail className="mx-auto size-12 text-white/15 mb-3" />
          <h4 className="text-sm font-bold text-white/60 mb-1">Feed is empty</h4>
          <p className="text-xs text-white/40 italic">Check back later for announcements and newsletters.</p>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-12"
        >
          {posts.map((post) => (
            <motion.article key={post.id} variants={itemVariants} className="space-y-4">
              {/* Date */}
              <div className="flex items-center gap-2 text-xs font-bold text-white/40 uppercase tracking-widest leading-none">
                <Calendar className="size-3.5 text-purple-400" />
                <span>{formatDate(post.published_date)}</span>
              </div>

              {/* Card Container */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.01] p-6 sm:p-8 backdrop-blur-sm shadow-xl shadow-purple-500/[0.01]">
                <h2 className="text-xl font-bold text-white sm:text-2xl mb-4 leading-tight">
                  {post.title}
                </h2>

                {/* Body Content */}
                <div className="prose prose-invert max-w-none prose-headings:text-white prose-p:text-white/80 prose-li:text-white/80 prose-a:text-indigo-400 prose-code:text-indigo-300">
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

