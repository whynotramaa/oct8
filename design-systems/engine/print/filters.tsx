import React from "react";

// Print-process filters as SVG <filter> defs. Mount <PrintFilters/> once per composition
// (Stage does it) and reference them with filter: url(#id).
//
//   cutout     white sticker edge + soft drop shadow (collage cut-outs)
//   cutoutDark same, dark edge for light subjects on dark stages
//   duotone-*  map luminance onto two inks (shadow ink, paper ink)
//   posterize  crush a photo to 4 flat tones: turns footage into cut-paper shapes
//   misregister riso-style colour plate offset
//   roughen    eats the edges of flat shapes so they look cut with scissors, not vectors

const hexToRgb = (hex: string) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};

export function duotoneId(shadow: string, light: string) {
  return `duo-${shadow.replace("#", "")}-${light.replace("#", "")}`;
}

export const DuotoneFilter: React.FC<{ shadow: string; light: string; levels?: number }> = ({ shadow, light, levels }) => {
  const [r0, g0, b0] = hexToRgb(shadow);
  const [r1, g1, b1] = hexToRgb(light);
  const type = levels ? "discrete" : "table";
  const steps = levels ?? 2;
  const tv = (a: number, b: number) =>
    Array.from({ length: steps }, (_, i) => (a + ((b - a) * i) / Math.max(1, steps - 1)).toFixed(3)).join(" ");
  return (
    <filter id={duotoneId(shadow, light) + (levels ? `-p${levels}` : "")} colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type={type} tableValues={tv(r0, r1)} />
        <feFuncG type={type} tableValues={tv(g0, g1)} />
        <feFuncB type={type} tableValues={tv(b0, b1)} />
      </feComponentTransfer>
    </filter>
  );
};

export const PrintFilters: React.FC<{ duotones?: Array<[string, string]> }> = ({ duotones = [] }) => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <defs>
      <filter id="cutout" x="-20%" y="-20%" width="140%" height="140%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="grow" />
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="n" />
        <feDisplacementMap in="grow" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="edge" />
        <feFlood floodColor="#FBFAF6" />
        <feComposite in2="edge" operator="in" result="paper" />
        <feGaussianBlur in="edge" stdDeviation="7" result="blur" />
        <feOffset in="blur" dx="5" dy="9" result="off" />
        <feComponentTransfer in="off" result="shadow">
          <feFuncA type="linear" slope="0.28" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode in="shadow" />
          <feMergeNode in="paper" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="shadow-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="10" />
        <feOffset dx="4" dy="12" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.3" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="posterize" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues="0 0.33 0.66 1" />
          <feFuncG type="discrete" tableValues="0 0.33 0.66 1" />
          <feFuncB type="discrete" tableValues="0 0.33 0.66 1" />
        </feComponentTransfer>
      </filter>
      <filter id="roughen" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="9" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="ink-bleed" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="2" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="worn" x="0" y="0" width="100%" height="100%">
        {/* knocks speckled holes into flat ink, like a tired screen print */}
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.4" result="holes" />
        <feComposite in="SourceGraphic" in2="holes" operator="in" />
      </filter>
      {duotones.map(([s, l]) => (
        <React.Fragment key={s + l}>
          <DuotoneFilter shadow={s} light={l} />
          <DuotoneFilter shadow={s} light={l} levels={3} />
        </React.Fragment>
      ))}
    </defs>
  </svg>
);

/** Halftone dot patterns, 3 densities. Fill a shape with url(#ht-<id>-<level>). */
export const HalftonePatterns: React.FC<{ id: string; color: string; size?: number; angle?: number }> = ({ id, color, size = 9, angle = 45 }) => (
  <defs>
    {[0.22, 0.34, 0.46].map((r, i) => (
      <pattern key={i} id={`ht-${id}-${i + 1}`} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
        <circle cx={size / 2} cy={size / 2} r={size * r} fill={color} />
      </pattern>
    ))}
    <pattern id={`lines-${id}`} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
      <rect width={size * 0.42} height={size} fill={color} />
    </pattern>
  </defs>
);
