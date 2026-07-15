"use client";
// beui.dev/components/motion/button

import { Check, Loader2, X } from "lucide-react";
import { forwardRef, type ReactNode } from "react";
import { Button, type ButtonProps } from "./base";

export type ButtonState = "idle" | "loading" | "success" | "error";

export interface StatefulButtonProps extends Omit<ButtonProps, "children"> {
  state?: ButtonState;
  children: ReactNode;
  loadingText?: ReactNode;
  successText?: ReactNode;
  errorText?: ReactNode;
  icon?: ReactNode;
}

export const StatefulButton = forwardRef<HTMLButtonElement, StatefulButtonProps>(function StatefulButton(
  {
    state = "idle",
    children,
    loadingText = "Loading",
    successText = "Done",
    errorText = "Try again",
    icon,
    disabled,
    ...rest
  },
  ref,
) {
  const isBusy = state === "loading";
  const stateText =
    state === "loading"
      ? loadingText
      : state === "success"
        ? successText
        : state === "error"
        ? errorText
        : children;

  const stateIcon =
    state === "loading" ? (
      <Loader2 className="h-4 w-4 animate-spin" />
    ) : state === "success" ? (
      <Check className="h-4 w-4" />
    ) : state === "error" ? (
      <X className="h-4 w-4" />
    ) : (
      icon ?? null
    );

  return (
    <Button ref={ref} disabled={disabled || isBusy} aria-busy={isBusy} whileHover={undefined} {...rest}>
      <span aria-live="polite" className="inline-flex items-center justify-center gap-2">
        {stateIcon ? (
          <span className="inline-grid shrink-0 place-items-center">{stateIcon}</span>
        ) : null}
        <span className="whitespace-nowrap">{stateText}</span>
      </span>
    </Button>
  );
});
