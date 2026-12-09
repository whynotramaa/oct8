// Path builders for icon authoring. Everything lives on a 100x100 grid.
// They deliberately produce *sketchy* geometry: loops overshoot their start, rectangles
// have corners that cross, so the drawing reads as made by a hand that did not lift.

export type Pt = [number, number];

const f = (n: number) => Math.round(n * 100) / 100;

export function line(x1: number, y1: number, x2: number, y2: number): string {
  return `M${f(x1)},${f(y1)} L${f(x2)},${f(y2)}`;
}

export function poly(pts: Pt[]): string {
  return pts.map(([x, y], i) => `${i ? "L" : "M"}${f(x)},${f(y)}`).join(" ");
}

/** Smooth curve through points (Catmull-Rom converted to cubic Béziers). */
export function curve(pts: Pt[], tension = 0.5): string {
  if (pts.length < 3) return poly(pts);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const t = tension / 3;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

/**
 * A hand-drawn loop. Starts at `start` degrees and sweeps past 360 so the end overlaps
 * the beginning, the way a person draws a circle without lifting the pen.
 */
export function loop(cx: number, cy: number, rx: number, ry = rx, start = -110, sweep = 380, rotate = 0): string {
  const steps = Math.max(10, Math.round((Math.abs(sweep) / 360) * 28));
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((start + (sweep * i) / steps) * Math.PI) / 180;
    // drift the radius a touch through the sweep so the loop never closes perfectly
    const drift = 1 + 0.035 * (i / steps);
    const x = Math.cos(a) * rx * drift;
    const y = Math.sin(a) * ry * drift;
    const r = (rotate * Math.PI) / 180;
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return curve(pts, 0.5);
}

/** A tiny filled-looking dot (a tight loop the ink fills in). */
export function dot(cx: number, cy: number, r = 2.2): string {
  return loop(cx, cy, r, r, 0, 400);
}

export function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const steps = Math.max(6, Math.round((Math.abs(a1 - a0) / 360) * 28));
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return curve(pts, 0.5);
}

/** Rounded rectangle as one stroke that overshoots its own start. */
export function roundRect(x: number, y: number, w: number, h: number, r = 8): string {
  const k = 0.55 * r;
  return [
    `M${f(x + r)},${f(y)}`,
    `L${f(x + w - r)},${f(y)}`,
    `C${f(x + w - r + k)},${f(y)} ${f(x + w)},${f(y + r - k)} ${f(x + w)},${f(y + r)}`,
    `L${f(x + w)},${f(y + h - r)}`,
    `C${f(x + w)},${f(y + h - r + k)} ${f(x + w - r + k)},${f(y + h)} ${f(x + w - r)},${f(y + h)}`,
    `L${f(x + r)},${f(y + h)}`,
    `C${f(x + r - k)},${f(y + h)} ${f(x)},${f(y + h - r + k)} ${f(x)},${f(y + h - r)}`,
    `L${f(x)},${f(y + r)}`,
    `C${f(x)},${f(y + r - k)} ${f(x + r - k)},${f(y)} ${f(x + r)},${f(y)}`,
    `L${f(x + r + 6)},${f(y - 0.6)}`,
  ].join(" ");
}

/** Sketch rectangle: four separate strokes whose ends cross at the corners. */
export function sketchRect(x: number, y: number, w: number, h: number, over = 3): string[] {
  return [
    line(x - over, y, x + w + over * 0.6, y + 0.4),
    line(x + w, y - over * 0.6, x + w - 0.3, y + h + over),
    line(x + w + over * 0.5, y + h, x - over * 0.8, y + h - 0.4),
    line(x, y + h + over * 0.4, x + 0.4, y - over),
  ];
}

export function star(cx: number, cy: number, outer: number, inner: number, points = 5): string {
  const pts: Pt[] = [];
  for (let i = 0; i <= points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / points - Math.PI / 2;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  // overshoot past the first point
  const [x0, y0] = pts[0];
  const [x1, y1] = pts[1];
  pts.push([x0 + (x1 - x0) * 0.25, y0 + (y1 - y0) * 0.25]);
  return poly(pts);
}
