# Token Radar — pre-token protocols ranked by implied value

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/Mitselwixel/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Entry for the make.fun bounty `token-radar-01`
($1,325; 1st place $1,000; closes 14 Dec 2026 17:00 WIB).

`main.ts` (Node 22, standard library only) reads the sealed snapshot at
`/input/snapshot.json`, scores every pre-token protocol with the model in
`lib/model.ts`, writes the ranked board to `/output/board.json`, the
dashboard's data to `/output/data.js`, copies `dashboard/` and
`screenshots/` to `/output`, and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-board.ts`.

## The model (radar-3)

```
implied = round( tvl_usd x multiple(category)
                 x clamp((tvl_usd / $100M) ^ -0.2, 0.4, 1.6)
                 x (1 + clamp(change_7d, -50, 100) / 100 x 0.4) )
```

The multiple is the model's whole point, and it is not a magic constant.
The snapshot's live protocols record both a TVL and a market cap, so for
each category the market itself says what a unit of TVL is worth: the
median market-cap-to-TVL ratio of that category's live protocols
(113 peers after dropping 6 above 10x as listing artefacts), shrunk toward
the market-wide median of 0.21x (weight 8). A category with fewer than
3 live peers borrows the market median. Multiples are clamped to
0.05–1.50x. The result: a DEX is priced at 0.29x its TVL, Lending at
0.16x, RWA at 0.24x, Basis Trading at 0.32x — the flat 0.25x the starter
used overvalued liquid staking sixfold and undervalued bridges and DEXs.
No protocol name is special-cased; the dashboard shows the full
calibration table the board was scored with.

Two terms changed in radar-3, because the snapshot's own record says so —
and the dashboard shows the held-out tests that decided them:

- **Size.** The market pays less per TVL dollar as TVL grows: among the
  live peers the correlation of log TVL with log(mcap/TVL) is −0.49, and
  log market cap grows with log TVL to the power 0.45, not 1. So the
  multiple shrinks with size, (TVL / $100M)^−0.2, clamped to 0.4–1.6.
  The fitted power is 0.45; the model uses 0.2, shrunk toward the flat
  multiple, so one fitted number never overturns the board.
- **Age.** Age does *not* move the multiple: the correlation of age with
  the valuation ratio is 0.06, and a maturity multiplier that rises with
  age fails both held-out splits, so radar-3 drops it from the value
  term. Age moves the **launch odds** instead, where the peers' record
  shows the effect.

## Launch odds — from the peers' record

Each row carries its chance of recording a token in the next 12 months.
A Weibull survival curve is fitted to the snapshot's own protocols
(has-token or not, by tracking age: shape 0.55, scale 0.55, found by grid
search at run time); the next-year hazard is scaled by the protocol's
category factor — Lending at 1.43x the average, Risk Curators at 0.38x.
The fitted shape is below 1, so the odds fall as a protocol ages without
launching: about 42% in the first year, about 14% at four years. A
protocol "records no token" when the snapshot carries none for it — that
is not proof it has none — and a launch is never predicted, only priced.

## Farm verdicts — what the plan nets per hour

Each row carries a farm verdict: **FARM** (nets $100 an hour or more),
**WATCH** ($0 or more), **SKIP** (less). The expected value is the launch
odds times the implied value times a reference farmer share of 1 in
20,000 of the token (0.005%), stated on the page; the cost is the gas of
the plan's own steps, priced per action on the protocol's own chain; the
hours are the plan's own setup and weekly time. On this snapshot: 44
FARM, 132 WATCH, 22 SKIP. The break-even share on each row needs no
assumption at all: it is the farmer's share of the token at which the
plan exactly pays for its gas.

Farm costs are priced per action, not per chain: gas units per action
(a deposit 150k, a swap 120k, a vote 80k, a bridge 250k) times the
chain's gas price and native-token price — the model's stated fee
assumptions for November 2026 (Ethereum 15 gwei at $3,400, the L2s
0.1 gwei plus $0.05 of L1 data, BSC 3 gwei at $900) — or a flat fee
where the chain has no gas market (Solana $0.01, Bitcoin $1.50). A chain
the table does not name takes $0.30 an action. So a vote on Ethereum
costs about $4.08 while a bridge costs about $12.75, and a week on
Solana costs $0.01 against $7.65 on Ethereum — the flat per-chain
numbers of radar-2 were wrong on both ends.

## The board

The board ranks **198 protocols**: all 40 watchlist slugs, plus 158
pre-token protocols the watchlist leaves out — above the floor as well as
below it, under the watchlist's own rule (no exchange, no bridge or
staking product, no versioned pool, no wrapped/staked name, no
exchange-prefixed name). The starter's board missed the biggest of these
entirely: Sentora Curator ($2.76B TVL, rank 1) and Polymarket
International ($320M TVL) are not on the watchlist at all.

Top of the board: Sentora Curator $294.0M, Steakhouse Financial
$288.3M, Gauntlet $190.5M, Veda $178.8M, USDD $127.1M. Total implied
value of the board: $3.42B; the top 10 hold 42% of it. An integrity strip
on the page accounts for all 758 protocols in the snapshot: 198 on the
board, 416 already record a token (128 with a market cap, 288 without
one), and 144 pre-token protocols set aside by the watchlist's own rule
(CEX 42, Liquid Staking 38, Bridge 28, Canonical Bridge 15, versioned
names 11, wrapped/staked names 5, Liquid Restaking 3, Restaked BTC 2).

## The dashboard

Static, no network, no framework (`dashboard/index.html`, `app.css`,
`app.js`, 62 KB total — the whole source fits in the dossier's 64 KB text
cap, 62,092 of 65,536 bytes):

- **Top-10 chart** and **category breakdown** (where the $3.42B sits).
- **Board table**: rank, protocol (Watchlist / Early badge), TVL, 7d
  growth, age, category multiple, launch odds, implied value with bar,
  farm verdict badge. Sortable by every column; search by name, category
  or chain; filter by category and by set (Watchlist / Early); a separate
  Live-token view shows the 24 live protocols by market cap.
- **Early signals**: the same board read for earliness instead of
  size — *Rising fastest* (steepest 7d TVL growth among protocols of at
  least $10M, ranked on growth capped at 100% so one listing artefact
  cannot top the list), *New and large* (largest TVL among protocols
  listed under 180 days ago), and *Best farm value* (highest net dollars
  per hour of attention). On this snapshot: Shift DeFi +4448%, NUVA
  +161%, Theo Network thBill +94% on one side; Nonce Capital ($514M,
  45d), Bittensor dTAO ($376M, 56d) on another; Sentora Curator
  ($892/hr), Steakhouse Financial ($827/hr), USDD ($823/hr) on the
  third. Each row opens its detail view.
- **Detail view** for every protocol: the model's own inputs (TVL,
  multiple, size multiplier, growth, age, growth multiplier, launch
  odds, implied value — recomputed in the page and checked against
  board.json), the farm verdict (odds, expected value at the reference
  share, net dollars per hour, break-even share), and a 6-step farm plan
  derived from the protocol's category, chains, TVL and age, with each
  step's gas priced for its own action on the protocol's own chain — plus
  the whole farm's price: total gas, capital held, hold days, minutes a
  week, computed from the same numbers the steps carry, so the page and
  board.json never disagree about cost.
- **Model sandbox**: three sliders (growth weight, multiple scale, size
  beta) re-rank the board, the top 10 and the category totals live, with
  a banner and a reset.
- **Methodology + calibration table**: the formula, how the multiples
  were calibrated, and every category's peers, median and multiple.
- **How the model was tested**: the held-out tests, computed from the
  snapshot at run time. The value test fits the calibration on one half
  of the live peers and predicts the other half's market caps, on two
  splits (odd/even by slug, older/newer by age): the fitted model beats
  the flat multiple on both medians and beats the noise control on both
  means; the one comparison it loses is the odd/even mean, by 0.10. The
  odds test scores held-out token records with the Brier score: flat
  0.250, age alone 0.219, age with category 0.203; the Weibull fit beats
  a flat launch rate by 30.9 log-likelihood points. The term decisions
  are stated next to the numbers.

## Local test results

- **Gate (all 7 rows, checked locally against the kit's rules): PASS.**
  dashboard_files (3 files, 61,882 bytes, no network references),
  board_file (198 rows), sorted_by_value, coverage (40/40 watchlist),
  farm_steps (3–12 steps, 20–600 chars), screenshots (3 PNGs,
  1440×900, 153–215 KB), dossier_matches (dossier.json is byte-identical
  to what buildDossier writes, 763,691 bytes < 1.5 MiB; dossier text
  62,092 bytes < 65,536).
- **Determinism:** two runs of main.ts write byte-identical output.
- **Dashboard functional test (Playwright Chromium, 18 checks): ALL PASS**
  — 198 board rows, Early signals panel (5 rising + 5 new-and-large +
  5 best-farm, the right names and stats), integrity strip (758
  protocols), validation panel, launch-odds column, detail dialog with
  the right implied value, launch odds and farm verdict plus 6 farm steps
  matching board.json on 6 sampled protocols (including a Solana and an
  Ethereum row) plus the whole-farm cost summary, Dexs filter → 21 rows,
  search → 1 row with focus kept, live tab → 24 rows, sandbox re-ranks
  and resets, early row opens its detail drawer, data.js matches
  board.json, no page or console errors.
- **grade-local:** the kit's CLI does not run the sealed scorer locally
  ("its scorer and reference data are not published in the kit"), so the
  gate above is the local check; the house grades it on its server.

## Screenshots

`1-board.png` (board, now showing the integrity strip), `2-detail.png`
(rank-1 Sentora Curator detail, now showing size multiplier, launch
odds and per-action farm costs), `3-filtered.png` (Dexs filter, now
showing the launch-odds column and farm verdict badges) are real browser
captures of the dashboard (Playwright Chromium, viewport 1440×900,
served over local HTTP from a fresh `main.ts` output dir), retaken
2 Dec 2026 with `~/workspace/make-fun/work/shot-tool/retake-radar.mjs`
after the radar-3 changes: 1-board 153.0 KiB, 2-detail 215.1 KiB,
3-filtered 144.7 KiB.

## Files

- `main.ts` — entry point (Node 22, stdlib only)
- `lib/model.ts` — the radar-3 model, calibration, odds fit, farm plans and verdicts
- `vendor/makefun-board.ts` — make.fun's dossier library, verbatim
- `dashboard/` — the static page (index.html, app.css, app.js)
- `screenshots/` — the three screenshots
- `BUILD_LOG.md` — build and test log

## Licence

MIT — see `LICENSE`.
