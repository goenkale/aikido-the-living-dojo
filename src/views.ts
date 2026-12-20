import {
  attacks,
  difficultyLevels,
  directions,
  drills,
  label,
  passMark,
  phaseHints,
  phases,
  techniques,
  type Drill,
  type Exercise,
} from "./curriculum.ts";
import {
  attributes,
  bestDrills,
  examDrills,
  examMerit,
  examSize,
  students,
  type Profile,
} from "./progress.ts";
import { enemyCount, studentRecovery, waves, type Expedition } from "./expedition.ts";
import { icon, type Icon } from "./icons.ts";
import type { Routine } from "./training/routine.ts";

export type Session = {
  kind: "practice" | "exam" | "seminar";
  list: Drill[];
  results: { drill: Drill; score: number }[];
};

function button(action: string, text: string, style = "secondary") {
  return `<button type="button" class="${style}" data-action="${action}">${text}</button>`;
}
const primary = (action: string, text: string) => button(action, text + icon("right"), "primary");
const back = (action = "home", text = "Dojo") => button(action, icon("back") + text, "back");
const eyebrow = (text: string) => `<div class="eyebrow">${text}</div>`;
const status = (done: boolean) => icon(done ? "check" : "lock");
const item = (done: boolean, text: string) =>
  `<div class="requirement ${done ? "met" : ""}">${status(done)}${text}</div>`;
const panel = (content: string) =>
  `<div class="shade"></div><section class="panel">${back()}${content}</section>`;
const title = (tag: string, name: string) => `<div>${eyebrow(tag)}<h2>${name}</h2></div>`;
const award = (text: string) => `<div class="award">${icon("medal")}${text}</div>`;

export function utilities(sound: boolean, fullscreen: boolean) {
  return `<button data-action="sound" aria-label="${sound ? "Silenciar" : "Activar sonido"}" aria-pressed="${sound}">${icon(sound ? "sound" : "mute")}</button>
    ${document.fullscreenEnabled ? `<button data-action="full" aria-label="${fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}">${icon(fullscreen ? "restore" : "fullscreen")}</button>` : ""}`;
}

function objective(p: Profile) {
  const count = bestDrills(p).length;
  if (!count) return "Consigue 70/100 en una técnica para salir a la aldea.";
  if (!p.expeditions) return "Visita la aldea con tus tres alumnos.";
  if (count < examSize) return "Domina otra técnica para optar al examen.";
  if (p.merit < examMerit)
    return "Reúne " + examMerit + " méritos en la aldea para optar al examen.";
  if (p.grade === 6) return "Ya puedes presentarte al examen de 5.º kyu.";
  if (!p.seminar) return "El seminario de Hana Mori está disponible.";
  return "Mejora tus marcas y entrena a tus alumnos en la aldea.";
}

export function home(p: Profile, saved: boolean) {
  function entry(name: string, id: string, glyph: Icon, locked = false, done = false) {
    return button(
      id,
      `${icon(glyph)}<span>${name}</span>${icon(done ? "check" : locked ? "lock" : "right")}`,
      "menu-item",
    );
  }
  return `<div class="home-shade"></div>
    <div class="brand"><h1>AIKIDO</h1><div>THE LIVING DOJO</div></div>
    <nav class="menu" aria-label="Dojo">
      ${entry("Entrenamiento", "train", "gi")}
      ${entry("Expedición", "village", "mountain", !bestDrills(p).length)}
      ${entry("Examen de grado", "grade", "scroll", !examDrills(p).length, p.grade === 5)}
      ${entry("Seminario", "seminar", "gate", p.grade !== 5, p.seminar)}
      ${entry("Mi progreso", "profile", "person")}
    </nav>
    ${button("profile", `${icon("gi")} <strong>${p.grade}.º kyu</strong><i></i>${icon("medal")} ${p.merit} ${p.merit === 1 ? "mérito" : "méritos"}`, "rank")}
    <footer><span>${icon("aim")}${objective(p)}</span><small>${icon("save")}${saved ? "Guardado local" : "Sin guardado"}</small></footer>`;
}

