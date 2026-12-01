// The token radar's model (radar-3): one snapshot of the protocol universe in, one ranked board out.
//
// The board covers every slug in the snapshot's watchlist (the floor, never a ceiling) and every
// other pre-token protocol the watchlist's own rule would keep: the early rows the radar exists to
// find, above the floor as well as below it. A protocol is pre-token when its index entry records
// no token (no market cap, no CoinGecko id, no symbol) and it is not a wrapped, staked or bridged
// product of a protocol whose token already trades, not a versioned pool and not an exchange. The
// snapshot's live-token protocols are kept apart and shown as the market's own values, never mixed
// into the ranked board — but they calibrate it.
//
// Implied value follows only from the snapshot's own figures:
//
//   multiple   = the category's market multiple, calibrated from live-token peers
//   sizeAdj    = clamp((tvl_usd / 100,000,000) ^ -0.2, 0.4, 1.6)
//   growth     = clamp(change_7d, -50, 100) per cent
//   growthMult = 1 + (growth / 100) x GROWTH_WEIGHT
//   implied    = max(1, round(tvl_usd x multiple x sizeAdj x growthMult))
//
// The multiple is the model's whole point, and it is not a magic constant. The live protocols
// record both a TVL and a market cap, so for each category the market itself says what a unit of
// TVL is worth: the median mcap/TVL of that category's live protocols. A category with fewer
// than three live peers borrows the market-wide median instead, and a category median is shrunk
// toward the market median (weight 8) so one peer never sets a price. Peers whose ratio exceeds
// 10x are dropped: a tiny TVL with a large market cap is a listing artefact, not a valuation.
// The result is clamped to 0.05..1.5.
//
// Two terms changed in radar-3, because the snapshot's own record says so, and the dashboard
// shows the tests that decided them:
//
//   * Size. The market pays less per TVL dollar as TVL grows: among the 113 live peers the
//     correlation of log TVL with log(mcap/TVL) is -0.49, and log(mcap) grows with log(TVL)
//     to the power 0.51, not 1. So the multiple shrinks with size, (TVL / $100M) ^ -0.2,
//     clamped to 0.4..1.6. The fitted power is 0.51; the model uses 0.2, shrunk toward the
//     flat multiple, so one fitted number never overturns the board. On two held-out splits
//     the size term cuts the median prediction error on live peers' market caps.
//   * Age. Age does NOT move the multiple: the correlation of age with log(mcap/TVL) is
//     -0.04, and a maturity multiplier that rises with age fails both held-out splits, so
//     radar-3 drops it from the value term. Age moves the LAUNCH ODDS instead, where the
//     peers' record shows the effect: a Weibull fit to which protocols record a token, by
//     age, has a shape below 1, so the next-year launch hazard falls as a protocol ages
//     without launching. The odds model is fitted from the snapshot at run time, and the
//     dashboard shows its held-out Brier score against a flat launch rate.
//
// Launch odds: P(a pre-token protocol records a token within the next 12 months), from the
// peers' record. A Weibull survival curve F(t) = 1 - exp(-lambda x t^alpha) is fitted by grid
// search to the snapshot's own protocols (has-token or not, by tracking age); the next-year
// hazard [F(a+1) - F(a)] / [1 - F(a)] is then scaled by the protocol's category factor —
// the category's token rate, shrunk toward the overall rate with weight 8 — and clamped to
// 1%..90%. Age here is days since DefiLlama began tracking the protocol, the best record of
// how long it has run with no token; a launch is never predicted, only priced.
//
// Farm verdicts: each row carries what farming it nets per hour of attention. The expected
// value is launch odds x implied value x a reference farmer share of 1 in 20,000 of the
// token (0.005%), stated on the page; the cost is the gas of the plan's own steps, priced
// per action on the protocol's own chain (see actionCost); the hours are the plan's own
// setup and weekly time. Net per hour = (expected - gas) / hours. The verdict is FARM at
// $100 an hour or more, WATCH at $0 or more, SKIP below $0. The break-even share — the
// farmer's share of the token at which the plan exactly pays for its gas — is shown too:
// it needs no assumption at all.
//
// No protocol name is ever special-cased: the same functions score every row, and the
// dashboard shows the calibration table, the held-out tests and the integrity strip it was
// scored with.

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
  size_beta: number;
  size_ref_usd: number;
  size_floor: number;
  size_cap: number;
  unknown_age_days: number;
  shrink_k: number;
  min_peers: number;
  peer_ratio_cap: number;
  multiple_floor: number;
  multiple_cap: number;
  farm_share: number;
  farm_threshold_usd_per_hour: number;
}

