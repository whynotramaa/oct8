"use client";

import { useState } from "react";
import { NewProjectModal } from "@/components/projects/new-project-modal";
import { Button } from "@/components/motion/button";

export function NewProjectButton({ variant = "solid" }: { variant?: "solid" | "ghost" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={variant === "solid" ? "primary" : "secondary"}
        onClick={() => setOpen(true)}
      >
        <span aria-hidden className="text-base leading-none">+</span> New project
      </Button>
      <NewProjectModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
