// Iconos de la interfaz, trazados en una retícula de 24 unidades.
const paths = {
  gi: '<path d="M9 3 3 6 1 14l4 1 2-5v11h10V10l2 5 4-1-2-8-6-3H9Zm0 0 4 6m2-6-7 12m-1 0h10m-10 2h10m-5-1-2 4m2-4 2 4"/>',
  mountain:
    '<path d="m1 19 8-14 8 14Zm12-7 4-6 6 13h-6m-12-7 3 1 2-2 3 1"/><circle cx="16" cy="4" r="2" fill="currentColor" stroke="none"/>',
  scroll:
    '<path d="M5 3h13a2 2 0 0 1 2 2v13a3 3 0 0 1-3 3H5a2 2 0 0 1 0-4h11a4 4 0 0 0 1 4M5 3a2 2 0 0 0 0 4h11a4 4 0 0 1 2-4M5 7v10m4-7h7m-7 3h4"/>',
  gate: '<path d="M2 3q10 3 20 0l-1 3Q12 8 3 6Zm1 7h18m-14-3L6 21m11-14 1 14M12 7v3M5 21h3m8 0h3"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M3 21v-2q0-5 5-6l4 5 4-5q5 1 5 6v2H3Zm9-3-2 3"/>',
  leaf: '<path d="M12 22v-6L4 18l1-3-4-4 5 1-1-6 5 4 2-8 2 8 5-4-1 6 5-1-4 4 1 3-8-2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  medal:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="m12 9 3 3-3 3-3-3z" fill="currentColor"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6"/>',
  fullscreen: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  restore: '<path d="M4 9h5V4m11 5h-5V4M4 15h5v5m6 0v-5h5"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m10 5-7 7 7 7M3 12h18"/>',
  check: '<path d="m4 12 5 5L20 6" stroke-width="2.5"/>',
  save: '<path d="M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-8h9v8"/>',
  aim: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M12 11v2"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  turn: '<path d="M5 6a9 9 0 1 1-1 10M5 2v5h5m7 4a5 5 0 1 1-5-4"/>',
  circle:
    '<circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="12" cy="4" r="2"/><circle cx="5" cy="16" r="2"/><circle cx="19" cy="16" r="2"/>',
  diamond:
    '<circle cx="12" cy="4" r="2.5" fill="currentColor"/><circle cx="12" cy="20" r="2"/><circle cx="4" cy="12" r="2"/><circle cx="20" cy="12" r="2"/>',
};
export type Icon = keyof typeof paths;
export function icon(name: Icon) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
