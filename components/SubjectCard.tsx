"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Subject } from "@/types";

interface SubjectCardProps {
  subject: Subject;
  noteCount?: number;
}

export default function SubjectCard({ subject, noteCount }: SubjectCardProps) {
  return (
    <Link href={`/subjects/${subject.slug}`} className="group block">
      <motion.div
        whileHover={{ scale: 1.03, y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/20"
        style={
          {
            "--subject-color": subject.color,
          } as React.CSSProperties
        }
      >
        {/* Glow effect on hover */}
        <div
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${subject.color}15, transparent 60%)`,
          }}
        />

        {/* Top glow bar */}
        <div
          className="absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${subject.color}80 50%, transparent 100%)`,
          }}
        />

        {/* Icon Circle */}
        <div
          className="mb-4 flex size-12 items-center justify-center rounded-xl text-xl shadow-lg transition-shadow duration-300 group-hover:shadow-xl"
          style={{
            backgroundColor: `${subject.color}20`,
            boxShadow: `0 0 0 1px ${subject.color}30`,
          }}
        >
          <span
            className="text-lg transition-transform duration-300 group-hover:scale-110"
            role="img"
            aria-label={subject.name}
          >
            {subject.icon}
          </span>
        </div>

        {/* Content */}
        <h3 className="mb-1.5 text-base font-semibold text-white transition-colors">
          {subject.name}
        </h3>

        {subject.description && (
          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-white/50">
            {subject.description}
          </p>
        )}

        {/* Note Count Badge */}
        {typeof noteCount === "number" && (
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                "bg-white/5 text-white/60 ring-1 ring-white/10"
              )}
            >
              {noteCount} {noteCount === 1 ? "note" : "notes"}
            </span>
          </div>
        )}
      </motion.div>
    </Link>
  );
}
