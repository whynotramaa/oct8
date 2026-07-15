"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Scroll container with an invisible scrollbar. While more content is hidden
 * below the fold, a faded gradient + "Scroll down" hint sits at the bottom.
 */
export function ScrollArea({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 12);
  }, []);

  useEffect(() => {
    check();
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [check]);

  return (
    <div className="relative min-h-0 flex-1">
      <div ref={ref} onScroll={check} className={`h-full overflow-y-auto ${className}`}>
        {children}
      </div>
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 flex h-20 items-end justify-center bg-gradient-to-t from-[var(--oct8-page)] via-[var(--oct8-page)]/70 to-transparent pb-3 transition-opacity duration-300 ${
          more ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="rounded-full border border-[var(--oct8-border)] bg-[var(--oct8-surface)]/90 px-3 py-1 text-[11px] font-semibold text-[var(--oct8-muted)] backdrop-blur">
          Scroll down ↓
        </span>
      </div>
    </div>
  );
}
