import test from "node:test";
import assert from "node:assert/strict";
import { attacks, drills, Exercise } from "../src/curriculum.ts";
import { Routine } from "../src/training/routine.ts";
import { cameraFor, contactFor, poseAt, screenOrigin } from "../src/training/poses.ts";
import { headCenter, playerSources, shoulders, ukeWrist } from "../src/training/joints.ts";
import { distance, local } from "../src/training/paint.ts";

function through(game, beat) {
  assert.equal(game.beat, beat);
  const old = poseAt(game);
  let last = old;
  for (let i = 0; i < 240 && game.beat === beat; i++) {
    assert.ok(!game.direction("up"));
    assert.ok(!game.confirm());
    game.update(1 / 60);
    const pose = poseAt(game);
    assert.ok(Object.values(pose).every(Number.isFinite));
    assert.ok(Number.isInteger(pose.face));
    assert.ok(pose.grip >= 0 && pose.grip <= 1);
    const context = game.exercise.drill.id + " · " + beat + " · " + i;
    const { x, y, scale } = cameraFor(pose);
    assert.ok(Math.abs(x - 640) <= 640 * (scale - 1) + 1e-6, context);
    assert.ok(Math.abs(y - 360) <= 360 * (scale - 1) + 1e-6, context);
    const elbow = { x: pose.ex, y: pose.ey };
    const arm = distance(shoulders(pose).right, elbow) / pose.size;
    const forearm = distance(ukeWrist(pose), elbow) / pose.size;
    assert.ok(arm >= 35 && arm <= 200, context + " brazo " + arm);
    assert.ok(forearm >= 35 && forearm <= 180, context + " antebrazo " + forearm);
    if (beat === "release") {
      const curl = (p) => p.grip * (1 - p.take);
      assert.ok(curl(pose) <= curl(last) + 1e-6, context + " vuelve a cerrar el agarre");
    }
    assert.ok(distance(last, pose) < 35);
    assert.ok(distance(ukeWrist(last), ukeWrist(pose)) < 50, "Salto en la muñeca de uke");
    last = pose;
  }
  assert.notEqual(game.beat, beat);
}

function hit(game) {
  const ex = game.exercise,
    target = ex.drill.targets[ex.phase];
  const fraction = ex.phase === 1 ? Math.acos(1 - 2 * target) / Math.PI : target;
  game.update(ex.period * fraction);
  if (ex.phase === 2) {
    assert.equal(game.confirm(), false);
    for (const dir of ex.drill.commands) assert.ok(game.direction(dir));
  }
  assert.ok(game.confirm());
}

test("La cuenta atrás acompaña el saludo y el ataque termina en contacto antes de la primera barra", () => {
  const game = new Routine(new Exercise(drills[0]));
  assert.equal(game.countdown, 3);
  assert.equal(poseAt(game).bow, 0);
  game.update(1);
  assert.equal(game.countdown, 2);
  assert.ok(poseAt(game).bow > 0.75);
  game.update(1);
  assert.equal(game.countdown, 1);
  game.update(1);
  assert.equal(poseAt(game).bow, 0);
  through(game, "attack");
  assert.equal(game.beat, "decision");
  const contact = contactFor(game.exercise.drill);
  assert.deepEqual(poseAt(game), contact);
  assert.ok(contact.step > 0 && contact.turn > 45 && contact.grip === 1);
  assert.equal(game.exercise.elapsed, 0);
});

test("Uke adelanta su derecha en las dos guardias y toma la muñeca que corresponde a cada ejercicio", () => {
  for (const drill of drills) {
    const crossed = drill.technique === "ikkyo";
    const attack = attacks[drill.attack];
    assert.equal(attack.ukeHand, "right");
    assert.equal(attack.guard, crossed ? "Ai hanmi" : "Gyaku hanmi");
    assert.equal(attack.toriWrist, crossed ? "right" : "left");
    const pose = contactFor(drill);
    const { active, free } = playerSources(pose, attack.toriWrist);
    const screenX = (x) => screenOrigin - x;
    const root = screenX(pose.rx);
    assert.ok(pose.step === 1 && pose.turn > 45 && pose.turn < 80);
    assert.ok(screenX(pose.ex) < screenX(pose.x));
    assert.ok(screenX(ukeWrist(pose).x) < root);
    assert.equal(screenX(active.x) > root, crossed);
    assert.equal(screenX(free.x) < root, crossed);
    assert.equal(pose.angle > 0, crossed);
    assert.ok(ukeWrist(pose).y < pose.ry);
    // El encuadre del catálogo debe coincidir con la primera decisión.
    const game = new Routine(new Exercise(drill));
    game.update(3);
    game.update(1.85);
    assert.deepEqual(poseAt(game), pose);
    game.confirm();
    assert.equal(game.beat, "release");
  }
});

test("Las cinco trayectorias se detienen en tres decisiones y terminan con el desenlace correspondiente", () => {
  const ends = new Set();
  for (const drill of drills) {
    const game = new Routine(new Exercise(drill));
    through(game, "bow");
    through(game, "attack");
    for (const beat of ["entry", "balance", "finish"]) {
      assert.equal(game.beat, "decision");
      assert.equal(game.exercise.elapsed, 0);
      assert.equal(game.exercise.position, 0);
      hit(game);
      through(game, beat);
      if (beat === "entry" && drill.technique === "ikkyo") {
        const pose = poseAt(game);
        const contact = contactFor(drill);
        assert.ok(pose.ry < contact.ry - 110 && pose.ey < contact.ey);
        const fingers = local({ x: pose.rx, y: pose.ry }, 0, -170, pose.angle, pose.reach);
        assert.ok(distance(fingers, headCenter(pose)) < 150);
      }
      if (beat === "balance") {
        const pose = poseAt(game);
        ends.add(JSON.stringify(pose));
        if (drill.technique === "ikkyo") {
          assert.ok(pose.lean < -30 && pose.support === 1);
          assert.ok(Math.hypot(pose.sx - pose.ex, pose.sy - pose.ey) < 60);
          assert.ok(Math.abs(pose.ey - headCenter(pose).y) < 85);
        } else if (drill.technique === "shihonage") {
          assert.ok(pose.take === 1 && pose.support === 1);
          assert.ok(distance(ukeWrist(pose), shoulders(pose).right) < 130);
          assert.ok(pose.ey < ukeWrist(pose).y - 100);
        }
      }
    }
    assert.equal(game.beat, "report");
    assert.equal(game.exercise.score, 100);
    assert.equal(poseAt(game).down, 1);
    assert.equal(poseAt(game).lean < 0, drill.technique === "ikkyo");
  }
  assert.equal(ends.size, 5);
});

test("Un error siempre lleva a la recuperación de uke sin completar el movimiento", () => {
  for (const drill of drills)
    for (let phase = 0; phase <= 3; phase++) {
      const game = new Routine(new Exercise(drill));
      game.update(3);
      game.update(2);
      if (phase > 0) {
        hit(game);
        game.update(2);
      }
      if (phase > 1) {
        hit(game);
        game.update(2);
      }
      if (phase === 3) game.direction(drill.commands[0] === "left" ? "right" : "left");
      else {
        if (phase === 2) for (const d of drill.commands) game.direction(d);
        assert.ok(game.confirm());
      }
      through(game, "release");
      assert.equal(game.beat, "report");
      assert.ok(game.exercise.score < 70);
      assert.equal(poseAt(game).grip, 0);
      assert.equal(poseAt(game).lean, 0);
    }
});
