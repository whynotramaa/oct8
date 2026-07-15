"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { OTPInput, type OTPStatus } from "@/components/motion/otp-input";
import { StatefulButton, type ButtonState } from "@/components/motion/button";
import { useToast } from "@/components/ui/toast-provider";

type Step = "email" | "otp";

export function OtpSignIn({ next = "/dashboard" }: { next?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sendState, setSendState] = useState<ButtonState>("idle");
  const [otpStatus, setOtpStatus] = useState<OTPStatus>("idle");
  const [verifying, setVerifying] = useState(false);

  async function sendCode(event: FormEvent) {
    event.preventDefault();
    if (sendState === "loading") return;
    setSendState("loading");
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "sign-in",
    });
    if (error) {
      setSendState("error");
      toast({
        status: "error",
        title: "Couldn't send code",
        description: error.message ?? "Try again in a moment.",
      });
      setTimeout(() => setSendState("idle"), 1600);
      return;
    }
    setSendState("idle");
    setStep("otp");
    toast({
      status: "success",
      title: "Code sent",
      description: `We sent a 6-digit code to ${email}.`,
    });
  }

  async function verify(code: string) {
    if (code.length !== 6 || verifying) return;
    setVerifying(true);
    setOtpStatus("idle");
    const { error } = await authClient.signIn.emailOtp({ email, otp: code });
    if (error) {
      setVerifying(false);
      setOtpStatus("error");
      toast({
        status: "error",
        title: "Incorrect code",
        description: error.message ?? "That code is incorrect or expired.",
      });
      return;
    }
    setOtpStatus("success");
    toast({
      status: "success",
      title: "Verified",
      description: "Taking you to your dashboard…",
    });
    router.push(next);
    router.refresh();
  }

  async function resend() {
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "sign-in",
    });
    if (error) {
      toast({
        status: "error",
        title: "Couldn't resend",
        description: "Try again in a moment.",
      });
    } else {
      setOtp("");
      setOtpStatus("idle");
      toast({
        status: "info",
        title: "Fresh code sent",
        description: "A new code is on its way.",
      });
    }
  }

  const verifyState: ButtonState = verifying
    ? "loading"
    : otpStatus === "success"
      ? "success"
      : otpStatus === "error"
        ? "error"
        : "idle";

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-[#0a0a0b] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,.3)_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="pointer-events-none absolute -right-40 top-20 size-[32rem] rounded-full bg-[var(--oct8-indigo)] opacity-25 blur-3xl" />
        <Link href="/" className="relative z-10 flex items-center gap-2.5 self-start font-semibold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-white text-lg font-bold text-[#0a0a0b]">8</span>
          <span className="text-lg">Oct8</span>
        </Link>
        <div className="relative z-10 max-w-lg">
          <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80">Design. Defend. Scale.</span>
          <h1 className="mt-8 text-[2.75rem] font-bold leading-[1.05] tracking-[-0.03em]">Make every architecture decision visible.</h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-white/60">Build with confidence, trace choices to requirements, and get evidence you can use in an interview.</p>
        </div>
        <p className="relative z-10 text-sm text-white/45">A calm studio for serious system thinking.</p>
      </section>

      {/* Auth panel */}
      <section className="flex items-center justify-center px-6 py-16 sm:px-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-14 flex items-center gap-2.5 font-semibold tracking-tight lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-[var(--oct8-ink)] text-lg font-bold text-[var(--oct8-page)]">8</span>
            <span className="text-lg">Oct8</span>
          </Link>

          {step === "email" ? (
            <>
              <p className="text-sm font-semibold text-[var(--oct8-indigo)]">Welcome to Oct8</p>
              <h2 className="mt-3 text-[1.75rem] font-bold leading-tight tracking-tight text-[var(--oct8-ink)]">Sign in with your email</h2>
              <p className="mt-3 leading-7 text-[var(--oct8-muted)]">No password needed — we&apos;ll send a one-time code to verify it&apos;s you.</p>

              <form onSubmit={sendCode} className="mt-10 space-y-5">
                <div>
                  <label htmlFor="email" className="text-sm font-semibold text-[var(--oct8-text)]">Email address</label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="field mt-2"
                  />
                </div>
                <StatefulButton
                  type="submit"
                  size="lg"
                  state={sendState}
                  loadingText="Sending code…"
                  errorText="Try again"
                  className="w-full"
                >
                  Send sign-in code
                </StatefulButton>
              </form>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setOtpStatus("idle");
                }}
                className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--oct8-muted)] transition hover:text-[var(--oct8-ink)]"
              >
                <span aria-hidden>←</span> Use a different email
              </button>
              <h2 className="text-[1.75rem] font-bold leading-tight tracking-tight text-[var(--oct8-ink)]">Enter your code</h2>
              <p className="mt-3 leading-7 text-[var(--oct8-muted)]">We sent a 6-digit code to {email}.</p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  verify(otp);
                }}
                className="mt-10 space-y-6"
              >
                <div className="flex justify-center">
                  <OTPInput
                    autoFocus
                    value={otp}
                    status={otpStatus}
                    successMessage="Verified — signing you in."
                    errorMessage="That code is incorrect or expired."
                    aria-label="6-digit sign-in code"
                    onChange={(v) => {
                      setOtp(v);
                      if (otpStatus !== "idle") setOtpStatus("idle");
                    }}
                    onComplete={(v) => verify(v)}
                  />
                </div>
                <StatefulButton
                  type="submit"
                  size="lg"
                  state={verifyState}
                  loadingText="Verifying…"
                  successText="Verified"
                  errorText="Try again"
                  disabled={otp.length !== 6}
                  className="w-full"
                >
                  Verify &amp; continue
                </StatefulButton>
              </form>

              <p className="mt-6 text-center text-sm text-[var(--oct8-muted)]">
                Didn&apos;t get it?{" "}
                <button onClick={resend} className="font-semibold text-[var(--oct8-indigo)] transition hover:text-[var(--oct8-indigo-hover)]">Resend code</button>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
