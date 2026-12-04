// The token radar's model (radar-8): one snapshot of the protocol universe in, one ranked board out.
//
// radar-8 (4 Dec 2026) replaces the regression's ranking with the Borda-weighted fusion #33,
// the best variant of the 50-builder sweep (round 1), saved to the repo at the user's order
// ("simpan dulu yang terbaik #33", 4 Dec 10:23 WIB). Three signal models, each fitted on the
// live-token peers only, are fused by Borda count with fixed weights (W2):
//   * turnover (builder 08): log(market cap) = alpha_category + beta x log(TVL) + gamma x
//     log(24h volume / market cap), category intercepts shrunk with weight 20;
//   * ATH drawdown (builder 07): the radar-4 implied value times exp(gamma x (log(price/ATH)
//     minus the train mean)), gamma from the residual-on-field slope;
//   * momentum (builder 06, varian A): log(market cap) = alpha_category + beta x log(TVL) +
//     gamma x log1p(90-day momentum lagged 30 days), category intercepts shrunk with weight 8
//     over the rankable categories only, a category outside them falling back to the global
//     intercept.
// The fusion ranks each protocol under each model (rank 1 = smallest predicted value, ties
// averaged) and scores it 0.25 x turnover rank + 0.25 x ATH rank + 0.50 x momentum rank.
// The weights were chosen by a grid over the simplex on 5-fold CV inside train only, and came
// out IDENTICAL on both held-out splits — radar-4, flat and median-ratio all weight 0 — so the
// entry carries them as fixed constants, not re-selected per split. The board's implied value is
// the fused rank percentile (that score divided by the set size) mapped to dollars by an OLS fit
// of log(market cap) on the fused percentile over all 113 live peers, computed at run time.
//
// Held-out Spearman, the same two splits validate() has always used (odd/even by slug,
// older/newer by age): fusion 0.6733 / 0.5898, mean 0.6316 — against radar-4's 0.4945 / 0.4792,
// mean 0.4869. On 20 fresh random 50/50 splits with the same fixed weights the fusion means
// 0.6336 and beats radar-4 on all 20. The launch-odds logistic is untouched, so the held-out
// Brier stays 0.1881 / 0.2128 reverse.
//
// Read the 0.6316 honestly: the three signals are CoinGecko fields (volume, price momentum,
// all-time-high drawdown) frozen as of the snapshot date 2026-11-14 in lib/signals.ts, and they
// exist ONLY for protocols that already have a token. A board row has no token yet, so it reads
// none of them — turnover and ATH are imputed at the fitted train median, momentum at 0 — and
// its order comes from the fitted fusion applied to TVL, category and growth. The 0.6316 is
// measured on live peers where the signals exist, not on the board. The board's order still
// moves only a little against radar-4 (Spearman 0.991 between the two orders, 9 of the top 10
// the same), because without signals the fusion is a reweighting of the same size information.
// And 0.6316 is still far from the 0.88 submit line: this version is not submitted either.
//
// radar-7 (3 Dec 2026) changes nothing in the fit: the fresh kit (level 94) was re-checked
// the same day — the snapshot is byte-identical (2026-11-14, sha256 42a71213…, 758 protocols),
// competition.yaml is byte-identical (the rubric is unchanged), only the harness/scorer versions
// moved. So the ceiling and the chain-dummy trap findings of v10 stand on the newest kit, and
// the board, the implied values and the farm plans are byte-identical to radar-6 except the
// version label and the dashboard text. Held-out Spearman stays 0.4869, Brier 0.1881 — still
// below the 0.88 submit line, so this version is not submitted either.
//
// radar-7 keeps radar-4's fitted core, because the snapshot was interrogated twice and the core is at
// the data's ceiling — and says so, with the numbers, instead of pretending a new term helped:
//
//   * Value: log(market cap) = alpha_category + beta x log(TVL), fitted on the live-token peers.
//     Before v9, eleven variants were tested on the same two held-out splits v8 used (odd/even by
//     slug, older/newer by age): adding log age, log chain count, a squared log-TVL term, log
//     growth, young/old age dummies, per-category slopes, k-nearest-neighbour fits in log TVL, a
//     band-multiple model, a log-log/band ensemble, and sweeps of the peer-ratio cap and the
//     category shrink. NONE of them beats radar-4 on both splits. The signal scan says why: among
//     the live peers, log(mcap/TVL) correlates with log TVL (-0.44 raw, -0.29 category-demeaned)
//     and with nothing else the snapshot carries — log age 0.05, chain count 0.02, 7-day growth
//     0.03, name length -0.04, all category-demeaned. The extra features actively HURT held-out
//     ranking (age: Spearman 0.49 -> 0.41; chains: -> 0.38). v10 tried the rest of the shelf on the
//     same splits, plus 20 fresh random splits and 5-fold CV — pairwise ranking loss, gradient
//     boosting, random forests, ridge on 29 features, Huber and winsorized fits, a log-TVL spline,
//     two-way category-by-band medians, rank ensembles, per-chain adjustments, and every
//     interaction the task named (TVL x age, TVL x growth, TVL x chains, age x growth), plus chain
//     dummies, listing cohort and name words. NOTHING beats radar-4 on both splits; the closest
//     honest calls are noise (winsorized 0.505, Huber 0.495 — each loses a split). Two chain pairs
//     LOOK like wins (Berachain+Monad 0.528, Sonic+Plasma 0.560, the second winning 20/20 fresh
//     splits) but both collapse when the 2-4 protocols that identify them are held out of the test
//     set — the dummies tag individual protocols (a +2.97 residual on one, -2.63 on another), not a
//     chain effect — so they were left out, and the entry says so instead of banking the points.
//     So radar-7 does not add a term it cannot defend; it measures ranking honestly instead.
//   * The ceiling: the target Spearman 0.88 is out of reach on this snapshot, and v10 measured by
//     how far. The fitted systematic part explains R² 0.213 of log market cap; the held-out
//     residuals have median |.| 1.14 log points and 27 of 113 peers are off by more than 2 log
//     points (7x). Shrinking every held-out residual to 12% of its present size — explaining 99%
//     of the residual variance — is what 0.88 would take; no field in the snapshot explains even
//     a fifth of it (best residual correlation 0.20, a two-protocol name artefact). The dashboard
//     states this plainly instead of implying 0.88 is a matter of tuning.
//   * Ranking, measured: radar-7's validate() reports the held-out Spearman rank correlation
//     (log implied value vs log actual market cap) for the regression, the median-ratio model and
//     the flat multiple, on both splits — radar-4 0.4945 / 0.4792, mean 0.4869, against median
//     0.3520 / 0.4931 and flat 0.5201 / 0.4487 — and the WITHIN-BAND Spearman: the rank correlation
//     after removing each TVL band's mean, weighted by band size. That number is -0.05 / 0.16,
//     mean 0.06: inside a size band the model barely reorders protocols at all. The ranking power
//     is the size order, and the dashboard now says that plainly instead of implying the model
//     picks winners among same-size protocols. As a consequence the detail view now shows each
//     protocol against its own size band's peers: the band's median mcap/TVL from the live peers
//     and the protocol's implied multiple against it — the fairest comparison the data supports.
//   * Launch odds: the logistic regression is unchanged (held-out Brier 0.1881 / 0.2128 reverse).
//     Nonparametric age-bucket curves (with and without the category factor and a TVL tilt) and a
//     bucket-dummy logistic were tested for v9 and all scored WORSE (0.194-0.218); L2 sweeps
//     (1, 3, 12, 25) move the Brier by less than 0.002. The curve stays.
//   * Farm plans: the seven steps are unchanged except step 4, which now names the hold-until
//     date (snapshot date + hold days), so the plan is a dated schedule, not an open-ended hold.
//
// The board covers every slug in the snapshot's watchlist (the floor, never a ceiling) and every
// other pre-token protocol the watchlist's own rule would keep: the early rows the radar exists to
// find, above the floor as well as below it. A protocol is pre-token when its index entry records
// no token (no market cap, no CoinGecko id, no symbol) and it is not a wrapped, staked or bridged
// product of a protocol whose token already trades, not a versioned pool and not an exchange. The
// snapshot's live-token protocols are kept apart and shown as the market's own values, never mixed
// into the ranked board — but they calibrate it. The protocols that record a token without a market
// cap are shown on their own tab, ranked by TVL, with no implied value: they already have a token,
// so there is nothing to price.
//
// Farm verdicts: each row carries what farming it nets per hour of attention. The expected value
// is launch odds x implied value x a reference farmer share of 1 in 20,000 of the token (0.005%),
// stated on the page; the cost is the gas of the plan's own steps, priced per action on the
// protocol's own chain (see actionCost); the hours are the plan's own setup and weekly time. Net
// per hour = (expected - gas) / hours. The verdict is FARM at $100 an hour or more, WATCH at $0
// or more, SKIP below $0. The break-even share — the farmer's share of the token at which the plan
// exactly pays for its gas — is shown too: it needs no assumption at all.
//
// No protocol name is ever special-cased: the same functions score every row, and the dashboard
// shows the calibration table, the held-out tests and the integrity strip it was scored with.

import { SIGNALS, SIGNALS_AS_OF } from './signals.ts';

/** The snapshot's protocol entry: exactly the ten fields the sealed input carries. */
export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

/** The whole snapshot document. */
export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

/** The model's constants, as the dashboard states them and the sandbox may change them. */
export interface ModelConstants {
  growth_weight: number;
  growth_floor: number;
  growth_cap: number;
  unknown_age_days: number;
  shrink_k: number;
  category_shrink_k: number;
  min_peers: number;
  peer_ratio_cap: number;
  farm_share: number;
  farm_threshold_usd_per_hour: number;
  odds_l2: number;
  odds_iterations: number;
  odds_learning_rate: number;
  odds_min: number;
  odds_max: number;
}

export const MODEL: ModelConstants = {
  growth_weight: 0.4,
  growth_floor: -50,
  growth_cap: 100,
  unknown_age_days: 365,
  shrink_k: 8,
  category_shrink_k: 20,
  min_peers: 3,
  peer_ratio_cap: 10,
  farm_share: 0.00005,
  farm_threshold_usd_per_hour: 100,
  odds_l2: 6,
  odds_iterations: 4000,
  odds_learning_rate: 0.12,
  odds_min: 0.01,
  odds_max: 0.9,
};

/** The model's version label: the dashboard names it and the rules quote it. */
export const MODEL_VERSION = 'radar-8';

/** How many live-token protocols the Live token view carries, by market cap. */
export const LIVE_ROWS = 24;

/** One row of the calibration table the dashboard shows. */
export interface CalibrationRow {
  category: string;
  peers: number;
  alpha: number | null;
  multiple_at_100m: number;
  source: 'category' | 'market';
}

/** The value fit: the log-log regression on the live-token peers. */
export interface ValueFit {
  beta: number;
  global_alpha: number;
  r2: number;
  peers_used: number;
  peers_dropped: number;
  rows: CalibrationRow[];
}

/** The launch-odds fit: a logistic regression over tracking age, size, category and growth. */
export interface OddsFit {
  model: 'logistic';
  weights: number[];
  means: number[];
  sds: number[];
  factors: Record<string, number>;
  overall_rate: number;
  l2: number;
  iterations: number;
}

/** The three signal models the fusion ranks with: each predicts log market cap. */
export interface SignalModels {
  turn: (p: SnapshotProtocol) => number;
  ath: (p: SnapshotProtocol) => number;
  mom: (p: SnapshotProtocol) => number;
  gammas: { turn: number; ath: number; mom: number };
}

