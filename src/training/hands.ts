import type { Wrist } from "../curriculum.ts";
import type { Pose } from "./poses.ts";
import { gripAngle, playerSources, wristOf } from "./joints.ts";
import { Paint, bearing, lerp, local, skin as s, type Point } from "./paint.ts";
import { playerArm } from "./sleeves.ts";

function nail(p: Paint, x: number, y: number, angle = 0, k = 1) {
  p.at({ x, y }, angle, k);
  p.path(s.nail, "M-8 6 L-8 -3 -5 -8 3 -8 7 -5 7 6 3 8 -4 8Z", 1.3, s.mid);
  p.path(s.sun, "M-7 0 L-7 -4 -4 -7 2 -7 3 -4 -3 -4Z");
  p.end();
}

function finger(
  p: Paint,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  hidden = 0,
) {
  p.at({ x, y }, angle, width / 25, length / 100);
  p.path(
    s.base,
    "M-14 3 L-13 -32 -11 -53 -10 -79 -8 -94 -3 -99 4 -98 9 -93 11 -78 11 -54 14 -33 15 -8 11 2Z",
    2.4,
    s.deep,
  );
  p.path(s.shade, "M7 -94 L11 -77 11 -52 14 -31 14 -5 7 -7 5 -33 7 -39 3 -54 6 -73Z");
  p.path(s.mid, "M-11 -54 L3 -62 10 -53 3 -49 -2 -54ZM-12 -27 L-4 -32 8 -31 13 -25 4 -26 -10 -21Z");
  p.path(
    s.light,
    "M-12 -35 L-11 -52 -8 -57 -6 -37Z M-9 -63 L-10 -81 -7 -92 -7 -68Z M-12 -5 L-12 -23 -6 -27 -5 -10Z",
  );
  p.line(s.shade, 1.9, "M-8 -56 L-1 -58 5 -55 M-6 -62 L-1 -63");
  if (hidden < 0.6) nail(p, 0, -86, 0, 0.98);
  p.end();
}

// Mano de uke sin tensión, con una ligera flexión distinta en cada dedo.
export function looseHand(p: Paint, wrist: Point, degrees: number, scale: number, left = true) {
  p.at(wrist, degrees, left ? scale : -scale, scale);
  p.path(s.mid, "M-26 13 L-34 -11 -32 -44 -24 -54 22 -61 36 -39 32 -6 22 12", 3);
  p.path(s.base, "M-24 5 L-32 -11 -27 -45 15 -55 29 -41 19 -16 21 3Z");
  p.path(s.light, "M-24 -6 L-28 -18 -25 -40 -17 -41 -9 -17Z");
  finger(p, 23, -42, 7, 50, 16);
  finger(p, 7, -46, 1, 62, 17);
  finger(p, -9, -45, -5, 57, 16);
  finger(p, -24, -39, -9, 45, 14);
  p.path(s.base, "M-27 4 L-27 -44 -15 -45 -6 -49 9 -49 26 -41 21 -20 23 3Z");
  p.path(s.light, "M-26 -34 L-18 -38 -14 -29 -19 -15 -22 -21Z");
  p.path(s.base, "M27 -7 Q42 -12 46 -31 L45 -48 40 -56 32 -55 29 -36 17 -31", 2.8, s.deep);
  p.path(s.light, "M32 -15 L40 -22 43 -33 41 -45 36 -31 27 -26Z");
  p.end();
}

