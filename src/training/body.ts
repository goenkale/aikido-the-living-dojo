import type { Wrist } from "../curriculum.ts";
import { Paint, along, bearing, cotton as c, local, rad, skin as s } from "./paint.ts";
import { belt, hakama } from "./hakama.ts";
import { headCenter, shoulders, ukeWrist } from "./joints.ts";
import { drawSupport, looseHand, drawGrip } from "./hands.ts";
import { forearm, sleeve } from "./sleeves.ts";
import { screenOrigin, type Pose } from "./poses.ts";

function lapels(p: Paint, dir: number) {
  p.at({ x: -85 * dir, y: 0 }, dir * 5, -(1 - dir * 0.4), 1);
  // Solapa interior y pliegues cruzados del keikogi.
  p.path(c.base, "M-36 -286 Q-79 -278 -81 -241 Q-64 -176 14 -75 L45 -123 -25 -278Z", 4, c.deep);
  p.path(
    c.light,
    "M-47 -279 Q-71 -270 -73 -246 L-58 -213 -64 -244 -58 -258 -20 -183 27 -121 33 -136Z",
  );
  for (let i = 0; i < 4; i++)
    p.line(c.mid, 2.4, `M${-76 + i * 8} -248 Q${-59 + i * 9} -190 ${7 + i * 8} -100`);
  p.path(c.shade, "M61 -197 L95 -188 49 -89 2 -22 -74 1 -11 -78Z");
  const collar =
    "M42 -289 L62 -284 Q92 -256 86 -223 Q67 -167 -12 -47 L-35 -7 -92 -16 Q-66 -74 -16 -147 Q35 -220 42 -289Z";
  p.path(c.light, collar, 4, c.deep);
  p.path(
    c.base,
    "M63 -275 Q96 -244 82 -219 L55 -161 9 -84 -26 -63 14 -126 54 -214Z M-89 -16 L-67 -50 -11 -57 -36 -8Z",
  );
  p.path(c.sun, "M43 -285 L58 -269 52 -235 24 -185 37 -240 9 -172 -47 -84 -20 -138 21 -215Z");
  for (let i = 0; i < 5; i++) {
    p.line(
      i === 0 ? c.shade : c.mid,
      i === 0 ? 3.5 : 2.2,
      `M${47 + i * 7} ${-278 + i * 6} C${49 + i * 9} -200 ${-59 + i * 11} -83 ${-85 + i * 11} -15`,
    );
  }
  p.path(p.weave, collar);
  p.end();
}

function torso(p: Paint, pose: Pose) {
  const dir = Math.sin(pose.turn * rad);
  p.at(pose, pose.lean, pose.size * (1 - dir * 0.24), pose.size * (1 - pose.bow * 0.31));
  const edge =
    "M-128 -4 L-132 -29 -126 -49 -141 -92 -136 -132 -164 -197 -151 -237 -128 -255 -51 -280 -27 -282 56 -280 147 -249 159 -225 158 -179 140 -131 144 -69 125 -30 130 -7 33 12Z";
  p.path(c.base, edge, 4);
  p.path(
    c.mid,
    "M-159 -214 L-134 -232 -120 -199 -119 -157 -79 -121 -46 -114 -80 -108 -110 -116 -131 -148 -138 -118 -134 -92 -93 -88 -126 -62 -139 -91 -135 -126Z M-128 -37 L-112 -54 -78 -64 -91 -43 -71 -24 -34 -42 72 -69 103 -101 127 -156 144 -168 140 -109 142 -72 120 -37 125 -10 15 1 -65 0Z",
  );
  p.path(
    c.shade,
    "M148 -229 L154 -209 124 -155 104 -112 68 -74 16 -45 111 -74 139 -101 126 -38 89 -45 5 -19 61 -26 99 -19 64 1 -64 2 -32 -28 40 -63 77 -123 91 -207Z M-139 -164 L-124 -115 -90 -98 -121 -107 -112 -96 -133 -111Z",
  );
  p.path(
    c.deep,
    "M145 -185 L140 -104 104 -84 123 -108 133 -144Z M136 -71 L120 -39 110 -54Z M-131 -43 L-105 -31 -84 -14 -125 -20Z",
  );
  p.path(
    c.light,
    "M-157 -221 L-145 -242 -84 -271 -38 -276 -88 -256 -78 -253 -104 -243 -128 -217 -133 -184 -146 -205Z M-115 -155 L-113 -212 -103 -232 -103 -192 -82 -156 -55 -129 -82 -138Z M-101 -80 L-51 -88 -32 -70 -13 -88 -32 -60 -62 -69 -100 -66Z M-12 -88 L46 -153 93 -231 84 -173 98 -193 68 -135 32 -105 71 -126 17 -69Z M2 -39 L52 -59 85 -57 48 -46Z M-73 -24 L-52 -44 -15 -56 -28 -32Z",
  );
  p.path(
    c.sun,
    "M-146 -238 L-127 -252 -56 -276 -41 -271 -101 -256 -125 -242 -153 -216Z M-115 -229 L-105 -239 -109 -213 -117 -195Z",
  );
  p.path(p.weave, edge);
  // Cuello: el desplazamiento del esternón deja el hombro derecho de
  // uke delante de la cadera. En el giro exterior se ve la espalda.
  const back = pose.turn >= 90;
  p.at({ x: -39 * dir, y: -261 }, 0, 1, 1);
  p.path(
    s.mid,
    back ? "M-47 -70 L47 -70 45 -16 -37 -21Z" : "M-52 -68 L49 -69 56 6 36 36 -20 98 -64 12Z",
    3.5,
  );
  if (!back) {
    p.path(s.shade, "M-51 -51 L39 -59 52 -18 13 0 -7 16 -14 42 -41 11Z");
    p.path(
      s.base,
      "M-56 -38 L-44 -13 -29 9 -16 49 -31 41 -55 11Z M36 -25 L45 -31 36 12 3 39 15 13Z",
    );
    p.line(s.deep, 3, "M-51 17 L-22 26 -18 43 M-10 42 L5 27 35 24");
    p.path(s.light, "M-53 -27 L-45 0 -23 21 -46 13Z");
  }
  p.end();
  if (!back) lapels(p, dir);
  else {
    p.path(
      c.base,
      "M-94 -265 L-62 -292 31 -295 85 -264 103 -223 47 -244 -36 -247 -84 -228Z",
      4,
      c.deep,
    );
    p.line(c.light, 6, "M-90 -256 L-57 -286 23 -287 80 -264");
    p.line(c.mid, 3, "M-83 -246 L-46 -269 27 -272 76 -251 M-11 -245 L4 -30");
    p.path(
      c.mid,
      "M-109 -160 L-43 -118 -19 -73 -80 -124 -43 -83 -107 -128Z M-55 -173 L23 -143 76 -170 30 -126Z",
    );
  }
  p.end();
  belt(p, pose);
}

