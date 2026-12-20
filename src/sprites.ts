import type Phaser from "phaser";
import { Textures } from "phaser";

// Siluetas de 24 × 32. Las piezas se combinan al cargar, sin dibujar píxel a píxel en cada fotograma.
const head = [
  "     #####     ",
  "   ##hhhhh##   ",
  "  #hhHHHhhhh#  ",
  "  #hHHhhhhhx#  ",
  " #hhhhhxhxhxx# ",
  " #hhxhhfxffxx# ",
  " #xxfxxfffffx# ",
  "  #xfsffssssx# ",
  "  #xf##ff##fs# ",
  "  #sffefffefs# ",
  "   #sfffffss#  ",
  "    #sfssfs#   ",
  "     #ssss#    ",
];
const headBack = [
  "     #####     ",
  "   ##hhhhh##   ",
  "  #hhHHHhhhh#  ",
  "  #hHHhhhhhx#  ",
  " #hhhhhhhhhhx# ",
  " #hhhhhhhhxhx# ",
  " #hhxhhhhxxxx# ",
  "  #xxxxhxxxx#  ",
  "  #sxxxxxxxxs# ",
  "  #sxxxxxxxxs# ",
  "   #xxxxxxxx#  ",
  "    #xxxxxx#   ",
  "     #ssss#    ",
];
const jacket = [
  "     #llsssslm#    ",
  "   ##lllssslmlm##  ",
  "  #llmlllslmmlllm# ",
  "  #llmmlllmllllmm# ",
  " #lllmlmlmlllllmmd#",
  " #lllm#mmllllm#lmd#",
  "#lllm#mlmlmlmm#lmd#",
  "#llmm#mlmmllmd#lmd#",
  "#mmm#bbbbbbbbbb#dd#",
  " #ff#bbBDbbdbbb#ss#",
  "  ## #b#b#mbbd# ## ",
];
const back = [
  "     #llssssmm#    ",
  "   ##llmmmmmmll##  ",
  "  #lllllllllllllm# ",
  "  #llmlllllllllmm# ",
  " #lllmlmlllllllmmd#",
  " #lllm#lmlllmm#lmd#",
  "#lllm#mllllllm#lmd#",
  "#llmm#mlmmllmd#lmd#",
  "#mmm#bbbbbbbbbb#dd#",
  " #fs#bbbbbbbbbb#ss#",
  "  ## #b######b# ## ",
];
const trousers = [
  "  #bBBbbbbbDb#  ",
  "  #bBBbbBbbDb#  ",
  " #bBbBbbDBbDbb# ",
  " #bBbbBDDBbDbb# ",
  "#bBBbbBDDBbbDbb#",
  "#bBbbbD##DbbDbb#",
  "#bbbbb#  #bbbbb#",
  " #####    ##### ",
];
const feet = ["#ffs#", "#ss# "];
const band = [" aaaaaaaaaaaa ", " aaaaaaAAAAAa ", "a           a ", "a             "];
const scarf = ["aa       aaaaaaa", " aaaaaaaaaaAa#  ", "  aaaaAaAAAa#   ", "   #aaaaaa##    "];
const topknot = [" #### ", "#hHHh#", "#hhhh#", " #xx# "];
const ponytail = [
  "  #### ",
  " #hhxx#",
  "#hhxxx#",
  "#hxxx# ",
  "#hxxx# ",
  "#xxx#  ",
  "#xx#   ",
  " #x#   ",
];

const palette = {
  "#": "#181925",
  x: "#161727",
  h: "#282537",
  H: "#454156",
  f: "#ffcf92",
  s: "#d18765",
  e: "#4d302a",
  l: "#fff6dd",
  m: "#c3c4c1",
  d: "#83899a",
  B: "#48516c",
  b: "#272e48",
  D: "#141a2f",
  a: "#bb3030",
  A: "#ff8252",
};
export const characters = {
  teacher: {},
  aoi: { h: "#3c2631", H: "#644234", b: "#226f76", B: "#3e9a97", D: "#144b55" },
  ren: { h: "#573432", H: "#a25a39", x: "#301d29", b: "#2e5486", B: "#4f82a9", D: "#193653" },
  sora: { h: "#1f3240", H: "#3b5969", b: "#5b4779", B: "#8e77a5", D: "#392d55" },
  bandit: { l: "#ca4a32", m: "#963338", d: "#672432", b: "#34293a", B: "#64434b", D: "#20182b" },
  guard: {
    l: "#6f4561",
    m: "#48304c",
    d: "#33203d",
    b: "#42223b",
    B: "#873546",
    D: "#281a32",
    a: "#cf3f29",
  },
  leader: {
    h: "#685661",
    H: "#b09a80",
    l: "#3c374c",
    m: "#25233b",
    d: "#181527",
    b: "#872831",
    B: "#ce4534",
    D: "#501b30",
    a: "#e59731",
    A: "#ffe181",
  },
};
export type Character = keyof typeof characters;

export function createSprites(scene: Phaser.Scene) {
  for (const [name, colors] of Object.entries(characters)) {
    const ink: Record<string, string> = { ...palette, ...colors };
    const texture = scene.textures.createCanvas(name, 24 * 8, 36)!;
    const c = texture.context;
    function draw(shape: string[], x: number, y: number) {
      shape.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          if (ch !== " ") {
            c.fillStyle = ink[ch];
            c.fillRect(x + i, y + j, 1, 1);
          }
        }),
      );
    }
    for (let frame = 0; frame < 8; frame++) {
      const reverse = frame >= 4;
      const step = frame % 4;
      const bob = step === 1 || step === 3 ? 1 : 0;
      const left = step === 1 ? -1 : 0;
      const right = step === 3 ? 1 : 0;
      c.save();
      c.translate(24 * frame, 0);
      draw(feet, 6 + left, 34 + left);
      draw(feet, 14 + right, 34 - right);
      draw(trousers, 4, 26 - bob);
      draw(reverse ? back : jacket, 2, 16 - bob);
      if (name === "aoi") draw(ponytail, 1, 8 - bob);
      draw(reverse ? headBack : head, 5, 5 - bob);
      if (name === "guard" || name === "bandit" || name === "leader") {
        draw(band, 5, 10 - bob);
        draw(scarf, 4, 16 - bob);
      }
      if (name === "leader" || name === "aoi") draw(topknot, 8, 2 - bob);
      if (name === "teacher") {
        draw(
          ["############", "bbbb##Bbbbbb", "   #bb#     ", "   #bb#     ", "   #b#      "],
          6,
          24 - bob,
        );
      }
      c.restore();
      texture.add(frame, 0, 24 * frame, 0, 24, 36);
    }
    texture.setFilter(Textures.FilterMode.NEAREST);
    texture.refresh();
  }
}
