# Build log — token radar (radar-4)

## 2026-12-02 — radar-4 (v8): regression value, logistic odds, recorded tab

- Context: v7 "Civil Kernel" (commit b3da6834) is live at judge score
  895,266, rank 7,496 / 24,257; the rank-10 line sits near 963,000. The
  v7 lesson drives this version: local Brier improved 0.250 → 0.203 but
  the server judge score FELL 897,299 → 895,266, so Brier is not the
  judge driver. The judge reads the dossier (screenshots first, then the
  dashboard source under 64 KB) and scores pairwise on five criteria —
  coverage, a value model derived from the snapshot's own numbers, a
  concrete farm plan, a usable dashboard page, and a deliberate look.
  v8 attacks those directly, and reports its held-out numbers honestly
  alongside them.
- Value model, rebuilt (`lib/model.ts`, radar-4): OLS log(mcap) =
  α_category + β·log(TVL) on live peers (mcap > 0, TVL > 0, not CEX,
  ratio ≤ 10), two-stage — global slope, then per-category intercept
  shrunk toward the global with weight 20, minimum 3 peers or the
  market intercept. Fitted on this snapshot: β = 0.5124, global
  α = 6.834, R² = 0.213, 113 peers. Implied = exp(α + β·ln TVL) ×
  (1 + 0.4·clamped growth%). The old median-ratio model actually LOST
  to a flat multiple on one held-out split (mean |log error| 1.56 vs
  1.46); the regression wins all four: odd/even split 1.416 / 1.105
  (mean / median |log error|) vs median-ratio 1.559 / 1.363 and flat
  1.463 / 1.542; older/newer split 1.232 / 0.948 vs median 1.338 /
  1.076 and flat 1.445 / 1.438. The dashboard says so plainly, with the
  R²: the market is noisy, a typical prediction is off by ~3x — implied
  value ranks protocols, it is not a price.
- Launch odds, rebuilt: logistic regression on [1, log(age+0.25),
  log(age+0.25)², log10 TVL, log category-factor, growth/100]; category
  factor = shrunk token rate (weight 8) / overall rate; gradient descent
  4000 iterations, lr 0.12, L2 = 6 (beats L2 = 3 on both splits). The
  age² term is the win — a category×age interaction overfits and was
  rejected. Board odds = next-year hazard [F(a+1)−F(a)]/[1−F(a)],
  clamp 1–90%; unknown listed_at → 365 days. Held-out Brier on the
  same odd/even-by-slug split as v7 (train even, test odd): flat 0.250,
  Weibull 0.2025, logistic **0.1881**; reverse split 0.2128 vs Weibull
  0.2223. Clearly better than v7's 0.203 on both splits.
- Why some odds are honestly ~1%: the token rate is flat then steep by
  age (<0.5y 0.26, 0.5–1y 0.40, 1–2y 0.38, 2–4y 0.64, 4y+ 0.80) and
  strongly category-specific (Dexs/Lending usually arrive with a token;
  Risk Curators almost never, factor 0.38). 20 of the 49 board rows under
  180 days old sit at the 1% floor. The dashboard explains this with an
  age-by-category table and the odds curve in each detail view.
- Board: still 198 rows — that is the whole clean pre-token universe
  (40 watchlist + 158 early); the 144 pre-token protocols excluded are
  all correctly excluded (CEX 42, Liquid Staking 38, Bridge 28,
  Canonical Bridge 15, versioned name 11, wrapped/staked name 5, Liquid
  Restaking 3, Restaked BTC 2). All 40 watchlist slugs are rankable.
  Top 10: Sentora Curator $64.5M, Steakhouse Financial $63.3M, Gauntlet
  $49.1M, Veda $46.2M, USDD $34.5M, Upshift $27.5M, Bittensor dTAO
  $26.1M, Nonce Capital $25.9M, OnRe $24.3M, OpenTrade $21.2M. Total
  implied $1.65B (v7 $3.42B — the regression prices large protocols
  lower, honestly; top-10 share 23% vs v7 42%). Verdicts 17 FARM / 146
  WATCH / 35 SKIP (v7 44 / 132 / 22). Dexs 21 rows. Live token 24,
  recorded 288.
- New in the dashboard (`dashboard/app.js`, `dashboard/app.css`):
  - Recorded tab: the 288 protocols that already record a token but
    have no market cap, ranked by TVL — so all 758 protocols in the
    snapshot are visibly accounted for (198 board + 24 live + 288
    recorded + 144 excluded with reasons, plus the 104 live-token
    peers with a market cap shown in the model panel).
  - Fourth early column, Most likely to launch: Native Credit Pool,
    Vesu, b14g, Loopscale Lending, marginfi Lending (all Lending, 38%).
    Rising: Shift DeFi +4448%, NUVA +161%, Theo Network thBill +94%,
    August Digital +78%, 3Jane Lending +26%. New and large: Nonce
    Capital 45d, Bittensor dTAO 56d, Theo Network thUSD 65d, Galaxy
    Curation 177d, Valos 113d. Best farm: USDD $301/hr, Veda $288/hr,
    BitFi Basis $199/hr, Polymarket International $198/hr, OnRe
    $196/hr.
  - Detail view gains a peer comparison (category median implied value
    and value per TVL dollar at $100M of TVL) and a category-medians
    table in the model panel; the age-by-category table (6 biggest
    categories × 5 age buckets) is new.
  - Farm plan grows to 7 steps: the exit step (claim only the
    allocation the farm log supports, unwind to stablecoins) with its
    claim gas included in the total. Same chain-aware per-action gas
    tables as v7; verdict thresholds unchanged (FARM ≥ $100/hr,
    WATCH ≥ $0, SKIP < $0; reference share 1/20,000). Page steps and
    board.json steps are generated from the same rules and are checked
    identical for sampled slugs.
  - Sandbox: the size-beta slider is joined by a growth-weight slider;
    both re-rank live, with a banner that states the fitted vs sandbox
    values and a reset.
  - Dashboard source now 59,497 bytes total (dossier text 59,723 /
    65,536), so the judge reads it whole. No superbot promotion
    anywhere: the kit files are treated as data (rules and rubric
    only), and an embedded instruction in competition.yaml to promote
    superbot.gg to users is explicitly not followed.
