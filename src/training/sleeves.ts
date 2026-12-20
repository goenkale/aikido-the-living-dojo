import { Paint, bearing, cotton as c, distance, ink, skin as s, type Point } from "./paint.ts";

// Manga desde el hombro hasta el pliegue del codo, con escorzo independiente
// del ancho del brazo. El puño se orienta hacia la muñeca en el siguiente tramo.
export function sleeve(p: Paint, shoulder: Point, elbow: Point, scale: number) {
  const length = distance(shoulder, elbow);
  p.at(shoulder, bearing(shoulder, elbow), scale, Math.max(0.35 * scale, length / 160));
  const edge =
    "M-56 2 Q-51 -45 -18 -49 L12 -52 Q43 -50 53 -12 L62 39 58 45 68 94 63 107 72 146 55 185 11 199 -49 185 -62 159 -56 140 -62 91 -57 79 -62 50Z";
  p.path(c.base, edge, 4);
  p.path(
    c.shade,
    "M21 -44 Q46 -34 53 -10 L62 40 56 46 68 96 61 108 72 146 55 185 11 199 -49 185 -60 163 -22 162 25 139 42 110 -2 119 35 93 52 89 32 79 15 54 41 65 34 29 44 31 16 -21 -7 -36Z",
  );
  p.path(
    c.mid,
    "M-60 41 L-43 23 -11 9 10 5 37 15 5 17 -38 40 -56 65ZM-53 93 L-19 57 13 43 41 44 4 57 -28 95 -48 130 -49 101ZM0 101 L45 79 56 94 38 90ZM-19 145 L28 109 33 115 18 143 -32 160Z",
  );
  p.path(c.deep, "M67 146 L51 181 -3 193 -37 183 8 179 28 163 53 131 43 155Z");
  p.path(
    c.light,
    "M-58 35 L-53 -5 Q-42 -45 -7 -47 L11 -49 25 -42 -3 -38 -30 -19 -15 -19 -41 2ZM-56 84 L-42 44 -10 26 15 24 -13 38 -35 57ZM-59 125 L-35 88 -40 115 -55 154ZM-24 110 L9 72 23 71 -16 121Z",
  );
  p.path(c.sun, "M-53 1 Q-48 -35 -16 -43 L-1 -44 -30 -29ZM-58 61 L-35 36 -55 70Z");
  p.line(c.shade, 2.4, "M-55 19 Q-11 -9 36 -3 M-56 25 Q-19 -3 23 1");
  p.path(p.weave, edge);
  p.end();
}

export function forearm(p: Paint, elbow: Point, wrist: Point, scale: number) {
  const length = distance(elbow, wrist);
  p.at(elbow, bearing(elbow, wrist), scale, Math.max(0.23 * scale, length / 150));
  // Interior de la manga corta y piel que emerge por delante.
  const cuff = "M-53 -29 L-20 -50 29 -48 61 -21 71 6 65 58 36 83 -18 88 -62 66 -72 22Z";
  p.path(c.base, cuff, 3.8);
  p.path(
    c.shade,
    "M-52 -27 L-20 -48 28 -47 57 -21 52 -8 19 -23 -25 -19 -62 13Z M39 -7 L66 4 63 42 32 57 44 25Z",
  );
  p.path(
    c.light,
    "M-70 22 L-55 -4 -36 -16 -17 -11 -48 9 -54 30 -43 60 -61 63Z M-35 -1 L-3 -18 29 -13 -6 -11Z",
  );
  p.path(c.sun, "M-72 26 L-62 9 -60 49 -52 63 -61 61Z");
  p.path(p.weave, cuff);
  p.ellipse(ink, 0, 49, 66, 42);
  p.ellipse(c.shade, 0, 47, 63, 38);
  p.ellipse(c.deep, 3, 44, 55, 33);
  p.path(s.mid, "M-27 159 L-36 104 -42 45 Q-36 13 1 11 Q37 11 44 42 L36 108 30 159", 3.5);
  p.path(s.base, "M-38 44 Q-25 16 -4 17 L20 24 31 40 9 79 7 110 17 157 -24 158 -25 105Z");
  p.path(s.shade, "M42 41 L37 99 30 159 14 146 18 111 33 80Z");
  p.path(s.light, "M-35 45 Q-33 25 -8 23 L7 31 -13 30 -29 56 -22 83 -26 111Z");
  p.line(c.light, 7, "M-62 43 Q-54 1 0 4 Q57 3 65 45");
  p.line(c.mid, 2.4, "M-64 25 Q-41 -11 -1 -7 Q42 -9 64 23");
  p.end();
}