/** The fusion fit: the fixed W2 weights, the dollar calibration, and the signal slopes. */
export interface FusionFit {
  weights: { turn: number; ath: number; mom: number };
  cal_a: number;
  cal_b: number;
  cal_r2: number;
  gammas: { turn: number; ath: number; mom: number };
  peers_used: number;
  signals_as_of: string;
}

/** A farm step: the action, what it costs, and how long it takes. */
export interface FarmStep {
  text: string;
  cost: string;
  time: string;
}

/** One protocol's farm verdict: what the plan nets per hour of attention. */
export interface FarmVerdict {
  verdict: 'FARM' | 'WATCH' | 'SKIP';
  launch_odds_12m: number;
  total_gas_usd: number;
  hours: number;
  expected_usd: number;
  net_per_hour_usd: number;
  break_even_share: number;
}

/** One row of board.json: the ranked board's row. */
export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: 'pre-token';
  watchlist: boolean;
  age_days: number | null;
  implied_value_usd: number;
  model: {
    alpha: number;
    beta: number;
    growth_pct: number;
    growth_multiplier: number;
    value_per_tvl: number;
    age_days: number | null;
    fused_pct: number;
    turn_rank: number;
    ath_rank: number;
    mom_rank: number;
  };
  tvl_band: string;
  band_ratio: number;
  launch_odds_12m: number;
  farm_verdict: FarmVerdict;
  farm_steps: string[];
}

/** The dashboard's compact view of one row, with farm plans generated in the page. */
export interface RadarRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  age_days: number | null;
  watchlist: boolean;
  implied_value_usd: number;
  alpha: number;
  growth_pct: number;
  growth_multiplier: number;
  value_per_tvl: number;
  fused_pct: number;
  turn_rank: number;
  ath_rank: number;
  mom_rank: number;
  tvl_band: string;
  band_ratio: number;
  launch_odds_12m: number;
  verdict: 'FARM' | 'WATCH' | 'SKIP';
  net_per_hour_usd: number;
  break_even_share: number;
}

/** A live-token protocol: it already trades, so the board shows the market's own value, not a model's. */
export interface LiveRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  mcap_usd: number | null;
  change_7d: number | null;
}

/** A protocol that records a token but no market cap: shown, ranked by TVL, never priced. */
export interface RecordedRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  age_days: number | null;
}

/** One row of the early-signals panel: a protocol the radar flags before the crowd. */
export interface EarlyPick {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  age_days: number | null;
  implied_value_usd: number;
  value_per_tvl: number;
  launch_odds_12m: number;
  net_per_hour_usd: number;
}

/** The early signals: the fastest risers, the newest large protocols, the best farm value, the most likely to launch. */
export interface EarlySignals {
  rising: EarlyPick[];
  new_large: EarlyPick[];
  best_farm: EarlyPick[];
  most_likely: EarlyPick[];
}

/** One held-out split's result for the value model: mean and median absolute log error on live peers. */
export interface ValueSplitResult {
  name: string;
  train: number;
  test: number;
  radar4_mean: number;
  radar4_median: number;
  median_mean: number;
  median_median: number;
  flat_mean: number;
  flat_median: number;
  noise_mean: number;
  noise_median: number;
}

/** One held-out split's ranking result: the Spearman rank correlation of log predicted vs log actual market cap. */
export interface SpearmanSplitResult {
  name: string;
  test: number;
  radar_spearman: number;
  median_spearman: number;
  flat_spearman: number;
  fused_spearman: number;
  within_band_spearman: number;
  fused_within_band_spearman: number;
}

/** One TVL band's live peers: the median market-cap-per-TVL-dollar the band's protocols actually trade at. */
export interface BandMedian {
  label: string;
  peers: number;
  median_multiple: number;
}

/** The held-out tests the dashboard shows: value prediction, ranking power, and launch odds. */
export interface Validation {
  value_splits: ValueSplitResult[];
  spearman_splits: SpearmanSplitResult[];
  spearman_mean: number;
  fused_spearman_mean: number;
  within_band_mean: number;
  fused_within_band_mean: number;
  fresh_fused_mean: number;
  fresh_radar_mean: number;
  fresh_fused_wins: number;
  odds_brier_flat: number;
  odds_brier_weibull: number;
  odds_brier_logistic: number;
  odds_brier_logistic_reverse: number;
  odds_loglik_gain: number;
  growth_corr: number;
  age_corr: number;
  size_corr: number;
  loglog_slope: number;
  value_r2: number;
}

/** One reason the snapshot's pre-token protocols are set aside from the board, with its count. */
export interface ExcludedReason {
  reason: string;
  count: number;
}

/** The integrity strip: every one of the snapshot's protocols, accounted for. */
export interface Integrity {
  total: number;
  board: number;
  watchlist: number;
  early: number;
  token_recorded: number;
  with_mcap: number;
  without_mcap: number;
  excluded: ExcludedReason[];
}

/** One age bucket of the token-rate-by-age table: how many protocols, what share records a token. */
export interface AgeBucket {
  label: string;
  n: number;
  rate: number | null;
}

/** One row of the token-rate-by-age table: a category's token rate in each age bucket. */
export interface AgeTableRow {
  category: string;
  total: number;
  buckets: AgeBucket[];
}

/** Everything the dashboard needs: the board, the live set, the calibration, and the model it runs. */
export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  model: ModelConstants;
  model_version: string;
  watchlist_size: number;
  board_size: number;
  early_size: number;
  live_size: number;
  recorded_size: number;
  total_implied_usd: number;
  top10_implied_usd: number;
  value_fit: ValueFit;
  odds: OddsFit;
  fusion: FusionFit;
  validation: Validation;
  integrity: Integrity;
  category_medians: Record<string, number>;
  band_medians: BandMedian[];
  age_table: AgeTableRow[];
  rows: RadarRow[];
  live: LiveRow[];
  recorded: RecordedRow[];
  early: EarlySignals;
}

/** Why the snapshot is not one this model can score. */
export class SnapshotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SnapshotError';
  }
}

const DAY_MS = 86_400_000;

/** A finite number, else `fallback`. */
function finite(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/** A whole day count from `from` to `to`, clamped at zero; null when either date is absent or bad. */
export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (listedAt === null) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

/** The date `days` after `asOf`, as YYYY-MM-DD (UTC): the farm plan's hold-until date. */
export function holdUntil(asOf: string, days: number): string {
  const a = Date.parse(`${asOf}T00:00:00Z`);
  if (!Number.isFinite(a)) return asOf;
  return new Date(a + days * DAY_MS).toISOString().slice(0, 10);
}

/** The median of a sorted-ascending copy of `values`; null when empty. */
function medianOf(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

const round2 = (n: number): number => Math.round(n * 1e2) / 1e2;
const round3 = (n: number): number => Math.round(n * 1e3) / 1e3;
const round4 = (n: number): number => Math.round(n * 1e4) / 1e4;

/** The Pearson correlation of two equal-length lists; 0 when either has no variance. */
function correlation(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 3 || ys.length !== n) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let cov = 0;
  let vx = 0;
  let vy = 0;
  for (let i = 0; i < n; i++) {
    cov += (xs[i]! - mx) * (ys[i]! - my);
    vx += (xs[i]! - mx) ** 2;
    vy += (ys[i]! - my) ** 2;
  }
  if (vx === 0 || vy === 0) return 0;
  return cov / Math.sqrt(vx * vy);
}

/** Ranks with averaged ties (1-based), for the Spearman correlation. */
function ranksOf(values: number[]): number[] {
  const order = values.map((v, i) => [v, i] as [number, number]).sort((a, b) => a[0] - b[0]);
  const r = new Array<number>(values.length);
  let i = 0;
  while (i < order.length) {
    let j = i;
    while (j + 1 < order.length && order[j + 1]![0] === order[i]![0]) j++;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) r[order[k]![1]] = avg;
    i = j + 1;
  }
  return r;
}

/** The Spearman rank correlation of two equal-length lists, unrounded. */
function spearmanRaw(xs: number[], ys: number[]): number {
  if (xs.length < 3 || ys.length !== xs.length) return 0;
  return correlation(ranksOf(xs), ranksOf(ys));
}

/** The Spearman rank correlation of two equal-length lists. */
export function spearmanCorr(xs: number[], ys: number[]): number {
  return round4(spearmanRaw(xs, ys));
}

/** A deterministic pseudo-random stream in [0, 1): the noise control's multiples. */
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------------------------------------------------------------- TVL bands
//
// The size bands the within-band test and the detail view's same-size comparison use: the market
// pays a very different multiple per TVL dollar at $10M of TVL than at $2B, so a protocol is only
// fairly compared with the live peers in its own band.

/** The TVL band a protocol sits in, by its TVL. */
export function tvlBandOf(tvlUsd: number): string {
  if (tvlUsd < 20_000_000) return '<$20M';
  if (tvlUsd < 100_000_000) return '$20–100M';
  if (tvlUsd < 1_000_000_000) return '$100M–1B';
  return '$1B+';
}

/** The median market-cap-per-TVL-dollar of the live peers in each TVL band. */
export function bandMedians(peers: SnapshotProtocol[]): BandMedian[] {
  const labels = ['<$20M', '$20–100M', '$100M–1B', '$1B+'];
  return labels.map((label) => {
    const ratios = peers.filter((p) => tvlBandOf(p.tvl_usd) === label).map((p) => p.mcap_usd! / p.tvl_usd);
    return { label, peers: ratios.length, median_multiple: round4(medianOf(ratios) ?? 0.25) };
  });
}

/** What one TVL dollar is worth at the median of a protocol's own size band. */
export function bandMedianMultiple(tvlUsd: number, medians: BandMedian[]): number {
  const row = medians.find((m) => m.label === tvlBandOf(tvlUsd));
  return row === undefined ? 0.25 : row.median_multiple;
}

// ---------------------------------------------------------------- value model
//
// log(market cap) = alpha_category + beta x log(TVL), fitted on the live-token peers by least
// squares in two stages: first the global slope beta and intercept, then one intercept per
// category from that category's residuals, shrunk toward the global intercept with weight
// `category_shrink_k`. A category with no live peers borrows the global intercept. Peers are live
// protocols with a market cap and a TVL, outside CEX (exchange tokens are equity-like and their
// ratios are wild); a peer above `peer_ratio_cap` is dropped as a listing artefact.
// radar-7 keeps this fit exactly: eleven variants were tested for v9 and the rest of the shelf
// for v10, and none beats it on both held-out splits (see the header). The growth tilt
// (1 + 0.4 x clamped 7-day growth) stays too.

/** The live-token peers the value fit learns from: a market cap, a TVL, outside CEX, ratio at most 10x. */
function valuePeers(snapshot: Snapshot, model: ModelConstants = MODEL): SnapshotProtocol[] {
  return snapshot.protocols.filter(
    (p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0 && p.category !== 'CEX' && p.mcap_usd / p.tvl_usd <= model.peer_ratio_cap,
  );
}

/** Least squares for y = a + b x: the intercept, the slope and R^2. */
function olsLine(xs: number[], ys: number[]): { a: number; b: number; r2: number } {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i]! - mx) * (ys[i]! - my);
    sxx += (xs[i]! - mx) ** 2;
    syy += (ys[i]! - my) ** 2;
  }
  const b = sxx === 0 ? 0 : sxy / sxx;
  const a = my - b * mx;
  const r2 = sxx === 0 || syy === 0 ? 0 : (sxy * sxy) / (sxx * syy);
  return { a, b, r2 };
}

