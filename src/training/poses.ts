import type { Drill } from "../curriculum.ts";
import { ukeWrist } from "./joints.ts";
import type { Routine } from "./routine.ts";

// El eje X local apunta a la derecha anatómica de uke, a la izquierda de
// pantalla para tori. La conversión a pantalla se hace en body.ts. No se
// refleja el dojo ni se invierte el lado del ataque al cambiar de técnica.
export const screenOrigin = 1660;
export type Pose = {
  // Pelvis, profundidad, orientación de la cadera, inclinación, reverencia.
  x: number;
  y: number;
  size: number;
  turn: number;
  lean: number;
  bow: number;
  face: number;
  tilt: number;
  // Avance del pie derecho de uke, rotación del tren inferior y brazo libre.
  step: number;
  legs: number;
  knee: number;
  free: number;
  // Codo y muñeca derechos de uke, antes del contacto.
  ex: number;
  ey: number;
  ux: number;
  uy: number;
  fingers: number;
  // Muñeca tomada de tori y destino de su otra palma. twist es la rotación
  // relativa de la palma de uke alrededor del punto de contacto.
  rx: number;
  ry: number;
  angle: number;
  reach: number;
  twist: number;
  sx: number;
  sy: number;
  support: number;
  // Cierre de la mano de uke y cambio de agarre.
  grip: number;
  take: number;
  // Desplazamiento horizontal y mirada hacia el suelo de tori.
  pan: number;
  down: number;
};

type Key = [number, Pose];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

export function tween(a: Pose, b: Pose, t: number) {
  const result = { ...a };
  for (const prop of Object.keys(a) as (keyof Pose)[]) {
    result[prop] = prop === "face" ? (t < 0.5 ? a.face : b.face) : mix(a[prop], b[prop], t);
  }
  return result;
}

// Hermite cúbico con tangentes acotadas: arcos continuos, sin sobrepasar
// extremos anatómicos ni reabrir el agarre por oscilación de la curva.
function path(keys: Key[], t: number) {
  const i = keys.findIndex(([time]) => time >= t);
  if (i <= 0) return keys[i === 0 ? 0 : keys.length - 1][1];
  const [aTime, a] = keys[i - 1];
  const [bTime, b] = keys[i];
  const width = bTime - aTime;
  const u = (t - aTime) / width;
  const blend = tween(a, b, ease(u));
  function tangent(j: number, prop: keyof Pose) {
    if (j === 0 || j === keys.length - 1) return 0;
    const [before, p] = keys[j - 1],
      [now, q] = keys[j],
      [after, r] = keys[j + 1];
    const left = (q[prop] - p[prop]) / (now - before);
    const right = (r[prop] - q[prop]) / (after - now);
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  }
  for (const prop of Object.keys(blend) as (keyof Pose)[]) {
    if (prop !== "face")
      blend[prop] += width * u * (1 - u) * ((1 - u) * tangent(i - 1, prop) - u * tangent(i, prop));
  }
  return blend;
}

const standing: Pose = {
  x: 778,
  y: 363,
  size: 0.575,
  turn: 0,
  lean: 0,
  bow: 0,
  face: 0,
  tilt: 0,
  step: 0,
  legs: 0,
  knee: 0,
  free: 0,
  ex: 867,
  ey: 324,
  ux: 851,
  uy: 399,
  fingers: 181,
  rx: 1110,
  ry: 988,
  angle: -36,
  reach: 1,
  twist: 0,
  sx: 470,
  sy: 925,
  support: 0,
  grip: 0,
  take: 0,
  pan: 0,
  down: 0,
};

const bow: Key[] = [
  [0, standing],
  [0.14, { ...standing, face: 3, bow: 0.13, down: 0.05 }],
  [0.36, { ...standing, face: 4, bow: 0.93, ex: 862, ey: 363, ux: 836, uy: 428, down: 0.15 }],
  [0.57, { ...standing, face: 4, bow: 1, ex: 862, ey: 366, ux: 835, uy: 431, down: 0.17 }],
  [0.81, { ...standing, face: 3, bow: 0.16, down: 0.05 }],
  [1, standing],
];

