# SPIRIT MARKET — Deck of the Night Market

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/robiyal/spirit-market-deckbuilder-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/robiyal/spirit-market-deckbuilder-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder set in a haunted night market. You are the vendor;
the customers are spirits who haggle with claws. Climb 15 branching floors
of fights, elites, rest stalls and lantern shops, draft 1 of 3 cards after
every win, claim relic charms from elites, and bargain down the Market
Tyrant on floor 15.

Three archetypes share one 21-card pool and are meant to be combined:

- **Poison stacking** — Venom Dumpling, Ghost Pepper, Venom Steamer and
  Serpent Broth pile Poison that ticks before the enemy moves.
- **Block into damage** — Paper Shield, Wax Mirror and Iron Wok bank Block,
  then Lantern Slam and Bellows Blast cash the whole pile in as damage.
- **Exhaust cycling** — Fortune Slip, Jade Abacus, Paper Crane and Ash
  Phoenix burn themselves to draw deeper and find the combo pieces.

Every enemy telegraphs a numbered intent (attack, block, buff or debuff)
before it acts, so each turn is a planning problem: block the hit, race the
buff, or kill before the big swing lands. Status numbers on card faces are
live — Strength, Vulnerable, Block and rest-stall upgrades are already
counted in. Ten relics bend the rules with numbered effects, rest stalls
offer heal-30%-or-upgrade, and the shop sells cards and a relic for the
brass coins you win.

## Play

No build step and no network: open `game/index.html` in a desktop browser,
or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

Click a card to play it, click END TURN when your Energy is spent. Keyboard:
`1`–`5` play cards, `E` or `Enter` ends the turn, `1`–`3` pick draft and
relic offers. Add `?seed=12345` to replay a specific run.

## Layout

- `game/` — the whole game as static files (`index.html` + `src/` modules:
  cards and deck piles, combat and enemy intents, status math, draft
  rewards, map rooms, relics and run progress, synthesized audio, and the
  night-market renderer). All art is drawn in code; all sound is WebAudio
  oscillators. Zero external requests.
- `screenshots/` — four 1280×720 renders of the game itself: a live fight
  with intent, a combo resolving, the 1-of-3 draft, and the branching map.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `serve.ts` — tiny static server for local play-testing.

## License

MIT — see `LICENSE`.
