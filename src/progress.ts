import {
  difficulties,
  drills,
  passMark,
  techniques,
  type Difficulty,
  type Drill,
  type Technique,
} from "./curriculum.ts";

export const saveKey = "aikido-dojo-v2";
export const students = ["Aoi", "Ren", "Sora"] as const;
export const examMerit = 10;
export const examSize = 2;

export interface Profile {
  best: Record<string, number>;
  merit: number;
  grade: 5 | 6;
  seminar: boolean;
  victories: number;
  expeditions: number;
  controls: number;
  xp: number[];
  sound: boolean;
  difficulty: Difficulty;
}

export function newProfile(): Profile {
  return {
    best: {},
    merit: 0,
    grade: 6,
    seminar: false,
    victories: 0,
    expeditions: 0,
    controls: 0,
    xp: students.map(() => 0),
    sound: true,
    difficulty: "normal",
  };
}

function count(n: unknown, maximum = Number.MAX_SAFE_INTEGER) {
  return typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? Math.min(n, maximum) : 0;
}

type StorageAccess = Pick<Storage, "getItem" | "setItem">;

export function loadProfile(store: () => StorageAccess = () => window.localStorage) {
  const profile = newProfile();
  try {
    const storage = store();
    const raw = storage.getItem(saveKey);
    const data = JSON.parse(raw ?? storage.getItem("aikido-training-v1") ?? "{}");
    for (const drill of drills) {
      // La versión HTML no distinguía variantes. Solo se importa la primera.
      const legacy = drill.variant !== "Ura" && data?.[techniques[drill.technique].name];
      const score = count(raw === null ? legacy : data?.best?.[drill.id], 100);
      if (score) profile.best[drill.id] = score;
    }
    if (raw !== null) {
      profile.merit = count(data?.merit);
      profile.grade = data?.grade === 5 ? 5 : 6;
      profile.seminar = profile.grade === 5 && data?.seminar === true;
      profile.expeditions = count(data?.expeditions);
      profile.victories = count(data?.victories, profile.expeditions);
      profile.controls = count(data?.controls);
      profile.xp = students.map((_, i) => count(data?.xp?.[i]));
      profile.sound = data?.sound !== false;
      if (difficulties.includes(data?.difficulty)) profile.difficulty = data.difficulty;
    }
    return { profile, warning: "" };
  } catch (error) {
    return {
      profile,
      warning:
        error instanceof SyntaxError
          ? "No se pudo leer la partida. Se inició otra."
          : "Guardado local no disponible.",
    };
  }
}

export function saveProfile(
  profile: Profile,
  store: () => StorageAccess = () => window.localStorage,
) {
  try {
    store().setItem(saveKey, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function bestDrills(profile: Profile) {
  const qualified = drills
    .filter((d) => (profile.best[d.id] ?? 0) >= passMark)
    .sort((a, b) => profile.best[b.id] - profile.best[a.id]);
  return qualified.filter(
    (d, i) => qualified.findIndex((other) => other.technique === d.technique) === i,
  );
}

export function skills(profile: Profile): Technique[] {
  return bestDrills(profile).map((d) => d.technique);
}

export function examDrills(profile: Profile) {
  const qualified = bestDrills(profile);
  if (profile.grade !== 6 || profile.merit < examMerit || qualified.length < examSize) return [];
  return qualified.slice(0, examSize);
}

export function recordPractice(profile: Profile, drill: Drill, score: number) {
  const previous = profile.best[drill.id] ?? 0;
  profile.best[drill.id] = Math.max(previous, count(score, 100));
}

export function promote(profile: Profile, results: { drill: Drill; score: number }[]) {
  if (!examDrills(profile).length || results.length !== examSize) return false;
  if (new Set(results.map((r) => r.drill.technique)).size !== examSize) return false;
  if (
    !results.every((r) => count(r.score, 100) >= passMark && profile.best[r.drill.id] >= passMark)
  )
    return false;
  profile.grade = 5;
  return true;
}

export function completeSeminar(profile: Profile, score: number) {
  if (profile.grade !== 5 || profile.seminar || count(score, 100) < passMark) return false;
  profile.seminar = true;
  return true;
}

export function attributes(profile: Profile) {
  const mastered = bestDrills(profile);
  return {
    maai: 1 + mastered.length,
    taiSabaki: 1 + Math.min(4, Math.floor(profile.controls / 10)),
    kokyu: 1 + Number(profile.seminar),
    zanshin: 1 + Math.min(4, profile.victories),
  };
}

export interface Outcome {
  won: boolean;
  controls: number;
  assists: number[];
}

export function reward(profile: Profile, result: Outcome) {
  const merit = result.won ? 10 : Math.min(4, Math.floor(result.controls / 3));
  profile.merit += merit;
  profile.controls += result.controls;
  profile.expeditions++;
  if (result.won) profile.victories++;
  profile.xp = profile.xp.map((xp, i) => xp + result.assists[i] + Number(result.won));
  return merit;
}