// Gyaku hanmi. Uke adelanta pie y mano derechos hacia la izquierda de tori.
const gyaku: Pose = {
  ...standing,
  x: 783,
  y: 506,
  size: 1.057,
  turn: 64,
  lean: -4,
  step: 1,
  face: 0,
  tilt: 4,
  ex: 970,
  ey: 298,
  ux: 953,
  uy: 392,
  fingers: 217,
  rx: 893,
  ry: 469,
  angle: -38,
  grip: 1,
  pan: -28,
};
const mirrorAttack: Key[] = [
  [0, standing],
  [
    0.22,
    {
      ...standing,
      x: 746,
      y: 374,
      turn: 28,
      size: 0.61,
      step: 0.55,
      lean: -4,
      ex: 852,
      ey: 331,
      ux: 854,
      uy: 386,
      fingers: 172,
      rx: 1045,
      ry: 815,
      pan: -5,
    },
  ],
  [
    0.47,
    {
      ...standing,
      x: 758,
      y: 426,
      size: 0.79,
      turn: 54,
      lean: -5,
      face: 1,
      step: 1,
      ex: 898,
      ey: 327,
      ux: 899,
      uy: 386,
      fingers: 202,
      rx: 956,
      ry: 612,
      pan: -14,
    },
  ],
  [
    0.66,
    {
      ...gyaku,
      x: 769,
      y: 487,
      size: 0.989,
      ex: 948,
      ey: 315,
      ux: 966,
      uy: 357,
      fingers: 213,
      rx: 898,
      ry: 504,
      grip: 0.04,
      pan: -25,
    },
  ],
  [
    0.82,
    {
      ...gyaku,
      x: 780,
      y: 500,
      size: 1.041,
      ex: 967,
      ey: 302,
      ux: 951,
      uy: 389,
      ry: 474,
      grip: 0.74,
    },
  ],
  [1, gyaku],
];

// Ai hanmi. Al ofrecer la derecha, el brazo de tori entra desde el otro
// borde y el de uke cruza su línea de avance. Cambian también el codo,
// la orientación del agarre y la distancia recorrida por el pie delantero.
const readyAi: Pose = {
  ...standing,
  rx: 534,
  angle: 31,
  twist: -42,
  sx: 1190,
};
const ai: Pose = {
  ...readyAi,
  x: 743,
  y: 509,
  size: 1.055,
  turn: 54,
  lean: -3,
  step: 1,
  tilt: 3,
  ex: 951,
  ey: 340,
  ux: 878,
  uy: 414,
  fingers: 249,
  rx: 803,
  ry: 462,
  angle: 27,
  twist: -45,
  grip: 1,
  pan: -2,
};
const crossAttack: Key[] = [
  [0, readyAi],
  [
    0.22,
    {
      ...readyAi,
      x: 770,
      y: 378,
      turn: 23,
      size: 0.62,
      step: 0.39,
      lean: -2,
      ex: 876,
      ey: 336,
      ux: 879,
      uy: 405,
      fingers: 183,
      rx: 613,
      ry: 815,
      pan: 3,
    },
  ],
  [
    0.47,
    {
      ...readyAi,
      x: 762,
      y: 422,
      size: 0.78,
      turn: 40,
      lean: -4,
      face: 1,
      step: 0.91,
      ex: 908,
      ey: 341,
      ux: 916,
      uy: 418,
      fingers: 215,
      rx: 730,
      ry: 622,
      pan: 8,
    },
  ],
  [
    0.66,
    {
      ...ai,
      x: 746,
      y: 481,
      size: 0.982,
      ex: 936,
      ey: 347,
      ux: 907,
      uy: 411,
      fingers: 241,
      rx: 794,
      ry: 510,
      grip: 0.04,
      pan: 3,
    },
  ],
  [
    0.82,
    { ...ai, x: 744, y: 502, size: 1.04, ex: 948, ey: 341, ux: 883, uy: 417, ry: 473, grip: 0.74 },
  ],
  [1, ai],
];

