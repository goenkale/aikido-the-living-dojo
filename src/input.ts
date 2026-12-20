import type { Direction } from "./curriculum.ts";
import type { Point } from "./expedition.ts";

const controls: Record<string, Direction> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  KeyW: "up",
  KeyA: "left",
  KeyS: "down",
  KeyD: "right",
};
export const portrait = matchMedia("(orientation: portrait)");
export const touch = navigator.maxTouchPoints > 0 || matchMedia("(pointer:coarse)").matches;

export class Input {
  private keys = new Set<string>();
  private stick = { x: 0, y: 0 };
  private pointer?: { id: number; origin: Point; radius: number; pad: HTMLElement };
  private frame: HTMLElement;
  private act: (id: string) => void;
  private unlockAudio: () => void;

  constructor(frame: HTMLElement, act: (id: string) => void, unlockAudio: () => void) {
    this.frame = frame;
    this.act = act;
    this.unlockAudio = unlockAudio;
    window.addEventListener("keydown", (event) => this.keydown(event));
    window.addEventListener("keyup", (event) => this.keys.delete(event.code));
    frame.addEventListener("pointerdown", (event) => this.pointerDown(event));
    frame.addEventListener("pointermove", (event) => this.drag(event));
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
      frame.addEventListener(type, (event) => {
        if (this.pointer?.id === event.pointerId) this.releaseStick();
      });
    }
    frame.addEventListener("click", (event) => {
      const id = this.action(event);
      // Las pulsaciones con puntero ya se tomaron al tocar, no al soltar.
      if (id && !(event.detail && this.immediate(id))) this.act(id);
    });
    frame.addEventListener("contextmenu", (event) => event.preventDefault());
    window.addEventListener("blur", () => this.deactivate());
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.deactivate();
    });
    portrait.addEventListener("change", () => {
      if (portrait.matches) this.deactivate();
    });
  }

  private deactivate() {
    this.reset();
    if (this.frame.dataset.screen === "battle") this.act("pause");
  }

  private action(event: Event) {
    return (event.target as Element).closest<HTMLButtonElement>("button:not(:disabled)")?.dataset
      .action;
  }

  private immediate(id: string) {
    return id === "confirm" || id.startsWith("dir-") || id === "turn" || id === "formation";
  }

  private keydown(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey || portrait.matches) return;
    this.unlockAudio();
    const screen = this.frame.dataset.screen;
    const code = event.code;
    if (code === "Space" && event.repeat) {
      event.preventDefault();
      return;
    }
    const direction = controls[code];
    if (code === "Escape") {
      event.preventDefault();
      if (!event.repeat) this.act("escape");
      return;
    }
    if (screen === "practice" || screen === "battle") {
      // Evita que Espacio vuelva a activar el botón que tenía el foco.
      if (direction || code === "Space" || code === "KeyF") {
        event.preventDefault();
        if (event.repeat) return;
        if (screen === "practice") {
          if (code === "Space") this.act("confirm");
          if (direction) this.act("dir-" + direction);
        } else {
          if (direction) this.keys.add(code);
          if (code === "Space") this.act("turn");
          if (code === "KeyF") this.act("formation");
        }
      }
      return;
    }
    if (direction) {
      const buttons = [
        ...this.frame.querySelectorAll<HTMLButtonElement>("#ui button:not(:disabled)"),
      ];
      if (!buttons.length) return;
      event.preventDefault();
      const index = buttons.findIndex((b) => b === document.activeElement);
      const delta = direction === "up" || direction === "left" ? -1 : 1;
      buttons[index < 0 ? 0 : (index + delta + buttons.length) % buttons.length].focus({
        preventScroll: true,
      });
    }
  }

  private pointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    this.unlockAudio();
    const id = this.action(event);
    if (id && this.immediate(id)) {
      event.preventDefault();
      this.act(id);
      return;
    }
    if (
      this.frame.dataset.screen !== "battle" ||
      this.pointer ||
      !(event.target as Element).closest("#playfield,#pad")
    )
      return;
    const pad = document.getElementById("pad")!;
    const rect = this.frame.getBoundingClientRect();
    const radius = rect.width * 0.056;
    const onPad = !!(event.target as Element).closest("#pad");
    const origin = onPad
      ? { x: rect.left + rect.width * 0.122, y: rect.top + rect.height * 0.8 }
      : { x: event.clientX, y: event.clientY };
    pad.classList.remove("hidden");
    pad.style.left = origin.x - rect.left + "px";
    pad.style.top = origin.y - rect.top + "px";
    this.pointer = { id: event.pointerId, origin, radius, pad };
    this.frame.setPointerCapture(event.pointerId);
    this.drag(event);
  }

  private drag(event: PointerEvent) {
    if (!this.pointer || this.pointer.id !== event.pointerId) return;
    const { origin, radius, pad } = this.pointer;
    const x = event.clientX - origin.x;
    const y = event.clientY - origin.y;
    const distance = Math.hypot(x, y);
    const scale = distance < radius * 0.1 ? 0 : 1 / Math.max(radius * 0.68, distance);
    this.stick = { x: x * scale, y: y * scale };
    pad.style.setProperty("--x", this.stick.x * radius * 0.68 + "px");
    pad.style.setProperty("--y", this.stick.y * radius * 0.68 + "px");
  }

  private releaseStick() {
    if (!this.pointer) return;
    const { pad, id } = this.pointer;
    this.pointer = undefined;
    this.stick = { x: 0, y: 0 };
    pad.removeAttribute("style");
    pad.classList.toggle("hidden", !touch);
    if (this.frame.hasPointerCapture(id)) this.frame.releasePointerCapture(id);
  }

  reset() {
    this.keys.clear();
    this.releaseStick();
  }

  movement() {
    const held = (dir: Direction) => Number([...this.keys].some((code) => controls[code] === dir));
    if (this.keys.size) return { x: held("right") - held("left"), y: held("down") - held("up") };
    return this.stick;
  }
}
