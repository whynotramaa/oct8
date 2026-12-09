import React, { useMemo } from "react";
import { inkPaths, polylineLength, resample, samplePath, type Nib } from "../core/ink";
import { useBoil } from "../core/boil";
import { ICONS, type IconName } from "./library";
import { LookContext } from "../look";

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  nib?: Nib;
  weight?: number;
  /** 0..1 write-on: the icon is drawn stroke by stroke in authoring order */
  progress?: number;
  /** a flat spot-colour shape printed behind the line art, slightly off-register */
  spot?: string;
  wobble?: number;
  still?: boolean;
  seed?: string;
  style?: React.CSSProperties;
};

function strokesOf(name: IconName) {
  return ICONS[name].strokes.map((d) => samplePath(d, 1.4));
}

export const Icon: React.FC<IconProps> = ({ name, size = 96, color, nib, weight = 1, progress = 1, spot, wobble = 1, still, seed, style }) => {
  const look = React.useContext(LookContext);
  const boil = useBoil({ still });
  const strokes = useMemo(() => strokesOf(name), [name]);
  const paths = useMemo(
    () => inkPaths(strokes, { nib: nib ?? "pen", weight, boil, seed: seed ?? name, wobble, progress }),
    [strokes, nib, weight, boil, seed, name, wobble, progress]
  );
  const ink = color ?? look?.palette.ink ?? "#111";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", ...style }}>
      {spot && (
        <circle
          cx={56}
          cy={56}
          r={34}
          fill={spot}
          opacity={Math.min(1, progress * 2)}
          filter="url(#roughen)"
        />
      )}
      <g fill={ink}>
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- morphing

type Shape = Array<Array<[number, number]>>;
const N = 64;

function centroid(pts: Array<[number, number]>): [number, number] {
  const s = pts.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]);
  return [s[0] / pts.length, s[1] / pts.length];
}

/** Pair the strokes of two icons so one can become the other. */
function pairShapes(a: Shape, b: Shape): [Shape, Shape] {
  const order = (s: Shape) => s.map((pts, i) => ({ pts, i, len: polylineLength(pts) })).sort((x, y) => y.len - x.len);
  const A = order(a);
  const B = order(b);
  const n = Math.max(A.length, B.length);
  const outA: Shape = [];
  const outB: Shape = [];
  for (let k = 0; k < n; k++) {
    const sa = A[k]?.pts;
    const sb = B[k]?.pts;
    // a stroke with no partner grows out of (or shrinks into) a point
    const ra = sa ? resample(sa, N) : Array.from({ length: N }, () => centroid(sb!));
    const rb = sb ? resample(sb, N) : Array.from({ length: N }, () => centroid(sa!));
    outA.push(ra);
    outB.push(rb);
  }
  return [outA, outB];
}

const pairCache = new Map<string, [Shape, Shape]>();

export const MorphIcon: React.FC<Omit<IconProps, "name" | "progress"> & { from: IconName; to: IconName; t: number }> = ({
  from,
  to,
  t,
  size = 96,
  color,
  nib,
  weight = 1,
  wobble = 1,
  still,
  spot,
  style,
}) => {
  const look = React.useContext(LookContext);
  const boil = useBoil({ still });
  const key = `${from}>${to}`;
  let pair = pairCache.get(key);
  if (!pair) {
    pair = pairShapes(strokesOf(from), strokesOf(to));
    pairCache.set(key, pair);
  }
  const [A, B] = pair;
  const c = Math.max(0, Math.min(1, t));
  const mixed: Shape = A.map((s, i) => s.map((p, j) => [p[0] + (B[i][j][0] - p[0]) * c, p[1] + (B[i][j][1] - p[1]) * c] as [number, number]));
  // degenerate strokes (all points equal) would render as blobs; drop them when tiny
  const visible = mixed.filter((s) => polylineLength(s) > 0.8);
  const paths = inkPaths(visible, { nib: nib ?? "pen", weight, boil, seed: key, wobble });
  // squash through the middle of the morph: the drawing "inhales" before it changes
  const squash = 1 - 0.1 * Math.sin(c * Math.PI);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", ...style }}>
      {spot && <circle cx={56} cy={56} r={34} fill={spot} filter="url(#roughen)" />}
      <g fill={color ?? look?.palette.ink ?? "#111"} transform={`translate(50 50) scale(${1 / squash} ${squash}) translate(-50 -50)`}>
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
};