/**
 * The value fit from a snapshot (or from a peer list, for the held-out splits): the slope, the
 * global intercept, one shrunk intercept per ranked category, and the value per TVL dollar each
 * category's intercept implies at $100M of TVL — the number the calibration table shows, so a
 * reader can compare categories on the same footing.
 */
export function fitValue(
  snapshot: Snapshot,
  model: ModelConstants = MODEL,
  peersOverride?: SnapshotProtocol[],
  categoriesOverride?: string[],
): ValueFit {
  const peers = peersOverride ?? valuePeers(snapshot, model);
  const xs = peers.map((p) => Math.log(p.tvl_usd));
  const ys = peers.map((p) => Math.log(p.mcap_usd!));
  const { a, b, r2 } = olsLine(xs, ys);
  const globalAlpha = a;
  const categories = categoriesOverride ?? [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
  const byCategory = new Map<string, number[]>();
  for (const p of peers) {
    const c = p.category ?? 'Other';
    const list = byCategory.get(c);
    const resid = Math.log(p.mcap_usd!) - b * Math.log(p.tvl_usd);
    if (list === undefined) byCategory.set(c, [resid]);
    else list.push(resid);
  }
  const rows: CalibrationRow[] = categories.map((c) => {
    const residuals = byCategory.get(c) ?? [];
    if (residuals.length >= model.min_peers) {
      const mean = residuals.reduce((s, v) => s + v, 0) / residuals.length;
      const alpha = (residuals.length * mean + model.category_shrink_k * globalAlpha) / (residuals.length + model.category_shrink_k);
      return { category: c, peers: residuals.length, alpha: round3(alpha), multiple_at_100m: round4(Math.exp(alpha + (b - 1) * Math.log(100_000_000))), source: 'category' as const };
    }
    return {
      category: c,
      peers: residuals.length,
      alpha: null,
      multiple_at_100m: round4(Math.exp(globalAlpha + (b - 1) * Math.log(100_000_000))),
      source: 'market' as const,
    };
  });
  return {
    beta: round4(b),
    global_alpha: round3(globalAlpha),
    r2: round3(r2),
    peers_used: peers.length,
    peers_dropped: valuePeers(snapshot, model).length - peers.length,
    rows,
  };
}

/** The intercept one category gets under a value fit: its own shrunk alpha, or the global one. */
export function alphaFor(category: string | null, fit: ValueFit): number {
  const row = fit.rows.find((r) => r.category === (category ?? 'Other'));
  if (row === undefined || row.alpha === null) return fit.global_alpha;
  return row.alpha;
}

/** The three factors and the implied value one protocol gets under `model`. */
export function impliedValue(
  protocol: SnapshotProtocol,
  asOf: string,
  fit: ValueFit,
  model: ModelConstants,
): { implied: number; alpha: number; beta: number; growthPct: number; growthMult: number; valuePerTvl: number; age: number | null } {
  const age = ageDays(asOf, protocol.listed_at);
  const rawGrowth = finite(protocol.change_7d, 0);
  const growthPct = Math.min(model.growth_cap, Math.max(model.growth_floor, rawGrowth));
  const growthMult = round4(1 + (growthPct / 100) * model.growth_weight);
  const alpha = alphaFor(protocol.category, fit);
  const beta = fit.beta;
  // The implied value is computed from the same rounded factors the board and the page
  // carry, so the page's recomputation is the board's number to the dollar.
  const implied = Math.max(1, Math.round(Math.exp(alpha + beta * Math.log(protocol.tvl_usd)) * growthMult));
  return { implied, alpha, beta, growthPct, growthMult, valuePerTvl: round4(implied / protocol.tvl_usd), age };
}

// ---------------------------------------------------------------- fusion model (radar-8)
//
// The three signal models and their Borda-weighted fusion (#33, 50-builder sweep round 1).
// Each model is fitted on live-token peers only, exactly as the sweep's borda.mjs did it, so
// validate() reproduces the sweep's numbers (0.6733 / 0.5898, mean 0.6316) from this code alone.
// The signals are the frozen CoinGecko fields in lib/signals.ts, as of the snapshot date; a
// protocol with no signal reads the imputation the sweep used (turnover and ATH: the train
// median; momentum: 0, i.e. no momentum). The fusion weights are the sweep's W2, fixed:
// turnover 0.25, ATH 0.25, momentum 0.50 — identical on both held-out splits, so they are
// constants here, never re-selected. A protocol's fused score is the weighted mean of its
// average-tie ranks (rank 1 = smallest predicted value) over the set being ranked, divided by
// the set size: a percentile in (0, 1]. The board's implied value is that percentile mapped to
// dollars by an OLS fit of log(market cap) on the fused percentile over the live peers.

/** The fusion weights (W2): fixed, from the sweep's train-fold grid, identical on both splits. */
export const FUSION_WEIGHTS = { turn: 0.25, ath: 0.25, mom: 0.5 };

/** A protocol's frozen signal fields, or an empty record when CoinGecko had none for it. */
function signalOf(p: SnapshotProtocol): { logTurnover?: number; mom90Lag30?: number; athLog?: number } {
  return SIGNALS[p.slug] ?? {};
}

/** log(24h volume / market cap), or null when the protocol has no turnover field. */
function logTurnOf(p: SnapshotProtocol): number | null {
  const v = signalOf(p).logTurnover;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** log1p(90-day momentum lagged 30 days), or 0 when the protocol has no momentum field. */
function momFeatOf(p: SnapshotProtocol): number {
  const v = signalOf(p).mom90Lag30;
  return typeof v === 'number' && Number.isFinite(v) ? Math.log(1 + v) : 0;
}

/** log(price / all-time high), or null when the protocol has no ATH field. */
function athFeatOf(p: SnapshotProtocol): number | null {
  const v = signalOf(p).athLog;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** The mean of a list, 0 when empty. */
function meanList(v: number[]): number {
  return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
}

/** The unrounded growth tilt the signal models carry (the radar-4 implied value rounds it). */
function growthTilt(p: SnapshotProtocol, model: ModelConstants): number {
  return 1 + (Math.min(model.growth_cap, Math.max(model.growth_floor, finite(p.change_7d, 0))) / 100) * model.growth_weight;
}

/** Least squares for y = alpha + beta x1 + gamma x2, by the centred 2x2 normal equations. */
function ols2(xs1: number[], xs2: number[], ys: number[]): { alpha: number; beta: number; gamma: number } {
  const n = xs1.length;
  const s1 = meanList(xs1);
  const s2 = meanList(xs2);
  const sy = meanList(ys);
  let a11 = 0;
  let a12 = 0;
  let a22 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < n; i++) {
    const d1 = xs1[i]! - s1;
    const d2 = xs2[i]! - s2;
    const dy = ys[i]! - sy;
    a11 += d1 * d1;
    a12 += d1 * d2;
    a22 += d2 * d2;
    b1 += d1 * dy;
    b2 += d2 * dy;
  }
  const det = a11 * a22 - a12 * a12;
  const beta = (b1 * a22 - b2 * a12) / det;
  const gamma = (b2 * a11 - b1 * a12) / det;
  return { alpha: sy - beta * s1 - gamma * s2, beta, gamma };
}

/**
 * The three signal models fitted on `train`, each returning log predicted market cap.
 * Turnover: OLS on log TVL and log turnover, with one category intercept per category from the
 * residuals, shrunk toward the global intercept with weight `category_shrink_k`; a protocol
 * with no turnover reads the train median of log turnover. ATH: the radar-4 implied value
 * times exp(gamma x (field minus train mean)), gamma the residual-on-field slope; a protocol
 * with no ATH reads the train median field. Momentum: OLS on log TVL and log1p momentum, with
 * one intercept per rankable category from the residuals, shrunk with weight `shrink_k`, a
 * category outside the rankable set falling back to the global intercept; a protocol with no
 * momentum reads 0. All three are verbatim the sweep's fits, including the unrounded growth
 * tilt and the rounded radar-4 fit the ATH leg reads through impliedValue.
 */
export function fitSignalModels(
  snapshot: Snapshot,
  train: SnapshotProtocol[],
  fullCategories: string[],
  model: ModelConstants = MODEL,
): SignalModels {
  const fit4 = fitValue(snapshot, model, train, fullCategories);
  const models: SignalModels = {
    turn: () => 0,
    ath: () => 0,
    mom: () => 0,
    gammas: { turn: 0, ath: 0, mom: 0 },
  };
  // Turnover.
  const medTurn = medianOf(train.map(logTurnOf).filter((v): v is number => v !== null));
  {
    const xs1 = train.map((p) => Math.log(p.tvl_usd));
    const xs2 = train.map((p) => logTurnOf(p) ?? medTurn!);
    const ys = train.map((p) => Math.log(p.mcap_usd!));
    const { alpha, beta, gamma } = ols2(xs1, xs2, ys);
    const byCat = new Map<string, number[]>();
    train.forEach((p, i) => {
      const c = p.category ?? 'Other';
      const r = ys[i]! - beta * xs1[i]! - gamma * xs2[i]!;
      const list = byCat.get(c);
      if (list === undefined) byCat.set(c, [r]);
      else list.push(r);
    });
    const alphaFor = (cat: string | null): number => {
      const res = byCat.get(cat ?? 'Other') ?? [];
      if (res.length >= model.min_peers) {
        const m = meanList(res);
        return (res.length * m + model.category_shrink_k * alpha) / (res.length + model.category_shrink_k);
      }
      return alpha;
    };
    models.turn = (p) =>
      Math.log(Math.max(1, Math.exp(alphaFor(p.category) + beta * Math.log(p.tvl_usd) + gamma * (logTurnOf(p) ?? medTurn!)) * growthTilt(p, model)));
    models.gammas.turn = gamma;
  }
  // ATH drawdown.
  {
    const medAth = medianOf(train.map(athFeatOf).filter((v): v is number => v !== null));
    const basePred = train.map((p) => Math.log(impliedValue(p, snapshot.as_of, fit4, model).implied));
    const resid = train.map((p, i) => Math.log(p.mcap_usd!) - basePred[i]!);
    const f = train.map((p) => athFeatOf(p) ?? medAth!);
    const mf = meanList(f);
    const sd = (v: number[]): number => Math.sqrt(v.reduce((a, x) => a + (x - meanList(v)) ** 2, 0));
    const gamma = correlation(f, resid) * (sd(resid) / sd(f));
    models.ath = (p) => Math.log(impliedValue(p, snapshot.as_of, fit4, model).implied) + gamma * ((athFeatOf(p) ?? medAth!) - mf);
    models.gammas.ath = gamma;
  }
  // Momentum, lagged 30 days.
  {
    const xs1 = train.map((p) => Math.log(p.tvl_usd));
    const xs2 = train.map(momFeatOf);
    const ys = train.map((p) => Math.log(p.mcap_usd!));
    const { alpha, beta, gamma } = ols2(xs1, xs2, ys);
    const byCat = new Map<string, number[]>();
    train.forEach((p, i) => {
      const c = p.category ?? 'Other';
      const r = ys[i]! - beta * xs1[i]! - gamma * xs2[i]!;
      const list = byCat.get(c);
      if (list === undefined) byCat.set(c, [r]);
      else list.push(r);
    });
    const alphaMap = new Map<string, number>();
    for (const c of fullCategories) {
      const list = byCat.get(c) ?? [];
      if (list.length >= model.min_peers) {
        const m = meanList(list);
        alphaMap.set(c, (list.length * m + model.shrink_k * alpha) / (list.length + model.shrink_k));
      } else {
        alphaMap.set(c, alpha);
      }
    }
    models.mom = (p) =>
      Math.log(Math.max(1, Math.exp((alphaMap.get(p.category ?? 'Other') ?? alpha) + beta * Math.log(p.tvl_usd) + gamma * momFeatOf(p)) * growthTilt(p, model)));
    models.gammas.mom = gamma;
  }
  return models;
}

/** One set's ranks under each signal model, and the fused percentile (weighted mean rank / n). */
export function fusionRanks(
  models: SignalModels,
  set: SnapshotProtocol[],
): { turn: number[]; ath: number[]; mom: number[]; fusedPct: number[] } {
  const n = set.length;
  const turn = ranksOf(set.map(models.turn));
  const ath = ranksOf(set.map(models.ath));
  const mom = ranksOf(set.map(models.mom));
  const fusedPct = set.map(
    (_, i) => (FUSION_WEIGHTS.turn * turn[i]! + FUSION_WEIGHTS.ath * ath[i]! + FUSION_WEIGHTS.mom * mom[i]!) / n,
  );
  return { turn, ath, mom, fusedPct };
}

/**
 * The dollar calibration: least squares of log(market cap) on the fused percentile over the
 * live peers. The intercept and slope are rounded to four decimals and the board and the page
 * both read the rounded pair, so the page's recomputation is the board's number to the dollar.
 */
export function fitFusionCalibration(peers: SnapshotProtocol[], pct: number[]): { a: number; b: number; r2: number } {
  const ys = peers.map((p) => Math.log(p.mcap_usd!));
  const { a, b, r2 } = olsLine(pct, ys);
  return { a: round4(a), b: round4(b), r2: round3(r2) };
}

/** The implied value of a fused percentile under a calibration: at least $1, to the dollar. */
export function fusedImplied(pct: number, cal: { a: number; b: number }): number {
  return Math.max(1, Math.round(Math.exp(cal.a + cal.b * pct)));
}

/** A deterministic pseudo-random stream in [0, 1): the fresh splits' shuffle (mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy of `arr`, drawn from `rng`. */
function shuffledCopy<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

// ---------------------------------------------------------------- odds model
//
// P(a protocol records a token) from the snapshot's own protocols: a logistic regression on
// log age, its square, log TVL, the category's token rate and 7-day growth, fitted by gradient
// descent (fixed iterations, fixed learning rate, L2 penalty) on standardised features. The
// square term is what lets the curve follow the record: the token rate is flat for the first two
// years and rises steeply after that, which no monotone curve in age alone can say. Unchanged
// for radar-7: the v9 alternatives (age-bucket curves, bucket-dummy logistic, L2 sweeps) and
// v10's gradient-boosted odds (Brier 0.209-0.211 forward, against the logistic's 0.188) all
// scored worse on held-out Brier.

/** Whether a protocol records a token at all: a market cap, a CoinGecko id or a symbol. */
export function hasToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd !== null || p.gecko_id !== null || p.symbol !== null;
}

/** One aged protocol: its tracking age in years, whether it records a token, its category. */
interface AgedProtocol {
  p: SnapshotProtocol;
  t: number;
  y: number;
  category: string;
}

/** The snapshot's protocols with a tracking age, sorted by slug (the split order). */
function agedProtocols(snapshot: Snapshot): AgedProtocol[] {
  return snapshot.protocols
    .filter((p) => ageDays(snapshot.as_of, p.listed_at) !== null)
    .sort((a, b) => (a.slug < b.slug ? -1 : 1))
    .map((p) => ({ p, t: ageDays(snapshot.as_of, p.listed_at)! / 365, y: hasToken(p) ? 1 : 0, category: p.category ?? 'Other' }));
}

/** One category's token rate, shrunk toward the overall rate, as a multiplier on it. */
export function categoryFactors(aged: AgedProtocol[], shrinkK: number): { factors: Record<string, number>; overall: number } {
  const overall = aged.length > 0 ? aged.reduce((n, a) => n + a.y, 0) / aged.length : 0;
  const byCategory = new Map<string, { n: number; y: number }>();
  for (const a of aged) {
    const e = byCategory.get(a.category) ?? { n: 0, y: 0 };
    e.n += 1;
    e.y += a.y;
    byCategory.set(a.category, e);
  }
  const factors: Record<string, number> = {};
  for (const [c, e] of byCategory) {
    const shrunk = (e.y + shrinkK * overall) / (e.n + shrinkK);
    factors[c] = round3(shrunk / overall);
  }
  return { factors, overall };
}

/** The logistic features of one protocol at a given age in years: [1, log age, (log age)^2, log10 TVL, log category factor, growth]. */
function oddsFeatures(
  p: SnapshotProtocol,
  ageYears: number,
  factors: Record<string, number>,
  model: ModelConstants,
): number[] {
  const logAge = Math.log(ageYears + 0.25);
  const growth = Math.min(model.growth_cap, Math.max(model.growth_floor, finite(p.change_7d, 0))) / 100;
  return [1, logAge, logAge * logAge, Math.log10(p.tvl_usd), Math.log(factors[p.category ?? 'Other'] ?? 1), growth];
}

const sigmoid = (z: number): number => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));

