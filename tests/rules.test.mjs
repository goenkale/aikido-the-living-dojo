import test from "node:test";
import assert from "node:assert/strict";
import { difficulties, drills, Exercise } from "../src/curriculum.ts";
import {
  completeSeminar,
  examDrills,
  loadProfile,
  newProfile,
  promote,
  recordPractice,
  reward,
  saveProfile,
  skills,
  attributes,
  saveKey,
} from "../src/progress.ts";
import { Expedition, waves, field } from "../src/expedition.ts";

const ikkyo = drills[0],
  ura = drills[1],
  shihonage = drills[3];
function hit(exercise, offset = 0) {
  const target = exercise.drill.targets[exercise.phase] + offset;
  const fraction = exercise.phase === 1 ? Math.acos(1 - 2 * target) / Math.PI : target;
  exercise.elapsed = fraction * exercise.period;
  return exercise.confirm();
}

test("Los cinco ejercicios permiten una ejecución perfecta, sin confirmar antes de las flechas", () => {
  assert.equal(new Set(drills.map((d) => d.id)).size, drills.length);
  for (const d of drills) {
    const game = new Exercise(d);
    assert.ok(hit(game));
    assert.ok(hit(game));
    assert.equal(hit(game), false);
    for (const dir of d.commands) game.direction(dir);
    assert.ok(hit(game));
    assert.equal(game.score, 100);
    assert.equal(game.confirm(), false);
  }
});
test("Shihonage Omote exige ↑ ↓ ↓ ↑. Equivocarse interrumpe la técnica", () => {
  const ex = new Exercise(shihonage);
  assert.deepEqual(ex.drill.commands, ["up", "down", "down", "up"]);
  hit(ex, shihonage.tolerance);
  hit(ex);
  ex.direction("up");
  ex.direction("left");
  assert.equal(ex.failure, "command");
  assert.equal(ex.done, true);
  for (const d of shihonage.commands) ex.direction(d);
  assert.equal(ex.confirm(), false);
  assert.deepEqual(ex.scores, [70, 100, 0]);
  assert.ok(ex.score < 70);
});
test("El borde verde cuenta. Un fallo en cualquier fase impide desbloquear la técnica", () => {
  for (const d of drills)
    for (const difficulty of difficulties)
      for (const sign of [-1, 1]) {
        for (let wrong = 0; wrong <= 3; wrong++) {
          const ex = new Exercise(d, difficulty);
          for (let phase = 0; phase < 3 && !ex.done; phase++) {
            if (phase === 2) for (const key of d.commands) ex.direction(key);
            const margin =
              wrong === 3 ? ex.tolerance : wrong === phase ? ex.tolerance + 0.00001 : 0;
            assert.ok(hit(ex, sign * margin));
          }
          assert.equal(ex.done, true);
          if (wrong === 3) assert.deepEqual(ex.scores, [70, 70, 70]);
          else {
            assert.equal(ex.scores.length, wrong + 1);
            assert.equal(ex.failure, "timing");
            assert.ok(ex.score < 70);
          }
        }
      }
});
test("Las tres dificultades cambian velocidad y margen y se conservan al recargar", () => {
  const [easy, normal, hard] = difficulties.map((d) => new Exercise(ikkyo, d));
  assert.ok(easy.tolerance > normal.tolerance && normal.tolerance > hard.tolerance);
  for (let i = 0; i < 3; i++) {
    assert.ok(easy.period > normal.period && normal.period > hard.period);
    for (const ex of [easy, normal, hard]) hit(ex);
  }
  const profile = newProfile();
  assert.equal(profile.difficulty, "normal");
  for (const difficulty of [...difficulties, "invalid", "__proto__"]) {
    profile.difficulty = difficulty;
    const restored = loadProfile(() => ({ getItem: () => JSON.stringify(profile) })).profile;
    assert.equal(restored.difficulty, difficulties.includes(difficulty) ? difficulty : "normal");
  }
});
test("Confirmar en el extremo y repetir no desbloquea la técnica", () => {
  const ex = new Exercise(ikkyo);
  ex.confirm();
  ex.confirm();
  for (const d of ikkyo.commands) ex.direction(d);
  ex.confirm();
  assert.ok(ex.score < 70);
  const p = newProfile();
  recordPractice(p, ikkyo, ex.score);
  assert.deepEqual(skills(p), []);
  assert.throws(() => new Expedition(p), /técnica/);
});
test("El examen necesita mérito y dos técnicas, no dos variantes. No se pierde el mejor intento", () => {
  const p = newProfile();
  recordPractice(p, ikkyo, 70);
  recordPractice(p, ikkyo, 35);
  assert.equal(p.best[ikkyo.id], 70);
  recordPractice(p, ura, 92);
  p.merit = 10;
  assert.deepEqual(skills(p), ["ikkyo"]);
  assert.deepEqual(examDrills(p), []);
  p.merit = 9;
  recordPractice(p, shihonage, 89);
  assert.deepEqual(examDrills(p), []);
  p.merit++;
  assert.deepEqual(examDrills(p), [ura, shihonage]);
  const marks = examDrills(p).map((drill) => ({ drill, score: 85 }));
  assert.equal(promote(p, [marks[0], marks[0]]), false);
  assert.equal(promote(p, [marks[0], { ...marks[1], score: 69 }]), false);
  assert.equal(completeSeminar(p, 100), false);
  assert.equal(promote(p, marks), true);
  assert.equal(p.grade, 5);
  assert.deepEqual(examDrills(p), []);
  assert.equal(completeSeminar(p, 60), false);
  const energy = new Expedition(p).maximum;
  assert.equal(completeSeminar(p, 70), true);
  assert.equal(completeSeminar(p, 100), false);
  assert.equal(new Expedition(p).maximum, energy + 1);
  assert.equal(attributes(p).kokyu, 2);
});
test("Persistencia, migración desde la versión HTML, datos dañados y acceso restringido", () => {
  const map = new Map([["aikido-training-v1", JSON.stringify({ Ikkyo: 82, Shihonage: 76 })]]);
  const storage = () => ({
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
  });
  const { profile } = loadProfile(storage);
  assert.deepEqual(profile.best, { "ikkyo-omote": 82, "shihonage-omote": 76 });
  reward(profile, { won: true, controls: 22, assists: [3, 2, 4] });
  profile.grade = 5;
  profile.seminar = true;
  profile.sound = false;
  assert.ok(saveProfile(profile, storage));
  assert.deepEqual(loadProfile(storage).profile, profile);
  assert.ok(map.has("aikido-training-v1"));
  map.set(
    saveKey,
    '{"grade":4,"seminar":true,"merit":-1,"best":{"ikkyo-omote":"100"},"xp":[4,-6,null]}',
  );
  const invalid = loadProfile(storage).profile;
  assert.deepEqual(invalid, { ...newProfile(), xp: [4, 0, 0] });
  map.set(saveKey, "{");
  assert.ok(loadProfile(storage).warning);
  const blocked = () => {
    throw Error("bloqueado");
  };
  assert.equal(saveProfile(profile, blocked), false);
  assert.ok(loadProfile(blocked).warning);
});
function newRun(drill = ikkyo) {
  const p = newProfile();
  recordPractice(p, drill, 88);
  let seed = 92;
  return new Expedition(p, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
}
test("Los alumnos cambian de formación y siguen al maestro, el giro tiene recarga y el mapa tiene bordes", () => {
  const run = newRun();
  run.switchFormation();
  assert.equal(run.formation, "Rombo");
  assert.equal(run.turn(), true);
  assert.equal(run.turn(), false);
  for (let i = 0; i < 180; i++) run.step(1 / 60, { x: 1, y: 0 });
  assert.equal(run.player.x, field.right);
  assert.equal(run.team.length, 3);
  assert.ok(run.team.every((s) => s.x > 900));
});
test("La derrota detiene la simulación y permite recibir mérito parcial", () => {
  const run = newRun();
  for (let i = 0; i < 60 * 90 && !run.outcome; i++) run.step(1 / 60, { x: 0, y: 0 });
  assert.equal(run.outcome.won, false);
  assert.equal(run.energy, 0);
  const before = run.elapsed;
  run.step(0.1, { x: 1, y: 1 });
  assert.equal(run.elapsed, before);
  assert.equal(run.turn(), false);
  const p = newProfile();
  assert.ok(reward(p, run.outcome) < 10);
  assert.equal(p.victories, 0);
  assert.equal(p.expeditions, 1);
});
test("La aldea se puede superar con cada técnica por separado y los alumnos intervienen", () => {
  for (const drill of drills) {
    const run = newRun(drill);
    for (let i = 0; i < 60 * 130 && !run.outcome; i++) {
      const a = i / 40;
      if (run.enemies.some((e) => Math.hypot(e.x - run.player.x, e.y - run.player.y) < 122))
        run.turn();
      run.step(1 / 60, { x: Math.cos(a), y: Math.sin(a) });
    }
    assert.ok(run.outcome?.won, drill.id);
    assert.equal(run.outcome.controls, waves.flat().length);
    assert.ok(run.outcome.assists.every((n) => n > 0));
    assert.ok(run.events.some((e) => e.type === "yield" && e.enemy.kind === "leader"));
    assert.ok(
      run.events
        .filter((e) => e.type === "technique")
        .every((e) => e.technique === drill.technique),
    );
    const p = newProfile();
    assert.equal(reward(p, run.outcome), 10);
    assert.equal(p.victories, 1);
    assert.ok(p.xp.every((n) => n > 1));
  }
});
test("El medidor vertical oscila y la devolución distingue un exceso de velocidad de una falta", () => {
  const vertical = new Exercise(ikkyo);
  hit(vertical);
  vertical.elapsed = vertical.period / 4;
  assert.ok(vertical.position > 0 && vertical.position < 0.2);
  for (const [offset, message] of [
    [-0.25, /faltó velocidad/],
    [0.25, /sobró velocidad/],
  ]) {
    const game = new Exercise(ikkyo);
    hit(game, offset);
    assert.ok(game.done);
    assert.match(game.feedback(), message);
    assert.ok(Number.isFinite(game.position));
  }
});

test("La energía, el alcance, la movilidad y la recuperación tienen límites", () => {
  const p = newProfile();
  for (const d of drills) recordPractice(p, d, 99);
  for (let i = 0; i < 100; i++) reward(p, { won: true, controls: 22, assists: [3, 3, 3] });
  assert.deepEqual(attributes(p), { kokyu: 1, maai: 4, taiSabaki: 5, zanshin: 5 });
  const run = new Expedition(p);
  assert.equal(run.maximum, 5);
  assert.ok(run.team.every((s) => s.recovery === 6));
  assert.equal(run.moves.length, 3);
});

test("Cada ataque avisa con tiempo para salir del área y el giro interrumpe el peligro", () => {
  const run = newRun();
  run.techniqueWait = 20;
  for (const s of run.team) s.rest = 20;
  for (let i = 0; i < 60 * 15 && !run.enemies.some((e) => e.windup > 0); i++)
    run.step(1 / 60, { x: 0, y: 0 });
  assert.ok(run.enemies.some((e) => e.windup >= 0.6));
  assert.equal(run.energy, run.maximum);
  assert.ok(run.turn());
  assert.ok(run.enemies.every((e) => e.windup === 0));
  assert.ok(run.invulnerable > 0);
});
