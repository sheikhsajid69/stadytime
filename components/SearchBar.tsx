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
          "group relative flex items-center overflow-hidden rounded-full border transition-all duration-300",
          focused
            ? "border-primary bg-background ring-2 ring-primary/20"
            : "border-foreground/10 bg-secondary/80 hover:border-foreground/20 hover:bg-secondary"
        )}
      >
        {/* Search Icon */}
        <div className="flex shrink-0 items-center pl-4">
          <Search
            className={cn(
              "size-4 transition-colors duration-200",
              focused ? "text-primary" : "text-foreground/40"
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
          className="h-11 w-full bg-transparent px-3 text-xs text-foreground placeholder:text-foreground/45 focus:outline-none font-sans font-medium"
        />

        {/* Clear Button */}
        {localValue && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={handleClear}
            className="mr-2.5 flex shrink-0 items-center justify-center rounded-full p-1 text-foreground/40 transition-colors hover:bg-foreground/5 hover:text-foreground/70"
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
