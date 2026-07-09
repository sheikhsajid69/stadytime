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
    <Link href={`/subjects/${subject.slug}`} className="group block apple-active-scale">
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className="relative overflow-hidden rounded-lg border border-foreground/10 bg-card p-6 transition-all duration-300 hover:border-foreground/15 hover:apple-shadow"
      >
        {/* Icon Circle */}
        <div
          className="mb-4 flex size-11 items-center justify-center rounded-md text-xl"
          style={{
            backgroundColor: `${subject.color}15`,
            border: `1px solid ${subject.color}30`,
          }}
        >
          <span
            className="text-base transition-transform duration-300 group-hover:scale-110"
            role="img"
            aria-label={subject.name}
          >
            {subject.icon}
          </span>
        </div>

        {/* Content */}
        <h3 className="mb-1 text-sm font-bold text-foreground font-heading">
          {subject.name}
        </h3>

        {subject.description && (
          <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {subject.description}
          </p>
        )}

        {/* Note Count Badge */}
        {typeof noteCount === "number" && (
          <div className="flex items-center justify-between">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                "bg-secondary text-muted-foreground border border-foreground/5"
              )}
            >
              {noteCount} {noteCount === 1 ? "note" : "notes"}
            </span>
            <span className="text-xs font-semibold text-primary transition-colors group-hover:underline">
              View Notes &rarr;
            </span>
          </div>
        )}
      </motion.div>
    </Link>
  );
}
