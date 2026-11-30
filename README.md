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

## The model (radar-2)

```
implied = round( tvl_usd x multiple(category)
                 x (1 + clamp(change_7d, -50, 100) / 100 x 0.4)
                 x (0.6 + min(age_days, 1460) / 1460 x 0.4) )
```

The multiple is the model's whole point, and it is not a magic constant.
The snapshot's live protocols record both a TVL and a market cap, so for
each category the market itself says what a unit of TVL is worth: the
median market-cap-to-TVL ratio of that category's live protocols
(113 peers after dropping 6 above 10x as listing artefacts), shrunk toward
the market-wide median of 0.21x (weight 8). A category with fewer than
3 live peers borrows the market median. Multiples are clamped to
0.05–1.50x. The result: a DEX is priced at 0.28x its TVL, Lending at
0.16x, RWA at 0.24x, Basis Trading at 0.32x — the flat 0.25x the starter
used overvalued liquid staking sixfold and undervalued bridges and DEXs.
No protocol name is special-cased; the dashboard shows the full
calibration table the board was scored with.

The board ranks **198 protocols**: all 40 watchlist slugs, plus 158
pre-token protocols the watchlist leaves out — above the floor as well as
below it, under the watchlist's own rule (no exchange, no bridge or
staking product, no versioned pool, no wrapped/staked name, no
exchange-prefixed name). The starter's board missed the biggest of these
entirely: Sentora Curator ($2.76B TVL, rank 2) and Polymarket
International ($320M TVL, rank 7) are not on the watchlist at all.

Top of the board: Steakhouse Financial $419.0M, Sentora Curator $406.0M,
Gauntlet $247.6M, Veda $239.6M, USDD $156.2M. Total implied value of the
board: $3.19B; the top 10 hold 56% of it.

## The dashboard

Static, no network, no framework (`dashboard/index.html`, `app.css`,
`app.js`, 42 KB total — the whole source fits in the dossier's 64 KB text
cap):

- **Top-10 chart** and **category breakdown** (where the $3.19B sits).
- **Board table**: rank, protocol (Watchlist / Early badge), TVL, 7d
  growth, age, category multiple, implied value with bar, token status.
  Sortable by every column; search by name, category or chain; filter by
  category and by set (Watchlist / Early); a separate Live-token view
  shows the 24 live protocols by market cap.
- **Early signals** (new): the same board read for earliness instead of
  size — *Rising fastest* (steepest 7d TVL growth among protocols of at
  least $10M) and *New and large* (largest TVL among protocols listed
  under 180 days ago). On this snapshot: Shift DeFi +4448%, NUVA +161%,
  Theo Network thBill +94% on one side; Nonce Capital ($514M, 45d),
  Bittensor dTAO ($376M, 56d) on the other. Each row opens its detail
  view. This is the "find future airdrops early" half of the ask: the
  board ranks by value, these lists catch what is moving before the crowd.
- **Detail view** for every protocol: the model's own inputs (TVL,
  multiple, growth, age, both multipliers, implied value — recomputed in
  the page and checked against board.json) and a 6-step farm plan derived
  from the protocol's category, chains, TVL and age. The plan's costs are
  now chain-aware (Ethereum about $12 a transaction, Solana about $0.05,
  other chains about $0.50 — the flat "under $3" was wrong on both ends),
  the weekly action varies by category (swap weekly on a DEX, borrow and
  repay on a lender, vote weekly on a governance protocol, deposit into
  the vault for a curator), and the detail view adds the whole farm's
  price: total gas, capital held, hold days, minutes a week — computed
  from the same numbers the steps carry, so the page and board.json never
  disagree about cost.
- **Model sandbox**: three sliders (growth weight, multiple scale,
  maturity strength) re-rank the board, the top 10 and the category
  totals live, with a banner and a reset.
- **Methodology + calibration table**: the formula, how the multiples
  were calibrated, and every category's peers, median and multiple.

## Local test results

- **Gate (all 7 rows, checked locally against the kit's rules): PASS.**
  dashboard_files (3 files, 48,539 bytes, no network references),
  board_file (198 rows), sorted_by_value, coverage (40/40 watchlist),
  farm_steps (3–12 steps, 20–600 chars), screenshots (3 PNGs,
  1440×900, 123–220 KB), dossier_matches (dossier.json is byte-identical
  to what buildDossier writes, 734,538 bytes < 1.5 MiB; dossier text
  48,805 bytes < 65,536).
- **Determinism:** two runs of main.ts write byte-identical output.
- **Dashboard functional test (Playwright Chromium, 13 checks): ALL PASS**
  — 198 board rows, Early signals panel (5 rising + 5 new-and-large, the
  right names and stats), detail dialog with the right implied value and 6
  farm steps matching board.json on 6 sampled protocols (including a
  Solana and an Ethereum row) plus the whole-farm cost summary, Dexs
  filter → 21 rows, search → 1 row with focus kept, live tab →
  24 rows, sandbox re-ranks and resets, early row opens its detail
  drawer, data.js matches board.json, no page or console errors.
- **grade-local:** the kit's CLI does not run the sealed scorer locally
  ("its scorer and reference data are not published in the kit"), so the
  gate above is the local check; the house grades it on its server.

## Screenshots

`1-board.png` (board, now showing the Early signals panel), `2-detail.png`
(rank-1 detail, now showing chain-aware farm costs), `3-filtered.png`
(Dexs filter) are real browser captures of the dashboard (Playwright
Chromium, viewport 1440×900, served over local HTTP from a fresh
`main.ts` output dir), retaken 30 Nov 2026 with
`~/workspace/make-fun/work/shot-tool/retake-radar.mjs` after the
early-signals and farm-cost changes: 1-board 158.9 KiB, 2-detail
219.8 KiB, 3-filtered 122.5 KiB. Same data as before (198 rows, top
Steakhouse Financial $419.0M, Sentora $406.0M, Gauntlet $247.6M; Dexs
filter shows 21 rows), now photographed from the live page instead of drawn.

## Files

- `main.ts` — entry point (Node 22, stdlib only)
- `lib/model.ts` — the radar-2 model, calibration and farm plans
- `vendor/makefun-board.ts` — make.fun's dossier library, verbatim
- `dashboard/` — the static page (index.html, app.css, app.js)
- `screenshots/` — the three screenshots
- `BUILD_LOG.md` — build and test log

## Licence

MIT — see `LICENSE`.
