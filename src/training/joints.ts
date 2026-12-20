import type { Wrist } from "../curriculum.ts";
import type { Pose } from "./poses.ts";
import { along, lerp, local, rad } from "./paint.ts";

// Articulaciones compartidas por el dibujo, la suelta y las pruebas de recorrido.
export function headCenter(pose: Pose) {
  return local(pose, -37 * Math.sin(pose.turn * rad), -341 + pose.bow * 157, pose.lean, pose.size);
}

export function shoulders(pose: Pose) {
  const dir = Math.sin(pose.turn * rad);
  const width = Math.cos(pose.turn * rad) * 139;
  return {
    right: local(pose, width - 16 * dir, -212 + 21 * dir + pose.bow * 70, pose.lean, pose.size),
    left: local(pose, -width - 16 * dir, -212 - 25 * dir + pose.bow * 70, pose.lean, pose.size),
  };
}

export const gripAngle = (pose: Pose) => pose.angle + pose.twist * (1 - pose.take);
export const wristOf = (pose: Pose) => ({ x: pose.rx, y: pose.ry });

export function ukeWrist(pose: Pose) {
  const { ux, uy, reach, grip, take } = pose;
  const point = local(
    wristOf(pose),
    lerp(79, 0, take),
    lerp(-17, -110, take),
    gripAngle(pose),
    reach,
  );
  return along({ x: ux, y: uy }, point, grip);
}

// El eje local se invierte al dibujar desde los ojos de tori. La muñeca
// tomada y la mano libre se proyectan desde hombros opuestos.
export function playerSources(pose: Pose, side: Wrist) {
  const { rx, sx, sy, support } = pose;
  const crossed = side === "right";
  const underElbow =
    Math.max(0, Math.min(1, (160 - Math.hypot(sx - pose.ex, sy - pose.ey)) / 80)) * support;
  return {
    active: { x: crossed ? Math.min(431, rx - 260) : Math.max(1210, rx + 260), y: 920 },
    free: {
      x: crossed
        ? lerp(Math.max(1200, sx + 245), sx + 164, underElbow)
        : lerp(Math.min(460, sx - 245), sx - 164, underElbow),
      y: 919,
    },
  };
}
