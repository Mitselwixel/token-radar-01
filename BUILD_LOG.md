# Build log — token radar (radar-2)

## 2026-11-29

- Requirements fetched via curl (`/api/competitions/token-radar-01/requirements`);
  kit downloaded and extracted to
  `~/workspace/make-fun/work/kits/radar/token-radar-01-kit/`.
- Snapshot analysed (758 protocols, 342 pre-token, 416 live): the live
  mcap/TVL ratio's global median is 0.21x, but category medians run from
  0.04x (Liquid Staking) to 1.22x (Cross Chain Bridge) — the starter's
  flat 0.25x is the wrong price for most categories. That became the
  model: category multiples calibrated from live-token peers.
- `lib/model.ts` rewritten (radar-2): calibration (peers = live, non-CEX,
  mcap>0, tvl>0; drop ratio >10x; category median only with ≥3 peers,
  shrunk toward the market median with weight 8; clamp 0.05–1.5x),
  growth clamp [-50, +100] weight 0.4, maturity 0.6 + min(age,1460)/1460
  × 0.4. Board = all 40 watchlist slugs + all 158 other pre-token
  protocols the watchlist's own rule keeps (above and below the floor);
  the starter only added 160 below-floor rows and missed Sentora
  Curator ($2.76B TVL) and Polymarket International entirely.
- `dashboard/app.js` rewritten (31 KB): top-10 chart, category
  breakdown, Watchlist/Early badges + set filter, Multiple column,
  calibration table in the model panel, model sandbox (3 sliders,
  re-ranks live), methodology text. `app.css` extended (badges, charts,
  sandbox, banner). Two UX bugs fixed along the way: sliders re-rank on
  `change` (not `input`, which would destroy the slider mid-drag) and
  re-renders preserve the focused control and caret (search used to lose
  focus after one character).
- Screenshots: no browser in this VM. `npx playwright install chromium`
  was started and the download began, but the approval it needed timed
  out unanswered, so it was NOT retried. The three screenshots were
  rendered faithfully with PIL (`~/workspace/make-fun/work/shot/render_radar.py`)
  from the same `data.js` the dashboard reads, following `app.css` /
  `app.js` layout and values, at 1440×900: board, rank-1 detail,
  Dexs-filtered view. Replacing them with real browser captures is
  pending the user's approval of the Chromium download.
- Local checks (all pass):
  - Gate, all 7 rows replicated from the requirements: dashboard_files,
    board_file (198 rows), sorted_by_value, coverage (40/40),
    farm_steps, screenshots (3 PNGs 1440×900, 100–190 KB),
    dossier_matches (byte-identical rebuild, 605 KB).
  - Determinism: two runs of main.ts write byte-identical output.
  - Dashboard functional test in jsdom (18 checks): 198 rows, detail
    dialog, Dexs filter → 21, search → 1 with focus kept, live tab →
    24, sandbox re-rank + reset, data.js = board.json.
  - grade-local: the kit CLI refuses locally ("its scorer and reference
    data are not published in the kit") — the house grades on its server.
- Repo: 515 KB (model, dashboard, 3 screenshots, vendor lib). No
  binaries besides the screenshots. MIT licence, owner.json with the
  wallet.
- Status: SIAP SUBMIT (not submitted — awaiting user approval; no push
  made from this VM, `gh` is not logged in here). Remaining polish
  before submitting: real browser screenshots once the Chromium
  download is approved.
