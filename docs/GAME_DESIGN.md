# AIKIDO: The Living Dojo

## Vision
Educational, non-lethal top-down action roguelite inspired by Vampire Survivors and the detailed pixel art of Blood of Rome. Teach and reinforce Aikido principles for beginners and experienced practitioners; not a substitute for in-person instruction.

## Core loop
Dojo training unlocks techniques and develops technical mastery. Expeditions across Japan test skills and award merit. Grade examinations combine merit and demonstrated competence. Seminars with fictional senior teachers require minimum grades and offer bounded permanent improvements or advanced variants.

## Training and combat
Player controls a contemporary teacher; students follow, intervene automatically and regroup. Circular and diamond formations initially. Non-lethal outcomes: imbalance, control, projection, surrender. PangYa-inspired precision interface with attack-dependent phases; distinguish timing, maai, direction, contact, posture, center, hip movement, relaxation and kuzushi. Omote/Ura variants. Separate combat success from technical quality. Initial Katate-dori exercise: Ikkyo, Kotegaeshi, Shihonage. Technique details require practitioner validation.

## Progression
Provisional grades 6th kyu through 1st kyu and dan grades. In-game grades are not real certifications. Training unlocks skills; expeditions award merit; exams require both. Attributes: Maai, Tai Sabaki, Kokyu, Zanshin. Seminars may unlock advanced variants or improve attributes; avoid unlimited stacking. Bokken and Jo unlock later. Students gain experience and recover from fatigue/injury; no permanent student death in initial prototype.

## World and art
Contemporary teacher travels through Japanese villages, bamboo forests, mountains, cities and coast. First expedition: The Abandoned Village, with three students, hostile groups and a bandit leader. Detailed top-down pixel art, readable silhouettes, fluid animations. No final art yet.

## Platform
Browser-first desktop and mobile, landscape 16:9, portrait rotation prompt, fullscreen when supported, touch and keyboard controls. GitHub Pages for tests; itch.io and PWA later. Current prototype is standalone HTML/JS; planned TypeScript/Phaser migration is not implemented.

## Roadmap
1. Validate isolated precision training and pedagogical feedback.
2. Implement distinct interactive metrics and technique profiles.
3. Integrate dojo, save data and expedition combat with students.
4. Add merit, grades, examinations and seminars.
5. Produce original art/audio and test mobile/desktop.
6. Publish demo.

## Open decisions
Exact technique curricula, grade requirements, scoring weights, economy, enemy AI, seminar schedule and rewards, licensing. All numerical balance is provisional. Current prototype uses repeated timing bars and simplified graphics; it is not an accurate physical simulation.

## First-person training direction (user decision)
Training always takes place in the dojo, from tori's first-person perspective. Visually distinguish gyaku hanmi katatedori, ai hanmi katatedori, kata dori, ryu katadori, ushiro katatedori, shomen uchi and yokomen uchi. These include grips and strikes; terminology and exact attack/technique compatibility require practitioner validation. Techniques are indexed by attack and omote/ura where applicable. Three execution phases: horizontal speed gauge, vertical precision gauge, final timing gauge with directional command input before Space confirmation. Example provisional Shihonage command: Up Down Down Up then Space. Commands are game abstractions, not physical instructions. Provide equivalent touch controls. Expeditions remain top-down. MVP should integrate dojo, training, expedition, merit, grade progression and persistence; advanced first-person animation and full curriculum may follow.