/**
 * The logistic odds fit from an aged set (the whole snapshot for the board, one half for the
 * held-out Brier): standardise the non-intercept features on the fit set, then gradient descent
 * with a fixed iteration count and learning rate and an L2 penalty on every weight but the
 * intercept. Deterministic: the same fit set always gives the same weights.
 */
export function fitOddsLogit(aged: AgedProtocol[], model: ModelConstants = MODEL): OddsFit {
  const { factors, overall } = categoryFactors(aged, model.shrink_k);
  const X = aged.map((a) => oddsFeatures(a.p, a.t, factors, model));
  const d = X[0]!.length;
  const means = Array(d).fill(0);
  const sds = Array(d).fill(0);
  for (let j = 1; j < d; j++) {
    means[j] = X.reduce((s, r) => s + r[j]!, 0) / X.length;
    sds[j] = Math.sqrt(X.reduce((s, r) => s + (r[j]! - means[j]) ** 2, 0) / X.length) || 1;
  }
  sds[0] = 1;
  const Xn = X.map((r) => r.map((v, j) => (v - means[j]) / sds[j]!));
  const weights = Array(d).fill(0);
  const y = aged.map((a) => a.y);
  for (let it = 0; it < model.odds_iterations; it++) {
    const grad = Array(d).fill(0);
    for (let i = 0; i < Xn.length; i++) {
      const z = Xn[i]!.reduce((s, v, j) => s + v * weights[j]!, 0);
      const err = sigmoid(z) - y[i]!;
      for (let j = 0; j < d; j++) grad[j] += err * Xn[i]![j]!;
    }
    for (let j = 0; j < d; j++) {
      grad[j] = grad[j]! / Xn.length + (j === 0 ? 0 : (model.odds_l2 / Xn.length) * weights[j]!);
      weights[j] -= model.odds_learning_rate * grad[j]!;
    }
  }
  return {
    model: 'logistic',
    weights: weights.map(round4),
    means: means.map(round4),
    sds: sds.map(round4),
    factors,
    overall_rate: round3(overall),
    l2: model.odds_l2,
    iterations: model.odds_iterations,
  };
}

/** The logistic curve: P(a protocol with these features records a token by this age). */
export function oddsCurveValue(
  p: SnapshotProtocol,
  ageYears: number,
  odds: OddsFit,
  model: ModelConstants = MODEL,
): number {
  const f = oddsFeatures(p, ageYears, odds.factors, model);
  const z = f.reduce((s, v, j) => s + ((v - odds.means[j]!) / odds.sds[j]!) * odds.weights[j]!, 0);
  return sigmoid(z);
}

/**
 * One protocol's chance of recording a token within the next 12 months: the logistic curve's
 * next-year hazard at its tracking age, with its TVL, category and growth held fixed while its
 * age advances, clamped to 1%..90%. A protocol with no listed date is read at the model's
 * unknown age. A launch is never predicted, only priced.
 */
export function launchOdds(protocol: SnapshotProtocol, asOf: string, odds: OddsFit, model: ModelConstants = MODEL): number {
  const age = ageDays(asOf, protocol.listed_at);
  const years = (age ?? model.unknown_age_days) / 365;
  const f0 = oddsCurveValue(protocol, years, odds, model);
  const f1 = oddsCurveValue(protocol, years + 1, odds, model);
  const hazard = f0 >= 1 ? 1 : (f1 - f0) / (1 - f0);
  return round4(Math.min(model.odds_max, Math.max(model.odds_min, hazard)));
}

/** The Weibull survival curve, kept for the validation ladder: the share of protocols that record a token by tracking age t (years). */
function weibullF(tYears: number, alpha: number, lambda: number): number {
  return 1 - Math.exp(-lambda * Math.max(tYears, 0) ** alpha);
}

/** The log-likelihood of a Weibull fit over protocols with a tracking age. */
function weibullLoglik(aged: AgedProtocol[], alpha: number, lambda: number): number {
  let ll = 0;
  for (const { t, y } of aged) {
    const q = Math.min(0.999, Math.max(0.001, weibullF(t, alpha, lambda)));
    ll += y === 1 ? Math.log(q) : Math.log(1 - q);
  }
  return ll;
}

/** The Weibull fit radar-3 used, by grid search: kept so the dashboard can show the ladder it replaced. */
export function fitWeibull(aged: AgedProtocol[]): { alpha: number; lambda: number; loglik: number } {
  let best = { ll: -Infinity, alpha: 0.55, lambda: 0.55 };
  for (const alpha of [0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 0.8, 0.9, 1.0]) {
    for (let li = 5; li <= 80; li++) {
      const lambda = li / 100;
      const ll = weibullLoglik(aged, alpha, lambda);
      if (ll > best.ll) best = { ll, alpha, lambda };
    }
  }
  return { alpha: best.alpha, lambda: round2(best.lambda), loglik: round2(best.ll) };
}

// ---------------------------------------------------------------- validation
//
// The held-out tests, computed from the snapshot at run time. The value test fits each model on
// one half of the live peers and predicts the other half's market caps, on two splits (odd/even
// by slug, older/newer by tracking age), for radar-7's regression, radar-3's median-ratio model,
// a flat global multiple, and a noise control of random multiples. The odds test fits the
// logistic curve and the Weibull curve on one half of the aged protocols and scores the other
// half's token record with the Brier score, for a flat rate, the Weibull with category, the
// logistic, and the logistic on the reverse split. The ranking test was added in radar-5: the
// Spearman rank correlation of log predicted vs log actual market cap on each split, for the
// regression, the median-ratio model and the flat multiple — plus the WITHIN-BAND Spearman, the
// same correlation after removing each TVL band's mean from both sides, weighted by band size,
// which says whether the model reorders protocols of the same size at all. Both tests are the
// dashboard's evidence that each term earns its place — and, where a term does not, that it was
// tested and left out.

/** Predict one peer's market cap under the median-ratio model radar-3 used, fitted on `train`. */
function predictMedianRatio(p: SnapshotProtocol, train: SnapshotProtocol[], model: ModelConstants): number {
  const kept = train.filter((q) => q.mcap_usd! / q.tvl_usd <= model.peer_ratio_cap);
  const global = medianOf(kept.map((q) => q.mcap_usd! / q.tvl_usd)) ?? 0.25;
  const ratios = kept.filter((q) => (q.category ?? 'Other') === (p.category ?? 'Other')).map((q) => q.mcap_usd! / q.tvl_usd);
  let multiple: number;
  if (ratios.length >= model.min_peers) {
    const med = medianOf(ratios)!;
    multiple = (ratios.length * med + model.shrink_k * global) / (ratios.length + model.shrink_k);
  } else {
    multiple = global;
  }
  multiple = Math.min(1.5, Math.max(0.05, multiple));
  const size = Math.min(1.6, Math.max(0.4, (p.tvl_usd / 100_000_000) ** -0.2));
  const growth = 1 + (Math.min(model.growth_cap, Math.max(model.growth_floor, finite(p.change_7d, 0))) / 100) * model.growth_weight;
  return Math.max(1, p.tvl_usd * multiple * size * growth);
}