const approaches = {
  aiHanmi: { attack: crossAttack, contact: ai },
  gyakuHanmi: { attack: mirrorAttack, contact: gyaku },
};

export function contactFor(drill: Drill) {
  return approaches[drill.attack].contact;
}

export function cameraFor(pose: Pose, reduced = false) {
  const pan = reduced ? 0 : -pose.pan;
  const down = 0.78 * pose.down;
  return { x: 640 + pan, y: 360 * (1 - down), scale: 1 + Math.abs(pan) / 640 + down };
}

type Motion = {
  entry: Key[];
  balance: Key[];
  finish: Key[];
};

// Ikkyo. La primera mano sigue la línea del rostro de uke, la segunda
// recoge el codo que asciende junto a su oreja. La inclinación la hace uke.
function ikkyo(ura: boolean): Motion {
  const lift: Pose = {
    ...ai,
    x: ura ? 785 : 747,
    y: 522,
    turn: ura ? 65 : 48,
    lean: -1,
    tilt: 6,
    face: 0,
    ex: ura ? 991 : 962,
    ey: 234,
    rx: ura ? 833 : 804,
    ry: 307,
    angle: 7,
    twist: -17,
    reach: 0.85,
    sx: 1020,
    sy: 557,
    pan: ura ? -55 : 3,
  };
  const bend: Pose = {
    ...lift,
    x: ura ? 986 : 953,
    y: ura ? 502 : 529,
    turn: ura ? 105 : 72,
    lean: ura ? -42 : -36,
    tilt: -6,
    face: ura ? 7 : 6,
    size: 1.065,
    legs: -12,
    free: 0.4,
    ex: 902,
    ey: ura ? 236 : 206,
    rx: 801,
    ry: ura ? 475 : 456,
    angle: 22,
    reach: 0.9,
    sx: 911,
    sy: ura ? 275 : 246,
    support: 1,
    take: 1,
    fingers: 229,
    pan: ura ? 72 : 31,
    down: 0.12,
  };
  const pin: Pose = {
    ...bend,
    x: ura ? 900 : 933,
    y: 282,
    size: 0.94,
    turn: ura ? 161 : 150,
    lean: -112,
    tilt: -9,
    legs: -102,
    face: ura ? 8 : 7,
    step: 0.16,
    free: 1,
    ex: 850,
    ey: 548,
    rx: 669,
    ry: 661,
    angle: 18,
    reach: 0.79,
    sx: 862,
    sy: 571,
    fingers: 249,
    pan: ura ? 121 : 50,
    down: 1,
  };
  return {
    entry: [
      [0, ai],
      [
        0.36,
        {
          ...lift,
          x: 749,
          y: 511,
          rx: 799,
          ry: 377,
          angle: 17,
          twist: -30,
          ey: 307,
          ex: 966,
          sx: 1111,
          sy: 795,
          pan: -5,
        },
      ],
      [0.71, { ...lift, rx: ura ? 822 : 800, ry: 316, ey: 252, sy: 596 }],
      [1, lift],
    ],
    balance: [
      [0, lift],
      [
        0.31,
        {
          ...lift,
          x: ura ? 875 : 837,
          turn: ura ? 77 : 56,
          lean: -9,
          ex: 965,
          ey: 201,
          rx: 832,
          ry: 318,
          angle: 9,
          sx: 978,
          sy: 342,
          support: 0.26,
          take: 0.09,
          pan: ura ? -41 : 10,
        },
      ],
      [
        0.59,
        {
          ...bend,
          x: ura ? 980 : 916,
          turn: ura ? 103 : 63,
          lean: ura ? -31 : -23,
          tilt: -3,
          face: 2,
          ex: 935,
          ey: ura ? 210 : 178,
          rx: 844,
          ry: 402,
          angle: 16,
          sx: 953,
          sy: 222,
          take: 0.9,
          fingers: 234,
          pan: 25,
          down: 0.05,
        },
      ],
      [
        0.8,
        {
          ...bend,
          ex: 912,
          ey: ura ? 234 : 192,
          rx: 825,
          ry: 436,
          sx: 929,
          sy: ura ? 273 : 238,
          lean: bend.lean + 3,
        },
      ],
      [1, bend],
    ],
    finish: [
      [0, bend],
      [
        0.3,
        {
          ...bend,
          lean: -72,
          legs: -34,
          y: 460,
          turn: ura ? 132 : 99,
          ex: 873,
          ey: ura ? 380 : 354,
          rx: 715,
          ry: 547,
          sx: 888,
          sy: ura ? 412 : 392,
          down: 0.46,
          free: 0.76,
        },
      ],
      [
        0.7,
        {
          ...pin,
          y: 301,
          lean: -101,
          legs: -90,
          ex: 841,
          ey: 512,
          rx: 666,
          ry: 642,
          sx: 864,
          sy: 534,
          down: 0.94,
        },
      ],
      [0.85, { ...pin, y: 283, ey: 554, ry: 669, sy: 580 }],
      [1, pin],
    ],
  };
}

