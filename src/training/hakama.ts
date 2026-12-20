import type { Pose } from "./poses.ts";
import { Paint, indigo as n, rad, skin as s } from "./paint.ts";

function foot(p: Paint, x: number, y: number, side: number, out: number) {
  p.at({ x, y }, 0, side, 1);
  p.path(
    s.mid,
    `M-28 -49 L26 -51 26 -18 ${41 + out} -1 ${46 + out} 12 ${37 + out} 22 -21 19 -29 14 -33 1Z`,
    3,
  );
  p.path(s.base, `M-23 -20 L19 -30 20 -11 ${37 + out} 4 ${36 + out} 13 -25 10Z`);
  p.path(s.light, `M-18 -16 L4 -22 14 -12 ${19 + out} -3 -12 1Z`);
  for (let i = 0; i < 4; i++) p.line(s.shade, 2.4, `M${-7 + 13 * i + out} 17 l-4 -9`);
  p.end();
}

// La pierna que recoge uke al caer se acorta en proyección y la rodilla
// desplaza los pliegues de la tela. El otro pie sigue más cerca del suelo.
function pleats(p: Paint, side: number, step: number, knee: number) {
  const front = side > 0;
  const flex = knee * (front ? 0.32 : 1);
  const x = 66 + step * (front ? 94 : 153) * (1 - flex) + flex * 22;
  const height = 456 + step * (front ? 90 : -108) * (1 - flex) - flex * 193;
  const bend = flex * 164;
  const weight = (front ? 1 : -1) * step;
  p.at({ x: 0, y: 0 }, 0, side, 1);
  foot(p, x, height + 13, 1, front ? 0 : 49 * step);
  p.at({ x: 0, y: 0 }, 0, 1 + weight * 0.09, height / 450);
  const seam = x - 117;
  const rim = x + 112;
  const leg = `M-18 17 L110 1 ${133 + bend * 0.69} 78 ${rim - 13 + bend} 206 ${rim - 25 + bend * 0.94} 255 ${rim + 12} 404 ${rim} 443 ${x + 48} 458 ${x + 11} 450 ${x - 25} 461 ${seam - 2} 450 ${seam + 9 + bend * 0.3} 362 ${seam - 2 + bend * 0.91} 267 ${2 + bend * 0.89} 194Z`;
  p.path(n.mid, leg, 4);
  p.path(
    n.deep,
    `M0 39 L39 40 ${x - 23 + bend} 243 ${x - 45 + bend * 0.49} 325 ${x - 25} 461 ${seam} 449 ${seam + 7 + bend * 0.4} 352 ${seam + bend * 0.91} 267 ${-8 + bend * 0.85} 158Z M94 31 L${117 + bend * 0.69} 82 ${rim - 17 + bend} 212 ${rim - 28 + bend * 0.92} 255 ${rim + 10} 403 ${rim - 1} 441 ${rim - 32} 441 ${x + 49 + bend * 0.79} 298 ${x + 77 + bend * 0.52} 330Z`,
  );
  p.path(
    n.shade,
    `M38 6 L65 2 ${x + 7 + bend} 235 ${x + 59} 455 ${x + 16} 446 ${x - 25 + bend} 213Z M${98 + bend * 0.42} 47 L${x + 84 + bend} 228 ${x + 33 + bend} 213 ${x + 68 + bend * 0.3} 355 ${x + 10 + bend} 221Z`,
  );
  p.path(
    n.base,
    `M66 35 L${91 + bend * 0.4} 49 ${x + 48 + bend} 212 ${x + 17 + bend * 0.93} 189 ${x + 20 + bend} 245Z M${18 + bend * 0.42} 83 L${x - 46 + bend} 201 ${x - 20 + bend} 226 ${x - 45 + bend} 217 ${x - 67 + bend * 0.29} 377 ${x - 85 + bend * 0.15} 416 ${x - 70 + bend} 229Z M${x + 8 + bend * 0.86} 256 L${x + 66} 419 ${x + 36} 400Z`,
  );
  p.path(
    n.light,
    `M110 33 L${130 + bend * 0.69} 79 ${rim - 16 + bend} 212 ${rim - 49 + bend} 192 ${rim - 45 + bend} 212Z M${rim - 31 + bend * 0.79} 284 L${rim + 7} 393 ${rim - 27 + bend * 0.32} 340Z`,
  );
  if (!front)
    p.path(
      n.sun,
      `M107 13 L${131 + bend * 0.69} 79 ${rim - 16 + bend} 211 ${rim - 28 + bend * 0.96} 187Z`,
    );
  p.line(n.base, 2.2, `M${seam} 437 L${x - 25} 450 ${x + 10} 439 ${x + 43} 447 ${rim} 433`);
  p.path(p.weave, leg);
  p.end();
  p.end();
}

export function hakama(p: Paint, pose: Pose) {
  p.at(pose, pose.legs, pose.size);
  pleats(p, -1, pose.step, pose.knee);
  pleats(p, 1, pose.step, pose.knee);
  p.end();
}

export function belt(p: Paint, pose: Pose) {
  const dir = Math.sin(pose.turn * rad);
  p.at(
    pose,
    pose.legs * 0.46 + pose.lean * 0.54 + dir * 6,
    pose.size * (1 - dir * 0.13),
    pose.size,
  );
  const sash = "M-129 -32 Q-39 -2 125 -29 L130 3 126 36 Q-15 58 -126 31Z";
  p.path(n.mid, sash, 4);
  p.path(
    n.deep,
    "M-127 -23 Q-21 7 125 -23 L125 -8 Q-9 20 -126 -11Z M-127 10 Q-20 37 128 8 L126 27 Q-13 57 -125 30Z",
  );
  p.line(n.base, 4, "M-125 -29 Q-6 2 120 -26 M-126 4 Q-20 32 126 1 M-125 21 Q-34 47 125 23");
  p.line(n.light, 3, "M-125 -29 L-91 -21 -65 -19 M-124 -6 L-72 3 M-123 10 L-98 17");
  if (pose.turn < 90) {
    p.at({ x: -105 * dir, y: 12 - dir * 4 }, dir * 14, 1 - dir * 0.38, 1);
    p.path(n.shade, "M-21 -10 L-88 30 -110 93 -73 103 -42 50 0 25 81 62 101 26 36 -7Z", 3);
    p.path(n.base, "M-85 36 L-41 13 -73 44 -92 92 -104 89Z M20 4 L66 24 83 48 76 52 49 29Z");
    p.path(n.mid, "M-32 -11 L-22 -26 22 -20 36 -7 25 22 0 29 -28 19Z", 4);
    p.path(n.light, "M-26 -9 L-16 -23 -3 -20 -10 -10 -13 14 -22 10Z");
    p.path(n.deep, "M-7 21 L2 -15 12 -14 13 3 7 26Z M29 -9 L33 -5 19 18 19 3Z");
    p.end();
  } else {
    p.at({ x: 81 * dir, y: 3 }, 0, 1 - dir * 0.58, 1);
    p.path(n.mid, "M-86 30 L-90 -21 -65 -54 65 -52 94 -16 88 34Z", 4);
    p.line(n.base, 4, "M-77 20 L-77 -19 -57 -41 61 -39 78 -12 76 23Z");
    p.end();
  }
  p.end();
}
