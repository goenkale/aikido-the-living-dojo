import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/shippori-mincho/latin-800.css";
import "./style.css";
import { Chimes } from "./audio.ts";
import {
  attacks,
  difficulties,
  drills,
  Exercise,
  passMark,
  type Direction,
  type Drill,
} from "./curriculum.ts";
import { Routine } from "./training/routine.ts";
import { Expedition } from "./expedition.ts";
import { Input, portrait, touch } from "./input.ts";
import {
  completeSeminar,
  examDrills,
  loadProfile,
  promote,
  recordPractice,
  reward,
  saveProfile,
  skills,
} from "./progress.ts";
import { Stage, start } from "./stage.ts";
import * as view from "./views.ts";

const frame = document.getElementById("frame")!;
const ui = document.getElementById("ui")!;
const tools = document.getElementById("tools")!;
const notice = document.getElementById("notice")!;
const stage = new Stage();
const { profile, warning } = loadProfile();
const audio = new Chimes(profile.sound);
const input = new Input(frame, action, () => audio.unlock());
type Screen =
  | "loading"
  | "home"
  | "train"
  | "village"
  | "profile"
  | "grade"
  | "seminar"
  | "practice"
  | "report"
  | "battle"
  | "pause"
  | "outcome";
let screen: Screen;
let saved = !warning;
let noticeTimer: number;
let session: view.Session;
let routine: Routine;
let run: Expedition | null = null;
let accumulator = 0;

function notify(message: string) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  noticeTimer = window.setTimeout(() => {
    notice.textContent = "";
  }, 3600);
}

function persist() {
  saved = saveProfile(profile);
  if (!saved) notify("Sin guardado local. El progreso dura solo esta sesión.");
}

function updateTools() {
  tools.innerHTML =
    screen === "battle" || screen === "loading"
      ? ""
      : view.utilities(profile.sound, !!document.fullscreenElement);
}

async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      if (touch) {
        const orientation = window.screen.orientation as ScreenOrientation & {
          lock?: (value: string) => Promise<void>;
        };
        await orientation?.lock?.("landscape").catch(() => {});
      }
    }
  } catch {
    notify("Pantalla completa no disponible.");
  }
}

function show(next: Screen, html: string) {
  input.reset();
  if (next !== "practice" || routine.beat !== "bow") audio.stopGreeting();
  if (next !== "practice") delete frame.dataset.beat;
  if (next !== "practice" && next !== "train") delete frame.dataset.guard;
  screen = next;
  frame.dataset.screen = next;
  ui.innerHTML = html;
  if (next === "train") previewGrip(drills[0]);
  updateTools();
  if (next !== "practice" && next !== "battle" && window.matchMedia("(pointer:fine)").matches) {
    ui.querySelector<HTMLButtonElement>(".primary, .menu-item, .drill")?.focus({
      preventScroll: true,
    });
  }
}

function previewGrip(drill: Drill) {
  frame.dataset.guard = drill.attack;
  document.getElementById("grip-description")!.textContent = attacks[drill.attack].description;
  stage.drawTraining(drill);
}

// Al alternar ratón y teclado la misma fila controla el dibujo y Entrar.
// Un puntero inmóvil no debe deshacer la selección al abrir el menú.
function focusDrill(e: PointerEvent) {
  if (screen !== "train") return;
  const row = (e.target as Element).closest<HTMLButtonElement>(".drill");
  if (row && document.activeElement !== row) row.focus({ preventScroll: true });
}
ui.addEventListener("pointermove", focusDrill);
ui.addEventListener("pointerdown", focusDrill);
ui.addEventListener("focusin", (e) => {
  if (screen !== "train") return;
  const action = (e.target as Element).closest<HTMLElement>(".drill")?.dataset.action;
  if (!action) return;
  const drill = drills[Number(action.slice(6))];
  if (frame.dataset.guard !== drill.attack) previewGrip(drill);
});

function menu(next: "home" | "train" | "village" | "profile" | "grade" | "seminar") {
  run = null;
  const place = next === "train" ? "katatedori" : next === "village" ? "village" : "dojo";
  const render = {
    home: () => view.home(profile, saved),
    train: view.selection,
    village: view.village,
    profile: view.profile,
    grade: view.grade,
    seminar: view.seminar,
  };
  stage.show(place, () => show(next, render[next](profile)));
}

function startRound() {
  const drill = session.list[session.results.length];
  const difficulty = session.kind === "exam" ? "normal" : profile.difficulty;
  routine = new Routine(new Exercise(drill, difficulty));
  stage.show("katatedori", presentPhase);
}

function presentPhase() {
  const { exercise, beat } = routine;
  stage.drawTraining(routine);
  if (beat === "report") return finishRound();
  frame.dataset.beat = beat;
  frame.dataset.guard = exercise.drill.attack;
  if (beat === "decision") {
    show("practice", view.practice(session, exercise, touch));
    if (exercise.phase === 2) view.updateCommands(exercise);
  } else {
    show("practice", view.movement(session, routine));
    if (beat === "bow") void audio.greet();
    if (beat === "release") audio.play(147, 0.42, 0, "triangle");
  }
}

function trainingInput(id: string) {
  const { exercise } = routine;
  if (routine.beat !== "decision") return;
  if (id === "confirm") {
    if (!routine.confirm()) {
      document.getElementById("command-info")!.textContent = "Primero completa las flechas.";
      return;
    }
    if (!exercise.failure) audio.play(330 + exercise.phase * 110, 0.26);
    presentPhase();
  } else if (routine.direction(id.slice(4) as Direction)) {
    if (exercise.failure) return presentPhase();
    audio.play(440 + exercise.entered * 65, 0.16);
    view.updateCommands(exercise);
  }
}