function backfall(start: Pose, kotegaeshi: boolean, ura: boolean): Key[] {
  const falling: Pose = {
    ...start,
    x: kotegaeshi ? 778 : 684,
    y: 501,
    size: 1,
    lean: 31,
    tilt: -9,
    turn: kotegaeshi ? 31 : 65,
    face: 1,
    free: 0.76,
    legs: 43,
    knee: 0.72,
    ex: kotegaeshi ? 921 : 958,
    ey: kotegaeshi ? 452 : 286,
    rx: kotegaeshi ? 854 : 931,
    ry: kotegaeshi ? 448 : 506,
    angle: kotegaeshi ? -28 : -18,
    sx: kotegaeshi ? 761 : 849,
    sy: kotegaeshi ? 391 : 449,
    down: 0.45,
    pan: ura ? 26 : -37,
  };
  const landed: Pose = {
    ...start,
    x: kotegaeshi ? 737 : 681,
    y: 359,
    lean: 89,
    tilt: -18,
    turn: 14,
    size: 0.95,
    legs: 94,
    knee: 0.46,
    free: 1,
    step: 0.13,
    face: 0,
    ex: kotegaeshi ? 931 : 1024,
    ey: 576,
    rx: kotegaeshi ? 811 : 902,
    ry: kotegaeshi ? 660 : 591,
    angle: kotegaeshi ? -17 : -8,
    reach: 0.77,
    sx: kotegaeshi ? 721 : 821,
    sy: kotegaeshi ? 610 : 547,
    fingers: kotegaeshi ? 239 : 219,
    down: 1,
    pan: ura ? 90 : -70,
  };
  return [
    [0, start],
    [0.32, falling],
    [
      0.62,
      {
        ...landed,
        y: 401,
        lean: 74,
        legs: 81,
        knee: 1,
        ex: kotegaeshi ? 929 : 1033,
        ey: 539,
        ry: kotegaeshi ? 598 : 566,
        sy: kotegaeshi ? 527 : 523,
        down: 0.88,
        face: 3,
      },
    ],
    [
      0.78,
      {
        ...landed,
        y: 373,
        lean: 94,
        knee: 0.75,
        ey: 589,
        ry: kotegaeshi ? 678 : 607,
        sy: kotegaeshi ? 624 : 559,
      },
    ],
    [1, landed],
  ];
}