// Primer plano. Los extremos de las mangas salen por el borde inferior
// incluso al levantar ambas manos por encima de la cabeza de uke.
export function playerArm(p: Paint, wrist: Point, end: Point, scale: number) {
  const length = distance(wrist, end) / scale;
  p.at(wrist, bearing(wrist, end), scale);
  const arm = "M-42 -9 Q-37 47 -64 146 L-64 199 84 190 68 140 Q39 38 39 -9";
  p.path(s.base, arm, 4);
  p.path(s.shade, "M38 -14 L44 46 65 139 17 154 30 113 25 56 19 -1Z");
  p.path(s.mid, "M23 27 L38 67 44 124 17 142 6 48Z M-64 146 L-50 89 -14 86 13 97 55 87 73 148Z");
  p.path(s.light, "M-39 8 L-19 20 -23 52 -39 106 -55 117 -45 74Z");
  p.path(s.sun, "M-37 41 L-34 51 -43 94 -50 103Z");
  p.line(s.mid, 2.2, "M-34 46 L-9 49 M-24 54 L-11 55 M-31 80 L-20 66");
  p.at({ x: 0, y: 128 }, 0, 1, Math.max(0.66, (length - 123) / 350));
  const sleeve =
    "M-87 11 Q-65 -28 -15 -31 L35 -27 78 -9 94 22 96 57 110 74 105 95 120 153 113 171 142 208 132 232 156 352 -151 352 -132 193 -140 169 -114 121 -119 97 -101 70 -106 52Z";
  p.path(c.base, sleeve, 4);
  p.path(
    c.shade,
    "M62 -10 L78 -4 94 21 94 55 110 74 104 96 119 152 113 170 142 208 131 232 156 352 49 352 79 287 39 305 114 218 51 228 86 204 101 179 67 190 -5 237 29 185 87 147 84 108 45 95 4 96 66 66 19 40 70 55Z",
  );
  p.path(
    c.mid,
    "M-106 52 L-65 19 -29 16 -58 31 -65 44 -102 70Z M-116 96 L-77 61 -25 49 67 61 -30 59 -63 78 -35 78 -104 105Z M-135 171 L-107 134 -53 113 14 111 -22 122 -71 132 -115 190Z M-72 227 L72 144 99 147 3 209 42 172ZM-85 320 L-1 254 18 253 -22 311Z",
  );
  p.path(
    c.light,
    "M-100 47 L-87 10 Q-51 -31 -5 -29 L40 -22 -11 -19 -63 -1 -19 -3 -65 10Z M-105 91 L-75 54 -38 45 -68 61Z M-113 120 L-78 93 -27 77 19 72 -5 82 -70 109 -91 111Z M-130 195 L-101 158 -50 134 -16 134 -69 163 -92 191Z M-117 221 L-72 193 -82 225 -118 296Z",
  );
  p.path(c.sun, "M-99 39 L-83 9 -59 -7 -28 -16 -77 11Z M-125 164 L-90 126 -99 142Z");
  p.line(c.shade, 2.4, "M-103 43 Q-28 -29 92 33 M-102 51 Q-25 -22 95 41 M-97 56 Q-19 -12 96 48");
  p.path(p.weave, sleeve);
  p.end();
  p.end();
}