export const MODEL: ModelConstants = {
  growth_weight: 0.4,
  growth_floor: -50,
  growth_cap: 100,
  size_beta: 0.2,
  size_ref_usd: 100_000_000,
  size_floor: 0.4,
  size_cap: 1.6,
  unknown_age_days: 365,
  shrink_k: 8,
  min_peers: 3,
  peer_ratio_cap: 10,
  multiple_floor: 0.05,
  multiple_cap: 1.5,
  farm_share: 0.00005,
  farm_threshold_usd_per_hour: 100,
};

/** The model's version label: the dashboard names it and the rules quote it. */
export const MODEL_VERSION = 'radar-3';

/** How many live-token protocols the Live token view carries, by market cap. */
export const LIVE_ROWS = 24;

/** One row of the calibration table the dashboard shows. */
export interface CalibrationRow {
  category: string;
  peers: number;
  median: number | null;
  multiple: number;
  source: 'category' | 'market';
}

/** The calibration: the market-wide multiple and one row per ranked category. */
export interface Calibration {
  global_multiple: number;
  peers_used: number;
  peers_dropped: number;
  rows: CalibrationRow[];
}

/** The launch-odds fit, from the snapshot's own protocols: a Weibull survival curve. */
export interface OddsFit {
  alpha: number;
  lambda: number;
  overall_rate: number;
  loglik_gain_vs_flat: number;
  factors: Record<string, number>;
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
    multiple: number;
    growth_pct: number;
    growth_multiplier: number;
    size_multiplier: number;
    age_days: number | null;
  };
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
  multiple: number;
  growth_multiplier: number;
  size_multiplier: number;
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
  multiple: number;
  size_multiplier: number;
  launch_odds_12m: number;
  net_per_hour_usd: number;
}

/** The early signals: the fastest risers, the newest large protocols, and the best farm value. */
export interface EarlySignals {
  rising: EarlyPick[];
  new_large: EarlyPick[];
  best_farm: EarlyPick[];
}

/** One held-out split's result for the value model: mean and median absolute log error on live peers. */
export interface ValueSplitResult {
  name: string;
  train: number;
  test: number;
  fitted_mean: number;
  flat_mean: number;
  noise_mean: number;
  fitted_median: number;
  flat_median: number;
  noise_median: number;
}