function kotegaeshi(): Motion {
  const turn: Pose = {
    ...gyaku,
    x: 894,
    y: 541,
    lean: -13,
    turn: 74,
    face: 6,
    tilt: -5,
    free: 0.2,
    ex: 933,
    ey: 413,
    rx: 758,
    ry: 491,
    angle: -53,
    reach: 0.93,
    sx: 735,
    sy: 467,
    support: 1,
    take: 0.32,
    fingers: 224,
    pan: 36,
    down: 0.09,
  };
  const returnWrist: Pose = {
    ...turn,
    x: 758,
    y: 548,
    lean: 11,
    turn: 17,
    face: 0,
    tilt: -6,
    free: 0.56,
    legs: 6,
    ex: 891,
    ey: 428,
    rx: 794,
    ry: 401,
    angle: -21,
    reach: 0.94,
    sx: 701,
    sy: 354,
    take: 1,
    fingers: 251,
    pan: -74,
    down: 0.03,
  };
  return {
    entry: [
      [0, gyaku],
      [
        0.33,
        { ...gyaku, rx: 876, ry: 457, angle: -44, sx: 681, sy: 617, ex: 986, ey: 350, face: 3 },
      ],
      [
        0.62,
        {
          ...turn,
          x: 836,
          lean: -9,
          ex: 979,
          ey: 390,
          rx: 825,
          ry: 510,
          sx: 793,
          sy: 466,
          take: 0,
          pan: 17,
        },
      ],
      [1, turn],
    ],
    balance: [
      [0, turn],
      [
        0.37,
        {
          ...turn,
          x: 891,
          turn: 53,
          ex: 791,
          ey: 397,
          rx: 671,
          ry: 415,
          angle: -28,
          sx: 569,
          sy: 331,
          take: 1,
          pan: 4,
          down: 0.13,
        },
      ],
      [
        0.71,
        {
          ...returnWrist,
          x: 786,
          lean: 5,
          ex: 831,
          ey: 403,
          rx: 737,
          ry: 378,
          sx: 646,
          sy: 323,
          pan: -62,
        },
      ],
      [1, returnWrist],
    ],
    finish: backfall(returnWrist, true, false),
  };
}

function shihonage(ura: boolean): Motion {
  const entry: Pose = {
    ...gyaku,
    x: ura ? 917 : 722,
    y: 559,
    size: 1.15,
    turn: ura ? 83 : 27,
    lean: ura ? -15 : 6,
    face: ura ? 6 : 3,
    free: 0.2,
    ex: ura ? 839 : 1006,
    ey: 448,
    rx: ura ? 742 : 951,
    ry: 516,
    angle: ura ? -43 : -22,
    reach: 0.9,
    sx: ura ? 682 : 872,
    sy: 448,
    support: 1,
    take: 1,
    fingers: ura ? 227 : 149,
    pan: ura ? 51 : -69,
    down: 0.1,
  };
  const overhead: Pose = {
    ...entry,
    x: ura ? 957 : 702,
    y: 505,
    turn: ura ? 109 : 68,
    lean: ura ? -12 : 6,
    size: 1.055,
    face: ura ? 7 : 2,
    ex: ura ? 784 : 921,
    ey: 226,
    rx: ura ? 705 : 882,
    ry: 202,
    angle: ura ? -14 : 12,
    sx: ura ? 633 : 827,
    sy: 130,
    reach: 0.95,
    fingers: ura ? 273 : 35,
    pan: ura ? 93 : -88,
    down: 0,
  };
  const fold: Pose = {
    ...entry,
    x: 684,
    y: 529,
    size: 1.078,
    turn: ura ? 96 : 77,
    lean: 12,
    face: ura ? 7 : 2,
    tilt: -2,
    ex: ura ? 836 : 855,
    ey: 192,
    rx: 856,
    ry: 422,
    angle: -26,
    reach: 0.9,
    sx: 761,
    sy: 376,
    free: 0.38,
    fingers: 200,
    pan: ura ? 72 : -48,
    down: 0.08,
  };
  return {
    entry: [
      [0, gyaku],
      [0.29, { ...gyaku, rx: 890, ry: 500, ex: 973, ey: 370, sx: 730, sy: 579, face: 3 }],
      [
        0.54,
        {
          ...entry,
          x: ura ? 864 : 738,
          lean: ura ? -9 : 2,
          rx: ura ? 810 : 919,
          ry: 536,
          ey: 392,
          sx: ura ? 772 : 864,
          sy: 467,
          take: 0.38,
        },
      ],
      [1, entry],
    ],
    balance: [
      [0, entry],
      [
        0.25,
        {
          ...entry,
          rx: ura ? 644 : 1076,
          ry: 360,
          angle: ura ? -25 : 12,
          sx: ura ? 573 : 1007,
          sy: 275,
          ex: ura ? 722 : 939,
          ey: 389,
          pan: ura ? 79 : -79,
          down: 0,
        },
      ],
      [0.45, overhead],
      [
        0.63,
        {
          ...overhead,
          x: ura ? 851 : 710,
          turn: ura ? 106 : 73,
          lean: ura ? -3 : 8,
          face: ura ? 7 : 2,
          ex: 836,
          ey: 163,
          rx: 933,
          ry: 221,
          sx: 866,
          sy: 164,
          angle: 11,
          fingers: ura ? 192 : 72,
        },
      ],
      [0.82, { ...fold, x: 708, lean: 8, ex: 844, ey: 171, rx: 889, ry: 361, sx: 790, sy: 309 }],
      [1, fold],
    ],
    finish: backfall(fold, false, ura),
  };
}