export function difficulty(p: Profile) {
  return `Dificultad <strong>${difficultyLevels[p.difficulty].name}</strong>${icon("right")}`;
}

export function selection(p: Profile) {
  const attack = attacks[drills[0].attack];
  const rows = drills
    .map((d, i) => {
      const score = p.best[d.id] ?? 0;
      return button(
        "drill-" + i,
        `<b>${techniques[d.technique].name}<small>${attacks[d.attack].guard}</small></b>
      <span>${d.variant}</span>
      <strong class="${score >= passMark ? "success" : ""}">${score >= passMark ? icon("check") : ""}${score || "—"}</strong>${icon("right")}`,
        "drill",
      );
    })
    .join("");
  return panel(`${title("Entrenamiento", attack.name)}
    ${button("difficulty", difficulty(p), "back difficulty")}
    <div class="caption" id="grip-description">${attack.description}</div>
    <div class="drills">${rows}</div>
    <p>Acierta las <b>tres barras</b> para usar la técnica en la aldea. Las flechas son comandos del juego.</p>`);
}

export function profile(p: Profile) {
  const stats = attributes(p);
  const line = (name: string, amount: number, description: string) =>
    `<div class="attribute"><b>${name}</b><strong>${amount}</strong><span>${description}</span></div>`;
  return panel(`${title("Mi progreso · " + p.grade + ".º kyu", "Ficha del maestro")}
    <div class="overview"><span><b>${p.merit}</b> Méritos</span><span><b>${bestDrills(p).length}/3</b> Técnicas</span><span><b>${p.victories}/${p.expeditions}</b> Victorias</span></div>
    <div class="attributes">${line("Maai", stats.maai, "Alcance · técnicas")}
      ${line("Tai Sabaki", stats.taiSabaki, "Movilidad · controles")}
      ${line("Kokyu", stats.kokyu, "Energía · seminario")}
      ${line("Zanshin", stats.zanshin, "Recarga · victorias")}</div>
    <div>${eyebrow("Alumnos · recuperación")}
      <div class="pupils">${students.map((s, i) => `<div><b>${s}</b>${p.xp[i]} XP · ${studentRecovery(p.xp[i])} s</div>`).join("")}</div></div>
    <small>Grados ficticios. El juego no certifica ni sustituye la práctica presencial.</small>`);
}

export function grade(p: Profile) {
  const eligible = examDrills(p);
  const promoted = p.grade === 5;
  return panel(`${title("Examen de grado", promoted ? "5.º kyu obtenido" : "Del 6.º al 5.º kyu")}
    <div>${item(bestDrills(p).length >= examSize, "Técnicas con 70 o más · " + Math.min(examSize, bestDrills(p).length) + " / " + examSize)}
    ${item(p.merit >= examMerit, "Méritos de expedición · " + p.merit + " / " + examMerit)}</div>
    ${
      promoted
        ? award("Seminario de Hana Mori desbloqueado")
        : eligible.length
          ? `<p>Alcanza 70/100 en tus dos mejores técnicas en dificultad normal.</p><div>${eligible.map((d) => item(true, label(d))).join("")}</div>`
          : "<p>Entrena dos técnicas distintas y gana méritos en la aldea. Dos variantes de una técnica cuentan como una sola.</p>"
    }
    <small>Grado interno del juego, sin validez oficial.</small>
    ${
      promoted
        ? primary("seminar", "Ver seminario")
        : eligible.length
          ? primary("exam", "Empezar examen")
          : bestDrills(p).length < examSize
            ? primary("train", "Entrenar")
            : primary("village", "Ir a la aldea")
    }`);
}

