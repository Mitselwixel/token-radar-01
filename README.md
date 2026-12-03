# token-radar-01

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token launch radar: 198 pre-token protocols ranked by implied value, from a
snapshot of 758 DeFiLlama protocols (2026-11-14). The board covers all 40
watchlist protocols plus 158 early rows the watchlist leaves out — the whole
clean pre-token universe. Implied value is a log-log regression fitted on the
live-token peers in the snapshot itself (TVL exponent β = 0.5124, R² = 0.213,
113 peers), not a hardcoded multiple; launch odds are a logistic regression
on log age, its square, log TVL, the category's token rate and 7-day growth
(held-out Brier 0.188, against 0.203 for the Weibull curve it replaces).
Ranking is measured, not asserted: held-out Spearman 0.487 on average
(0.4945 / 0.4792 on the two splits), and the dashboard says plainly that
most of that is the size order — inside one TVL band the model barely
reorders protocols (within-band Spearman 0.058). v10 (radar-6) tested the rest of the shelf — ranking loss, gradient boosting, random forests, ridge on 29 features, robust fits, splines, rank ensembles and chain dummies — and nothing beats this core; a Spearman of 0.88 would need the held-out residuals shrunk to ~12% of their size, which no field in the snapshot can deliver. v11 (radar-7) re-checked the fresh kit (level 94, 3 Dec 2026): same snapshot (2026-11-14), same rubric — the ceiling and the trap findings stand, and the fitted core, board and farm plans are unchanged. So each detail view compares
a protocol with its own size band's live peers (median market-cap-per-TVL
0.404x under $20M of TVL, 0.246x at $20–100M, 0.082x at $100M–1B, 0.018x
above $1B) and shows its rank inside that band. Every row carries a concrete 7-step farm plan with chain-aware
gas costs, a hold-until date, a cost summary and a FARM / WATCH / SKIP
verdict at a 1-in-20,000 farmer share. The dashboard is sortable and
filterable, has a live-token tab and a recorded-token tab so all 758
protocols are accounted for, a detail view per protocol with its model
factors, its same-size-band comparison and an odds curve, an early-signals
panel (rising, new and large, best farm, most likely to launch), and a
sandbox that re-ranks the board live.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts --input input/snapshot.json
```

Node.js 22.18 or later (the program runs its TypeScript directly). It writes
`board.json`, `data.js`, `dashboard/` and `screenshots/` into the output
directory, then `dossier.json` last. No network, no model calls: the same
snapshot always produces byte-identical output.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