const sequences = {
  ikkyo: [ikkyo(false), ikkyo(true)],
  kotegaeshi: [kotegaeshi()],
  shihonage: [shihonage(false), shihonage(true)],
};

export function motionFor(drill: Drill) {
  return sequences[drill.technique][Number(drill.variant === "Ura")];
}

const recovery: Pose = {
  ...standing,
  x: 797,
  y: 436,
  size: 0.82,
  turn: 39,
  step: 0.72,
  face: 1,
  ex: 933,
  ey: 374,
  ux: 902,
  uy: 459,
  fingers: 211,
  rx: 1082,
  ry: 894,
  sx: 488,
  sy: 927,
};

function recoveryFor(drill: Drill) {
  return drill.attack === "aiHanmi" ? { ...recovery, rx: 524, angle: 27, sx: 1185 } : recovery;
}

function release(start: Pose, drill: Drill, t: number) {
  // Primero se separan las manos, luego uke vuelve a ponerse en guardia.
  const target = recoveryFor(drill);
  const side = drill.attack === "aiHanmi" ? -1 : 1;
  // Abrir sobre el mismo punto antes de retirar los brazos. Mantener el
  // cambio de agarre hasta separarlos evita que uke vuelva a cerrar el pulgar.
  const wrist = ukeWrist(start);
  const held = { ...start, ux: wrist.x, uy: wrist.y };
  const open = {
    ...held,
    grip: 0,
    support: 0.12,
    ry: start.ry + 34,
    rx: start.rx + 24 * side,
    sx: start.sx - 43 * side,
    sy: start.sy + 68,
  };
  const apart = tween(open, target, 0.46);
  apart.rx += 51 * side;
  apart.sx -= 52 * side;
  apart.support = 0;
  return path(
    [
      [0, held],
      [0.2, open],
      [0.55, apart],
      [1, target],
    ],
    t,
  );
}

export function poseAt(routine: Routine): Pose {
  const { exercise: ex, beat, progress } = routine;
  const motion = motionFor(ex.drill);
  if (beat === "bow") {
    const pose = path(bow, progress);
    if (ex.drill.attack === "aiHanmi")
      return {
        ...pose,
        rx: readyAi.rx,
        sx: readyAi.sx,
        angle: readyAi.angle,
        twist: readyAi.twist,
      };
    return pose;
  }
  if (beat === "attack") return path(approaches[ex.drill.attack].attack, progress);
  if (beat === "report") return ex.failure ? recoveryFor(ex.drill) : motion.finish.at(-1)![1];
  if (beat !== "decision" && beat !== "release") return path(motion[beat], progress);
  const completed = ex.phase - Number(!!ex.failure);
  const still =
    completed === 0
      ? contactFor(ex.drill)
      : (completed === 1 ? motion.entry : motion.balance).at(-1)![1];
  if (beat === "release") return release(still, ex.drill, progress);
  // Respiración mínima en la espera. Las articulaciones en contacto permanecen unidas.
  const breath = Math.sin(routine.elapsed * 2.7);
  return {
    ...still,
    y: still.y + breath * 1.6,
    tilt: still.tilt + breath * 0.48,
    ey: still.ey + breath,
  };
}