export function seminar(p: Profile) {
  return panel(`${title("Seminario · Hana Mori", "Ritmo y atención")}
    <p>La maestra ficticia Hana Mori propone una ronda de Ikkyo Omote. Observa el ritmo de la aguja y espera la siguiente pasada si lo necesitas.</p>
    <div>${item(p.grade === 5, "Grado mínimo · 5.º kyu")}${item(p.seminar, "Superar el seminario · 70/100")}</div>
    ${award(p.seminar ? "Kokyu +1 aplicado · energía máxima +1" : "Kokyu +1 permanente · una sola vez")}
    ${p.seminar ? primary("profile", "Ver mi progreso") : p.grade === 5 ? primary("course", "Participar") : primary("grade", "Ver examen")}`);
}

function controlHints() {
  return `<div class="instructions">
    <p><b>Muévete</b> con WASD, flechas o arrastrando el dedo. Sal de los círculos rojos.</p>
    <p><b>Giro</b> con Espacio o su botón. Abre espacio entre el grupo y los bandidos.</p>
    <p><b>Formación</b> con F o su botón. Tus alumnos intervienen y luego descansan.</p>
  </div>`;
}

export function village(p: Profile) {
  const trained = bestDrills(p);
  const moves = trained.map((d) => techniques[d.technique].name).join(" · ");
  if (!trained.length)
    return panel(`${title("Expedición", "La aldea abandonada")}
    <p>Viaja con tus tres alumnos para detener a los bandidos y a su líder sin causar bajas.</p>
    ${item(false, "Aprende al menos una técnica")}
    <p>Necesitas una puntuación de ${passMark}/100 en un ejercicio del dojo.</p>
    ${primary("train", "Ir a entrenar")}`);
  return panel(`${title("Expedición · 3 oleadas", "La aldea abandonada")}
    <p>Controla a los bandidos y a su líder. Tus técnicas se activan al acercarte.</p>
    <div class="moves">${icon("gi")}${moves}</div>
    ${controlHints()}
    ${primary("depart", "Partir · 10 méritos por victoria")}`);
}

export function pause() {
  return panel(`${title("La aldea abandonada", "Pausa")}
    ${controlHints()}
    <small>Si te retiras no se sumarán los resultados de esta salida.</small>
    ${primary("resume", "Continuar")}${button("home", "Retirarse al dojo")}`);
}

export function outcome(run: Expedition, merit: number) {
  const result = run.outcome!;
  return panel(`${title("La aldea abandonada", result.won ? "Victoria" : "Derrota")}
    <p>${result.won ? "El líder se ha rendido. Tu grupo ha devuelto la calma a la aldea." : "Tu grupo se ha quedado sin energía. Aléjate de los círculos rojos antes del impacto y usa el giro para reagruparte."}</p>
    <div class="overview"><span><b>${run.wave + 1}/3</b> Oleada</span><span><b>${result.controls}</b> Controles</span><span><b>+${merit}</b> Méritos</span></div>
    <div>${eyebrow("Experiencia del grupo")}<div class="pupils">${students.map((s, i) => `<div><b>${s}</b>+${result.assists[i] + Number(result.won)} XP</div>`).join("")}</div></div>
    ${primary("home", "Volver al dojo")}${button("depart", "Otra expedición")}`);
}

export function hud(touch: boolean) {
  return `<div id="playfield"></div>
    <div class="energy"><span>Energía</span><div id="pips"></div></div>
    <div class="wave"><b id="wave"></b><span id="controls"></span></div>
    ${button("pause", icon("pause") + " Pausa", "pause")}
    <div class="next"><span>Automática</span><b id="move"></b><div><i id="cooldown"></i></div></div>
    <div class="joystick ${touch ? "" : "hidden"}" id="pad"><div></div></div>
    ${touch ? "" : '<div class="movement">WASD / ↑ ← ↓ → <span>Mover</span></div>'}
    ${button("formation", "", "formation")}
    ${button("turn", icon("turn") + '<b id="turn-label">Giro</b>' + (touch ? "" : "<kbd>Espacio</kbd>"), "turn")}`;
}

