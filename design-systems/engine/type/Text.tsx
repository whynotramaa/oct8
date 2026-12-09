import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useLook, type TypeRoles } from "../look";
import { EASE_OUT_HARD, hold, springAt } from "../motion/principles";

type Role = keyof TypeRoles;

export type TextStyleProps = {
  role?: Role;
  size?: number;
  color?: string;
  weight?: number | string;
  italic?: boolean;
  tracking?: string;
  upper?: boolean;
  lineHeight?: number;
  align?: React.CSSProperties["textAlign"];
  style?: React.CSSProperties;
};

export function useTextStyle({ role = "body", size = 40, color, weight, italic, tracking, upper, lineHeight, align }: TextStyleProps): React.CSSProperties {
  const look = useLook();
  const isLabel = role === "label";
  return {
    fontFamily: look.type[role],
    fontSize: size,
    color: color ?? look.palette.ink,
    fontWeight: weight ?? (isLabel ? 600 : role === "headline" && look.direction === "ledger" ? 600 : 400),
    fontStyle: italic ? "italic" : undefined,
    letterSpacing: tracking ?? (isLabel ? look.labelTracking : role === "display" || role === "numeral" ? "0.005em" : undefined),
    textTransform: upper ?? isLabel ? "uppercase" : undefined,
    lineHeight: lineHeight ?? (role === "body" ? 1.3 : 1.02),
    textAlign: align,
    fontVariantNumeric: role === "numeral" ? "tabular-nums lining-nums" : undefined,
  };
}

/** Static text in a role. */
export const T: React.FC<TextStyleProps & { children: React.ReactNode }> = ({ children, style, ...p }) => <div style={{ ...useTextStyle(p), ...style }}>{children}</div>;

/**
 * Words rise out of a mask one after another: the reveal used for every headline.
 * Each word springs (overshoot = squash & stretch on type) and lands on holds.
 * Wrap a word in [[double brackets]] to colour it with the spot ink.
 */
export const Reveal: React.FC<
  TextStyleProps & {
    text: string;
    start?: number;
    stagger?: number;
    /** "rise" (mask up), "drop" (from above), "fade" (ink soaks in) */
    mode?: "rise" | "drop" | "fade";
    accent?: string;
    accentItalic?: boolean;
    maxWidth?: number;
  }
> = ({ text, start = 0, stagger = 3, mode = "rise", accent, accentItalic, maxWidth, style, ...p }) => {
  const look = useLook();
  const frame = hold(useCurrentFrame(), look.hold);
  const { fps } = useVideoConfig();
  const css = useTextStyle(p);
  const tokens = text.split(/(\[\[.*?\]\]|\s+|\n)/).filter((t) => t !== "" && t !== undefined);
  let wi = 0;
  return (
    <div style={{ ...css, maxWidth, ...style }}>
      {tokens.map((tok, i) => {
        if (tok === "\n") return <br key={i} />;
        if (/^\s+$/.test(tok)) return <span key={i}> </span>;
        const isAccent = tok.startsWith("[[");
        const word = isAccent ? tok.slice(2, -2) : tok;
        const s = springAt(frame, fps, start + wi++ * stagger, "settle");
        const y = mode === "rise" ? (1 - s) * 105 : mode === "drop" ? (s - 1) * 105 : 0;
        return (
          <span key={i} style={{ display: "inline-block", overflow: mode === "fade" ? "visible" : "hidden", verticalAlign: "top", paddingBottom: "0.08em", marginBottom: "-0.08em" }}>
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${y}%)`,
                opacity: mode === "fade" ? Math.min(1, s) : 1,
                color: isAccent ? accent ?? look.palette.spot : undefined,
                fontStyle: isAccent && accentItalic ? "italic" : undefined,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Tracked caps kicker with optional bullets, e.g. "• CHARACTER SUPERVISOR •". */
export const Kicker: React.FC<TextStyleProps & { text: string; bullets?: boolean; start?: number }> = ({ text, bullets, start = 0, style, ...p }) => {
  const look = useLook();
  const frame = hold(useCurrentFrame(), look.hold);
  const t = Math.max(0, Math.min(1, (frame - start) / 14));
  const e = EASE_OUT_HARD(t);
  const css = useTextStyle({ role: "label", size: 24, color: look.palette.inkSoft, ...p });
  // tracking opens up as it appears: a calm, expensive move
  const base = parseFloat(String(css.letterSpacing ?? "0.2")) || 0.2;
  return (
    <div style={{ ...css, letterSpacing: `${base * (0.55 + 0.45 * e)}em`, opacity: e, whiteSpace: "nowrap", ...style }}>
      {bullets ? `•  ${text}  •` : text}
    </div>
  );
};

/** Odometer-style number: each digit column rolls independently. */
export const Ticker: React.FC<TextStyleProps & { value: number; decimals?: number; prefix?: string; suffix?: string; locale?: "en-US" | "en-IN" }> = ({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale = "en-US",
  style,
  ...p
}) => {
  const css = useTextStyle({ role: "numeral", ...p });
  const str = value.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <div style={{ ...css, display: "inline-flex", alignItems: "baseline", ...style }}>
      {prefix && <span style={{ fontSize: "0.55em", marginRight: "0.06em", alignSelf: "flex-start", marginTop: "0.12em" }}>{prefix}</span>}
      {str}
      {suffix && <span style={{ fontSize: "0.5em", marginLeft: "0.06em", alignSelf: "flex-start", marginTop: "0.12em" }}>{suffix}</span>}
    </div>
  );
};