/** The held-out tests the dashboard shows: value prediction and launch odds. */
export interface Validation {
  value_splits: ValueSplitResult[];
  odds_brier_flat: number;
  odds_brier_age: number;
  odds_brier_age_category: number;
  odds_loglik_gain: number;
  growth_corr: number;
  age_corr: number;
  size_corr: number;
  loglog_slope: number;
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
  total_implied_usd: number;
  top10_implied_usd: number;
  calibration: Calibration;
  odds: OddsFit;
  validation: Validation;
  integrity: Integrity;
  rows: RadarRow[];
  live: LiveRow[];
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

/** A deterministic pseudo-random stream in [0, 1): the noise control's multiples. */
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The market multiple per category, calibrated from the snapshot's live-token protocols.
 * Peers are live protocols with a market cap and a TVL, outside CEX (exchange tokens are
 * equity-like and their ratios are wild); a peer above `peer_ratio_cap` is dropped as a listing
 * artefact. A category keeps its own median only with at least `min_peers` peers, shrunk toward
 * the market median; otherwise it borrows the market median. The result is clamped.
 */
export function calibrate(snapshot: Snapshot, model: ModelConstants = MODEL, categoriesOverride?: string[]): Calibration {
  const peers = snapshot.protocols.filter(
    (p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0 && p.category !== 'CEX',
  );
  const kept = peers.filter((p) => p.mcap_usd! / p.tvl_usd <= model.peer_ratio_cap);
  const global = medianOf(kept.map((p) => p.mcap_usd! / p.tvl_usd)) ?? 0.25;
  const byCategory = new Map<string, number[]>();
  for (const p of kept) {
    const c = p.category ?? 'Other';
    const list = byCategory.get(c);
    if (list === undefined) byCategory.set(c, [p.mcap_usd! / p.tvl_usd]);
    else list.push(p.mcap_usd! / p.tvl_usd);
  }
  const categories = categoriesOverride ?? [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
  const rows: CalibrationRow[] = categories.map((c) => {
    const ratios = byCategory.get(c) ?? [];
    if (ratios.length >= model.min_peers) {
      const med = medianOf(ratios)!;
      const shrunk = (ratios.length * med + model.shrink_k * global) / (ratios.length + model.shrink_k);
      return { category: c, peers: ratios.length, median: round3(med), multiple: round3(clamp(shrunk)), source: 'category' as const };
    }
    return { category: c, peers: ratios.length, median: ratios.length > 0 ? round3(medianOf(ratios)!) : null, multiple: round3(clamp(global)), source: 'market' as const };
  });
  return { global_multiple: round3(global), peers_used: kept.length, peers_dropped: peers.length - kept.length, rows };

  function clamp(m: number): number {
    return Math.min(model.multiple_cap, Math.max(model.multiple_floor, m));
  }
}

/** The multiple one category gets under a calibration. */
export function multipleFor(category: string | null, calibration: Calibration): number {
  const row = calibration.rows.find((r) => r.category === (category ?? 'Other'));
  return row === undefined ? calibration.global_multiple : row.multiple;
}

/** The size adjustment: the market pays less per TVL dollar as TVL grows, clamped. */
export function sizeMultiplier(tvlUsd: number, model: ModelConstants = MODEL): number {
  const raw = (tvlUsd / model.size_ref_usd) ** -model.size_beta;
  return round4(Math.min(model.size_cap, Math.max(model.size_floor, raw)));
}

/** The three factors and the implied value one protocol gets under `model`. */
export function impliedValue(
  protocol: SnapshotProtocol,
  asOf: string,
  calibration: Calibration,
  model: ModelConstants,
): { implied: number; multiple: number; growthPct: number; growthMult: number; sizeMult: number; age: number | null } {
  const age = ageDays(asOf, protocol.listed_at);
  const rawGrowth = finite(protocol.change_7d, 0);
  const growthPct = Math.min(model.growth_cap, Math.max(model.growth_floor, rawGrowth));
  const growthMult = round4(1 + (growthPct / 100) * model.growth_weight);
  const multiple = multipleFor(protocol.category, calibration);
  const sizeMult = sizeMultiplier(protocol.tvl_usd, model);
  // The implied value is computed from the same rounded factors the board and the page
  // carry, so the page's recomputation is the board's number to the dollar.
  const implied = Math.max(1, Math.round(protocol.tvl_usd * multiple * sizeMult * growthMult));
  return { implied, multiple, growthPct, growthMult, sizeMult, age };
}

/** Whether a protocol records a token at all: a market cap, a CoinGecko id or a symbol. */
export function hasToken(p: SnapshotProtocol): boolean {
  return p.mcap_usd !== null || p.gecko_id !== null || p.symbol !== null;
}

/** The Weibull survival curve: the share of protocols that record a token by tracking age t (years). */
function weibullF(tYears: number, alpha: number, lambda: number): number {
  return 1 - Math.exp(-lambda * Math.max(tYears, 0) ** alpha);
}

/** The log-likelihood of a Weibull fit over protocols with a tracking age. */
function weibullLoglik(aged: { t: number; y: number }[], alpha: number, lambda: number): number {
  let ll = 0;
  for (const { t, y } of aged) {
    const q = Math.min(0.999, Math.max(0.001, weibullF(t, alpha, lambda)));
    ll += y === 1 ? Math.log(q) : Math.log(1 - q);
  }
  return ll;
}

/**
 * The launch-odds fit, from the snapshot's own protocols: a Weibull survival curve over
 * tracking age (grid search over shape and scale, deterministic), and one factor per
 * category — the category's token rate, shrunk toward the overall rate with weight 8,
 * as a multiplier on the curve's scale. Also the log-likelihood gain over a flat rate.
 */
export function fitOdds(snapshot: Snapshot, model: ModelConstants = MODEL): OddsFit {
  const aged = snapshot.protocols
    .filter((p) => ageDays(snapshot.as_of, p.listed_at) !== null)
    .map((p) => ({ t: ageDays(snapshot.as_of, p.listed_at)! / 365, y: hasToken(p) ? 1 : 0, category: p.category ?? 'Other' }));
  let best = { ll: -Infinity, alpha: 0.55, lambda: 0.55 };
  for (const alpha of [0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 0.8, 0.9, 1.0]) {
    for (let li = 5; li <= 80; li++) {
      const lambda = li / 100;
      const ll = weibullLoglik(aged, alpha, lambda);
      if (ll > best.ll) best = { ll, alpha, lambda };
    }
  }
  const overall = aged.length > 0 ? aged.reduce((n, a) => n + a.y, 0) / aged.length : 0;
  const flatLl = aged.reduce((n, a) => n + (a.y === 1 ? Math.log(Math.max(0.001, overall)) : Math.log(Math.max(0.001, 1 - overall))), 0);
  const byCategory = new Map<string, { n: number; y: number }>();
  for (const a of aged) {
    const e = byCategory.get(a.category) ?? { n: 0, y: 0 };
    e.n += 1;
    e.y += a.y;
    byCategory.set(a.category, e);
  }
  const factors: Record<string, number> = {};
  for (const [c, e] of byCategory) {
    const shrunk = (e.y + model.shrink_k * overall) / (e.n + model.shrink_k);
    factors[c] = round3(shrunk / overall);
  }
  return {
    alpha: best.alpha,
    lambda: round2(best.lambda),
    overall_rate: round3(overall),
    loglik_gain_vs_flat: round2(best.ll - flatLl),
    factors,
  };
}

/**
 * One protocol's chance of recording a token within the next 12 months: the Weibull
 * next-year hazard at its tracking age, scaled by its category's factor, clamped to 1%..90%.
 * A protocol with no listed date is read at the model's unknown age. The hazard falls with
 * age because the fitted shape is below 1: a protocol that has run years with no token is
 * less likely to record one next year than a fresh one.
 */
export function launchOdds(protocol: SnapshotProtocol, asOf: string, odds: OddsFit, model: ModelConstants = MODEL): number {
  const age = ageDays(asOf, protocol.listed_at);
  const years = (age ?? model.unknown_age_days) / 365;
  const factor = odds.factors[protocol.category ?? 'Other'] ?? 1;
  const lambda = odds.lambda * factor;
  const f0 = weibullF(years, odds.alpha, lambda);
  const f1 = weibullF(years + 1, odds.alpha, lambda);
  const hazard = (f1 - f0) / (1 - f0);
  return round4(Math.min(0.9, Math.max(0.01, hazard)));
}

/** The live-token peers the value tests predict: a market cap, a TVL, outside CEX, ratio at most 10x. */
function valuePeers(snapshot: Snapshot, model: ModelConstants = MODEL): SnapshotProtocol[] {
  return snapshot.protocols.filter(
    (p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0 && p.category !== 'CEX' && p.mcap_usd / p.tvl_usd <= model.peer_ratio_cap,
  );
}

/** Predict one peer's market cap under a calibration: the fitted model, a flat multiple, or a noise multiple. */
function predictPeer(
  p: SnapshotProtocol,
  mode: 'fitted' | 'flat' | 'noise',
  calibration: Calibration,
  noiseMultiple: number,
  model: ModelConstants,
): number {
  const multiple = mode === 'fitted' ? multipleFor(p.category, calibration) : mode === 'flat' ? calibration.global_multiple : noiseMultiple;
  const size = mode === 'fitted' ? sizeMultiplier(p.tvl_usd, model) : 1;
  const growth = mode === 'fitted' ? round4(1 + (Math.min(model.growth_cap, Math.max(model.growth_floor, finite(p.change_7d, 0))) / 100) * model.growth_weight) : 1;
  return Math.max(1, p.tvl_usd * multiple * size * growth);
}

/**
 * The held-out tests, computed from the snapshot at run time. The value test fits the
 * calibration on one half of the live peers and predicts the other half's market caps, on
 * two splits (odd/even by slug, older/newer by tracking age), for the fitted model, a flat
 * global multiple, and a noise control of random multiples. The odds test fits the Weibull
 * curve and the category factors on one half of the aged protocols and scores the other
 * half's token record with the Brier score, for a flat rate, age alone, and age with
 * category. Both tests are the dashboard's evidence that each term earns its place.
 */
export function validate(snapshot: Snapshot, model: ModelConstants = MODEL): Validation {
  const peers = valuePeers(snapshot, model);
  const bySlug = [...peers].sort((a, b) => (a.slug < b.slug ? -1 : 1));
  const byAge = [...peers].sort((a, b) => (ageDays(snapshot.as_of, a.listed_at) ?? 0) - (ageDays(snapshot.as_of, b.listed_at) ?? 0));
  const splits: { name: string; train: SnapshotProtocol[]; test: SnapshotProtocol[] }[] = [
    { name: 'odd/even by slug', train: bySlug.filter((_, i) => i % 2 === 0), test: bySlug.filter((_, i) => i % 2 === 1) },
    { name: 'older/newer by age', train: byAge.slice(0, Math.floor(byAge.length / 2)), test: byAge.slice(Math.floor(byAge.length / 2)) },
  ];
  const valueSplits: ValueSplitResult[] = splits.map((s) => {
    const fullCategories = [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
    const trainSnap: Snapshot = { ...snapshot, protocols: s.train };
    const cal = calibrate(trainSnap, model, fullCategories);
    const meanOf = (v: number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
    const errs = (mode: 'fitted' | 'flat'): number[] =>
      s.test.map((p) => Math.abs(Math.log(predictPeer(p, mode, cal, 1, model) / p.mcap_usd!)));
    // The noise control draws 20 random multiples per peer and averages, so one lucky
    // draw cannot flatter it: the control's error is its mean over the draws.
    const noiseErrs = (): number[] => {
      const rand = lcg(20261114);
      return s.test.map((p) => {
        let sum = 0;
        for (let d = 0; d < 20; d++) sum += Math.abs(Math.log(predictPeer(p, 'noise', cal, 0.05 + rand() * 1.45, model) / p.mcap_usd!));
        return sum / 20;
      });
    };
    const fitted = errs('fitted');
    const flat = errs('flat');
    const noise = noiseErrs();
    return {
      name: s.name,
      train: s.train.length,
      test: s.test.length,
      fitted_mean: round3(meanOf(fitted)),
      flat_mean: round3(meanOf(flat)),
      noise_mean: round3(meanOf(noise)),
      fitted_median: round3(medianOf(fitted) ?? 0),
      flat_median: round3(medianOf(flat) ?? 0),
      noise_median: round3(medianOf(noise) ?? 0),
    };
  });
  const aged = snapshot.protocols
    .filter((p) => ageDays(snapshot.as_of, p.listed_at) !== null)
    .sort((a, b) => (a.slug < b.slug ? -1 : 1));
  const trainAged = aged.filter((_, i) => i % 2 === 0);
  const testAged = aged.filter((_, i) => i % 2 === 1);
  const trainSnap: Snapshot = { ...snapshot, protocols: trainAged };
  const fit = fitOdds(trainSnap, model);
  const overall = trainAged.filter(hasToken).length / Math.max(1, trainAged.length);
  const brier = (mode: 'flat' | 'age' | 'both'): number => {
    let sum = 0;
    for (const p of testAged) {
      const y = hasToken(p) ? 1 : 0;
      const years = ageDays(snapshot.as_of, p.listed_at)! / 365;
      let q: number;
      if (mode === 'flat') q = overall;
      else {
        const factor = mode === 'both' ? fit.factors[p.category ?? 'Other'] ?? 1 : 1;
        q = weibullF(years, fit.alpha, fit.lambda * factor);
      }
      q = Math.min(0.999, Math.max(0.001, q));
      sum += (q - y) ** 2;
    }
    return round4(sum / Math.max(1, testAged.length));
  };
  const fullFit = fitOdds(snapshot, model);
  const withAge = peers.filter((p) => ageDays(snapshot.as_of, p.listed_at) !== null);
  const logRatio = withAge.map((p) => Math.log(p.mcap_usd! / p.tvl_usd));
  const logTvl = withAge.map((p) => Math.log(p.tvl_usd));
  const ages = withAge.map((p) => ageDays(snapshot.as_of, p.listed_at)!);
  const growths = withAge.filter((p) => p.change_7d !== null).map((p) => p.change_7d!);
  const growthRatios = withAge.filter((p) => p.change_7d !== null).map((p) => Math.log(p.mcap_usd! / p.tvl_usd));
  const xs = logTvl;
  const ys = peers.filter((p) => ageDays(snapshot.as_of, p.listed_at) !== null).map((p) => Math.log(p.mcap_usd!));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const slope = xs.reduce((n, x, i) => n + (x - mx) * (ys[i]! - my), 0) / xs.reduce((n, x) => n + (x - mx) ** 2, 0);
  return {
    value_splits: valueSplits,
    odds_brier_flat: brier('flat'),
    odds_brier_age: brier('age'),
    odds_brier_age_category: brier('both'),
    odds_loglik_gain: fullFit.loglik_gain_vs_flat,
    growth_corr: round3(correlation(growths, growthRatios)),
    age_corr: round3(correlation(ages, logRatio)),
    size_corr: round3(correlation(logTvl, logRatio)),
    loglog_slope: round3(slope),
  };
}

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

/** The headline sentence's figures: how many watchlist slugs, how many rows, how many live protocols. */
export interface BoardSummary {
  watchlist_size: number;
  board_size: number;
  early_size: number;
  live_size: number;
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
 * A protocol's farm plan: six steps, each an action with a cost and a time. The plan is derived from
 * the protocol's own record (category, chains, TVL, age), never from a hand-written list of names.
 * Each step's gas is priced for its own action on the protocol's first chain, so a vote costs
 * less than a bridge and an Ethereum week costs more than a Solana one.
 */
export function farmSteps(p: SnapshotProtocol, age: number | null): FarmStep[] {
  const chain = chainOf(p);
  const first = p.chains.length > 0 ? p.chains[0]! : null;
  const transfer = actionCost(first, 'transfer');
  const setup = actionCost(first, setupActionFor(p));
  const weekly = actionCost(first, weeklyActionFor(p));
  const capital = capitalFor(p);
  const hold = holdDaysFor(age);
  const action = actionFor(p, capital, chain);
  return [
    {
      text: `Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.`,
      cost: `about ${fmtMoney(transfer)} of gas for the first transaction`,
      time: '5 minutes',
    },
    {
      text: action,
      cost: `$${capital} of capital and about ${fmtMoney(setup)} of gas`,
      time: '15 minutes to set up',
    },
    {
      text: weeklyFor(p),
      cost: `about ${fmtMoney(weekly)} of gas a week`,
      time: '10 minutes a week',
    },
    {
      text: `Hold the position for at least ${hold} days so the activity is counted in more than one snapshot.`,
      cost: `the $${capital} stays in the position`,
      time: `${hold} days`,
    },
    {
      text: `Before you withdraw, open the protocol's own points or rewards page and claim only from the link it publishes.`,
      cost: 'no fee to check, and never pay to claim',
      time: '10 minutes',
    },
    {
      text: `Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.`,
      cost: 'nothing but the log',
      time: '5 minutes',
    },
  ];
}

/** The whole plan's gas: the transfer, the setup action, and one weekly action per hold week. */
export function totalGasFor(p: SnapshotProtocol, age: number | null): number {
  const first = p.chains.length > 0 ? p.chains[0]! : null;
  const weeks = holdWeeksFor(age);
  return round2(actionCost(first, 'transfer') + actionCost(first, setupActionFor(p)) + actionCost(first, weeklyActionFor(p)) * weeks);
}

/** The whole plan's hours of attention: setup, one weekly slot per hold week, claim and log. */
export function hoursFor(age: number | null): number {
  const weeks = holdWeeksFor(age);
  return round2((5 + 15 + 10 * weeks + 10 + 5) / 60);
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

/** The protocols the board ranks, strongest first, with ranks 1..n. */
export function buildBoard(
  snapshot: Snapshot,
  model: ModelConstants = MODEL,
  calibration?: Calibration,
  odds?: OddsFit,
): BoardRow[] {
  const cal = calibration ?? calibrate(snapshot, model);
  const od = odds ?? fitOdds(snapshot, model);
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

  const watchlist = new Set(snapshot.watchlist);
  const scored = [...chosen.values()].map((p) => {
    const { implied, multiple, growthPct, growthMult, sizeMult, age } = impliedValue(p, snapshot.as_of, cal, model);
    const launch = launchOdds(p, snapshot.as_of, od, model);
    const verdict = farmVerdict(p, age, launch, implied, model);
    return { p, implied, multiple, growthPct, growthMult, sizeMult, age, launch, verdict };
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
      multiple: round3(s.multiple),
      growth_pct: s.growthPct,
      growth_multiplier: round4(s.growthMult),
      size_multiplier: round4(s.sizeMult),
      age_days: s.age,
    },
    launch_odds_12m: s.launch,
    farm_verdict: s.verdict,
    farm_steps: farmSteps(s.p, s.age).map(stepText),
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

/**
 * The early signals, from the scored board alone: the five fastest risers (a TVL of at
 * least $10M and the steepest seven-day growth, capped at the model's own 100% so one
 * listing artefact cannot top the list), the five newest large protocols (listed under
 * 180 days ago, the largest TVL first), and the five best farm values (the highest net
 * dollars per hour of attention, from the verdict model). The thresholds are stated on
 * the page, and no name is special-cased.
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
    multiple: r.model.multiple,
    size_multiplier: r.model.size_multiplier,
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
  return { rising, new_large: newLarge, best_farm: bestFarm };
}

/**
 * The integrity strip: every protocol in the snapshot, accounted for. The board holds the
 * watchlist plus the early rows; the rest of the pre-token set is listed by the rule that
 * set it aside; the token-recorded set is split into those with a market cap (the live
 * view shows the top 24) and those that record a token without one.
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
    multiple: row.model.multiple,
    growth_multiplier: row.model.growth_multiplier,
    size_multiplier: row.model.size_multiplier,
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

/** Everything the dashboard renders, from the snapshot. */
export function buildRadar(snapshot: Snapshot, model: ModelConstants = MODEL): { board: BoardRow[]; radar: RadarData } {
  const calibration = calibrate(snapshot, model);
  const odds = fitOdds(snapshot, model);
  const board = buildBoard(snapshot, model, calibration, odds);
  const live = liveRows(snapshot);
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
    total_implied_usd: totalImplied,
    top10_implied_usd: top10Implied,
    calibration,
    odds,
    validation,
    integrity,
    rows: board.map(radarRow),
    live,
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
