"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const debouncedOnChange = useCallback(
    (val: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onChange(val);
      }, 300);
    },
    [onChange]
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalValue(val);
    debouncedOnChange(val);
  };

  const handleClear = () => {
    setLocalValue("");
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <motion.div
      animate={{ width: focused ? "100%" : "100%" }}
      className="relative w-full"
    >
      <div
        className={cn(
          "group relative flex items-center overflow-hidden rounded-xl border transition-all duration-300",
          focused
            ? "border-indigo-500/50 bg-white/[0.08] shadow-lg shadow-indigo-500/10 ring-2 ring-indigo-500/20"
            : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.06]"
        )}
      >
        {/* Search Icon */}
        <div className="flex shrink-0 items-center pl-4">
          <Search
            className={cn(
              "size-4 transition-colors duration-200",
              focused ? "text-indigo-400" : "text-white/40"
            )}
          />
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={localValue}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className="h-11 w-full bg-transparent px-3 text-sm text-white placeholder:text-white/30 focus:outline-none"
        />

        {/* Clear Button */}
        {localValue && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={handleClear}
            className="mr-2 flex shrink-0 items-center justify-center rounded-md p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-white/70"
            type="button"
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
