# sunfall-regatta-card-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sadiomonro-boop/sunfall-regatta-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sadiomonro-boop/sunfall-regatta-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Sunfall Regatta** — a bright sky-island card duel. Draft your deck and relics
between duels, chain suits and ladders into combo damage, counter each rival
captain's telegraphed next move, and out-sail six named rivals — ending with
SOLENNE, the Sunfall Sovereign, a three-phase boss. Four suits (Sun, Wave,
Leaf, Star) are told apart by colour and shape, three lanes grant suit
bonuses, and status effects (Sunburn, Soak, Bloom, Static, Shield) linger on
the table. Seeded runs: the same seed deals the same regatta.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Play with mouse (click a card, then a lane) or keyboard (1-5 picks a card,
Q/W/E drops it in a lane, Space ends the turn, R restarts, M mutes).
Add `?seed=12345` to the URL for a specific seeded run. No dependencies,
no network, no build step — plain canvas, ES modules and synthesized sound.
A greedy-bot simulation wins about half of seeded campaigns, so every duel
is a real decision: counter the telegraphed intent or chain for combo damage.

Hand in / verify the dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/src/card-catalog.js` — suits, 24 original cards, relics, starter deck
- `game/src/battle-engine.js` — turns, energy, lanes, abilities, campaign flow
- `game/src/combo-synergy.js` — suit chains, ladders, rainbow hands, lane bonuses
- `game/src/rival-ai-intents.js` — telegraphed rival intents and counters
- `game/src/campaign-ladder.js` — six rival captains and boss phases
- `game/src/deckbuilder-draft.js` — 1-of-3 card and relic drafts
- `game/src/status-effects.js` — Sunburn, Soak, Bloom, Static, Shield
- `game/src/card-art-painter.js` — code-drawn cards, suits and creatures
- `game/src/table-renderer.js` — the sunlit regatta table and HUD
- `game/src/screens-title-draft-end.js` — title, draft, victory, defeat
- `game/src/particles-tweens.js`, `game/src/synth-sound.js` — feel and sound
- `game/src/shot-scenes.js` — deterministic screenshot scenes
- `main.ts` — copies `game/` + `screenshots/` out and writes `dossier.json`
- `serve.ts` — tiny local static server for play-testing

---

<sub>Entered on [make.fun](https://make.fun/?ref=kpeyh02w&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