export function updateHud(run: Expedition, touch: boolean) {
  const el = (id: string) => document.getElementById(id)!;
  const updateText = (id: string, text: string) => {
    if (el(id).textContent !== text) el(id).textContent = text;
  };
  if (el("pips").dataset.value !== String(run.energy)) {
    el("pips").dataset.value = String(run.energy);
    el("pips").innerHTML = Array.from(
      { length: run.maximum },
      (_, i) => `<i class="${i < run.energy ? "filled" : ""}"></i>`,
    ).join("");
    el("pips").setAttribute("aria-label", `${run.energy} de ${run.maximum}`);
  }
  updateText("wave", `Oleada ${run.wave + 1} / ${waves.length}`);
  updateText("controls", `${run.controls}/${enemyCount} controles`);
  updateText("move", techniques[run.moves[run.nextMove]].name);
  const previous = run.moves[(run.nextMove + run.moves.length - 1) % run.moves.length];
  el("cooldown").style.transform =
    `scaleX(${1 - run.techniqueWait / techniques[previous].cooldown})`;
  updateText("turn-label", run.turnWait > 0 ? Math.ceil(run.turnWait) + " s" : "Giro");
  const turn = document.querySelector<HTMLButtonElement>(".turn")!;
  turn.disabled = run.turnWait > 0;
  const formation = document.querySelector<HTMLElement>(".formation")!;
  if (formation.dataset.value !== run.formation) {
    formation.dataset.value = run.formation;
    formation.innerHTML =
      icon(run.formation === "Círculo" ? "circle" : "diamond") +
      run.formation +
      (touch ? "" : "<kbd>F</kbd>");
  }
}

function practiceTitle(session: Session, ex: Exercise) {
  const { drill } = ex;
  const context =
    session.kind === "exam"
      ? "Examen · Prueba " + (session.results.length + 1) + " de " + session.list.length
      : session.kind === "seminar"
        ? "Seminario · Hana Mori"
        : attacks[drill.attack].guard + " · " + difficultyLevels[ex.difficulty].name;
  return `<div class="practice-shade"></div>
    ${session.kind === "practice" ? back("train", "Técnicas") : back(session.kind === "exam" ? "grade" : "seminar", "Salir")}
    <section class="exercise">
      ${title(context, label(drill))}`;
}

export function movement(session: Session, routine: Routine) {
  const { exercise: ex, beat } = routine;
  const cues = {
    ikkyo: [
      "Tu mano sube hacia el rostro de uke",
      "El codo sube y uke se inclina",
      "Control en el tatami",
    ],
    kotegaeshi: ["Cambio de agarre", "Giro de muñeca", "Proyección"],
    shihonage: [
      ex.drill.variant === "Ura" ? "Giro exterior" : "Entrada",
      "Giro bajo el brazo",
      "Proyección",
    ],
  }[ex.drill.technique];
  const captions = {
    bow: "Onegai shimasu",
    attack: attacks[ex.drill.attack].description,
    entry: cues[0],
    balance: cues[1],
    finish: cues[2],
    release: ex.failure === "command" ? "Dirección incorrecta" : "Fuera de la zona verde",
    decision: "",
    report: "",
  };
  return `${practiceTitle(session, ex)}
    <div class="motion" role="status">
      ${beat === "bow" ? '<div id="countdown">3</div>' : eyebrow(beat === "release" ? "Uke se recupera" : beat === "attack" ? attacks[ex.drill.attack].guard + " katate-dori" : "En movimiento")}
      <h3>${captions[beat]}</h3>
    </div>
  </section>`;
}