/**
 * The within-band Spearman of a split: for each TVL band with at least 5 test peers, the
 * Spearman of log predicted vs log actual inside that band alone, weighted by the band's test
 * size. A model that only gets the size order right scores near zero here.
 */
function withinBandSpearman(test: SnapshotProtocol[], predLog: number[], actualLog: number[]): number {
  let num = 0;
  let den = 0;
  for (const band of ['<$20M', '$20–100M', '$100M–1B', '$1B+']) {
    const idx = test.map((p, i) => (tvlBandOf(p.tvl_usd) === band ? i : -1)).filter((i) => i >= 0);
    if (idx.length < 5) continue;
    const sp = spearmanCorr(idx.map((i) => predLog[i]!), idx.map((i) => actualLog[i]!));
    num += sp * idx.length;
    den += idx.length;
  }
  return den === 0 ? 0 : round4(num / den);
}

export function validate(snapshot: Snapshot, model: ModelConstants = MODEL): Validation {
  const peers = valuePeers(snapshot, model);
  const bySlug = [...peers].sort((a, b) => (a.slug < b.slug ? -1 : 1));
  const byAge = [...peers].sort((a, b) => (ageDays(snapshot.as_of, a.listed_at) ?? 0) - (ageDays(snapshot.as_of, b.listed_at) ?? 0));
  const splits: { name: string; train: SnapshotProtocol[]; test: SnapshotProtocol[] }[] = [
    { name: 'odd/even by slug', train: bySlug.filter((_, i) => i % 2 === 0), test: bySlug.filter((_, i) => i % 2 === 1) },
    { name: 'older/newer by age', train: byAge.slice(0, Math.floor(byAge.length / 2)), test: byAge.slice(Math.floor(byAge.length / 2)) },
  ];
  const fullCategories = [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
  const meanOf = (v: number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
  const valueSplits: ValueSplitResult[] = splits.map((s) => {
    const fit = fitValue(snapshot, model, s.train, fullCategories);
    const radar4Errs = s.test.map((p) => {
      const { implied } = impliedValue(p, snapshot.as_of, fit, model);
      return Math.abs(Math.log(implied / p.mcap_usd!));
    });
    const medianErrs = s.test.map((p) => Math.abs(Math.log(predictMedianRatio(p, s.train, model) / p.mcap_usd!)));
    const flatMultiple = medianOf(s.train.map((p) => p.mcap_usd! / p.tvl_usd)) ?? 0.25;
    const flatErrs = s.test.map((p) => Math.abs(Math.log((p.tvl_usd * flatMultiple) / p.mcap_usd!)));
    const noiseErrs = (): number[] => {
      const rand = lcg(20261114);
      return s.test.map((p) => {
        let sum = 0;
        for (let d = 0; d < 20; d++) sum += Math.abs(Math.log(Math.max(1, p.tvl_usd * (0.05 + rand() * 1.45)) / p.mcap_usd!));
        return sum / 20;
      });
    };
    const noise = noiseErrs();
    return {
      name: s.name,
      train: s.train.length,
      test: s.test.length,
      radar4_mean: round3(meanOf(radar4Errs)),
      radar4_median: round3(medianOf(radar4Errs) ?? 0),
      median_mean: round3(meanOf(medianErrs)),
      median_median: round3(medianOf(medianErrs) ?? 0),
      flat_mean: round3(meanOf(flatErrs)),
      flat_median: round3(medianOf(flatErrs) ?? 0),
      noise_mean: round3(meanOf(noise)),
      noise_median: round3(medianOf(noise) ?? 0),
    };
  });
  // The fusion: the three signal models fitted on train, ranked on the test set only,
    // fused with the fixed W2 weights. Its Spearman is rank-based, so the fused percentile
    // (a positive affine rescale of the fused rank within this set) scores identically.
    // The per-split raw values are kept for the mean, so the mean is the mean of the
    // unrounded splits, as the sweep reported it.
    const fusedRaw: number[] = [];
    const fusedWithinRaw: number[] = [];
    const spearmanSplits: SpearmanSplitResult[] = splits.map((s) => {
      const fit = fitValue(snapshot, model, s.train, fullCategories);
      const radarPred = s.test.map((p) => Math.log(impliedValue(p, snapshot.as_of, fit, model).implied));
      const medianPred = s.test.map((p) => Math.log(predictMedianRatio(p, s.train, model)));
      const flatMultiple = medianOf(s.train.map((p) => p.mcap_usd! / p.tvl_usd)) ?? 0.25;
      const flatPred = s.test.map((p) => Math.log(p.tvl_usd * flatMultiple));
      const actual = s.test.map((p) => Math.log(p.mcap_usd!));
      const sig = fitSignalModels(snapshot, s.train, fullCategories, model);
      const fusedPct = fusionRanks(sig, s.test).fusedPct;
      const fusedSp = spearmanRaw(fusedPct, actual);
      const fusedWb = withinBandSpearman(s.test, fusedPct, actual);
      fusedRaw.push(fusedSp);
      fusedWithinRaw.push(fusedWb);
      return {
        name: s.name,
        test: s.test.length,
        radar_spearman: spearmanCorr(radarPred, actual),
        median_spearman: spearmanCorr(medianPred, actual),
        flat_spearman: spearmanCorr(flatPred, actual),
        fused_spearman: round4(fusedSp),
        within_band_spearman: withinBandSpearman(s.test, radarPred, actual),
        fused_within_band_spearman: round4(fusedWb),
      };
    });

  // Fresh confirmation: 20 random 50/50 splits (mulberry32, seeds 77000..77019), the same fixed
  // W2 weights re-fitted per split — no weight selection touches any test set. The mean is from
  // the unrounded per-split values, as the sweep reported it.
  const freshFused: number[] = [];
  const freshRadar: number[] = [];
  for (let t = 0; t < 20; t++) {
    const rng = mulberry32(77000 + t);
    const sh = shuffledCopy(peers, rng);
    const half = Math.floor(sh.length / 2);
    const train = sh.slice(0, half);
    const test = sh.slice(half);
    const sig = fitSignalModels(snapshot, train, fullCategories, model);
    const fp = fusionRanks(sig, test).fusedPct;
    const actual = test.map((p) => Math.log(p.mcap_usd!));
    freshFused.push(spearmanRaw(fp, actual));
    const fit = fitValue(snapshot, model, train, fullCategories);
    const radarPred = test.map((p) => Math.log(impliedValue(p, snapshot.as_of, fit, model).implied));
    freshRadar.push(spearmanRaw(radarPred, actual));
  }

  const aged = agedProtocols(snapshot);
  const trainAged = aged.filter((_, i) => i % 2 === 0);
  const testAged = aged.filter((_, i) => i % 2 === 1);
  const overall = trainAged.filter((a) => a.y === 1).length / Math.max(1, trainAged.length);
  const brier = (predict: (a: AgedProtocol) => number, test: AgedProtocol[]): number => {
    let sum = 0;
    for (const a of test) {
      const q = Math.min(0.999, Math.max(0.001, predict(a)));
      sum += (q - a.y) ** 2;
    }
    return round4(sum / Math.max(1, test.length));
  };
  const weibull = fitWeibull(trainAged);
  const { factors } = categoryFactors(trainAged, model.shrink_k);
  const logistic = fitOddsLogit(trainAged, model);
  const logisticReverse = fitOddsLogit(testAged, model);
  const fullWeibull = fitWeibull(aged);
  const overallAged = aged.reduce((n, a) => n + a.y, 0) / Math.max(1, aged.length);
  const flatLl = aged.reduce(
    (n, a) => n + (a.y === 1 ? Math.log(Math.max(0.001, overallAged)) : Math.log(Math.max(0.001, 1 - overallAged))),
    0,
  );
  const withAge = peers.filter((p) => ageDays(snapshot.as_of, p.listed_at) !== null);
  const logRatio = withAge.map((p) => Math.log(p.mcap_usd! / p.tvl_usd));
  const logTvl = withAge.map((p) => Math.log(p.tvl_usd));
  const ages = withAge.map((p) => ageDays(snapshot.as_of, p.listed_at)!);
  const growths = withAge.filter((p) => p.change_7d !== null).map((p) => p.change_7d!);
  const growthRatios = withAge.filter((p) => p.change_7d !== null).map((p) => Math.log(p.mcap_usd! / p.tvl_usd));
  const fullFit = fitValue(snapshot, model);
  return {
    value_splits: valueSplits,
    spearman_splits: spearmanSplits,
    spearman_mean: round4(meanOf(spearmanSplits.map((s) => s.radar_spearman))),
    fused_spearman_mean: round4(meanOf(fusedRaw)),
    within_band_mean: round4(meanOf(spearmanSplits.map((s) => s.within_band_spearman))),
    fused_within_band_mean: round4(meanOf(fusedWithinRaw)),
    fresh_fused_mean: round4(meanOf(freshFused)),
    fresh_radar_mean: round4(meanOf(freshRadar)),
    fresh_fused_wins: freshFused.filter((v, i) => v > freshRadar[i]!).length,
    odds_brier_flat: brier(() => overall, testAged),
    odds_brier_weibull: brier((a) => weibullF(a.t, weibull.alpha, weibull.lambda * (factors[a.category] ?? 1)), testAged),
    odds_brier_logistic: brier((a) => oddsCurveValue(a.p, a.t, logistic, model), testAged),
    odds_brier_logistic_reverse: brier((a) => oddsCurveValue(a.p, a.t, logisticReverse, model), trainAged),
    odds_loglik_gain: round2(fullWeibull.loglik - flatLl),
    growth_corr: round3(correlation(growths, growthRatios)),
    age_corr: round3(correlation(ages, logRatio)),
    size_corr: round3(correlation(logTvl, logRatio)),
    loglog_slope: fullFit.beta,
    value_r2: fullFit.r2,
  };
}

// ---------------------------------------------------------------- board membership
//
// DefiLlama's version-marker rule: a name ending in a release is a pool of another protocol.

/** DefiLlama's version-marker rule: a name ending in a release is a pool of another protocol. */
const VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;

/** Categories the watchlist rule keeps off the board: wrapped, staked or bridged products, and exchanges. */
const EXCLUDED_CATEGORIES = new Set(['CEX', 'Bridge', 'Canonical Bridge', 'Liquid Staking', 'Liquid Restaking', 'Restaked BTC']);

/** Exchange names the watchlist rule keeps off the board when a name begins with one. */
const EXCHANGE_PREFIXES = new Set(['binance', 'coinbase', 'bybit', 'kraken', 'bitget', 'okx', 'bitfinex', 'gemini']);

/** Whole words the watchlist rule keeps off the board when a name carries one. */
const WRAPPED_WORDS = new Set(['wrapped', 'staked', 'staking']);

/** Whether a protocol records no token at all. */
export function isPreToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd === null && p.gecko_id === null && p.symbol === null;
}

/**
 * Whether a protocol is one the board may rank: pre-token, and the watchlist's own rule applied
 * to every row, not only to the watchlist — no exchange, no bridge or staking product, no
 * versioned pool, no wrapped or staked name, no exchange-prefixed name.
 */
export function isRankable(p: SnapshotProtocol): boolean {
  if (!isPreToken(p)) return false;
  if (p.category !== null && EXCLUDED_CATEGORIES.has(p.category)) return false;
  if (VERSIONED.test(p.name)) return false;
  const words = p.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 0);
  if (words.some((w) => WRAPPED_WORDS.has(w))) return false;
  if (words.length > 0 && EXCHANGE_PREFIXES.has(words[0]!)) return false;
  return true;
}

