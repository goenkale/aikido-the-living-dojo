export type Point = { x: number; y: number };
export const rad = Math.PI / 180;
export const ink = "#231822";
export const skin = {
  deep: "#693134",
  shade: "#a94e31",
  mid: "#da743e",
  base: "#f69c57",
  light: "#ffc07b",
  sun: "#ffe0a2",
  nail: "#ffbc8f",
};
export const cotton = {
  deep: "#514052",
  shade: "#896a6b",
  mid: "#be9581",
  base: "#e9c5a1",
  light: "#ffe4bc",
  sun: "#fff1cf",
};
export const indigo = {
  deep: "#100f20",
  shade: "#1b192c",
  mid: "#2b273d",
  base: "#3f3951",
  light: "#60546a",
  sun: "#977464",
};

export function local(point: Point, x: number, y: number, degrees: number, scale = 1): Point {
  const c = Math.cos(degrees * rad) * scale;
  const s = Math.sin(degrees * rad) * scale;
  return { x: point.x + x * c - y * s, y: point.y + x * s + y * c };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const along = (a: Point, b: Point, t: number) => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});
export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
export const bearing = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x) / rad - 90;

type Fill = string | CanvasPattern;

// Trazos a resolución de píxel del juego. La trama está anclada a cada
// pieza de tela para acompañar el movimiento sin ruido entre fotogramas.
export class Paint {
  ctx: CanvasRenderingContext2D;
  weave: CanvasPattern;
  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    const cloth = document.createElement("canvas");
    cloth.width = cloth.height = 16;
    const pattern = cloth.getContext("2d")!;
    pattern.fillStyle = "#40193226";
    for (let i = 0; i < 16; i += 4) {
      pattern.fillRect(i, i, 2, 2);
      pattern.fillRect((i + 8) % 16, i, 2, 2);
    }
    pattern.fillStyle = "#fffbe326";
    pattern.fillRect(2, 0, 2, 4);
    pattern.fillRect(10, 8, 2, 4);
    pattern.fillRect(6, 12, 2, 4);
    this.weave = ctx.createPattern(cloth, "repeat")!;
  }
  at(point: Point, degrees = 0, sx = 1, sy = sx) {
    this.ctx.save();
    this.ctx.translate(point.x, point.y);
    this.ctx.rotate(degrees * rad);
    this.ctx.scale(sx, sy);
  }
  end() {
    this.ctx.restore();
  }
  path(fill: Fill, d: string, outline = 0, color = ink) {
    const path = new Path2D(d);
    if (outline) {
      this.ctx.lineJoin = "round";
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = outline * 2;
      this.ctx.stroke(path);
    }
    this.ctx.fillStyle = fill;
    this.ctx.fill(path);
  }
  line(color: string, width: number, d: string) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.lineJoin = "round";
    this.ctx.stroke(new Path2D(d));
  }
  ellipse(color: string, x: number, y: number, w: number, h: number) {
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    this.ctx.fillStyle = color;
    this.ctx.fill();
  }
}
