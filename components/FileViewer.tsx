"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FileExtension } from "@/types";

interface FileViewerProps {
  noteId: string;
  filename: string;
  extension: FileExtension;
}

/* ── Markdown viewer ───────────────────────────────────────────── */
function MarkdownViewer({ content }: { content: string }) {
  return (
    <div className="prose prose-invert max-w-none px-6 py-6 prose-headings:text-white prose-p:text-white/80 prose-a:text-indigo-400 prose-strong:text-white prose-code:rounded prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-indigo-300 prose-pre:bg-white/[0.06] prose-pre:border prose-pre:border-white/10 prose-li:text-white/80 prose-th:text-white prose-td:text-white/70 prose-hr:border-white/10">
      <ReactMarkdown remarkPlugins={[remarkGfm as any]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}


/* ── XLSX viewer (lazy) ────────────────────────────────────────── */
function ExcelViewer({ data }: { data: ArrayBuffer }) {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("xlsx")
      .then((XLSX) => {
        if (cancelled) return;
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const result = XLSX.utils.sheet_to_html(firstSheet, {
          editable: false,
        });
        setHtml(result);
      })
      .catch(() => {
        if (!cancelled) setError("Failed to parse spreadsheet.");
      });
    return () => {
      cancelled = true;
    };
  }, [data]);

  if (error) return <ErrorDisplay message={error} />;
  if (!html) return <LoadingSpinner label="Parsing spreadsheet…" />;

  return (
    <div className="overflow-auto p-4">
      <div
        className="[&_table]:w-full [&_table]:border-collapse [&_table]:text-sm [&_td]:border [&_td]:border-white/10 [&_td]:px-3 [&_td]:py-2 [&_td]:text-white/70 [&_th]:border [&_th]:border-white/10 [&_th]:bg-white/[0.06] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-medium [&_th]:text-white/90 [&_tr:nth-child(even)_td]:bg-white/[0.02]"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

/* ── DOCX viewer (lazy) ────────────────────────────────────────── */
function DocxViewer({ data }: { data: ArrayBuffer }) {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("mammoth")
      .then((mammoth) => mammoth.convertToHtml({ arrayBuffer: data }))
      .then((result) => {
        if (!cancelled) setHtml(result.value);
      })
      .catch(() => {
        if (!cancelled) setError("Failed to parse Word document.");
      });
    return () => {
      cancelled = true;
    };
  }, [data]);

  if (error) return <ErrorDisplay message={error} />;
  if (!html) return <LoadingSpinner label="Parsing document…" />;

  return (
    <div className="prose prose-invert max-w-none px-6 py-6 prose-headings:text-white prose-p:text-white/80 prose-a:text-indigo-400 prose-strong:text-white prose-li:text-white/80">
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

/* ── PPTX viewer (via react-doc-viewer, SSR disabled) ──────────── */
const DocViewerComponent = dynamic(
  () => import("@cyntler/react-doc-viewer").then((mod) => mod.default),
  { ssr: false, loading: () => <LoadingSpinner label="Loading viewer…" /> }
);

function PptxViewer({ url }: { url: string }) {
  return (
    <div className="flex min-h-[500px] flex-col">
      <DocViewerComponent
        documents={[{ uri: url }]}
        config={{
          header: { disableHeader: true },
        }}
        style={{
          flex: 1,
          background: "transparent",
          minHeight: 500,
        }}
      />
    </div>
  );
}

/* ── Shared UI ─────────────────────────────────────────────────── */

function LoadingSpinner({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      >
        <Loader2 className="size-8 text-indigo-400" />
      </motion.div>
      {label && (
        <p className="text-sm text-white/40">{label}</p>
      )}
    </div>
  );
}

function ErrorDisplay({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8">
      <div className="flex size-14 items-center justify-center rounded-full bg-red-500/10">
        <AlertCircle className="size-7 text-red-400" />
      </div>
      <p className="text-center text-sm text-white/60">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="gap-2"
        >
          <RefreshCw className="size-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}

/* ── Main FileViewer ───────────────────────────────────────────── */

export default function FileViewer({
  noteId,
  filename,
  extension,
}: FileViewerProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [bufferContent, setBufferContent] = useState<ArrayBuffer | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const fileUrl = `/api/notes/${noteId}`;
  const downloadUrl = `/api/notes/${noteId}?download=true`;

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    setTextContent(null);
    setBufferContent(null);

    try {
      if (extension === ".pdf" || extension === ".pptx") {
        // These use iframes / doc-viewer, no pre-fetch needed
        setLoading(false);
        return;
      }

      const res = await fetch(fileUrl);
      if (!res.ok)
        throw new Error(`Failed to fetch file (${res.status})`);

      if (extension === ".md") {
        const text = await res.text();
        setTextContent(text);
      } else {
        // .xlsx, .docx
        const buffer = await res.arrayBuffer();
        setBufferContent(buffer);
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }, [extension, fileUrl]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent, retryKey]);

  const handleRetry = () => setRetryKey((k) => k + 1);

  return (
    <div className="flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className="flex size-8 items-center justify-center rounded-lg text-xs font-bold uppercase"
            style={{
              backgroundColor: extensionBg(extension),
              color: extensionFg(extension),
            }}
          >
            {extension.replace(".", "")}
          </div>
          <span className="truncate text-sm font-medium text-white/80">
            {filename}
          </span>
        </div>
        <a
          href={downloadUrl}
          download
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-white/70 transition-all",
            "hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-300"
          )}
        >
          <Download className="size-4" />
          Download
        </a>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`viewer-${retryKey}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="min-h-[400px]"
        >
          {loading && <LoadingSpinner label="Loading file…" />}

          {error && <ErrorDisplay message={error} onRetry={handleRetry} />}

          {!loading && !error && (
            <>
              {extension === ".pdf" && (
                <iframe
                  src={fileUrl}
                  className="h-[80vh] w-full border-0"
                  title={filename}
                />
              )}

              {extension === ".md" && textContent !== null && (
                <MarkdownViewer content={textContent} />
              )}

              {extension === ".xlsx" && bufferContent !== null && (
                <ExcelViewer data={bufferContent} />
              )}

              {extension === ".docx" && bufferContent !== null && (
                <DocxViewer data={bufferContent} />
              )}

              {extension === ".pptx" && <PptxViewer url={fileUrl} />}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ── Helpers ───────────────────────────────────────────────────── */

function extensionBg(ext: FileExtension): string {
  const map: Record<FileExtension, string> = {
    ".pdf": "#ef444420",
    ".md": "#8b5cf620",
    ".xlsx": "#22c55e20",
    ".docx": "#3b82f620",
    ".pptx": "#f9731620",
  };
  return map[ext];
}

function extensionFg(ext: FileExtension): string {
  const map: Record<FileExtension, string> = {
    ".pdf": "#ef4444",
    ".md": "#8b5cf6",
    ".xlsx": "#22c55e",
    ".docx": "#3b82f6",
    ".pptx": "#f97316",
  };
  return map[ext];
}
