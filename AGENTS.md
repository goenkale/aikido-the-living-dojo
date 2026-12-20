# AIKIDO: The Living Dojo — Agent instructions

Read docs/GAME_DESIGN.md for the product vision. The owner is the creative director and Aikido practitioner. Communicate in Spanish; code identifiers may be English. Continue toward an integrated playable MVP, not disconnected demos. Make routine implementation decisions autonomously and document assumptions; consult the owner on martial accuracy and major creative changes.

## MVP acceptance criteria
- Browser-first, desktop and touch mobile, landscape 16:9, portrait rotation prompt and optional fullscreen. No paid backend.
- Migrate standalone HTML prototype toward modular TypeScript, Phaser and Vite. Preserve existing published main until reviewed. Use a separate development branch.
- Persistent dojo hub with training, expeditions, character metrics, grades and seminars.
- First-person dojo training: visible partner and wrist grip, horizontal speed gauge, vertical precision gauge, final timing gauge with directional commands and Space confirmation. Shihonage example Up Down Down Up then Space. Touch equivalents. Start with a small attack/technique/variant curriculum, data-driven. Future attacks include gyaku hanmi katatedori, ai hanmi katatedori, kata dori, ryu katadori, ushiro katatedori, shomen uchi, yokomen uchi. Omote/ura where appropriate. Validate martial claims with owner; commands are game abstractions.
- Top-down Survivors-like expedition in Japanese village: contemporary teacher, three autonomous following students, enemies, non-lethal control/projection, unlocked techniques, merit rewards, clear win/loss and return to dojo.
- Training unlocks techniques; expeditions award merit; grade progression requires competence and merit. Implement at least one kyu promotion and one grade-gated seminar with bounded permanent reward. Save and restore locally.
- Detailed pixel art is final direction; original provisional art is acceptable for MVP. No unlicensed assets. No real-world certification claims.

## Engineering workflow
Inspect repository and current behavior before changes. Create a practical implementation plan and maintain docs/PROGRESS.md with completed work, remaining work, decisions and observed test results. Implement successive milestones without asking for approval on routine local edits. Run build, typecheck, unit tests and browser smoke tests where available; fix regressions, especially Space after selecting a technique. Test keyboard and touch, saving, progression and full gameplay loop. Configure build for GitHub Pages repository subpath. Do not claim tests were run if unavailable. Keep secrets out of repo. Do not push to main, merge, or deploy without owner approval; report how to review and publish. Stop when acceptance criteria are met or a genuine blocker requires owner input. Do not stop merely after producing a plan.


## Creative idea backlog
At the start of each development session, review open GitHub issues in this repository. Treat ideas as proposals, not implementation authorization. Discuss major creative changes and martial accuracy with the owner before implementing them. Keep approved work distinct from future ideas; preserve existing behavior until changes are approved. Link relevant issues in progress notes.