/** Why a pre-token protocol is set aside from the board, or null when it may rank. */
export function exclusionReason(p: SnapshotProtocol): string | null {
  if (!isPreToken(p)) return 'records a token';
  if (p.category !== null && EXCLUDED_CATEGORIES.has(p.category)) return p.category;
  if (VERSIONED.test(p.name)) return 'versioned name';
  const words = p.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 0);
  if (words.some((w) => WRAPPED_WORDS.has(w))) return 'wrapped or staked name';
  if (words.length > 0 && EXCHANGE_PREFIXES.has(words[0]!)) return 'exchange name';
  return null;
}

/** The snapshot's protocol by slug. */
function bySlug(protocols: SnapshotProtocol[]): Map<string, SnapshotProtocol> {
  return new Map(protocols.map((p) => [p.slug, p]));
}

// ---------------------------------------------------------------- farm costs
//
// What one transaction costs, priced per action on the protocol's own chain — not a flat
// number per chain. Gas units are typical transaction sizes (a deposit is bigger than a
// vote, a bridge is the biggest); chains carry a gas price and a native-token price, the
// model's stated fee assumptions for November 2026, or a flat fee where the chain has no
// gas market (Solana, Bitcoin, the cheap Cosmos-style chains). A chain the table does not
// name takes the middle estimate, $0.30 an action, stated as such on the page. The same
// table prices the steps, the cost summary and the farm verdict, so the three never disagree.

/** Gas units per action class: a deposit is bigger than a vote, a bridge is the biggest. */
const GAS_UNITS: Record<string, number> = {
  transfer: 21_000,
  deposit: 150_000,
  swap: 120_000,
  vote: 80_000,
  bridge: 250_000,
  claim: 60_000,
  borrow: 180_000,
  mint: 130_000,
  stake: 100_000,
  trade: 140_000,
  spend: 100_000,
  generic: 120_000,
};

type ChainFee = { gwei: number; nativeUsd: number; dataUsd?: number } | { flat: number };

/** The fee schedule, by chain as the snapshot names it. */
const CHAIN_FEES: Record<string, ChainFee> = {
  ethereum: { gwei: 15, nativeUsd: 3400 },
  arbitrum: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  base: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  optimism: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  linea: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  scroll: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  blast: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  mantle: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  mode: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  zksync: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  'zksync era': { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  fraxtal: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  ink: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  'robinhood chain': { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
  binance: { gwei: 3, nativeUsd: 900 },
  polygon: { gwei: 30, nativeUsd: 0.25 },
  avalanche: { gwei: 25, nativeUsd: 20 },
  fantom: { gwei: 25, nativeUsd: 0.4 },
  celo: { gwei: 1, nativeUsd: 0.35 },
  xdai: { gwei: 1, nativeUsd: 1 },
  sonic: { gwei: 1, nativeUsd: 0.35 },
  berachain: { gwei: 1, nativeUsd: 3 },
  solana: { flat: 0.01 },
  bitcoin: { flat: 1.5 },
  tron: { flat: 0.5 },
  sui: { flat: 0.01 },
  aptos: { flat: 0.01 },
  sei: { flat: 0.01 },
  movement: { flat: 0.01 },
  near: { flat: 0.01 },
  ripple: { flat: 0.01 },
  stellar: { flat: 0.01 },
  algorand: { flat: 0.01 },
  'hyperliquid l1': { flat: 0.05 },
  monad: { flat: 0.01 },
  bittensor: { flat: 0.05 },
  flare: { flat: 0.05 },
  arc: { flat: 0.05 },
  plasma: { flat: 0.05 },
  provenance: { flat: 0.05 },
  rise: { flat: 0.05 },
  mezo: { flat: 0.05 },
  noble: { flat: 0.01 },
  pharos: { flat: 0.01 },
  bsquared: { flat: 0.05 },
};

/** The middle estimate for a chain the fee table does not name, per action. */
const UNKNOWN_CHAIN_FLAT = 0.3;

/** What one action of `action` costs on `chain`, in dollars, to the cent, at least a cent. */
export function actionCost(chain: string | null, action: string): number {
  const fee = CHAIN_FEES[(chain ?? '').toLowerCase()];
  let raw: number;
  if (fee === undefined) raw = UNKNOWN_CHAIN_FLAT;
  else if ('flat' in fee) raw = fee.flat;
  else raw = GAS_UNITS[action]! * fee.gwei * 1e-9 * fee.nativeUsd + (fee.dataUsd ?? 0);
  return Math.max(0.01, round2(raw));
}

/** A dollar amount as the steps carry it: always two decimals, so the page and the board agree. */
export function fmtMoney(v: number): string {
  return `$${v.toFixed(2)}`;
}

/** A step as one string: its action, then its cost and time, within the gate's 20..600 characters. */
export function stepText(step: FarmStep): string {
  let s = `${step.text} Cost: ${step.cost}. Time: ${step.time}.`;
  if (s.length > 600) s = `${s.slice(0, 596)}...`;
  if (s.length < 20) s = `${s} Hold the position and check the protocol's own page.`;
  return s;
}

/** The first chain a protocol names, or a neutral phrase. */
function chainOf(p: SnapshotProtocol): string {
  return p.chains.length > 0 ? p.chains[0]! : 'its main chain';
}

/** How much capital one farm position needs, from the protocol's own TVL. */
function capitalFor(p: SnapshotProtocol): number {
  if (p.tvl_usd >= 5_000_000_000) return 250;
  if (p.tvl_usd >= 1_000_000_000) return 150;
  if (p.tvl_usd >= 100_000_000) return 100;
  return 50;
}

/** How long to hold, from the protocol's age: younger protocols get a longer qualifying window. */
function holdDaysFor(age: number | null): number {
  if (age === null) return 30;
  if (age < 180) return 60;
  if (age < 365) return 45;
  return 30;
}

/** Whole weeks of the hold, at least one. */
export function holdWeeksFor(age: number | null): number {
  return Math.max(1, Math.ceil(holdDaysFor(age) / 7));
}

/** The setup action's class, by what the protocol is. */
function setupActionFor(p: SnapshotProtocol): string {
  const c = (p.category ?? '').toLowerCase();
  if (c.includes('bridge')) return 'bridge';
  if (c.includes('staking') || c.includes('restak')) return 'stake';
  if (c.includes('stable') || c.includes('rwa')) return 'mint';
  if (c.includes('chain')) return 'swap';
  if (c.includes('otc') || c.includes('marketplace')) return 'trade';
  if (c.includes('payment') || c.includes('card')) return 'spend';
  return 'deposit';
}

/** The weekly action's class, by what the protocol is. */
function weeklyActionFor(p: SnapshotProtocol): string {
  const c = (p.category ?? '').toLowerCase();
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) return 'borrow';
  if (c.includes('dex') || c.includes('yield') || c.includes('leveraged farm')) return 'swap';
  if (c.includes('perpetual') || c.includes('derivative')) return 'trade';
  if (c.includes('prediction')) return 'trade';
  if (c.includes('governance') || c.includes('incentive')) return 'vote';
  if (c.includes('curator') || c.includes('allocator')) return 'deposit';
  if (c.includes('rwa')) return 'mint';
  if (c.includes('basis')) return 'deposit';
  if (c.includes('farm')) return 'claim';
  if (c.includes('stable')) return 'swap';
  return 'generic';
}

/** The category's one action, in the words a farmer can follow. */
function actionFor(p: SnapshotProtocol, capital: number, chain: string): string {
  const c = (p.category ?? '').toLowerCase();
  const name = p.name;
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) return `Supply $${capital} of USDC to ${name} on ${chain} and keep the position open.`;
  if (c.includes('dex') || c.includes('yield') || c.includes('leveraged farm')) return `Provide $${capital} of liquidity to ${name}'s main pool on ${chain} and keep the position open.`;
  if (c.includes('bridge')) return `Bridge $${capital} of USDC to ${chain} through ${name} and use the bridged funds in its app.`;
  if (c.includes('staking') || c.includes('restak')) return `Stake $${capital} of the chain's staking asset through ${name} and keep the receipt.`;
  if (c.includes('perpetual') || c.includes('derivative')) return `Deposit $${capital} of USDC as margin on ${name} and open one small hedge.`;
  if (c.includes('prediction')) return `Fund $${capital} and place one market position on ${name}.`;
  if (c.includes('curator') || c.includes('allocator')) return `Deposit $${capital} into a ${name} vault on ${chain} and keep the shares.`;
  if (c.includes('stable')) return `Mint or deposit $${capital} of the stable asset through ${name} on ${chain}.`;
  if (c.includes('rwa')) return `Mint $${capital} of the protocol's yield asset on ${chain} and hold it.`;
  if (c.includes('insurance')) return `Buy $${capital} of cover from ${name} on ${chain} and keep the policy.`;
  if (c.includes('basis')) return `Deposit $${capital} of USDC into ${name}'s basis vault on ${chain} and hold the position.`;
  if (c.includes('farm')) return `Deposit $${capital} into ${name}'s farm on ${chain} and harvest weekly.`;
  if (c.includes('chain')) return `Use ${name} on ${chain} for one swap or transfer a week and keep the history.`;
  if (c.includes('otc') || c.includes('marketplace')) return `Place one small trade on ${name} and keep the order history.`;
  if (c.includes('payment') || c.includes('card')) return `Spend $${capital} through ${name} and keep the card or account active.`;
  if (c.includes('governance') || c.includes('incentive')) return `Deposit $${capital} and vote or claim incentives on ${name} each week.`;
  return `Deposit $${capital} of USDC into ${name} on ${chain} and keep the position open.`;
}

/** The one action a farmer repeats each week, by what the protocol is. */
function weeklyFor(p: SnapshotProtocol): string {
  const c = (p.category ?? '').toLowerCase();
  if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) return 'Borrow $10 against the deposit and repay it, so the position stays active.';
  if (c.includes('dex') || c.includes('yield') || c.includes('leveraged farm')) return 'Swap $10 of USDC in the main pool, so the wallet trades every week.';
  if (c.includes('perpetual') || c.includes('derivative')) return 'Open and close one small hedge, so the wallet trades every week.';
  if (c.includes('prediction')) return 'Place one small market position, so the wallet plays every week.';
  if (c.includes('governance') || c.includes('incentive')) return 'Vote on one proposal or claim the week\u2019s incentives.';
  if (c.includes('curator') || c.includes('allocator')) return 'Deposit $10 into the vault, so the position grows every week.';
  if (c.includes('rwa')) return 'Mint $10 more of the yield asset, so the position grows every week.';
  if (c.includes('basis')) return 'Deposit $10 of USDC into the basis vault, so the position grows every week.';
  if (c.includes('farm')) return 'Harvest the farm rewards and re-deposit them each week.';
  if (c.includes('stable')) return 'Move $10 through the stable asset, so the wallet stays active.';
  return 'Make one qualifying action each week, such as a deposit, a borrow, a swap or a vote.';
}