// Dorso de la mano derecha de tori. El pulgar se separa a su izquierda.
// Al recibir el brazo se acortan los dedos en perspectiva sobre los nudillos.
function playerHand(p: Paint, close: number) {
  const k = 1 - close * 0.76;
  finger(p, 43, -94, 8 - 8 * close, 62 * k, 24, close);
  finger(p, 15, -109, 3 - 4 * close, 85 * k, 28, close);
  finger(p, -13, -114, -1, 98 * k, 29, close);
  finger(p, -41, -104, -5 + 3 * close, 85 * k, 28, close);
  p.path(
    s.base,
    "M-42 6 L-46 -29 -60 -65 -56 -102 -47 -116 -30 -112 -20 -121 -4 -121 4 -114 21 -118 33 -105 45 -103 57 -91 57 -52 40 -10 39 6",
    3.1,
    s.deep,
  );
  p.path(
    s.mid,
    "M-57 -62 L-46 -69 -35 -53 -30 -23 -15 -3 30 9 -35 10 -42 -30Z M38 -100 L51 -92 56 -79 49 -46 37 -12 32 -27 24 -41 30 -60Z",
  );
  p.path(s.shade, "M55 -88 L57 -52 40 -8 33 -7 39 -44 43 -53 39 -62Z");
  p.path(
    s.light,
    "M-54 -95 L-46 -115 -34 -110 -29 -96 -40 -98 -27 -62 -45 -76Z M-25 -108 L-18 -120 -7 -119 -4 -109 -13 -103 -8 -62Z M8 -109 L21 -115 27 -103 19 -102 15 -70Z M35 -96 L43 -102 52 -90 39 -85Z",
  );
  p.path(
    s.mid,
    "M-32 -98 L-24 -102 -20 -89 -24 -90 -19 -63Z M-3 -103 L7 -99 4 -67Z M29 -94 L35 -89 32 -65Z",
  );
  p.line(
    s.shade,
    2.4,
    "M-47 -96 L-40 -98 -35 -94 M-20 -106 L-14 -108 -8 -105 M11 -101 L20 -103 25 -98 M36 -89 L42 -90 47 -86",
  );
  // El pulgar se abate desde la base, sin separar la eminencia tenar de la palma.
  const tip = -89 + close * 28;
  const base = -68 + close * 14;
  p.path(
    s.base,
    `M-38 -5 Q${base} -37 ${tip + 1} -82 L${tip - 9} -102 Q${tip - 12} -118 ${tip + 1} -119 L${tip + 11} -113 ${tip + 18} -96 Q${base + 8} -76 -44 -75 L-36 -85`,
    3,
    s.deep,
  );
  p.path(
    s.mid,
    `M${tip - 6} -107 L${base} -70 -34 -44 -29 -23 -40 -6 ${base - 2} -49 ${tip + 2} -83Z`,
  );
  p.path(s.light, `M${tip} -115 L${tip + 8} -111 ${tip + 18} -92 -41 -71 -38 -53 ${base} -73Z`);
  p.line(s.shade, 2, `M${tip + 3} -84 l12 -4 M${base - 1} -71 l6 -5`);
  nail(p, tip + 2, -106, -27 + close * 17, 1.05);
  p.path(s.base, "M-36 -18 L-20 -17 12 -11 32 -14 27 12 -36 6Z");
}

// La palma de uke llega por detrás de la muñeca. Se dejan asomar solamente
// las yemas por el borde inferior. El pulgar y su uña pasan POR ENCIMA.
function gripBehind(p: Paint, curl: number) {
  p.path(
    s.mid,
    "M91 -41 Q73 -57 34 -49 L-20 -53 Q-74 -44 -71 -5 L-65 25 Q-56 57 -30 59 L32 53 Q69 45 82 13 L93 2",
    3.6,
  );
  p.path(s.shade, "M-65 -13 Q-50 -40 16 -41 L44 -21 38 36 7 51 -43 50 -64 31Z");
  p.path(s.light, "M78 -47 L40 -48 33 -34 55 -27Z");
  for (let i = 3; i >= 0; i--) {
    p.at({ x: -52 - i * 0.7, y: -29 + i * 23 }, 94, 0.92, 0.38 + curl * 0.13);
    p.path(s.mid, "M-13 9 L-14 -14 -10 -34 -6 -39 5 -39 12 -28 13 0 7 14 -7 14Z", 2.5, s.deep);
    p.end();
  }
}

