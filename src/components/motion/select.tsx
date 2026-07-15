"use client";
// beui.dev/components/motion/select

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

export type SelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Array<SelectOption | string>;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  contentClassName?: string;
  "aria-label"?: string;
}

function normalize(options: Array<SelectOption | string>): SelectOption[] {
  return options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt,
  );
}

/**
 * Accessible listbox-style select with an animated popover. Replaces the native
 * `<select>` so the control matches the rest of the beui.dev surface (rounded
 * field, indigo focus ring, spring-in menu, check on the active option).
 */
export function Select({
  value,
  onChange,
  options,
  placeholder = "Choose…",
  disabled = false,
  className,
  contentClassName,
  "aria-label": ariaLabel,
}: SelectProps) {
  const reduce = useReducedMotion();
  const items = useMemo(() => normalize(options), [options]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const selected = items.find((item) => item.value === value) ?? null;

  const close = useCallback(() => setOpen(false), []);

  const commit = useCallback(
    (option: SelectOption) => {
      if (option.disabled) return;
      onChange(option.value);
      setOpen(false);
    },
    [onChange],
  );

  // Open onto the current selection so arrow keys start from the right place.
  useEffect(() => {
    if (!open) return;
    const index = items.findIndex((item) => item.value === value);
    setActive(index >= 0 ? index : 0);
  }, [open, items, value]);

  // Dismiss on outside pointer / Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    window.addEventListener("pointerdown", onPointer);
    return () => window.removeEventListener("pointerdown", onPointer);
  }, [open, close]);

  const move = useCallback(
    (dir: 1 | -1) => {
      setActive((current) => {
        let next = current;
        for (let i = 0; i < items.length; i++) {
          next = (next + dir + items.length) % items.length;
          if (!items[next]?.disabled) break;
        }
        return next;
      });
    },
    [items],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) setOpen(true);
        else move(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) setOpen(true);
        else move(-1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (!open) setOpen(true);
        else if (items[active]) commit(items[active]);
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          close();
        }
        break;
      case "Tab":
        if (open) close();
        break;
    }
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-[var(--oct8-radius-field)] border border-[var(--oct8-border)] bg-[var(--oct8-surface)] px-3.5 text-left text-sm text-[var(--oct8-ink)] transition",
          "hover:border-[var(--oct8-border-strong)]",
          "focus:border-[var(--oct8-indigo)] focus:outline-none focus:shadow-[0_0_0_3px_var(--oct8-indigo-soft)]",
          open && "border-[var(--oct8-indigo)] shadow-[0_0_0_3px_var(--oct8-indigo-soft)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        <span className={cn("truncate", !selected && "text-[var(--oct8-placeholder)]")}>
          {selected ? selected.label : placeholder}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
          className="shrink-0 text-[var(--oct8-muted)]"
        >
          <ChevronDown className="size-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className={cn(
              "absolute z-50 mt-1.5 max-h-60 w-full origin-top overflow-y-auto rounded-[var(--oct8-radius-field)] border border-[var(--oct8-border-strong)] bg-[var(--oct8-surface)] p-1 shadow-[0_12px_40px_-12px_rgba(18,19,24,0.28)] backdrop-blur",
              contentClassName,
            )}
          >
            {items.map((item, index) => {
              const isSelected = item.value === value;
              const isActive = index === active;
              return (
                <li key={item.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    disabled={item.disabled}
                    onClick={() => commit(item)}
                    onPointerMove={() => setActive(index)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                      "disabled:cursor-not-allowed disabled:opacity-40",
                      isActive
                        ? "bg-[var(--oct8-indigo-soft)] text-[var(--oct8-indigo)]"
                        : "text-[var(--oct8-text)]",
                    )}
                  >
                    <span className="truncate">{item.label}</span>
                    {isSelected && <Check className="size-4 shrink-0 text-[var(--oct8-indigo)]" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