function head(p: Paint, pose: Pose, sheet: CanvasImageSource) {
  const position = headCenter(pose);
  const tile = 418;
  const scale = pose.size * (0.467 + pose.bow * 0.064);
  // Al tomar distancia y al aproximarse, mantiene la mirada en tori.
  const lookAtTori = pose.face === 1 && !pose.legs;
  p.at(position, pose.lean + pose.tilt, lookAtTori ? -scale : scale, scale);
  p.ctx.drawImage(
    sheet,
    (pose.face % 3) * tile,
    Math.floor(pose.face / 3) * tile,
    tile,
    tile,
    -209,
    -185,
    tile,
    tile,
  );
  p.end();
}

function shadow(p: Paint, pose: Pose) {
  const { size, step, legs, down, x, y } = pose;
  if (!legs && y + size * (456 - step * 108) < 705) {
    p.at(pose, 0, size);
    p.ellipse("#48202d33", 79, 467, 278 + step * 76, 37 + step * 80);
    p.ellipse("#2c152c60", -66 - 153 * step, 478 - step * 108, 92, 16);
    p.ellipse("#2c152c60", 66 + 94 * step, 478 + step * 90, 80, 18);
    p.end();
  }
  if (Math.abs(legs) > 15) {
    p.at({ x, y: 655 + (y - 590) * down }, legs - Math.sign(legs) * 90);
    p.ctx.globalAlpha = Math.min(1, down * 1.6);
    p.ellipse("#31192644", 0, 0, 493 * size, 115 * size);
    p.ellipse("#33172046", -11, 0, 438 * size, 87 * size);
    p.end();
  }
}

export function paintTraining(p: Paint, sheet: CanvasImageSource, pose: Pose, side: Wrist) {
  const { size, turn, bow, free } = pose;
  const dir = Math.sin(turn * rad);
  const { left: far, right: near } = shoulders(pose);
  const arm = (x: number, y: number) => local(pose, x, y, pose.lean, size);
  const elbow = { x: pose.ex, y: pose.ey };
  const wrist = ukeWrist(pose);
  const floor = Math.max(0, Math.min(1, (Math.abs(pose.legs) - 27) / 62));
  const ukemi = pose.legs > 0;
  const rearElbow = along(
    arm(-158 - dir * 14 - free * 69, -68 + bow * 62 - free * 106),
    ukemi ? arm(-217, -146) : arm(151, -303),
    floor,
  );
  const rearWrist = along(
    arm(-131 - dir * 61 + bow * 26 - free * 155, 62 + bow * 56 - free * 124),
    ukemi ? arm(-264, -18) : arm(191, -430),
    floor,
  );

  p.ctx.clearRect(0, 0, 1280, 720);
  p.at({ x: screenOrigin, y: 0 }, 0, -1, 1);
  shadow(p, pose);
  hakama(p, pose);
  sleeve(p, far, rearElbow, size * (0.93 - dir * 0.12));
  forearm(p, rearElbow, rearWrist, size * (0.9 - dir * 0.14));
  torso(p, pose);
  looseHand(p, rearWrist, bearing(rearElbow, rearWrist) + 180, size * (0.91 - dir * 0.09), false);
  head(p, pose, sheet);
  sleeve(p, near, elbow, size * (1 + dir * 0.06));
  forearm(p, elbow, wrist, size * (1 + pose.grip * 0.13));
  drawGrip(p, pose, wrist, side);
  drawSupport(p, pose, side);
  p.end();
}