function updateTraining(dt: number) {
  const { beat, exercise, countdown } = routine;
  routine.update(dt);
  if (routine.beat !== beat) return presentPhase();
  stage.drawTraining(routine);
  if (beat === "bow" && countdown !== routine.countdown) {
    document.getElementById("countdown")!.textContent = String(routine.countdown);
    return;
  }
  if (beat !== "decision") return;
  const position = exercise.position * 100;
  ui.querySelector<HTMLElement>(".needle")!.style.setProperty("--pos", position + "%");
  if (exercise.phase === 0) {
    const readout = document.getElementById("speed")!;
    const speed = Math.round(position) + " %";
    if (readout.textContent !== speed) readout.textContent = speed;
  }
}

function finishRound() {
  const { exercise } = routine;
  const { drill, score } = exercise;
  const unlocked = !skills(profile).includes(drill.technique) && score >= passMark;
  session.results.push({ drill, score });
  recordPractice(profile, drill, score);
  if (session.kind === "exam" && session.results.length === session.list.length)
    promote(profile, session.results);
  if (session.kind === "seminar") completeSeminar(profile, score);
  persist();
  audio.result(score >= passMark);
  show("report", view.report(session, exercise, unlocked));
}

function depart() {
  if (!skills(profile).length) return;
  run = new Expedition(profile);
  accumulator = 0;
  stage.show("village", resume);
}

function resume() {
  if (!run || run.outcome) return;
  stage.tweens.resumeAll();
  show("battle", view.hud(touch));
  view.updateHud(run, touch);
}

function updateExpedition(dt: number, game: Expedition) {
  accumulator += dt;
  const movement = input.movement();
  while (accumulator >= 1 / 60) {
    game.step(1 / 60, movement);
    accumulator -= 1 / 60;
  }
  for (const event of game.events) {
    if (event.type === "hurt") audio.play(85, 0.45, 0, "triangle");
    if (event.type === "turn") audio.play(587, 0.5);
    if (event.type === "technique") audio.play(294, 0.24, 0, "triangle");
    if (event.type === "assist") audio.play(440, 0.13);
    if (event.type === "wave") audio.play(147, 0.9, 0, "triangle");
  }
  stage.drawBattle(game);
  game.events.length = 0;
  view.updateHud(game, touch);
  if (game.outcome) {
    const merit = reward(profile, game.outcome);
    persist();
    audio.result(game.outcome.won);
    show("outcome", view.outcome(game, merit));
  }
}

function action(id: string) {
  if (!screen || screen === "loading") return;
  if (id === "sound") {
    profile.sound = audio.enabled = !profile.sound;
    audio.unlock();
    audio.play();
    persist();
    updateTools();
    return;
  }
  if (id === "full") {
    void fullscreen();
    return;
  }
  if (id === "escape") {
    if (screen === "home") return;
    if (screen === "battle") return action("pause");
    if (screen === "pause") return action("resume");
    if (screen === "practice")
      return menu(
        session.kind === "exam" ? "grade" : session.kind === "seminar" ? "seminar" : "train",
      );
    return menu("home");
  }
  if (screen === "practice" && (id === "confirm" || id.startsWith("dir-")))
    return trainingInput(id);
  if (screen === "battle" && run) {
    if (id === "turn") {
      run.turn();
      view.updateHud(run, touch);
    }
    if (id === "formation") {
      run.switchFormation();
      view.updateHud(run, touch);
      audio.play(392);
    }
    if (id === "pause") {
      stage.tweens.pauseAll();
      show("pause", view.pause());
    }
    return;
  }
  audio.play(330, 0.12);
  switch (id) {
    case "difficulty":
      profile.difficulty =
        difficulties[(difficulties.indexOf(profile.difficulty) + 1) % difficulties.length];
      ui.querySelector(".difficulty")!.innerHTML = view.difficulty(profile);
      persist();
      break;
    case "home":
    case "train":
    case "village":
    case "profile":
    case "grade":
    case "seminar":
      menu(id);
      break;
    case "depart":
      depart();
      break;
    case "resume":
      resume();
      break;
    case "exam": {
      const list = examDrills(profile);
      if (!list.length) return;
      session = { kind: "exam", list, results: [] };
      startRound();
      break;
    }
    case "course":
      if (profile.grade !== 5 || profile.seminar) return;
      session = { kind: "seminar", list: [drills[0]], results: [] };
      startRound();
      break;
    case "retry":
      session.results = [];
      startRound();
      break;
    case "next":
      startRound();
      break;
    default:
      if (id.startsWith("drill-")) {
        session = { kind: "practice", list: [drills[Number(id.slice(6))]], results: [] };
        startRound();
      }
  }
}

stage.onReady = () => {
  menu("home");
  if (warning) notify(warning);
};
stage.onLoading = () =>
  show(
    "loading",
    '<div id="loading" role="status">Cargando paisaje…<progress max="1"></progress></div>',
  );
stage.onFailure = () => {
  menu("home");
  notify("No se pudo cargar el paisaje. Vuelve a intentarlo.");
};
stage.onFrame = (dt) => {
  if (document.hidden || portrait.matches) return;
  if (screen === "practice") updateTraining(dt);
  else if (screen === "battle" && run) updateExpedition(dt, run);
};
document.addEventListener("fullscreenchange", updateTools);
const syncAudio = () => audio.setPaused(document.hidden || portrait.matches);
portrait.addEventListener("change", syncAudio);
document.addEventListener("visibilitychange", syncAudio);
syncAudio();
start(stage);
