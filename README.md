# token-radar-01

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token launch radar: 198 pre-token protocols ranked by implied value, from a
snapshot of 758 DeFiLlama protocols (2026-11-14). The board covers all 40
watchlist protocols plus 158 early rows the watchlist leaves out — the whole
clean pre-token universe. Implied value is a Borda-weighted fusion of three
signal models fitted on the live-token peers in the snapshot itself —
turnover (log 24h volume / market cap), ATH drawdown (log price / all-time
high) and lagged 90-day momentum — with weights 0.25 / 0.25 / 0.50, mapped to
dollars by an OLS fit of log market cap on the fused rank percentile
(a = 13.3703, b = 4.8674, R² = 0.415, 113 peers); launch odds are a logistic
regression on log age, its square, log TVL, the category's token rate and
7-day growth (held-out Brier 0.188, against 0.203 for the Weibull curve it
replaces). Ranking is measured, not asserted: held-out Spearman 0.632 on
average (0.6733 / 0.5898 on the two splits), against 0.487 for the regression
alone (0.4945 / 0.4792) — and inside one TVL band the fusion reorders
protocols where the regression barely did (within-band Spearman 0.429,
against 0.058). On 20 fresh random splits the fusion means 0.634 and beats
the regression on all 20. Read honestly: the three signals are CoinGecko
fields frozen as of 2026-11-14 and exist only for protocols that already
have a token, so a board row's ranks read the fitted median (turnover, ATH)
or zero (momentum) — the 0.632 is measured on live peers, not on the board,
and 0.88 is still out of reach on this snapshot. v10 (radar-6) tested the
rest of the shelf — ranking loss, gradient boosting, random forests, ridge on
29 features, robust fits, splines, rank ensembles and chain dummies — and
nothing beats the regression core; v11 (radar-7) re-checked the fresh kit
(level 94, 3 Dec 2026): same snapshot (2026-11-14), same rubric. v12
(radar-8) is the first model since radar-4 to beat that core on both splits.
So each detail view compares a protocol with its own size band's live peers
(median market-cap-per-TVL 0.404x under $20M of TVL, 0.246x at $20–100M,
0.082x at $100M–1B, 0.018x above $1B) and shows its rank inside that band.
Every row carries a concrete 7-step farm plan with chain-aware gas costs, a
hold-until date, a cost summary and a FARM / WATCH / SKIP verdict at a
1-in-20,000 farmer share. The dashboard is sortable and filterable, has a
live-token tab and a recorded-token tab so all 758 protocols are accounted
for, a detail view per protocol with its model factors, its same-size-band
comparison and an odds curve, an early-signals panel (rising, new and large,
best farm, most likely to launch), and a sandbox that re-ranks the board live
with your own fusion weights.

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
