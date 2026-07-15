"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";
import { StatefulButton, type ButtonState } from "@/components/motion/button";
import { useToast } from "@/components/ui/toast-provider";

export function SignOutButton() {
  const router = useRouter();
  const { toast } = useToast();
  const [state, setState] = useState<ButtonState>("idle");

  return (
    <StatefulButton
      variant="secondary"
      size="sm"
      state={state}
      loadingText="Signing out…"
      onClick={async () => {
        if (state === "loading") return;
        setState("loading");
        await signOut();
        toast({ status: "neutral", title: "Signed out", description: "See you soon." });
        router.push("/");
        router.refresh();
      }}
    >
      Sign out
    </StatefulButton>
  );
}
