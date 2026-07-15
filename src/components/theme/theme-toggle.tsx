"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { SPRING_SWAP } from "@/lib/ease";
import { cn } from "@/lib/utils";
import { useTheme } from "./theme-provider";

/**
 * Compact icon button that flips between light and dark. The sun/moon glyphs
 * cross-fade; the label stays in aria for screen readers.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const reduce = useReducedMotion();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--oct8-border)] bg-[var(--oct8-surface)] text-[var(--oct8-muted)] transition hover:bg-[var(--oct8-canvas)] hover:text-[var(--oct8-ink)]",
        className,
      )}
    >
      <span className="relative inline-grid size-4 place-items-center overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, rotate: -30 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, rotate: 30 }}
            transition={reduce ? { duration: 0.12 } : SPRING_SWAP}
            className="col-start-1 row-start-1 inline-flex"
          >
            {isDark ? <Moon className="size-4" /> : <Sun className="size-4" />}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
