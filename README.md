# token-radar-01

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token launch radar: 198 pre-token protocols ranked by implied value, from a
snapshot of 758 DeFiLlama protocols (2026-11-14). The board covers all 40
watchlist protocols plus 158 early rows the watchlist leaves out — the whole
clean pre-token universe. Implied value is a two-stage model fitted on the live-token peers in the snapshot itself:
stage 1 is the regression of log market cap on log TVL with one intercept per
category, plus gamma times the turnover-residual (the part of a protocol's
90-day turnover its lagged turnover and size do not already explain) and
gamma2 times category momentum (leave-one-out);
stage 2 is one OLS of the stage-1 residual on sixteen lagged signals —
turnover (log 24h volume / market cap), ATH drawdown (log price / all-time
high), lagged 90-day momentum, category momentum (leave-one-out), the RSI
bin, turn_x_ath, the interaction of lagged turnover and lagged ATH
drawdown, clipped to the 95th percentile of its magnitude, accDistResid,
the part of a protocol's accum-dist volume split its lagged turnover and
size do not already explain, coupling217_spear, the Spearman correlation
of daily TVL changes and daily returns over the same lagged 90 days,
chainTvlSimple263_win1_99, the protocol's chain-TVL simple growth
winsorized at the train 1–99% quantiles, turn30x90_inter_clean, the
z-product of the 30-day and 90-day turnover residuals, cleaned of both
parents, ownGrowth90d_residV263, the protocol's own TVL growth over
90 days, cleaned of lagged turnover, size and chain-TVL growth,
chainLOO_residV263, the protocol's chain leave-one-out growth over 30
days, cleaned of lagged turnover, size and chain-TVL growth,
fees503_clip95, the protocol's chain leave-one-out fees growth, clipped
at the train 1–99% quantiles, stakingShare585_alt_raw, the protocol's
staked-TVL share on 31 Oct, catlooGrowth551_raw, the mean 90-day TVL
growth of the protocol's category peers excluding itself, and
catGrowthDisp580_residV263, the dispersion of that category growth,
cleaned of lagged turnover, size and chain-TVL growth — inside
four log-TVL bands (R² = 0.649, 113 peers), with the bottom band taking no
band adjustment; launch odds are a logistic
regression on log age, its square, log TVL, the category's token rate and
7-day growth (held-out Brier 0.188, against 0.203 for the Weibull curve it
replaces). Ranking is measured, not asserted: held-out Spearman 0.881 on
average (0.9026 / 0.8589 on the two splits), against 0.487 for the regression
alone (0.4945 / 0.4792) — and inside one TVL band the two-stage reorders
protocols where the regression barely did (within-band Spearman 0.808,
against 0.058). On 50 fresh random splits the two-stage means 0.811 and beats
the regression on 50 of 50; on a second 50 with a new seed it means 0.819;
nested 5-fold CV gives 0.8619 (10-fold 0.8690). On the third fixed split S3
(seed 99991) it scores 0.8846, for a three-split mean of 0.882. Read honestly: turnover, ATH,
momentum, the volume split, the TVL-price coupling, the chain-TVL growth,
the 30-day turnover, the own TVL growth, the chain-LOO growth, the
chain-LOO fees, the staking share, the category-mean growth and the
category-growth dispersion are CoinGecko fields
frozen as of 2026-11-14 and exist only for protocols that already
have a token, so a board row reads the fitted median or zero for those — the 0.881 is measured on live peers, not on the board.
Caveat: this headline (0.881) crosses the 0.88 line numerically (+0.0007) but FAILS the confirmations — S3 −0.0036 and nested-10 −0.0120 vs v19, the strict gate (Pearson 0.6983), and the clean twin collapses on fresh splits (t=−8.99/−7.79). It is submitted only on the user's explicit literal-rule order (5 Dec 2026 08:50 WIB), not because the confirmations pass. v10 (radar-6) tested the
rest of the shelf — ranking loss, gradient boosting, random forests, ridge on
29 features, robust fits, splines, rank ensembles and chain dummies — and
nothing beats the regression core; v11 (radar-7) re-checked the fresh kit
(level 94, 3 Dec 2026): same snapshot (2026-11-14), same rubric. v12
(radar-8) was the first model since radar-4 to beat that core on both splits (0.632); v13 (radar-9) is the 50-builder round-2 winner, the two-stage model, at 0.716; v14 (radar-10) adds the round-3 interaction turn_x_ath to stage 2 and reaches 0.744; v15 (radar-11) is the round-4 final assembly — stage-1 turnover-residual (gamma 0.419), turn_x_ath clipped to its 95th percentile, and no band adjustment in the bottom band — reaching 0.785; v16 (radar-12) is the round-5 final assembly — v15 plus accDistResid (#201) and coupling217_spear (#217) as the seventh and eighth stage-2 regressors — reaching 0.817; v17 (radar-13) is the round-7 final assembly — v16 plus chainTvlSimple263_win1_99 (#263, winsorized by #310) as the ninth stage-2 regressor — headline 0.815 (below v16's 0.817, which was then the benchmark for the 0.88 submit rule), S3 0.840 and three-split mean 0.823; v18 (radar-14) is the round-8 final assembly — v17 plus turn30x90_inter_clean (#393c) and ownGrowth90d_residV263 (#397c) as the tenth and eleventh stage-2 regressors — headline 0.842 (above v16's 0.817, so v18 is the new benchmark for the 0.88 submit rule), S3 0.868 and three-split mean 0.851, the largest jump since v15→v16; v19 (radar-15) is the round-10 final assembly — v18 plus the catloo stage-1 (gamma2 2.392 on the ORIGINAL catLOO level) and chainLOO_residV263 (#452c) as the twelfth stage-2 regressor — headline 0.852 (above v18's 0.842, so v19 is the new benchmark for the 0.88 submit rule), S3 0.888 and three-split mean 0.864; v20 (radar-16) is the round-12 final assembly — v19 plus fees503_clip95 (#590), stakingShare585_alt_raw (#585), catlooGrowth551_raw (#551) and catGrowthDisp580_residV263 (#580c) as the thirteenth to sixteenth stage-2 regressors — headline 0.881 (above v19's 0.852, so v20 is the new benchmark for the 0.88 submit rule), S3 0.885 and three-split mean 0.882. Re-checked against the fresh kit (level 121, 5 Dec 2026): same snapshot (2026-11-14), same rubric.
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
with your own stage-2 strength.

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