function gripAbove(p: Paint, curl: number) {
  // Yemas recogidas por debajo, ocultas en su mayor parte por el antebrazo.
  for (let i = 3; i >= 0; i--) {
    const flex = Math.max(0, Math.min(1, curl * 1.7 - 0.58 - i * 0.035));
    if (!flex) continue;
    p.at({ x: -59 - i + 6 * flex, y: -28 + i * 23 }, 102 - 5 * i, 0.95 - i * 0.04, 0.58 * flex);
    p.path(s.mid, "M-13 -4 Q-14 -33 0 -35 Q13 -32 12 -5 L9 15 -5 19 -12 12Z", 2, s.deep);
    p.path(s.base, "M-12 5 L-10 -22 -1 -31 8 -25 6 0 -1 9Z");
    p.path(s.light, "M-9 -4 L-10 -22 1 -31 -3 -14Z");
    p.line(s.shade, 2.4, "M-4 -5 L6 -8");
    p.end();
  }
  if (curl > 0.55)
    p.path("#6b2b2880", "M-42 12 Q-24 -27 22 -29 L56 -21 44 31 Q18 18 -9 27 L-35 24Z");
  p.path(s.mid, "M96 -39 L86 8 Q75 34 47 44 L32 24 31 -6 20 -28 47 -43 71 -47Z");
  p.path(s.shade, "M89 -9 L79 14 67 34 49 43 40 14 54 -4Z");
  p.path(s.light, "M94 -40 L85 -25 68 -17 43 -24 47 -39 74 -44Z");
  p.line(s.deep, 3.8, "M95 0 Q79 34 48 46 L43 34");
  p.path(s.base, "M59 -32 L73 -42 89 -41 99 -30 101 -22 85 -12 70 -10Z");
  p.at({ x: 61, y: -20 }, 8 + (1 - curl) * 53);
  p.path(
    s.base,
    "M15 -15 Q-2 -32 -34 -24 L-59 -15 -88 0 -98 12 -98 23 -91 32 -75 35 -43 20 Q-4 18 2 44 L14 39 23 14",
    3.2,
    s.deep,
  );
  p.path(
    s.shade,
    "M-98 17 L-93 24 -78 26 -49 12 -27 9 -9 14 6 27 16 24 0 43 -12 28 -28 20 -44 20 -77 34 -91 31 -97 24Z",
  );
  p.path(
    s.mid,
    "M-47 -17 L-32 -23 -22 -21 -16 -12 -36 -5 -44 11 -49 15 -57 9 -54 -4Z M18 6 L3 28 8 36 17 26Z",
  );
  p.path(
    s.light,
    "M-92 6 L-66 -10 -53 -14 -50 -5 -56 3 -72 5 -82 12Z M-39 -21 L-21 -25 -3 -23 10 -15 -21 -17 -33 -8Z",
  );
  p.path(s.sun, "M-85 4 L-71 -5 -61 -8 -62 -3 -75 1Z");
  p.line(s.shade, 2.3, "M-54 -7 L-50 1 -50 7 M-47 -12 L-43 -4 M-12 8 L-4 12 3 21");
  nail(p, -81, 14, -112, 1.33);
  p.end();
}

export function drawGrip(p: Paint, pose: Pose, wrist: Point, side: Wrist) {
  const { grip, take, angle, reach } = pose;
  const root = wristOf(pose);
  const close = take * grip;
  const curl = grip * (1 - take);
  // La mano sigue a su propio antebrazo hasta tocar el de tori. La
  // apertura cambia alrededor de esa muñeca incluso al deshacer el agarre.
  const touching = curl > 0.04 && take < 0.79;
  const palmScale = lerp(0.75 * pose.size, reach, Math.min(1, curl * 1.5));
  const palmAngle =
    gripAngle(pose) +
    Math.max(-18, Math.min(18, pose.fingers - gripAngle(pose) - 270)) * (1 - curl);
  function palm() {
    p.at(wrist, palmAngle, palmScale);
    p.ctx.translate(-79, 17);
  }
  if (!touching) {
    looseHand(p, wrist, pose.fingers, lerp(pose.size, 1.14, grip));
  } else {
    palm();
    gripBehind(p, curl);
    p.end();
  }
  playerArm(p, root, playerSources(pose, side).active, reach);
  p.at(root, angle, side === "right" ? -reach : reach, reach);
  playerHand(p, close);
  p.end();
  if (touching) {
    palm();
    gripAbove(p, curl);
    p.end();
  }
}

// Mano libre de tori. Los dedos pasan tras el codo o la muñeca y el
// talón de la palma asciende hasta la articulación.
export function drawSupport(p: Paint, pose: Pose, side: Wrist) {
  if (pose.sy > 840) return;
  const { sx, sy, support } = pose;
  const target = { x: sx, y: sy };
  const source = playerSources(pose, side).free;
  const angle = bearing(target, source);
  const scale = pose.reach * 0.92;
  const wrist = local(target, 0, 92, angle, scale);
  playerArm(p, wrist, source, scale);
  p.at(wrist, angle, side === "right" ? scale : -scale, scale);
  playerHand(p, support * 0.86);
  p.end();
}