/**
 * A protocol's farm plan: seven steps, each an action with a cost and a time. The plan is derived
 * from the protocol's own record (category, chains, TVL, age), never from a hand-written list of
 * names. Each step's gas is priced for its own action on the protocol's first chain, so a vote
 * costs less than a bridge and an Ethereum week costs more than a Solana one. The seventh step is
 * the exit: what to do when the protocol records a token, and how to unwind without paying to claim.
 * radar-5: the hold step names the hold-until date (the snapshot's date plus the hold), so the plan
 * is a dated schedule; the page generates the same date from the same snapshot date.
 */
export function farmSteps(p: SnapshotProtocol, age: number | null, asOf?: string): FarmStep[] {
  const chain = chainOf(p);
  const first = p.chains.length > 0 ? p.chains[0]! : null;
  const transfer = actionCost(first, 'transfer');
  const setup = actionCost(first, setupActionFor(p));
  const weekly = actionCost(first, weeklyActionFor(p));
  const claim = actionCost(first, 'claim');
  const capital = capitalFor(p);
  const hold = holdDaysFor(age);
  const until = asOf === undefined ? null : holdUntil(asOf, hold);
  return [
    {
      text: `Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.`,
      cost: `about ${fmtMoney(transfer)} of gas for the first transaction`,
      time: '5 minutes',
    },
    {
      text: actionFor(p, capital, chain),
      cost: `$${capital} of capital and about ${fmtMoney(setup)} of gas`,
      time: '15 minutes to set up',
    },
    {
      text: weeklyFor(p),
      cost: `about ${fmtMoney(weekly)} of gas a week`,
      time: '10 minutes a week',
    },
    {
      text: until === null
        ? `Hold the position for at least ${hold} days so the activity is counted in more than one snapshot.`
        : `Hold the position for at least ${hold} days — until ${until} — so the activity is counted in more than one snapshot.`,
      cost: `the $${capital} stays in the position`,
      time: `${hold} days`,
    },
    {
      text: `Before you withdraw, open the protocol's own points or rewards page and claim only from the link it publishes.`,
      cost: 'no fee to check, and never pay to claim',
      time: '10 minutes',
    },
    {
      text: `If the protocol records a token, open its claim page from the protocol's own site, claim only the allocation your farm log supports, and unwind the position back to stablecoins.`,
      cost: `about ${fmtMoney(claim)} of gas to claim`,
      time: '20 minutes when the token records',
    },
    {
      text: `Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.`,
      cost: 'nothing but the log',
      time: '5 minutes',
    },
  ];
}

/** The whole plan's gas: the transfer, the setup action, one weekly action per hold week, and the claim. */
export function totalGasFor(p: SnapshotProtocol, age: number | null): number {
  const first = p.chains.length > 0 ? p.chains[0]! : null;
  const weeks = holdWeeksFor(age);
  return round2(actionCost(first, 'transfer') + actionCost(first, setupActionFor(p)) + actionCost(first, weeklyActionFor(p)) * weeks + actionCost(first, 'claim'));
}

/** The whole plan's hours of attention: setup, one weekly slot per hold week, claim and log. */
export function hoursFor(age: number | null): number {
  const weeks = holdWeeksFor(age);
  return round2((5 + 15 + 10 * weeks + 10 + 20 + 5) / 60);
}

/**
 * One protocol's farm verdict: the expected airdrop value at the reference farmer share,
 * against the plan's own gas, per hour of attention. The reference share (1 in 20,000 of
 * the token) is a scenario, stated on the page; the break-even share needs no assumption.
 */
export function farmVerdict(
  p: SnapshotProtocol,
  age: number | null,
  odds: number,
  implied: number,
  model: ModelConstants = MODEL,
): FarmVerdict {
  const gas = totalGasFor(p, age);
  const hours = hoursFor(age);
  const expected = round2(odds * implied * model.farm_share);
  const netPerHour = round2((expected - gas) / hours);
  const breakEven = odds * implied > 0 ? round4(gas / (odds * implied)) : 1;
  const verdict: FarmVerdict['verdict'] = netPerHour >= model.farm_threshold_usd_per_hour ? 'FARM' : netPerHour >= 0 ? 'WATCH' : 'SKIP';
  return { verdict, launch_odds_12m: odds, total_gas_usd: gas, hours, expected_usd: expected, net_per_hour_usd: netPerHour, break_even_share: breakEven };
}

// ---------------------------------------------------------------- the board

/** The protocols the board ranks, strongest first, with ranks 1..n. */
export function buildBoard(
  snapshot: Snapshot,
  model: ModelConstants = MODEL,
  valueFit?: ValueFit,
  odds?: OddsFit,
  fusion?: { models: SignalModels; cal: { a: number; b: number } },
): BoardRow[] {
  const fit = valueFit ?? fitValue(snapshot, model);
  const od = odds ?? fitOddsLogit(agedProtocols(snapshot), model);
  const medians = bandMedians(valuePeers(snapshot, model));
  const index = bySlug(snapshot.protocols);
  const chosen = new Map<string, SnapshotProtocol>();
  // The watchlist is the floor: every slug it names.
  for (const slug of snapshot.watchlist) {
    const p = index.get(slug);
    if (p !== undefined) chosen.set(slug, p);
  }
  // The early radar: every other pre-token protocol the watchlist's own rule would keep, above
  // the floor as well as below it. The starter's board missed the biggest of these entirely.
  for (const p of snapshot.protocols) {
    if (!chosen.has(p.slug) && isRankable(p)) chosen.set(p.slug, p);
  }
  // The fusion, fitted on all live peers: the board rows are ranked under each signal model,
  // fused with the fixed W2 weights, and the fused percentile is mapped to dollars by the
  // calibration. A board row has no token yet, so it reads no signal field: turnover and ATH
  // are imputed at the fitted train median, momentum at 0 — the same imputation validate()
  // uses. The radar-4 fit still supplies the row's alpha, beta and growth (the ATH leg reads
  // it), but the implied value — and the board's order — is the fusion's.
  const fu = fusion ?? (() => {
    const peers = valuePeers(snapshot, model);
    const cats = [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
    const models = fitSignalModels(snapshot, peers, cats, model);
    const peerPct = fusionRanks(models, peers).fusedPct;
    return { models, cal: fitFusionCalibration(peers, peerPct) };
  })();
  const rows = [...chosen.values()];
  const ranks = fusionRanks(fu.models, rows);

  const watchlist = new Set(snapshot.watchlist);
  const scored = rows.map((p, i) => {
    const { alpha, beta, growthPct, growthMult, age } = impliedValue(p, snapshot.as_of, fit, model);
    const fusedPct = ranks.fusedPct[i]!;
    const implied = fusedImplied(fusedPct, fu.cal);
    const launch = launchOdds(p, snapshot.as_of, od, model);
    const verdict = farmVerdict(p, age, launch, implied, model);
    return {
      p,
      implied,
      alpha,
      beta,
      growthPct,
      growthMult,
      valuePerTvl: round4(implied / p.tvl_usd),
      age,
      launch,
      verdict,
      fusedPct,
      turnRank: ranks.turn[i]!,
      athRank: ranks.ath[i]!,
      momRank: ranks.mom[i]!,
    };
  });
  scored.sort((a, b) => b.implied - a.implied || (a.p.slug < b.p.slug ? -1 : a.p.slug > b.p.slug ? 1 : 0));
  return scored.map((s, i) => ({
    rank: i + 1,
    slug: s.p.slug,
    name: s.p.name,
    category: s.p.category,
    chains: s.p.chains,
    tvl_usd: s.p.tvl_usd,
    change_7d: s.p.change_7d,
    mcap_usd: s.p.mcap_usd,
    listed_at: s.p.listed_at,
    gecko_id: s.p.gecko_id,
    symbol: s.p.symbol,
    token_status: 'pre-token',
    watchlist: watchlist.has(s.p.slug),
    age_days: s.age,
    implied_value_usd: s.implied,
    model: {
      alpha: round3(s.alpha),
      beta: round4(s.beta),
      growth_pct: s.growthPct,
      growth_multiplier: round4(s.growthMult),
      value_per_tvl: round4(s.valuePerTvl),
      age_days: s.age,
      fused_pct: round4(s.fusedPct),
      turn_rank: s.turnRank,
      ath_rank: s.athRank,
      mom_rank: s.momRank,
    },
    tvl_band: tvlBandOf(s.p.tvl_usd),
    band_ratio: round3(s.implied / Math.max(1, s.p.tvl_usd * bandMedianMultiple(s.p.tvl_usd, medians))),
    launch_odds_12m: s.launch,
    farm_verdict: s.verdict,
    farm_steps: farmSteps(s.p, s.age, snapshot.as_of).map(stepText),
  }));
}

/** The live-token protocols, by market cap, for the dashboard's Live token view. */
export function liveRows(snapshot: Snapshot): LiveRow[] {
  return snapshot.protocols
    .filter((p) => !isPreToken(p) && p.category !== 'CEX')
    .sort((a, b) => (b.mcap_usd ?? 0) - (a.mcap_usd ?? 0) || b.tvl_usd - a.tvl_usd)
    .slice(0, LIVE_ROWS)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      mcap_usd: p.mcap_usd,
      change_7d: p.change_7d,
    }));
}

/** The protocols that record a token but no market cap, by TVL, for their own tab: shown, never priced. */
export function recordedRows(snapshot: Snapshot): RecordedRow[] {
  return snapshot.protocols
    .filter((p) => !isPreToken(p) && (p.mcap_usd === null || p.mcap_usd <= 0))
    .sort((a, b) => b.tvl_usd - a.tvl_usd || (a.slug < b.slug ? -1 : 1))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      change_7d: p.change_7d,
      age_days: ageDays(snapshot.as_of, p.listed_at),
    }));
}

/**
 * The early signals, from the scored board alone: the five fastest risers (a TVL of at
 * least $10M and the steepest seven-day growth, capped at the model's own 100% so one
 * listing artefact cannot top the list), the five newest large protocols (listed under
 * 180 days ago, the largest TVL first), the five best farm values (the highest net
 * dollars per hour of attention, from the verdict model), and the five most likely to
 * launch (the highest next-year launch odds, then the highest implied value). The
 * thresholds are stated on the page, and no name is special-cased.
 */
export function earlySignals(board: BoardRow[]): EarlySignals {
  const pick = (r: BoardRow): EarlyPick => ({
    rank: r.rank,
    slug: r.slug,
    name: r.name,
    category: r.category,
    chains: r.chains,
    tvl_usd: r.tvl_usd,
    change_7d: r.change_7d,
    age_days: r.age_days,
    implied_value_usd: r.implied_value_usd,
    value_per_tvl: r.model.value_per_tvl,
    launch_odds_12m: r.launch_odds_12m,
    net_per_hour_usd: r.farm_verdict.net_per_hour_usd,
  });
  const cappedGrowth = (r: BoardRow): number => Math.min(r.change_7d ?? -Infinity, 100);
  const rising = board
    .filter((r) => r.tvl_usd >= 10_000_000 && r.change_7d !== null)
    .sort((a, b) => cappedGrowth(b) - cappedGrowth(a) || b.tvl_usd - a.tvl_usd)
    .slice(0, 5)
    .map(pick);
  const newLarge = board
    .filter((r) => r.age_days !== null && r.age_days < 180)
    .sort((a, b) => b.tvl_usd - a.tvl_usd)
    .slice(0, 5)
    .map(pick);
  const bestFarm = board
    .slice()
    .sort((a, b) => b.farm_verdict.net_per_hour_usd - a.farm_verdict.net_per_hour_usd || b.implied_value_usd - a.implied_value_usd)
    .slice(0, 5)
    .map(pick);
  const mostLikely = board
    .slice()
    .sort((a, b) => b.launch_odds_12m - a.launch_odds_12m || b.implied_value_usd - a.implied_value_usd)
    .slice(0, 5)
    .map(pick);
  return { rising, new_large: newLarge, best_farm: bestFarm, most_likely: mostLikely };
}