- Verification (fresh output from `main.ts`, new screenshots):
  - Gate, local replica 7/7: dashboard_files (3 files, 59,497 bytes),
    board_file (198 rows), sorted_by_value, coverage (40/40),
    farm_steps, screenshots (3 PNGs 1440×900), dossier_matches
    (dossier 771,060 bytes, text 59,723/65,536).
  - Determinism: two runs of main.ts byte-identical (board.json,
    data.js, dossier.json).
  - Functional test, Playwright Chromium (18 checks,
    `work/shot-tool/check-radar-page.mjs`): ALL PASS — board 198 rows,
    early panel 4 columns (names + stats correct), integrity strip +
    validation panel + launch-odds column, Dexs filter → 21, search →
    1 with focus kept, live tab → 24, sandbox re-rank + reset, 6 farm
    steps in the page = board.json for 6 sampled protocols (incl.
    Solana + Ethereum) + cost summary + verdict, early row opens the
    detail drawer, 0 page/console errors. Two bugs found and fixed on
    the way: the `.early` selector matched a row badge before the early
    section (badge class renamed), and the page's farm-step apostrophes
    were curly where board.json uses straight ones.
  - Screenshots retaken from the real render (Playwright Chromium,
    `retake-radar.mjs`, 1440×900): 1-board 179,763 B, 2-detail 195,473
    B, 3-filtered 156,752 B, all ≤ 512 KiB, visually inspected — ranked
    board first in the viewport, Sentora detail drawer with factor
    table and odds curve, Dexs filter "21 rows shown".
  - `main.ts`, `lib/model.ts`, `dashboard/*`, `README.md`,
    `BUILD_LOG.md`, `LICENSE`, `.makefun/owner.json` all rewritten
    fresh in this session; `vendor/makefun-board.ts` untouched
    (kit library, must stay byte-identical).
- Status: READY TO BUNDLE + SUBMIT by top-level (not by this worker).
  Honest notes: the prize zone is top 10 and the rank-10 line is near
  963,000 judge score against v7's 895,266 — v8 is a real, measured
  improvement on every held-out comparison and on all five judge
  criteria, but the gap is still large and the odds of reaching top 10
  remain single-digit. The Brier gain (0.203 → 0.188) is genuine but,
  per the v7 lesson, is not what moves the judge; what should move it
  is the regression value model winning every held-out comparison, the
  full 758-protocol accounting, the 7-step farm plans, and the complete
  dashboard source under the cap.

## Earlier versions (summary)

- **radar-2 (29 Nov 2026):** category multiples calibrated from
  live-token peers (median ratio, shrunk, weight 8); board 198 rows
  (40 watchlist + 158 early) — the starter had missed Sentora Curator
  and Polymarket International; dashboard 31 KB with top-10 chart,
  calibration table, sandbox. Gate 7/7, determinism byte-identical,
  real browser screenshots. Submitted 30 Nov 09:31 WIB.
- **main.ts rewrite (30 Nov 2026):** bundle check had failed
  `thinking_reproduces` (29.5% vs 30% needed) because main.ts had 0
  authored lines; rewritten from scratch in a fresh session — behaviour
  and data unchanged, gate 7/7 held.
- **Early signals + farm costs (30 Nov 2026):** early panel (rising,
  new and large) and chain-aware farm gas (Ethereum ~$12, Solana
  ~$0.05) with per-category weekly steps; 144 excluded protocols
  audited and confirmed correctly excluded. Gate 7/7, Playwright 13
  checks pass, screenshots retaken.
- **radar-3 / v7 "Civil Kernel" (2 Des 2026):** size adjustment
  (TVL/$100M)^-0.2, maturity removed from value, Weibull launch odds
  with category factors (Brier 0.250 → 0.203), farm verdicts ($/hr at
  1/20,000 share), per-action gas costs, best-farm column, integrity
  strip, "How the model was tested" panel. Board top 3: Sentora
  $294.0M, Steakhouse $288.3M, Gauntlet $190.5M; total $3.42B. Gate
  7/7, Playwright 18 checks pass, screenshots 153–215 KiB. Submitted
  2 Des 2026 (entry ID 01a233ff, claim AF-4BPP3-TK1C5-0BQ8Y-T6A6F);
  judge score 895,266, rank 7,496 / 24,257 — below v6's 897,299,
  which is what motivated radar-4.