export function practice(session: Session, ex: Exercise, touch: boolean) {
  const { phase, drill } = ex;
  const vertical = phase === 1;
  const final = phase === 2;
  return `${practiceTitle(session, ex)}
      <div class="steps">${phases.map((name, i) => `<i class="${phase === i ? "active" : i < phase ? "complete" : ""}" title="${name}"></i>`).join("")}</div>
      ${eyebrow("Fase " + (phase + 1) + " de 3 · " + drill.concepts[phase])}
      <h3>${phases[phase]}</h3>
      <p>${phaseHints[phase]}</p>
      ${
        phase === 0
          ? `<div class="readout"><span>Objetivo <b>${Math.round(drill.targets[0] * 100)} %</b></span><span>Actual <b id="speed">0 %</b></span></div>
        <div class="effect">${eyebrow("En la aldea")}${techniques[drill.technique].effect}</div>`
          : ""
      }
      ${
        final
          ? `<div id="sequence"></div><small id="command-info" role="status"></small>
        <div class="arrows">${(["left", "up", "down", "right"] as const).map((d) => button("dir-" + d, directions[d], "arrow")).join("")}</div>`
          : ""
      }
    </section>
    <div class="gauge ${vertical ? "vertical" : ""} ${final ? "timing" : ""}">
      <div class="track" style="--target:${drill.targets[phase] * 100}%;--margin:${ex.tolerance * 100}%">
        <div class="zone"></div><div class="needle"></div>
      </div>
    </div>
    ${vertical ? `<div class="partial">Velocidad <b>${ex.scores[0]}/100</b></div>` : ""}
    ${button("confirm", "<span>Confirmar</span>" + (touch ? icon("check") : "<kbd>Espacio</kbd>"), "primary confirm")}`;
}

export function updateCommands(ex: Exercise) {
  const fragment = ex.drill.commands
    .map(
      (d, i) =>
        `<span class="${i < ex.entered ? "correct" : i === ex.entered ? "current" : ""}">${directions[d]}</span>`,
    )
    .join("");
  document.getElementById("sequence")!.innerHTML = fragment;
  document.getElementById("command-info")!.textContent = ex.ready
    ? "¡Listo! Confirma en verde."
    : "Sigue la secuencia iluminada.";
  document.querySelector<HTMLButtonElement>(".confirm")!.disabled = !ex.ready;
}

export function report(session: Session, ex: Exercise, unlocked: boolean) {
  const passed = ex.score >= passMark;
  const weakest = ex.scores.indexOf(Math.min(...ex.scores));
  const exam = session.kind === "exam";
  const course = session.kind === "seminar";
  const completed = session.results.length === session.list.length;
  const success = exam
    ? completed
      ? "Ascenso a 5.º kyu"
      : "Primera prueba superada"
    : course
      ? "Seminario completado"
      : "Ejercicio superado";
  const message =
    course && passed
      ? award("Kokyu +1 · energía máxima +1")
      : exam && passed
        ? award(completed ? "Ya puedes ir al seminario." : "Falta una técnica para el ascenso.")
        : unlocked
          ? award("En la aldea · " + techniques[ex.drill.technique].effect)
          : `<p><b>${phases[weakest]}.</b> ${ex.feedback()}</p>`;
  const next =
    exam && passed && !completed
      ? primary("next", "Siguiente prueba")
      : passed && (exam || course)
        ? primary("home", "Volver al dojo")
        : passed
          ? primary("village", "Ir a la aldea")
          : primary("retry", exam ? "Reiniciar examen" : "Repetir");
  return panel(`${title(label(ex.drill), passed ? success : "Sigue practicando")}
      <div class="score ${passed ? "success" : ""}">${ex.score}<small> / 100</small><span>Objetivo · ${passMark}</span></div>
      <div class="results">${phases.map((phase, i) => `<div><span>${phase}</span><b class="${ex.scores[i] >= passMark ? "success" : ""}">${ex.scores[i] ?? "—"}</b></div>`).join("")}</div>
      ${message}
      ${next}
      ${!exam && !course ? `<div class="row">${passed ? button("retry", "Repetir") : ""}${button("train", "Elegir técnica")}</div>` : ""}`);
}