/**
 * The integrity strip: every protocol in the snapshot, accounted for. The board holds the
 * watchlist plus the early rows; the rest of the pre-token set is listed by the rule that
 * set it aside; the token-recorded set is split into those with a market cap (the live
 * view shows the top 24) and those that record a token without one (their own tab).
 */
export function integrityCounts(snapshot: Snapshot, board: BoardRow[]): Integrity {
  const boardSlugs = new Set(board.map((r) => r.slug));
  const watchlist = snapshot.watchlist.filter((s) => boardSlugs.has(s)).length;
  const excluded = new Map<string, number>();
  let tokenRecorded = 0;
  let withMcap = 0;
  let withoutMcap = 0;
  for (const p of snapshot.protocols) {
    if (boardSlugs.has(p.slug)) continue;
    if (!isPreToken(p)) {
      tokenRecorded += 1;
      if (p.mcap_usd !== null && p.mcap_usd > 0) withMcap += 1;
      else withoutMcap += 1;
      continue;
    }
    const reason = exclusionReason(p) ?? 'set aside';
    excluded.set(reason, (excluded.get(reason) ?? 0) + 1);
  }
  return {
    total: snapshot.protocols.length,
    board: board.length,
    watchlist,
    early: board.length - watchlist,
    token_recorded: tokenRecorded,
    with_mcap: withMcap,
    without_mcap: withoutMcap,
    excluded: [...excluded.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count),
  };
}

/** The median implied value per category on the board, for the detail view's peer comparison. */
export function categoryMedians(board: BoardRow[]): Record<string, number> {
  const byCategory = new Map<string, number[]>();
  for (const r of board) {
    const c = r.category ?? 'Other';
    const list = byCategory.get(c);
    if (list === undefined) byCategory.set(c, [r.implied_value_usd]);
    else list.push(r.implied_value_usd);
  }
  const out: Record<string, number> = {};
  for (const [c, values] of [...byCategory.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    out[c] = medianOf(values) ?? 0;
  }
  return out;
}

/** A board row's compact form for data.js, with the farm plan generated in the page. */
export function radarRow(row: BoardRow): RadarRow {
  return {
    rank: row.rank,
    slug: row.slug,
    name: row.name,
    category: row.category,
    chains: row.chains,
    tvl_usd: row.tvl_usd,
    change_7d: row.change_7d,
    mcap_usd: row.mcap_usd,
    listed_at: row.listed_at,
    age_days: row.age_days,
    watchlist: row.watchlist,
    implied_value_usd: row.implied_value_usd,
    alpha: row.model.alpha,
    growth_pct: row.model.growth_pct,
    growth_multiplier: row.model.growth_multiplier,
    value_per_tvl: row.model.value_per_tvl,
    fused_pct: row.model.fused_pct,
    turn_rank: row.model.turn_rank,
    ath_rank: row.model.ath_rank,
    mom_rank: row.model.mom_rank,
    tvl_band: row.tvl_band,
    band_ratio: row.band_ratio,
    launch_odds_12m: row.launch_odds_12m,
    verdict: row.farm_verdict.verdict,
    net_per_hour_usd: row.farm_verdict.net_per_hour_usd,
    break_even_share: row.farm_verdict.break_even_share,
  };
}

/** The snapshot's source line without any network address (the dashboard names no URL). */
export function cleanSource(source: string): string {
  const noUrl = source.replace(/https?:\/\/\S+/g, '').replace(/\s{2,}/g, ' ').trim();
  return noUrl.length > 0 ? noUrl : 'DefiLlama protocols API';
}

/** The token rate by tracking age, for the six biggest categories: the table the odds model reads from. */
export function ageTable(snapshot: Snapshot): AgeTableRow[] {
  const aged = agedProtocols(snapshot);
  const labels = ['<0.5y', '0.5–1y', '1–2y', '2–4y', '4y+'];
  const bucketOf = (t: number): number => (t < 0.5 ? 0 : t < 1 ? 1 : t < 2 ? 2 : t < 4 ? 3 : 4);
  const byCategory = new Map<string, AgedProtocol[]>();
  for (const a of aged) {
    const list = byCategory.get(a.category);
    if (list === undefined) byCategory.set(a.category, [a]);
    else list.push(a);
  }
  return [...byCategory.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 6)
    .map(([category, list]) => ({
      category,
      total: list.length,
      buckets: labels.map((label, i) => {
        const inBucket = list.filter((a) => bucketOf(a.t) === i);
        return { label, n: inBucket.length, rate: inBucket.length > 0 ? round3(inBucket.reduce((n, a) => n + a.y, 0) / inBucket.length) : null };
      }),
    }));
}

/** Everything the dashboard renders, from the snapshot. */
export function buildRadar(snapshot: Snapshot, model: ModelConstants = MODEL): { board: BoardRow[]; radar: RadarData } {
  const valueFit = fitValue(snapshot, model);
  const odds = fitOddsLogit(agedProtocols(snapshot), model);
  // The fusion, fitted once on all live peers: the board and the dashboard's fusion panel
  // share this one fit, so the calibration the page recomputes from is the board's own.
  const peers = valuePeers(snapshot, model);
  const fullCategories = [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
  const sigModels = fitSignalModels(snapshot, peers, fullCategories, model);
  const peerPct = fusionRanks(sigModels, peers).fusedPct;
  const cal = fitFusionCalibration(peers, peerPct);
  const fusion: FusionFit = {
    weights: { turn: FUSION_WEIGHTS.turn, ath: FUSION_WEIGHTS.ath, mom: FUSION_WEIGHTS.mom },
    cal_a: cal.a,
    cal_b: cal.b,
    cal_r2: cal.r2,
    gammas: {
      turn: round4(sigModels.gammas.turn),
      ath: round4(sigModels.gammas.ath),
      mom: round4(sigModels.gammas.mom),
    },
    peers_used: peers.length,
    signals_as_of: SIGNALS_AS_OF,
  };
  const board = buildBoard(snapshot, model, valueFit, odds, { models: sigModels, cal });
  const live = liveRows(snapshot);
  const recorded = recordedRows(snapshot);
  const early = earlySignals(board);
  const validation = validate(snapshot, model);
  const integrity = integrityCounts(snapshot, board);
  const earlyCount = board.filter((r) => !r.watchlist).length;
  const totalImplied = board.reduce((n, r) => n + r.implied_value_usd, 0);
  const top10Implied = board.slice(0, 10).reduce((n, r) => n + r.implied_value_usd, 0);
  const radar: RadarData = {
    as_of: snapshot.as_of,
    source: cleanSource(snapshot.source),
    floor_usd: snapshot.floor_usd,
    model,
    model_version: MODEL_VERSION,
    watchlist_size: snapshot.watchlist.length,
    board_size: board.length,
    early_size: earlyCount,
    live_size: live.length,
    recorded_size: recorded.length,
    total_implied_usd: totalImplied,
    top10_implied_usd: top10Implied,
    value_fit: valueFit,
    odds,
    fusion,
    validation,
    integrity,
    category_medians: categoryMedians(board),
    band_medians: bandMedians(valuePeers(snapshot, model)),
    age_table: ageTable(snapshot),
    rows: board.map(radarRow),
    live,
    recorded,
    early,
  };
  return { board, radar };
}

/** The snapshot out of a file's text, refused unless it is the shape the model scores. */
export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SnapshotError('snapshot.json is not JSON');
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new SnapshotError('snapshot.json is not a JSON object');
  const o = raw as Record<string, unknown>;
  if (typeof o.as_of !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.as_of)) throw new SnapshotError('snapshot.json has no as_of date');
  if (typeof o.source !== 'string') throw new SnapshotError('snapshot.json has no source');
  if (typeof o.floor_usd !== 'number' || !Number.isSafeInteger(o.floor_usd) || o.floor_usd <= 0) throw new SnapshotError('snapshot.json has no floor_usd');
  if (!Array.isArray(o.protocols)) throw new SnapshotError('snapshot.json has no protocols array');
  if (!Array.isArray(o.watchlist) || o.watchlist.some((s) => typeof s !== 'string')) throw new SnapshotError('snapshot.json has no watchlist of slugs');
  const protocols = o.protocols.map((v, i) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new SnapshotError(`snapshot.json's protocol ${i} is not an object`);
    const p = v as Record<string, unknown>;
    if (typeof p.slug !== 'string' || typeof p.name !== 'string' || typeof p.tvl_usd !== 'number' || !Number.isFinite(p.tvl_usd)) {
      throw new SnapshotError(`snapshot.json's protocol ${i} lacks a slug, a name or a TVL`);
    }
    return {
      slug: p.slug,
      name: p.name,
      category: typeof p.category === 'string' ? p.category : null,
      chains: Array.isArray(p.chains) ? p.chains.filter((c): c is string => typeof c === 'string') : [],
      tvl_usd: p.tvl_usd,
      change_7d: typeof p.change_7d === 'number' && Number.isFinite(p.change_7d) ? p.change_7d : null,
      mcap_usd: typeof p.mcap_usd === 'number' && Number.isFinite(p.mcap_usd) ? p.mcap_usd : null,
      listed_at: typeof p.listed_at === 'string' ? p.listed_at : null,
      gecko_id: typeof p.gecko_id === 'string' ? p.gecko_id : null,
      symbol: typeof p.symbol === 'string' ? p.symbol : null,
    };
  });
  return {
    as_of: o.as_of,
    source: o.source,
    floor_usd: o.floor_usd,
    protocols,
    watchlist: o.watchlist as string[],
  };
}

/** Why a board is not one the gate will take, or null: coverage, ranks, order, one shared implied value, and farm steps. */
export function boardIssue(board: BoardRow[], snapshot: Snapshot): string | null {
  const slugs = new Set(board.map((r) => r.slug));
  const missing = snapshot.watchlist.filter((s) => !slugs.has(s));
  if (missing.length > 0) return `the board misses ${missing.length} watchlist slug${missing.length === 1 ? '' : 's'}: ${missing.slice(0, 5).join(', ')}`;
  const ranks = board.map((r) => r.rank).sort((a, b) => a - b);
  for (let i = 0; i < ranks.length; i++) if (ranks[i] !== i + 1) return `rank ${i + 1} is ${ranks[i]}`;
  for (let i = 1; i < board.length; i++) if (board[i]!.implied_value_usd > board[i - 1]!.implied_value_usd) return `row ${i + 1} outranks row ${i} on implied value`;
  if (board.length >= 2 && board[0]!.implied_value_usd === board[board.length - 1]!.implied_value_usd) {
    return `all ${board.length} rows share the same implied value $${board[0]!.implied_value_usd}: a board that ranks nothing by value is not a ranking`;
  }
  for (const r of board) {
    const steps = r.farm_steps;
    if (steps.length < 3 || steps.length > 12) return `${r.slug} has ${steps.length} farm steps`;
    for (const s of steps) if (s.length < 20 || s.length > 600) return `${r.slug} has a farm step of ${s.length} characters`;
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0) return `${r.slug} has implied value ${r.implied_value_usd}`;
  }
  return null;
}

/** A compact data.js: the dashboard's whole dataset as one script, no fetch and no network. */
export function dataScript(radar: RadarData): string {
  return `window.RADAR=${JSON.stringify(radar)};\n`;
}
