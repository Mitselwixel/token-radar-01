// The token radar's model (radar-16): one snapshot of the protocol universe in, one ranked board out.
//
// radar-16 (5 Dec 2026) is the round-12 final assembly v20 (T598raw, builder #598,
// independently re-verified from scratch by #600): v19 (D452c) + four stage-2
// regressors — fees503_clip95 (#590, the chain-LOO fees growth clipped at the
// train 1-99% quantiles), stakingShare585_alt_raw (#585, the protocol's
// staked-TVL share on 31 Oct, raw), catlooGrowth551_raw (#551, the mean 90-day
// TVL growth of the protocol's category peers excluding itself, raw) and
// catGrowthDisp580_residV263 (#580, the dispersion of that category growth,
// residualized vs [1, lagged turnover, log market cap at 31 Oct,
// chainTvlSimple263_win1_99] on train). Sixteen regressors in stage 2.
// Full-fit beta [0.6012, 0.0633, 0.1873, 0.6743, -1.0492, 1.0474, -0.0564,
// -0.5765, 1.6822, -1.7069, -0.2301, -0.2902, 0.2669, 0.2381, 1.3746, -1.106,
// 0.6461]; gamma fit-all 0.3896, gamma2 2.392, stage-1 R² 0.354 (unchanged
// from v19 — stage 1 is untouched), stage-2 R² train 0.6486 (was 0.5888).
//
// CAVEAT, stated in the code as in the report: v20 was REJECTED by the round-12
// coordinator (#598) and the rejection was confirmed by an independent
// reimplementation from scratch (#600): it fails the third fixed split S3
// (-0.0036 vs v19), nested-10 (-0.0120 vs v19) and the strict gate (Pearson
// per-split max 0.6983, clip95 vs chainLOO_residV263; pair max 0.6249), and its
// clean twin collapses on fresh splits (t=-8.99/-7.79). The mean551 component
// is a negative suppression term (-1.45, 2/53 positive fits), not a positive
// signal. It is saved and submitted ONLY because the user ordered it
// explicitly on 5 Dec 2026 08:50 WIB, choosing the literal reading of his hard
// rule (two-split mean >= 0.88 and Brier not regressed: 0.8807 and 0.1881) over
// the coordinator's AND-logic verdict. The numbers are reported exactly; no
// confirmation is claimed that the data do not support.
//
// radar-15 (5 Dec 2026) is the round-10 final assembly v19 (D452c, builder #500):
// V451D + chainLOO_residV263 (#452c). Stage 1 gains a second term — gamma2 times
// the ORIGINAL catLOO level (#62) — and stage 2 gains the twelfth regressor,
// chainLOO_residV263, the protocol's chain leave-one-out growth residualized vs
// [1, lagged turnover, log market cap at 31 Oct, chainTvlSimple263_win1_99] on
// train (the clean variant; the raw chainLOO scores 0.8481/0.8618 alone, the clean
// one 0.8512/0.8647, and only the clean variant passes the orthogonality gate).
// The parent chose D452c over the near-tied C452c (0.8512/0.8647): effectively tied,
// but D452c is higher on the hard-rule two-split mean (+0.0007), wins both fresh
// confirmations paired (t=+1.60/+2.31) and nested-10 (+0.0044), with a gate proven
// bit-identical to C452c's. The structure itself adds almost nothing (+0.0006/+0.0003)
// — the signal is chainLOO — but the two stack additively: +0.0096 headline over v18.
// Full-fit beta [0.7266, 0.0761, 0.1977, 1.0587, -0.1969, 1.2266, -0.0589, -1.0643,
// 1.7377, -1.6242, -0.2465, -0.3738, 0.9706]; gamma fit-all 0.3896, gamma2 2.392,
// stage-1 R² 0.354 (was 0.337), stage-2 R² train 0.5888 (was 0.5791).
//
// CAVEAT, stated in the code as in the report: v19 is the NEW hard-rule benchmark
// (0.8519 > v18's 0.8423) and the new working baseline — but it is still 0.0281
// below the 0.88 submit line, so there is NO submit. The gate for the new signal is
// thin (per-split max 0.4884 in s1 vs turnLag, margin 0.0116 from the 0.5 line —
// confirmed identical by three independent verifications #452/#491/#500, and passing
// under a stricter gate set too), and the s1 gain does not survive drop-5 (leverage
// on ekubo, the Starknet outlier at chainLOO -2.12). The signals are real but the
// headline is not yet safe: round 11 still needs more.
//
// radar-14 (4 Dec 2026) is the round-8 final assembly v18 (C393cOGc, builder #400):
// v17 + two clean orthogonal signals as the tenth and eleventh stage-2 regressors —
// turn30x90_inter_clean (#393c) and ownGrowth90d_residV263 (#397c). The first is the
// z-product z(logTurn30d_resid) x z(turn90d_resid) — the 30-day turnover residual
// (OLS of log 30-day volume/TVL, 2-31 Oct 2026, on [1, lagged turnover, log market
// cap at 31 Oct], fit on train only) times the 90-day turnover residual that stage 1
// already uses — residualized vs [1, resid30, resid90] on train (the clean variant;
// the raw product scores 0.8255/0.8359 alone, the clean one 0.8233/0.8344). The
// second is the protocol's own TVL growth log(TVL 31 Oct / TVL 2 Aug 2026),
// residualized vs [1, lagged turnover, log market cap at 31 Oct,
// chainTvlSimple263_win1_99] on train (the clean variant; the raw growth scores
// 0.8260/0.8353 alone, the clean one 0.8286/0.8380). Both are suppressors (negative
// coefficients on 53/53 and 52/53 fits in the sweep; fit-all beta about -0.22 and
// -0.40), both pass the orthogonality gate pooled and per split (max |rank| vs any
// v17 regressor 0.32 / 0.36; the two new regressors vs each other -0.10 pooled,
// 0.45 worst per split in S3 — the tightest gate in the run, still passing), and
// their gains stack almost additively: +0.0109 (X393) + +0.0140 (OG90c) = +0.0264
// headline over v17, the largest jump since v15→v16. The parent chose C393cOGc
// over the near-tied C393CL (0.8418/0.8511): effectively tied (three-split mean
// differs by 0.0001), but C393cOGc is higher on the hard-rule two-split mean
// (+0.0005) and both components are clean-individual, without cross-cleaning.
//
// CAVEAT, stated in the code as in the report: v18 is the NEW hard-rule benchmark
// (0.8423 > v16's 0.8174) and the new working baseline — but it is still 0.0377
// below the 0.88 submit line, so there is NO submit. The fresh-split margin is
// moderate (fresh-std +0.0048, t=+1.32; fresh-new-seed +0.0080, t=+1.97), the s1
// gain of X393 alone is leverage-concentrated (it vanishes in drop-5, though the
// combined gain survives drop-5 in all three splits), and the clean-cross gate in
// S3 (0.4509) sits close to the 0.5 threshold. The two signals are real but the
// headline is not yet safe: round 9 still needs more.
//
// radar-13 (4 Dec 2026) is the round-7 final assembly v17 (V17a-winsor, builder #350):
// v16 + one orthogonal signal as the ninth stage-2 regressor — chainTvlSimple263_win1_99
// (#263, winsorized by #310), the chain-TVL simple growth of the protocol's chains
// (DefiLlama chain TVL, 2 Aug-31 Oct 2026: sum over chains of the protocol's 31 Oct TVL
// share on that chain times (chain TVL 31 Oct / chain TVL 2 Aug - 1)), winsorized at
// the TRAIN 1-99% quantiles before stage 2 (quantiles recomputed per train split, test
// untouched — only 4 of 113 peers are clipped fit-all: ekubo, fables, looped-hype,
// tectonic). A suppressor: its coefficient is negative on 53/53 fits in the sweep
// (fit-all beta -1.47), and the raw split alone scores about zero (rank -0.13 vs the
// target). It passes the orthogonality gate pooled and per split (rank vs the v16
// score -0.02, max |rank| vs any v16 regressor 0.34), and the winsorization itself is
// worth almost nothing vs the raw signal (S3 -0.0002, fresh 25/50) — the win is the
// signal itself on the third split and the random confirmations, not the clip.
//
// CAVEAT, stated in the code as in the report: the headline mean of the two fixed
// splits FELL vs v16 — 0.8146 against 0.8174 (-0.0028) — so v16 REMAINS the benchmark
// for the hard 0.88 submit rule until some assembly beats its headline. v17 is the
// WORKING baseline, adopted because it wins the third fixed split S3 (seed 99991,
// 0.8402 vs v16's 0.8238), the three-split mean (0.8232 vs 0.8195) and every random
// confirmation (fresh +0.0148 / +0.0181 on a new seed, nested-5 +0.0193, nested-10
// +0.0063) — not because it wins the headline. The plain V17a (no winsor) loses the
// three-split mean (-0.0005) and is not a candidate. The #328 and #341 components
// were tested and are NOT used here.
//
// radar-12 (4 Dec 2026) is the round-5 final assembly v16 (variant CS, builder #250):
// v15 + two orthogonal signals as the seventh and eighth stage-2 regressors —
// accDistResid (#201), the OLS residual of the accum-dist volume split (the share
// of 90-day volume on up-days, 3 Aug-31 Oct 2026) on [1, lagged turnover, log market
// cap at 31 Oct], fit on train only (a suppressor: its coefficient is negative on
// 46 of the sweep's 52 fits, and the raw split alone scores about zero), and
// coupling217_spear (#217), the Spearman correlation of daily log TVL changes vs
// daily log-returns over the same lagged 90 days (used raw, not residualized —
// the residualized form was tested and rejected — coefficient positive on 52/52
// fits). The two signals are nearly uncorrelated with each other (rank -0.14 /
// -0.18 per split), so their gains are almost additive: +0.0145 + +0.0201 against
// the +0.0324 the assembly actually gains. The fully-lagged ablation passed: a
// contemporary coupling placebo (90 days ending 14 Nov) scores BELOW the lagged
// assembly on every scheme, so the gain comes from the lagged window, not leakage.
// The near-misses that did not stack — CHRM (#219) and turnAccel (#231) — were
// tested on top of the assembly and rejected (headline down, or a failed fresh /
// nested confirmation), so they are not here.
//
// radar-11 (4 Dec 2026) is the round-4 final assembly v15 (variant c, builder #200):
// M1 + turnAth clip95 + varB + stage-1 turn90d_resid. Stage 1 is the radar-4 regression
// plus one term — gamma times logTurn90d_resid, the OLS residual of log(90-day volume /
// TVL, 3 Aug-31 Oct 2026) on [1, lagged turnover, log market cap at 31 Oct], fitted on
// train only — so a protocol's 90-day turnover moves its stage-1 value only through the
// part its own lagged turnover and size do not already explain (gamma +0.45, positive on
// all 52 fits). Stage 2 is the same six signals as M1 — lagged turnover, lagged ATH
// drawdown, lagged 90-day momentum, category momentum (leave-one-out), the RSI
// oversold/overbought bin, and turn_x_ath — with turn_x_ath clipped in magnitude to the
// 95th percentile of train (|v| <= Q95, sign kept), inside each of four log-TVL bands
// (the cuts are the train quartiles). The score is bandAdj + varB: the bottom TVL band
// takes no band adjustment (its final log value is pred1 + s2hat), bands 1-3 take the
// usual band adjustment (pred1 + (s2hat - mean_train s2hat in the band)). The variant
// with logTurn30d_resid added as a seventh stage-2 regressor scored higher on the
// headline (0.7907) and was REJECTED: the two turnover-residuals are one signal (rank
// correlation 0.9151) and the seventh coefficient flips sign to compensate, so the
// turnover-residual is used exactly once, in stage 1.
// The turnover and ATH fields are lagged to 31 Oct 2026: the 14 Nov versions carried the
// target itself (log(price/ATH) holds +log(market cap), log(vol/mcap) holds -log(market
// cap)), and the fully-lagged variant is the honest one. turn_x_ath is the centered product
// of the two lagged fields — (logTurnLag31Oct - mean_train) x (logPrice31OctATH -
// mean_train), the centering means from train only — so a board row with no token reads the
// imputed train medians for both fields and its interaction is the product of the two
// median deviations, exactly as the sweep computed it. The board's implied value is the
// two-stage prediction itself — exp(stage-1 log + stage-2 adjustment), rounded to the
// dollar — not a percentile mapped to dollars, so there is no calibration fit any more.
//
// Held-out Spearman, the same two splits validate() has always used (odd/even by slug,
// older/newer by age): 0.9026 / 0.8589, mean 0.8807 — against radar-15's 0.8842 / 0.8196,
// mean 0.8519, radar-14's 0.8779 / 0.8068, mean 0.8423, radar-13's 0.8331 / 0.7961,
// mean 0.8146, radar-12's 0.8452 / 0.7896, mean 0.8174, radar-11's 0.8119 / 0.7582,
// mean 0.7850, radar-10's 0.7583 / 0.7288, mean 0.7436, radar-9's 0.7420 / 0.6900,
// mean 0.7160, the fusion's 0.6733 / 0.5898, mean 0.6316, and radar-4's 0.4945 /
// 0.4792, mean 0.4869. On the third fixed split S3 (seed 99991) it scores 0.8846, for a
// three-split mean of 0.8820. On 50 fresh random 50/50 splits it means 0.8114, on a
// second 50 with a new seed 0.8190, and on nested 5-fold CV (seed 424242) 0.8619
// (10-fold 0.8690). The launch-odds logistic is untouched, so the held-out Brier stays
// 0.1881 / 0.2128 reverse.
//
// Read the 0.8807 honestly: the signals are CoinGecko fields frozen as of the snapshot
// date 2026-11-14 in lib/signals.ts, lib/turn90.ts, lib/turn30.ts, lib/accdist217.ts,
// lib/chaintvl263.ts, lib/owngrowth90.ts, lib/chainloo.ts, lib/fees503.ts,
// lib/stakingshare585.ts, lib/cat551.ts and lib/disp580.ts, and turnover, ATH, momentum,
// the volume split, the TVL-price coupling, the chain-TVL growth, the 30-day turnover,
// the own TVL growth, the chain-LOO growth, the chain-LOO fees, the staking share,
// the category-mean growth and the category-growth dispersion exist ONLY for
// protocols that already have a token. A board row has no token yet, so it reads none
// of them — turnover, ATH, 90-day turnover, 30-day turnover, 31 Oct market cap, the
// volume split, the coupling, the chain growth, the own growth, the chain-LOO growth,
// the chain-LOO fees, the staking share, the category-mean growth and the
// category-growth dispersion are imputed at the fitted train median, momentum at 0 —
// and its order comes from the fitted two-stage applied to TVL, category, growth and
// category momentum. Category momentum is different: it is built from category TVL, so
// most board rows carry a real one. The 0.8807 is measured on live peers where the
// signals exist, not on the board. And 0.8807 crosses the 0.88 line numerically
// (+0.0007) while FAILING the confirmations that decide whether a headline is real:
// S3 -0.0036 vs v19, nested-10 -0.0120 vs v19, the strict gate, and the clean-twin
// fresh collapse (see the radar-16 caveat above). This version is submitted ONLY on
// the user's explicit literal-rule order of 5 Dec 2026 08:50 WIB, not because the
// confirmations pass — and its headline is ABOVE v19's 0.8519, so v20 is the new
// benchmark for the hard submit rule. (radar-15, v19 = V451D + chainLOO_residV263
// (#452c) as the twelfth stage-2 regressor, scored 0.8519; radar-14, v18 = v17 +
// turn30x90_inter_clean (#393c) and ownGrowth90d_residV263 (#397c) as the tenth and
// eleventh stage-2 regressors, scored 0.8423; radar-13, v17 = v16 + chainTvlSimple263_win1_99 (#263, winsorized by #310) as the
// ninth stage-2 regressor, scored 0.8146; radar-12, v16 = v15 + accDistResid (#201)
// and coupling217_spear (#217) as the seventh and eighth stage-2 regressors, scored
// 0.8174; radar-11, v15 = M1 + turnAth clip95 + varB + stage-1 turn90d_resid, scored
// 0.7850; radar-10, M1 = v13 + turn_x_ath ONLY, scored 0.7436; radar-9, the
// two-stage model #75, scored 0.7160; radar-8, the Borda-weighted fusion #33, scored
// 0.6316; the fusion ranked by percentile, the two-stage predicts the value directly.)
//// radar-7 (3 Dec 2026) changes nothing in the fit: the fresh kit (level 94) was re-checked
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
import { TURN90 } from './turn90.ts';
import { TURN30 } from './turn30.ts';
import { ACCDIST217 } from './accdist217.ts';
import { CHAINTVL263 } from './chaintvl263.ts';
import { OWNGROWTH90 } from './owngrowth90.ts';
import { CHAINLOO } from './chainloo.ts';
import { FEES503 } from './fees503.ts';
import { STAKINGSHARE585 } from './stakingshare585.ts';
import { CAT551 } from './cat551.ts';
import { DISP580 } from './disp580.ts';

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
export const MODEL_VERSION = 'radar-16';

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

/** The stage-1 turnover-residual parameters: the OLS of logTurn90d on [1, logTurnLag31Oct,
 * logMcap31] (unrounded, fit on train), and the train medians the three fields are imputed at.
 * medCat is the train median of the ORIGINAL catLOO (#62), used only by the radar-15
 * catloo stage-1 fit (null for the plain gamma fit). */
export interface Turn90ResidParams {
  betaResid: number[];
  medT90: number;
  medTurn: number;
  medMc31: number;
  medCat: number | null;
}

/** The value fit: the log-log regression on the live-token peers. Radar-11 adds the
 * stage-1 turnover-residual term: gamma is null for the plain radar-4 fit and the fitted
 * coefficient on logTurn90d_resid for the radar-11 fit, with turn90 carrying the
 * residualization that defines it. Radar-15 adds a second stage-1 term: gamma2 is null
 * except for the catloo fit, where it is the fitted coefficient on the ORIGINAL catLOO
 * (#62, level) and turn90.medCat carries the train median it is imputed at. */
export interface ValueFit {
  beta: number;
  global_alpha: number;
  r2: number;
  peers_used: number;
  peers_dropped: number;
  rows: CalibrationRow[];
  gamma: number | null;
  gamma2: number | null;
  turn90: Turn90ResidParams | null;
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

/** The two-stage fit: the stage-1 fit (radar-15's catloo fit, unchanged in radar-16), the stage-2 OLS coefficients, the band cuts and the train band means of the stage-2 score. */
export interface TwoStageFit {
  valueFit: ValueFit;
  /** [intercept, logTurnLag31Oct, logPrice31OctATH, log1pMom90, catLOO, rsiBinLag14, turn_x_ath, accDistResid, coupling217_spear, chainTvlSimple263_win1_99, turn30x90_inter_clean, ownGrowth90d_residV263, chainLOO_residV263, fees503_clip95, stakingShare585_alt_raw, catlooGrowth551_raw, catGrowthDisp580_residV263]. */
  beta: number[];
  /** The same coefficients times the train standard deviation of each feature. */
  betaStd: number[];
  /** The log-TVL quartile cuts from train (3 cuts, 4 bands). */
  cuts: number[];
  /** The mean stage-2 score in each band, from train only. */
  bandMean: number[];
  /** How many train peers fall in each band. */
  bandN: number[];
  /** The train medians the features are imputed at (turnover, ATH, category momentum). */
  meds: { turn: number; ath: number; cat: number };
  /** The train means of the imputed turnover and ATH features, which center turn_x_ath. */
  interMeans: { turn: number; ath: number };
  /** The 95th percentile of |turn_x_ath| on train, which clips that feature's magnitude. */
  clipQ95: number;
  /** The accDist residualization (#201): the OLS of accDist on [1, logTurnLag31Oct,
   * logMcap31] (fit on train), and the train medians accDist and coupling-Spearman are
   * imputed at. */
  accDist: { betaResid: number[]; medAD: number; medCoupl: number };
  /** The chain-TVL growth (#263, winsorized by #310): the train median it is imputed
   * at, and the TRAIN 1-99% quantiles that clip it before stage 2 (recomputed per
   * train split; a test protocol is clipped at its own train's bounds). */
  chainTvl: { medCTG: number; winLo: number; winHi: number };
  /** The #393 clean interaction (radar-14): the OLS of logTurn30d on [1,
   * logTurnLag31Oct, logMcap31] (fit on train) and the train median logTurn30d is
   * imputed at; the train mean/sd of the two turnover residuals, which z-score the
   * product; and the OLS of the product on [1, resid30, resid90] (fit on train)
   * that cleans it. */
  turn30x90Clean: {
    betaResid30: number[];
    medTurn30: number;
    interZ: { m30: number; s30: number; m90: number; s90: number };
    betaInterClean: number[];
  };
  /** The #397 clean own-growth (radar-14): the OLS of ownGrowth90d on [1,
   * logTurnLag31Oct, logMcap31, chainTvlSimple263_win1_99] (fit on train) and the
   * train median ownGrowth90d is imputed at. */
  ownGrowth90Clean: { betaResidClean: number[]; medOwnGr: number };
  /** The #452 clean chain-LOO (radar-15): the OLS of chainLOO30d on [1,
   * logTurnLag31Oct, logMcap31, chainTvlSimple263_win1_99] (fit on train) and the
   * train median chainLOO30d is imputed at. */
  chainLOO: { betaResidClean: number[]; medChainLOO: number };
  /** The #590 clip95 chain-LOO fees (radar-16): the TRAIN 1-99% quantiles
   * that clip fees503Raw before stage 2 (recomputed per train split; a test
   * protocol is clipped at its own train's bounds) and the train median of
   * the CLIPPED values it is imputed at. */
  fees503Clip: { clipLo: number; clipHi: number; medClip: number };
  /** The #585 staking share (radar-16): the train median stak31/tvl31 it is
   * imputed at (a share of 0 is a true value, not missing). */
  stakingShare585: { medAlt: number };
  /** The #551 category-mean growth (radar-16): the train median cat551Raw it
   * is imputed at. */
  cat551: { medCat551: number };
  /** The #580 clean category-growth dispersion (radar-16): the OLS of
   * disp580 on [1, logTurnLag31Oct, logMcap31,
   * chainTvlSimple263_win1_99] (fit on train) and the train median disp580
   * is imputed at. */
  disp580Clean: { betaResidClean: number[]; medDisp: number };
  /** The stage-2 R² on train: how much of the stage-1 residual the sixteen signals explain. */
  r2train: number;
  peersUsed: number;
}

/** The two-stage summary the dashboard shows: the fitted coefficients, the bands, and the fit's size. */
export interface TwoStageSummary {
  features: string[];
  beta: number[];
  beta_std: number[];
  cuts: number[];
  band_mean: number[];
  r2_train: number;
  peers_used: number;
  signals_as_of: string;
  /** The stage-1 gamma on the turnover-residual (null for the plain radar-4 fit). */
  gamma: number | null;
  /** The stage-1 gamma2 on the ORIGINAL catLOO level (null except for the radar-15 catloo fit). */
  gamma2: number | null;
  /** The 95th percentile of |turn_x_ath| on the full fit, which clips that feature. */
  clip_q95: number;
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
    stage1_log: number;
    stage2_adj: number;
    band_idx: number;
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
  stage1_log: number;
  stage2_adj: number;
  band_idx: number;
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
  twostage_spearman: number;
  within_band_spearman: number;
  twostage_within_band_spearman: number;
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
  twostage_spearman_mean: number;
  within_band_mean: number;
  twostage_within_band_mean: number;
  fresh_twostage_mean: number;
  fresh_radar_mean: number;
  fresh_twostage_wins: number;
  nested_twostage_mean: number;
  nested_twostage_folds: number[];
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
  twostage: TwoStageSummary;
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
    gamma: null,
    gamma2: null,
    turn90: null,
  };
}

/** The intercept one category gets under a value fit: its own shrunk alpha, or the global one. */
export function alphaFor(category: string | null, fit: ValueFit): number {
  const row = fit.rows.find((r) => r.category === (category ?? 'Other'));
  if (row === undefined || row.alpha === null) return fit.global_alpha;
  return row.alpha;
}

/** log(90-day volume 3 Aug-31 Oct 2026 / snapshot TVL), or null when the protocol has no frozen 90-day turnover field. */
function logTurn90dOf(p: SnapshotProtocol): number | null {
  const v = TURN90[p.slug]?.logTurn90d;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** log(market cap at 31 Oct 2026), or null when the protocol has no frozen 31 Oct market-cap field. */
function logMcap31Of(p: SnapshotProtocol): number | null {
  const v = TURN90[p.slug]?.logMcap31;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen accum-dist volume split (#201), or null when it has none. */
function accDistOf(p: SnapshotProtocol): number | null {
  const v = ACCDIST217[p.slug]?.accDist;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen TVL-price coupling Spearman (#217), or null when it has none. */
function couplingSpearOf(p: SnapshotProtocol): number | null {
  const v = ACCDIST217[p.slug]?.couplingSpear;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen chain-TVL simple growth (#263), or null when it has none. */
function chainTvlSimpleOf(p: SnapshotProtocol): number | null {
  const v = CHAINTVL263[p.slug]?.chainTvlSimple;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen 30-day turnover (#393), or null when it has none. */
function logTurn30dOf(p: SnapshotProtocol): number | null {
  const v = TURN30[p.slug]?.logTurn30d;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen own TVL growth 90d (#397), or null when it has none. */
function ownGrowth90Of(p: SnapshotProtocol): number | null {
  const v = OWNGROWTH90[p.slug]?.ownGrowth90d;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen chain leave-one-out growth 30d (#452), or null when it has none. */
function chainLOOOf(p: SnapshotProtocol): number | null {
  const v = CHAINLOO[p.slug]?.chainLOO30d;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen chain-LOO fees growth (#503), or null when it has none. */
function fees503RawOf(p: SnapshotProtocol): number | null {
  const v = FEES503[p.slug]?.fees503Raw;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen staking share (#585): stak31/tvl31 on 31 Oct 2026, or
 * null when it has none. A share of 0 is a true value, not missing. */
function stakingShareAltOf(p: SnapshotProtocol): number | null {
  const r = STAKINGSHARE585[p.slug];
  if (r === undefined || typeof r.stak31 !== 'number' || typeof r.tvl31 !== 'number' || !(r.tvl31 > 0)) return null;
  return r.stak31 / r.tvl31;
}

/** A protocol's frozen category-mean growth 90d (#551), or null when it has none. */
function cat551RawOf(p: SnapshotProtocol): number | null {
  const v = CAT551[p.slug]?.cat551Raw;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's frozen category-growth dispersion 90d (#580), or null when it has none. */
function disp580Of(p: SnapshotProtocol): number | null {
  const v = DISP580[p.slug]?.disp580;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** A protocol's logTurn90d_resid under a gamma fit: its 90-day turnover minus the OLS
 * prediction from its lagged turnover and 31 Oct market cap, with the train medians for
 * any missing field. Zero when the fit has no turnover-residual term. */
export function logTurn90dResidOf(fit: ValueFit, p: SnapshotProtocol): number {
  if (fit.turn90 === null) return 0;
  const t90 = logTurn90dOf(p) ?? fit.turn90.medT90;
  const turn = logTurnLagOf(p) ?? fit.turn90.medTurn;
  const mc31 = logMcap31Of(p) ?? fit.turn90.medMc31;
  const b = fit.turn90.betaResid;
  return t90 - (b[0]! + b[1]! * turn + b[2]! * mc31);
}

/** A protocol's ORIGINAL catLOO (#62, level) under a catloo stage-1 fit: its frozen
 * category momentum, train-median imputed. Zero when the fit has no catloo term. */
export function catLOOOf(fit: ValueFit, p: SnapshotProtocol): number {
  if (fit.turn90 === null || fit.turn90.medCat === null) return 0;
  return catFeatOf(p) ?? fit.turn90.medCat;
}

/**
 * The radar-12 stage-1 fit: a verbatim port of the sweep's makeStage1('turn90resid') +
 * fitValue2. First the turnover-residual — the OLS of logTurn90d on [1, logTurnLag31Oct,
 * logMcap31], fit on train only with the train medians for the imputed fields — then the
 * OLS of log(market cap) on [1, log TVL, logTurn90d_resid], with one shrunk intercept per
 * category from the residuals after removing both the TVL term and the gamma term. The
 * residualization coefficients are kept unrounded (the sweep's residFn closes over them),
 * while beta, gamma and the global intercept are rounded exactly as the sweep rounds them
 * (beta and gamma to 4 decimals, the intercept to 3), and the rounded values are the ones
 * the residuals, the alphas and the predictions use. The calibration multiple at $100M of
 * TVL is the multiple for a protocol whose turnover-residual is 0.
 */
export function fitValueGamma(
  snapshot: Snapshot,
  train: SnapshotProtocol[],
  fullCategories: string[],
  model: ModelConstants = MODEL,
): ValueFit {
  const medT90 = medianOf(train.map(logTurn90dOf).filter((v): v is number => v !== null));
  const medTurn = medianOf(train.map(logTurnLagOf).filter((v): v is number => v !== null));
  const medMc31 = medianOf(train.map(logMcap31Of).filter((v): v is number => v !== null));
  const t90Imp = (p: SnapshotProtocol): number => logTurn90dOf(p) ?? medT90!;
  const turnImp = (p: SnapshotProtocol): number => logTurnLagOf(p) ?? medTurn!;
  const mc31Imp = (p: SnapshotProtocol): number => logMcap31Of(p) ?? medMc31!;
  const betaResid = olsMulti(
    train.map((p) => [1, turnImp(p), mc31Imp(p)]),
    train.map(t90Imp),
  );
  const residFn = (p: SnapshotProtocol): number =>
    t90Imp(p) - (betaResid[0]! + betaResid[1]! * turnImp(p) + betaResid[2]! * mc31Imp(p));
  const turn90: Turn90ResidParams = { betaResid, medT90: medT90!, medTurn: medTurn!, medMc31: medMc31!, medCat: null };
  const y = train.map((p) => Math.log(p.mcap_usd!));
  const X = train.map((p) => [1, Math.log(p.tvl_usd), residFn(p)]);
  const beta = olsMulti(X, y);
  const a = round3(beta[0]!);
  const bRaw = beta[1]!;
  const b = round4(bRaw);
  const g = round4(beta[2]!);
  const byCategory = new Map<string, number[]>();
  for (const p of train) {
    const c = p.category ?? 'Other';
    const resid = Math.log(p.mcap_usd!) - b * Math.log(p.tvl_usd) - g * residFn(p);
    const list = byCategory.get(c);
    if (list === undefined) byCategory.set(c, [resid]);
    else list.push(resid);
  }
  const rows: CalibrationRow[] = fullCategories.map((c) => {
    const residuals = byCategory.get(c) ?? [];
    if (residuals.length >= model.min_peers) {
      const mean = residuals.reduce((s, v) => s + v, 0) / residuals.length;
      const alphaRaw = (residuals.length * mean + model.category_shrink_k * a) / (residuals.length + model.category_shrink_k);
      return { category: c, peers: residuals.length, alpha: round3(alphaRaw), multiple_at_100m: round4(Math.exp(alphaRaw + (bRaw - 1) * Math.log(100_000_000))), source: 'category' as const };
    }
    return {
      category: c,
      peers: residuals.length,
      alpha: null,
      multiple_at_100m: round4(Math.exp(a + (bRaw - 1) * Math.log(100_000_000))),
      source: 'market' as const,
    };
  });
  const yhat = train.map((p) => a + b * Math.log(p.tvl_usd) + g * residFn(p));
  const my = meanList(y);
  const ssTot = y.reduce((s, v) => s + (v - my) ** 2, 0);
  const ssRes = y.reduce((s, v, i) => s + (v - yhat[i]!) ** 2, 0);
  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
  return {
    beta: b,
    global_alpha: a,
    r2: round3(r2),
    peers_used: train.length,
    peers_dropped: valuePeers(snapshot, model).length - train.length,
    rows,
    gamma: g,
    gamma2: null,
    turn90,
  };
}

/**
 * The radar-15 stage-1 fit: a verbatim port of the sweep's fitValue3 (builder #451/#500,
 * stage-1 'catloo'). The radar-12 gamma fit plus a second term — gamma2 times the ORIGINAL
 * catLOO (#62, level), median-imputed on train — so the OLS is log(market cap) on [1,
 * log TVL, logTurn90d_resid, catLOO], with one shrunk intercept per category from the
 * residuals after removing the TVL term and both gamma terms. The residualization
 * coefficients are kept unrounded (the sweep's residFn closes over them), while beta,
 * gamma, gamma2 and the global intercept are rounded exactly as the sweep rounds them
 * (beta and both gammas to 4 decimals, the intercept to 3), and the rounded values are
 * the ones the residuals, the alphas and the predictions use. The calibration multiple
 * at $100M of TVL is the multiple for a protocol whose turnover-residual and catLOO are
 * both 0. The structure itself adds almost nothing (+0.0006/+0.0003 headline over v18)
 * — the signal is chainLOO in stage 2 — but it stacks additively with it, and the two
 * together are the v19 assembly D452c.
 */
export function fitValueGammaCatloo(
  snapshot: Snapshot,
  train: SnapshotProtocol[],
  fullCategories: string[],
  model: ModelConstants = MODEL,
): ValueFit {
  const medT90 = medianOf(train.map(logTurn90dOf).filter((v): v is number => v !== null));
  const medTurn = medianOf(train.map(logTurnLagOf).filter((v): v is number => v !== null));
  const medMc31 = medianOf(train.map(logMcap31Of).filter((v): v is number => v !== null));
  const t90Imp = (p: SnapshotProtocol): number => logTurn90dOf(p) ?? medT90!;
  const turnImp = (p: SnapshotProtocol): number => logTurnLagOf(p) ?? medTurn!;
  const mc31Imp = (p: SnapshotProtocol): number => logMcap31Of(p) ?? medMc31!;
  const betaResid = olsMulti(
    train.map((p) => [1, turnImp(p), mc31Imp(p)]),
    train.map(t90Imp),
  );
  const residFn = (p: SnapshotProtocol): number =>
    t90Imp(p) - (betaResid[0]! + betaResid[1]! * turnImp(p) + betaResid[2]! * mc31Imp(p));
  const medCat = medianOf(train.map(catFeatOf).filter((v): v is number => v !== null));
  const catImp = (p: SnapshotProtocol): number => catFeatOf(p) ?? medCat!;
  const turn90: Turn90ResidParams = { betaResid, medT90: medT90!, medTurn: medTurn!, medMc31: medMc31!, medCat: medCat! };
  const y = train.map((p) => Math.log(p.mcap_usd!));
  const X = train.map((p) => [1, Math.log(p.tvl_usd), residFn(p), catImp(p)]);
  const beta = olsMulti(X, y);
  const a = round3(beta[0]!);
  const bRaw = beta[1]!;
  const b = round4(bRaw);
  const g = round4(beta[2]!);
  const g2 = round4(beta[3]!);
  const byCategory = new Map<string, number[]>();
  for (const p of train) {
    const c = p.category ?? 'Other';
    const resid = Math.log(p.mcap_usd!) - b * Math.log(p.tvl_usd) - g * residFn(p) - g2 * catImp(p);
    const list = byCategory.get(c);
    if (list === undefined) byCategory.set(c, [resid]);
    else list.push(resid);
  }
  const rows: CalibrationRow[] = fullCategories.map((c) => {
    const residuals = byCategory.get(c) ?? [];
    if (residuals.length >= model.min_peers) {
      const mean = residuals.reduce((s, v) => s + v, 0) / residuals.length;
      const alphaRaw = (residuals.length * mean + model.category_shrink_k * a) / (residuals.length + model.category_shrink_k);
      return { category: c, peers: residuals.length, alpha: round3(alphaRaw), multiple_at_100m: round4(Math.exp(alphaRaw + (bRaw - 1) * Math.log(100_000_000))), source: 'category' as const };
    }
    return {
      category: c,
      peers: residuals.length,
      alpha: null,
      multiple_at_100m: round4(Math.exp(a + (bRaw - 1) * Math.log(100_000_000))),
      source: 'market' as const,
    };
  });
  const yhat = train.map((p) => a + b * Math.log(p.tvl_usd) + g * residFn(p) + g2 * catImp(p));
  const my = meanList(y);
  const ssTot = y.reduce((s, v) => s + (v - my) ** 2, 0);
  const ssRes = y.reduce((s, v, i) => s + (v - yhat[i]!) ** 2, 0);
  const r2 = ssTot === 0 ? 0 : 1 - ssRes / ssTot;
  return {
    beta: b,
    global_alpha: a,
    r2: round3(r2),
    peers_used: train.length,
    peers_dropped: valuePeers(snapshot, model).length - train.length,
    rows,
    gamma: g,
    gamma2: g2,
    turn90,
  };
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
  // The radar-12 gamma term: the stage-1 turnover-residual, zero for the plain radar-4 fit.
  const gTerm = fit.gamma !== null && fit.turn90 !== null ? fit.gamma * logTurn90dResidOf(fit, protocol) : 0;
  // The radar-15 gamma2 term: the stage-1 catLOO level, zero for every fit before radar-15.
  const g2Term = fit.gamma2 !== null && fit.turn90 !== null ? fit.gamma2 * catLOOOf(fit, protocol) : 0;
  // The implied value is computed from the same rounded factors the board and the page
  // carry, so the page's recomputation is the board's number to the dollar.
  const implied = Math.max(1, Math.round(Math.exp(alpha + beta * Math.log(protocol.tvl_usd) + gTerm + g2Term) * growthMult));
  return { implied, alpha, beta, growthPct, growthMult, valuePerTvl: round4(implied / protocol.tvl_usd), age };
}

// ---------------------------------------------------------------- two-stage model (radar-16)
//
// The round-12 final assembly v20 (T598raw, builder #598, independently
// re-verified by #600): v19 + four stage-2 regressors — fees503_clip95
// (#590, the chain-LOO fees growth clipped at the TRAIN 1-99% quantiles),
// stakingShare585_alt_raw (#585, the protocol's staked-TVL share on 31 Oct,
// raw), catlooGrowth551_raw (#551, the mean 90-day TVL growth of the
// protocol's category peers excluding itself, raw) and
// catGrowthDisp580_residV263 (#580, the dispersion of that category growth,
// residualized on train vs [1, lagged turnover, log market cap at 31 Oct,
// chainTvlSimple263_win1_99]). Sixteen signals in stage 2. This is a
// verbatim port of the sweep's eval598.mjs / eval600.mjs variant (T598raw),
// so validate() reproduces the sweep's numbers (0.9026 / 0.8589, mean
// 0.8807; S3 0.8846) from this code alone. The four new frozen tables are
// lib/fees503.ts, lib/stakingshare585.ts, lib/cat551.ts and lib/disp580.ts,
// as of the snapshot date; a protocol with no signal reads the imputation
// the sweep used (the clipped fees median, the staking-share median, the
// category-mean median, the dispersion median: the train median, like the
// twelve before them).
//
// CAVEAT, stated in the code as in the report: this assembly was REJECTED
// by the round-12 coordinator (#598) and the rejection was confirmed by an
// independent reimplementation from scratch (#600). It fails the third fixed
// split S3 (-0.0036 vs v19), nested-10 (-0.0120 vs v19) and the strict gate
// (Pearson per-split max 0.6983, clip95 vs chainLOO_residV263; pair max
// 0.6249, cat551raw vs disp580c), and its clean twin collapses on fresh
// splits (t=-8.99/-7.79). The mean551 component is a negative suppression
// term (-1.45, 2/53 positive fits), not a positive signal. It is saved and
// submitted ONLY because the user ordered it explicitly on 5 Dec 2026
// 08:50 WIB, choosing the literal reading of his hard rule (two-split mean
// >= 0.88 and Brier not regressed: 0.8807 and 0.1881) over the
// coordinator's AND-logic verdict. The numbers are reported exactly; no
// confirmation is claimed that the data do not support.
//
// The round-10 final assembly v19 (D452c, builder #500): stage 1 is the radar-4
// regression plus gamma times logTurn90d_resid AND gamma2 times the ORIGINAL catLOO
// level (#62) — the catloo stage-1 fit (fitValueGammaCatloo), fitted on train
// only — stage 2 is one OLS of the stage-1 residual on twelve signals, fitted on
// live-token peers only, inside four log-TVL bands — and the board's implied value is
// the stage-2 prediction itself, not a percentile mapped to dollars. This is a verbatim
// port of the sweep's eval500.mjs variant (D452c) (V451D + chainLOO_residV263), so
// validate() reproduces the sweep's numbers (0.8842 / 0.8196, mean 0.8519; S3 0.8882)
// from this code alone. The signals are the frozen CoinGecko fields in
// lib/signals.ts, lib/turn90.ts, lib/turn30.ts, lib/accdist217.ts,
// lib/chaintvl263.ts, lib/owngrowth90.ts and lib/chainloo.ts, as of the snapshot
// date; a protocol with no signal reads the imputation the sweep used (turnover, ATH,
// 90-day turnover, 30-day turnover, 31 Oct market cap, accDist, coupling-Spearman,
// chain-TVL growth, own TVL growth and chain-LOO growth: the train median; momentum:
// 0, i.e. no momentum; RSI bin: 0, neutral). accDistResid is the OLS residual of
// accDist on [1, lagged turnover, log market cap at 31 Oct], fit on train only (its
// coefficients are stored on the fit, so a scored protocol uses the same residualization
// as its train). chainTvlSimple263_win1_99 is the chain-TVL simple growth winsorized
// at the TRAIN 1-99% quantiles (quantile by linear interpolation, the sweep's
// definition; the bounds are stored on the fit, so a scored protocol is clipped at its
// own train's bounds). turn30x90_inter_clean (#393c) is the z-product of the two
// turnover residuals — z(logTurn30d_resid) x z(turn90d_resid), z-scored on train
// only — residualized on train vs [1, resid30, resid90]; the 90-day residual is the
// same one stage 1 uses (logTurn90dResidOf), recomputed by the sweep inside stage 2
// from the identical train and formula. ownGrowth90d_residV263 (#397c) is the
// protocol's own TVL growth residualized on train vs [1, lagged turnover, log market
// cap at 31 Oct, chainTvlSimple263_win1_99] — the clean variant, which already
// discards the chain-TVL component. chainLOO_residV263 (#452c) is the protocol's chain
// leave-one-out growth residualized on train vs [1, lagged turnover, log market cap
// at 31 Oct, chainTvlSimple263_win1_99] — the clean variant, which already discards
// the chain-TVL component (the raw chainLOO scores 0.8481/0.8618 alone, the clean one
// 0.8512/0.8647; the raw fails the per-split gate in s2 vs V263smp-win at 0.5052 and
// the resid-only variant fails in s1 vs turnLag at 0.5059 — only the clean variant
// passes, with the thinnest margin of the run: per-split max 0.4884 in s1 vs turnLag,
// 0.0116 from the 0.5 line, confirmed identical by three independent verifications).
// All three new residualizations' coefficients are stored on the fit, so a scored
// protocol uses the same residualization as its train. The band cuts and the band
// means of the stage-2 score come from train only — a test protocol's band is found
// from its own TVL, never from its market cap. turn_x_ath is the centered product
// (mean train) of the imputed lagged turnover and lagged ATH fields, clipped in
// magnitude to the 95th percentile of |turn_x_ath| on train (sign kept); the
// centering means and the clip quantile are stored on the fit (interMeans, clipQ95)
// so a scored protocol uses the same center and clip as its train. The bottom band
// takes no band adjustment (varB): its final log value is the stage-1 log plus the
// stage-2 score itself.

/** The stage-2 feature names, in the order the coefficients run. */
export const TWOSTAGE_FEATURES = ['logTurnLag31Oct', 'logPrice31OctATH', 'log1pMom90', 'catLOO', 'rsiBinLag14', 'turn_x_ath', 'accDistResid', 'coupling217_spear', 'chainTvlSimple263_win1_99', 'turn30x90_inter_clean', 'ownGrowth90d_residV263', 'chainLOO_residV263', 'fees503_clip95', 'stakingShare585_alt_raw', 'catlooGrowth551_raw', 'catGrowthDisp580_residV263'];

/** A protocol's frozen signal fields, or an empty record when its source had none. */
function signalOf(p: SnapshotProtocol): { logTurnLag31Oct?: number; logPrice31OctATH?: number; mom90Lag30?: number; catLOO?: number; rsi14Lag14?: number } {
  return SIGNALS[p.slug] ?? {};
}

/** log(24h volume / market cap) at 31 Oct 2026, or null when the protocol has no lagged turnover field. */
function logTurnLagOf(p: SnapshotProtocol): number | null {
  const v = signalOf(p).logTurnLag31Oct;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** log(price at 31 Oct 2026 / all-time high), or null when the protocol has no lagged ATH field. */
function logPriceAthLagOf(p: SnapshotProtocol): number | null {
  const v = signalOf(p).logPrice31OctATH;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** log1p(90-day momentum lagged 30 days), or 0 when the protocol has no momentum field. */
function momFeatOf(p: SnapshotProtocol): number {
  const v = signalOf(p).mom90Lag30;
  return typeof v === 'number' && Number.isFinite(v) ? Math.log(1 + v) : 0;
}

/** log growth of the protocol's category TVL (leave-one-out), or null when it has no category field. */
function catFeatOf(p: SnapshotProtocol): number | null {
  const v = signalOf(p).catLOO;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** The RSI bin lagged 14 days: +1 overbought, -1 oversold, 0 otherwise or when missing. */
function rsiBinOf(p: SnapshotProtocol): number {
  const v = signalOf(p).rsi14Lag14;
  if (typeof v !== 'number' || !Number.isFinite(v)) return 0;
  return v > 70 ? 1 : v < 30 ? -1 : 0;
}

/** The mean of a list, 0 when empty. */
function meanList(v: number[]): number {
  return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
}

/** The population standard deviation of a list, 0 when empty. */
function sdList(v: number[]): number {
  const m = meanList(v);
  return Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, v.length));
}

/** A quantile of a sorted-ascending list, by linear interpolation (the sweep's definition). */
function quantileOf(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (pos - lo);
}

/** Least squares for y = X beta, by the normal equations with a tiny ridge and Gaussian elimination with partial pivoting (the sweep's solver, verbatim). */
function olsMulti(X: number[][], y: number[]): number[] {
  const p = X[0]!.length;
  const A: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const b: number[] = new Array<number>(p).fill(0);
  for (let i = 0; i < X.length; i++) {
    for (let j = 0; j < p; j++) {
      b[j]! += X[i]![j]! * y[i]!;
      for (let k = 0; k < p; k++) A[j]![k]! += X[i]![j]! * X[i]![k]!;
    }
  }
  const tr = meanList(A.map((row, i) => row[i]!));
  for (let j = 0; j < p; j++) A[j]![j]! += 1e-8 * Math.max(1, tr);
  const M = A.map((row, i) => [...row, b[i]!]);
  for (let c = 0; c < p; c++) {
    let piv = c;
    for (let r = c + 1; r < p; r++) if (Math.abs(M[r]![c]!) > Math.abs(M[piv]![c]!)) piv = r;
    [M[c], M[piv]] = [M[piv]!, M[c]!];
    const d = M[c]![c]! || 1e-12;
    for (let r = c + 1; r < p; r++) {
      const f = M[r]![c]! / d;
      for (let k = c; k <= p; k++) M[r]![k]! -= f * M[c]![k]!;
    }
  }
  const beta: number[] = new Array<number>(p).fill(0);
  for (let c = p - 1; c >= 0; c--) {
    let s = M[c]![p]!;
    for (let k = c + 1; k < p; k++) s -= M[c]![k]! * beta[k]!;
    beta[c] = s / (M[c]![c]! || 1e-12);
  }
  return beta;
}

/**
 * The two-stage fit on `train`: stage 1 is the radar-15 catloo fit (unchanged in
 * radar-16); stage 2 is the OLS of the stage-1 residual (log market cap minus the
 * stage-1 log value) on the sixteen signals, with the train medians for the imputed
 * features; the log-TVL bands are the train quartiles (4 bands), and each band's mean
 * stage-2 score is the train mean in that band. Nothing but train is read: the cuts,
 * the coefficients, the centering means, the clip quantile and the band means are all
 * fitted here. turn_x_ath is the centered product of the imputed lagged turnover and
 * lagged ATH fields (eval133, INTER=turnAth): (turn - mean_train turn) x (ath -
 * mean_train ath), so it carries no mechanical correlation with the two main effects —
 * then clipped in magnitude to the 95th percentile of |turn_x_ath| on train (eval200,
 * #157). chainTvlSimple263_win1_99 is the chain-TVL simple growth winsorized at the
 * TRAIN 1-99% quantiles (eval350, #310): the quantiles are recomputed per train split
 * and a test protocol is clipped at its own train's bounds. turn30x90_inter_clean is
 * the z-product of the two turnover residuals, residualized on train vs [1, resid30,
 * resid90] (eval400, #393c); ownGrowth90d_residV263 is the own TVL growth
 * residualized on train vs [1, lagged turnover, log market cap at 31 Oct,
 * chainTvlSimple263_win1_99] (eval400, #397c); chainLOO_residV263 is the chain
 * leave-one-out growth residualized on train vs [1, lagged turnover, log market cap
 * at 31 Oct, chainTvlSimple263_win1_99] (eval500, #452c). fees503_clip95 is
 * the chain-LOO fees growth clipped at the TRAIN 1-99% quantiles (eval598,
 * #590); stakingShare585_alt_raw is the raw stak31/tvl31 share (eval598,
 * #585); catlooGrowth551_raw is the raw category-mean growth (eval598, #551);
 * catGrowthDisp580_residV263 is the category-growth dispersion residualized
 * on train vs [1, lagged turnover, log market cap at 31 Oct,
 * chainTvlSimple263_win1_99] (eval598, #580c).
 */
export function fitTwoStage(
  snapshot: Snapshot,
  train: SnapshotProtocol[],
  fullCategories: string[],
  model: ModelConstants = MODEL,
  nBands = 4,
): TwoStageFit {
  const valueFit = fitValueGammaCatloo(snapshot, train, fullCategories, model);
  const medTurn = medianOf(train.map(logTurnLagOf).filter((v): v is number => v !== null));
  const medAth = medianOf(train.map(logPriceAthLagOf).filter((v): v is number => v !== null));
  const medCat = medianOf(train.map(catFeatOf).filter((v): v is number => v !== null));
  // #201: accDistResid — the OLS residual of accDist on [1, logTurnLag31Oct,
  // logMcap31], fit on train only (the #103 lesson: the residualization is
  // part of the fit, never of the test set); #217: coupling-Spearman, used
  // raw, median-imputed on train.
  const medAD = medianOf(train.map(accDistOf).filter((v): v is number => v !== null));
  const medMc31 = medianOf(train.map(logMcap31Of).filter((v): v is number => v !== null));
  const medCoupl = medianOf(train.map(couplingSpearOf).filter((v): v is number => v !== null));
  const adImp = (p: SnapshotProtocol): number => accDistOf(p) ?? medAD!;
  const turnImp = (p: SnapshotProtocol): number => logTurnLagOf(p) ?? medTurn!;
  const mc31Imp = (p: SnapshotProtocol): number => logMcap31Of(p) ?? medMc31!;
  const betaResidAD = olsMulti(
    train.map((p) => [1, turnImp(p), mc31Imp(p)]),
    train.map(adImp),
  );
  const residAD = (p: SnapshotProtocol): number =>
    adImp(p) - (betaResidAD[0]! + betaResidAD[1]! * turnImp(p) + betaResidAD[2]! * mc31Imp(p));
  const couplImp = (p: SnapshotProtocol): number => couplingSpearOf(p) ?? medCoupl!;
  // #263/#310: chainTvlSimple263 winsorized at the TRAIN 1-99% quantiles
  // (quantile by linear interpolation, the sweep's definition); the median-
  // imputed value is clipped at the same bounds, exactly as the sweep did.
  const medCTG = medianOf(train.map(chainTvlSimpleOf).filter((v): v is number => v !== null));
  const ctgSorted = train.map(chainTvlSimpleOf).filter((v): v is number => v !== null).sort((a, b) => a - b);
  const winLo = quantileOf(ctgSorted, 0.01);
  const winHi = quantileOf(ctgSorted, 0.99);
  const ctgWinOf = (p: SnapshotProtocol): number => {
    const v = chainTvlSimpleOf(p) ?? medCTG!;
    return Math.min(winHi, Math.max(winLo, v));
  };
  // #159/#393: logTurn30d_resid — the OLS residual of logTurn30d on [1,
  // logTurnLag31Oct, logMcap31], fit on train only (the #103 lesson: the
  // residualization is part of the fit, never of the test set); the 90-day
  // residual is the same one stage 1 uses (logTurn90dResidOf, from the identical
  // train and formula — the sweep recomputes it inside stage 2).
  const medTurn30 = medianOf(train.map(logTurn30dOf).filter((v): v is number => v !== null));
  const turn30Imp = (p: SnapshotProtocol): number => logTurn30dOf(p) ?? medTurn30!;
  const betaResid30 = olsMulti(
    train.map((p) => [1, turnImp(p), mc31Imp(p)]),
    train.map(turn30Imp),
  );
  const residTurn30 = (p: SnapshotProtocol): number =>
    turn30Imp(p) - (betaResid30[0]! + betaResid30[1]! * turnImp(p) + betaResid30[2]! * mc31Imp(p));
  // #393: the z-product z(resid30) x z(resid90), z-scored on train only, and its
  // clean variant X393c — the OLS residual of the product on [1, resid30,
  // resid90], fit on train only (the CSBR #293 / #365c pattern).
  const resid90B = (p: SnapshotProtocol): number => logTurn90dResidOf(valueFit, p);
  const r30Train = train.map(residTurn30);
  const r90Train = train.map(resid90B);
  const m30 = meanList(r30Train);
  const s30 = sdList(r30Train) || 1;
  const m90 = meanList(r90Train);
  const s90 = sdList(r90Train) || 1;
  const inter393 = (p: SnapshotProtocol): number =>
    ((residTurn30(p) - m30) / s30) * ((resid90B(p) - m90) / s90);
  const betaInterClean = olsMulti(
    train.map((p) => [1, residTurn30(p), resid90B(p)]),
    train.map(inter393),
  );
  const inter393Clean = (p: SnapshotProtocol): number =>
    inter393(p) - (betaInterClean[0]! + betaInterClean[1]! * residTurn30(p) + betaInterClean[2]! * resid90B(p));
  // #397c: ownGrowth90d_residV263 — the OLS residual of ownGrowth90d on [1,
  // logTurnLag31Oct, logMcap31, chainTvlSimple263_win1_99], fit on train only.
  // The chain-TVL term is the WINSORIZED one that enters v17, because the
  // component is tested as it stands in the assembly.
  const medOwnGr = medianOf(train.map(ownGrowth90Of).filter((v): v is number => v !== null));
  const ownGrImp = (p: SnapshotProtocol): number => ownGrowth90Of(p) ?? medOwnGr!;
  const betaResidOwnGrClean = olsMulti(
    train.map((p) => [1, turnImp(p), mc31Imp(p), ctgWinOf(p)]),
    train.map(ownGrImp),
  );
  const residOwnGrClean = (p: SnapshotProtocol): number =>
    ownGrImp(p) - (betaResidOwnGrClean[0]! + betaResidOwnGrClean[1]! * turnImp(p) + betaResidOwnGrClean[2]! * mc31Imp(p) + betaResidOwnGrClean[3]! * ctgWinOf(p));
  // #452c: chainLOO_residV263 — the OLS residual of chainLOO30d on [1,
  // logTurnLag31Oct, logMcap31, chainTvlSimple263_win1_99], fit on train only.
  // The chain-TVL term is the WINSORIZED one that enters v17, because the
  // component is tested as it stands in the assembly.
  const medChainLOO = medianOf(train.map(chainLOOOf).filter((v): v is number => v !== null));
  const chainLOOImp = (p: SnapshotProtocol): number => chainLOOOf(p) ?? medChainLOO!;
  const betaResidChainLOOClean = olsMulti(
    train.map((p) => [1, turnImp(p), mc31Imp(p), ctgWinOf(p)]),
    train.map(chainLOOImp),
  );
  const residChainLOOClean = (p: SnapshotProtocol): number =>
    chainLOOImp(p) - (betaResidChainLOOClean[0]! + betaResidChainLOOClean[1]! * turnImp(p) + betaResidChainLOOClean[2]! * mc31Imp(p) + betaResidChainLOOClean[3]! * ctgWinOf(p));
  // #590: fees503_clip95 — the chain-LOO fees growth clipped at the TRAIN
  // 1-99% quantiles (quantile by linear interpolation, the sweep's
  // definition); the median is taken over the CLIPPED train values, exactly
  // as the sweep did (eval598/eval600).
  const feesSorted = train.map(fees503RawOf).filter((v): v is number => v !== null).sort((a, b) => a - b);
  const clipLo = quantileOf(feesSorted, 0.01);
  const clipHi = quantileOf(feesSorted, 0.99);
  const clipRawOrNull = (p: SnapshotProtocol): number | null => {
    const v = fees503RawOf(p);
    return v === null ? null : Math.min(clipHi, Math.max(clipLo, v));
  };
  const medClip = medianOf(train.map(clipRawOrNull).filter((v): v is number => v !== null));
  const fees503ClipOf = (p: SnapshotProtocol): number => clipRawOrNull(p) ?? medClip!;
  // #585: stakingShare585_alt_raw — the raw stak31/tvl31 share,
  // median-imputed on train (a share of 0 is a true value, not missing).
  const medAlt = medianOf(train.map(stakingShareAltOf).filter((v): v is number => v !== null));
  const altImp = (p: SnapshotProtocol): number => stakingShareAltOf(p) ?? medAlt!;
  // #551: catlooGrowth551_raw — the raw category-mean growth,
  // median-imputed on train.
  const medCat551 = medianOf(train.map(cat551RawOf).filter((v): v is number => v !== null));
  const cat551Imp = (p: SnapshotProtocol): number => cat551RawOf(p) ?? medCat551!;
  // #580c: catGrowthDisp580_residV263 — the OLS residual of disp580 on [1,
  // logTurnLag31Oct, logMcap31, chainTvlSimple263_win1_99], fit on train only.
  // The chain-TVL term is the WINSORIZED one that enters v17, because the
  // component is tested as it stands in the assembly.
  const medDisp = medianOf(train.map(disp580Of).filter((v): v is number => v !== null));
  const dispImp = (p: SnapshotProtocol): number => disp580Of(p) ?? medDisp!;
  const betaResidDispClean = olsMulti(
    train.map((p) => [1, turnImp(p), mc31Imp(p), ctgWinOf(p)]),
    train.map(dispImp),
  );
  const residDispClean = (p: SnapshotProtocol): number =>
    dispImp(p) - (betaResidDispClean[0]! + betaResidDispClean[1]! * turnImp(p) + betaResidDispClean[2]! * mc31Imp(p) + betaResidDispClean[3]! * ctgWinOf(p));
  const baseFeat = (p: SnapshotProtocol): number[] => [
    logTurnLagOf(p) ?? medTurn!,
    logPriceAthLagOf(p) ?? medAth!,
    momFeatOf(p),
    catFeatOf(p) ?? medCat!,
    rsiBinOf(p),
  ];
  const meanTurnFeat = meanList(train.map((p) => baseFeat(p)[0]!));
  const meanAthFeat = meanList(train.map((p) => baseFeat(p)[1]!));
  const rawTurnAthOf = (p: SnapshotProtocol): number => {
    const f = baseFeat(p);
    return (f[0]! - meanTurnFeat) * (f[1]! - meanAthFeat);
  };
  // #157: clip the turn_x_ath magnitude to the 95th percentile of |turn_x_ath| on train
  // (quantile by linear interpolation, the sweep's definition); the sign is kept.
  const clipQ95 = quantileOf(train.map(rawTurnAthOf).map(Math.abs).sort((a, b) => a - b), 0.95);
  const turnAthOf = (p: SnapshotProtocol): number => {
    const raw = rawTurnAthOf(p);
    return Math.min(clipQ95, Math.max(-clipQ95, raw));
  };
  const feat = (p: SnapshotProtocol): number[] => [...baseFeat(p), turnAthOf(p), residAD(p), couplImp(p), ctgWinOf(p), inter393Clean(p), residOwnGrClean(p), residChainLOOClean(p), fees503ClipOf(p), altImp(p), cat551Imp(p), residDispClean(p)];
  const pred1 = (p: SnapshotProtocol): number => Math.log(impliedValue(p, snapshot.as_of, valueFit, model).implied);
  const resid = train.map((p) => Math.log(p.mcap_usd!) - pred1(p));
  const X = train.map((p) => [1, ...feat(p)]);
  const beta = olsMulti(X, resid);
  const s2hat = (p: SnapshotProtocol): number => beta[0]! + beta.slice(1).reduce((s, b, j) => s + b * feat(p)[j]!, 0);
  const fitted = train.map(s2hat);
  const residVar = meanList(resid.map((y, i) => (y - fitted[i]!) ** 2));
  const totVar = meanList(resid.map((y) => (y - meanList(resid)) ** 2));
  const r2train = totVar === 0 ? 0 : 1 - residVar / totVar;
  const tvls = train.map((p) => Math.log(p.tvl_usd)).sort((a, b) => a - b);
  const cuts: number[] = [];
  for (let k = 1; k < nBands; k++) cuts.push(quantileOf(tvls, k / nBands));
  const bandOf = (p: SnapshotProtocol): number => {
    const v = Math.log(p.tvl_usd);
    let b = 0;
    while (b < cuts.length && v > cuts[b]!) b++;
    return b;
  };
  const bandMean: number[] = new Array<number>(nBands).fill(0);
  const bandN: number[] = new Array<number>(nBands).fill(0);
  train.forEach((p) => {
    const b = bandOf(p);
    bandMean[b]! += s2hat(p);
    bandN[b]!++;
  });
  for (let b = 0; b < nBands; b++) bandMean[b] = bandN[b]! > 0 ? bandMean[b]! / bandN[b]! : 0;
  const featSd = TWOSTAGE_FEATURES.map((_, j) => sdList(train.map((p) => feat(p)[j]!)));
  return {
    valueFit,
    beta,
    betaStd: beta.slice(1).map((b, j) => b * featSd[j]!),
    cuts,
    bandMean,
    bandN,
    meds: { turn: medTurn!, ath: medAth!, cat: medCat! },
    interMeans: { turn: meanTurnFeat, ath: meanAthFeat },
    clipQ95,
    accDist: { betaResid: betaResidAD, medAD: medAD!, medCoupl: medCoupl! },
    chainTvl: { medCTG: medCTG!, winLo, winHi },
    turn30x90Clean: {
      betaResid30,
      medTurn30: medTurn30!,
      interZ: { m30, s30, m90, s90 },
      betaInterClean,
    },
    ownGrowth90Clean: { betaResidClean: betaResidOwnGrClean, medOwnGr: medOwnGr! },
    chainLOO: { betaResidClean: betaResidChainLOOClean, medChainLOO: medChainLOO! },
    fees503Clip: { clipLo, clipHi, medClip: medClip! },
    stakingShare585: { medAlt: medAlt! },
    cat551: { medCat551: medCat551! },
    disp580Clean: { betaResidClean: betaResidDispClean, medDisp: medDisp! },
    r2train,
    peersUsed: train.length,
  };
}

/** A protocol's sixteen stage-2 features under a fit (train medians for the imputed ones, train means centering the interaction, the fit's clip on the interaction's magnitude, the fit's winsor bounds on the chain-TVL growth). */
export function twoStageFeatures(fit: TwoStageFit, p: SnapshotProtocol): number[] {
  const base = [
    logTurnLagOf(p) ?? fit.meds.turn,
    logPriceAthLagOf(p) ?? fit.meds.ath,
    momFeatOf(p),
    catFeatOf(p) ?? fit.meds.cat,
    rsiBinOf(p),
  ];
  const raw = (base[0]! - fit.interMeans.turn) * (base[1]! - fit.interMeans.ath);
  // #201: accDistResid — accDist minus its OLS prediction from the protocol's
  // lagged turnover and 31 Oct market cap (train medians for any missing
  // field; the 31 Oct market-cap median comes from the stage-1 gamma fit,
  // fitted on the same train). #217: coupling-Spearman, raw, train-median
  // imputed. #263/#310: chain-TVL simple growth, train-median imputed,
  // winsorized at the fit's TRAIN 1-99% quantiles.
  const turn = base[0]!;
  const mc31 = logMcap31Of(p) ?? fit.valueFit.turn90!.medMc31;
  const ad = accDistOf(p) ?? fit.accDist.medAD;
  const b = fit.accDist.betaResid;
  const residAD = ad - (b[0]! + b[1]! * turn + b[2]! * mc31);
  const coupl = couplingSpearOf(p) ?? fit.accDist.medCoupl;
  const ctg = Math.min(fit.chainTvl.winHi, Math.max(fit.chainTvl.winLo, chainTvlSimpleOf(p) ?? fit.chainTvl.medCTG));
  // #393c: turn30x90_inter_clean — the 30-day turnover residual (same OLS as
  // the fit's, train medians for any missing field) times the 90-day residual
  // stage 1 uses, z-scored on the fit's train mean/sd, then cleaned vs [1,
  // resid30, resid90] with the fit's coefficients. #397c:
  // ownGrowth90d_residV263 — the own TVL growth minus its OLS prediction from
  // the protocol's lagged turnover, 31 Oct market cap and winsorized chain-TVL
  // growth, with the fit's coefficients. #452c: chainLOO_residV263 — the chain
  // leave-one-out growth minus its OLS prediction from the same three controls,
  // with the fit's coefficients.
  const t30 = logTurn30dOf(p) ?? fit.turn30x90Clean.medTurn30;
  const b30 = fit.turn30x90Clean.betaResid30;
  const resid30 = t30 - (b30[0]! + b30[1]! * turn + b30[2]! * mc31);
  const resid90 = logTurn90dResidOf(fit.valueFit, p);
  const z = fit.turn30x90Clean.interZ;
  const inter = ((resid30 - z.m30) / z.s30) * ((resid90 - z.m90) / z.s90);
  const bic = fit.turn30x90Clean.betaInterClean;
  const interClean = inter - (bic[0]! + bic[1]! * resid30 + bic[2]! * resid90);
  const og = ownGrowth90Of(p) ?? fit.ownGrowth90Clean.medOwnGr;
  const boc = fit.ownGrowth90Clean.betaResidClean;
  const ogClean = og - (boc[0]! + boc[1]! * turn + boc[2]! * mc31 + boc[3]! * ctg);
  const cl = chainLOOOf(p) ?? fit.chainLOO.medChainLOO;
  const bcl = fit.chainLOO.betaResidClean;
  const chainClean = cl - (bcl[0]! + bcl[1]! * turn + bcl[2]! * mc31 + bcl[3]! * ctg);
  // #590: fees503_clip95 — the chain-LOO fees growth clipped at the fit's
  // TRAIN 1-99% quantiles, train-median imputed on the clipped values.
  // #585: stakingShare585_alt_raw — the raw stak31/tvl31 share,
  // train-median imputed. #551: catlooGrowth551_raw — the raw category-mean
  // growth, train-median imputed. #580c: catGrowthDisp580_residV263 — the
  // category-growth dispersion minus its OLS prediction from the
  // protocol's lagged turnover, 31 Oct market cap and winsorized chain-TVL
  // growth, with the fit's coefficients.
  const feesRaw = fees503RawOf(p);
  const feesClip = (feesRaw === null ? fit.fees503Clip.medClip : Math.min(fit.fees503Clip.clipHi, Math.max(fit.fees503Clip.clipLo, feesRaw)));
  const alt = stakingShareAltOf(p) ?? fit.stakingShare585.medAlt;
  const cat551v = cat551RawOf(p) ?? fit.cat551.medCat551;
  const disp = disp580Of(p) ?? fit.disp580Clean.medDisp;
  const bd = fit.disp580Clean.betaResidClean;
  const dispClean = disp - (bd[0]! + bd[1]! * turn + bd[2]! * mc31 + bd[3]! * ctg);
  return [...base, Math.min(fit.clipQ95, Math.max(-fit.clipQ95, raw)), residAD, coupl, ctg, interClean, ogClean, chainClean, feesClip, alt, cat551v, dispClean];
}

/** A protocol's stage-2 score under a fit: the OLS prediction of its stage-1 residual. */
export function stage2Score(fit: TwoStageFit, p: SnapshotProtocol): number {
  const f = twoStageFeatures(fit, p);
  return fit.beta[0]! + fit.beta.slice(1).reduce((s, b, j) => s + b * f[j]!, 0);
}

/** The TVL band a protocol sits in under a fit's train cuts. */
export function twoStageBandOf(fit: TwoStageFit, p: SnapshotProtocol): number {
  const v = Math.log(p.tvl_usd);
  let b = 0;
  while (b < fit.cuts.length && v > fit.cuts[b]!) b++;
  return b;
}

/** A protocol's stage-1 log value under a fit: the radar-4 log implied value. */
export function stage1Log(fit: TwoStageFit, snapshot: Snapshot, p: SnapshotProtocol, model: ModelConstants = MODEL): number {
  return Math.log(impliedValue(p, snapshot.as_of, fit.valueFit, model).implied);
}

/**
 * A protocol's stage-2 adjustment under a fit: the stage-2 score minus the train mean
 * stage-2 score in its band — except in the bottom band, which takes no band adjustment
 * (varB, #151): the between-band part of stage 2 is discarded everywhere, and in band 0
 * the within-band part is kept whole.
 */
export function twoStageAdj(fit: TwoStageFit, p: SnapshotProtocol): number {
  const band = twoStageBandOf(fit, p);
  return stage2Score(fit, p) - (band === 0 ? 0 : fit.bandMean[band]!);
}

/**
 * A protocol's two-stage log predicted market cap (band-adjust + varB): the stage-1
 * log value plus the stage-2 adjustment — the stage-2 score minus its band's train mean,
 * except in the bottom band, where the score is taken whole.
 */
export function twoStageLogPred(fit: TwoStageFit, snapshot: Snapshot, p: SnapshotProtocol, model: ModelConstants = MODEL): number {
  return stage1Log(fit, snapshot, p, model) + twoStageAdj(fit, p);
}

/** The implied value of a two-stage log prediction: at least $1, to the dollar. */
export function twoStageImplied(fit: TwoStageFit, snapshot: Snapshot, p: SnapshotProtocol, model: ModelConstants = MODEL): number {
  return Math.max(1, Math.round(Math.exp(twoStageLogPred(fit, snapshot, p, model))));
}

/** The two-stage summary the dashboard shows, from a fit on all live peers. */
export function twoStageSummary(fit: TwoStageFit): TwoStageSummary {
  return {
    features: [...TWOSTAGE_FEATURES],
    beta: fit.beta.map(round4),
    beta_std: fit.betaStd.map(round4),
    cuts: fit.cuts.map(round3),
    band_mean: fit.bandMean.map(round4),
    r2_train: round3(fit.r2train),
    peers_used: fit.peersUsed,
    signals_as_of: SIGNALS_AS_OF,
    gamma: fit.valueFit.gamma,
    gamma2: fit.valueFit.gamma2,
    clip_q95: round4(fit.clipQ95),
  };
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
  // The two-stage (band-adjust + varB) model: fitted on train, scored on the test set only.
  // The per-split raw values are kept for the mean, so the mean is the mean of the
  // unrounded splits, as the sweep reported it (0.8842 / 0.8196, mean 0.8519).
  const tsRaw: number[] = [];
  const tsWithinRaw: number[] = [];
  const spearmanSplits: SpearmanSplitResult[] = splits.map((s) => {
    const fit = fitValue(snapshot, model, s.train, fullCategories);
    const radarPred = s.test.map((p) => Math.log(impliedValue(p, snapshot.as_of, fit, model).implied));
    const medianPred = s.test.map((p) => Math.log(predictMedianRatio(p, s.train, model)));
    const flatMultiple = medianOf(s.train.map((p) => p.mcap_usd! / p.tvl_usd)) ?? 0.25;
    const flatPred = s.test.map((p) => Math.log(p.tvl_usd * flatMultiple));
    const actual = s.test.map((p) => Math.log(p.mcap_usd!));
    const ts = fitTwoStage(snapshot, s.train, fullCategories, model);
    const tsPred = s.test.map((p) => twoStageLogPred(ts, snapshot, p, model));
    const tsSp = spearmanRaw(tsPred, actual);
    const tsWb = withinBandSpearman(s.test, tsPred, actual);
    tsRaw.push(tsSp);
    tsWithinRaw.push(tsWb);
    return {
      name: s.name,
      test: s.test.length,
      radar_spearman: spearmanCorr(radarPred, actual),
      median_spearman: spearmanCorr(medianPred, actual),
      flat_spearman: spearmanCorr(flatPred, actual),
      twostage_spearman: round4(tsSp),
      within_band_spearman: withinBandSpearman(s.test, radarPred, actual),
      twostage_within_band_spearman: round4(tsWb),
    };
  });

  // Fresh confirmation: 50 random 50/50 splits (mulberry32, seeds 77000..77049), the
  // two-stage re-fitted per split — no selection touches any test set. The mean is from
  // the unrounded per-split values, as the sweep reported it (0.7987).
  const freshTs: number[] = [];
  const freshRadar: number[] = [];
  for (let t = 0; t < 50; t++) {
    const rng = mulberry32(77000 + t);
    const sh = shuffledCopy(peers, rng);
    const half = Math.floor(sh.length / 2);
    const train = sh.slice(0, half);
    const test = sh.slice(half);
    const ts = fitTwoStage(snapshot, train, fullCategories, model);
    const tp = test.map((p) => twoStageLogPred(ts, snapshot, p, model));
    const actual = test.map((p) => Math.log(p.mcap_usd!));
    freshTs.push(spearmanRaw(tp, actual));
    const fit = fitValue(snapshot, model, train, fullCategories);
    const radarPred = test.map((p) => Math.log(impliedValue(p, snapshot.as_of, fit, model).implied));
    freshRadar.push(spearmanRaw(radarPred, actual));
  }

  // Nested confirmation: outer 5-fold over the live peers (mulberry32, seed 424242 — the
  // #133/#141 definition): each fold is scored by a two-stage fitted on the other four.
  // Each fold's Spearman is rounded to four decimals before the mean, as the sweep did
  // (0.8288).
  const nestedTs: number[] = [];
  {
    const rngN = mulberry32(424242);
    const shN = shuffledCopy(peers, rngN);
    const foldsN: SnapshotProtocol[][] = [];
    for (let k = 0; k < 5; k++) foldsN.push(shN.filter((_, j) => j % 5 === k));
    for (let k = 0; k < 5; k++) {
      const test = foldsN[k]!;
      const train = foldsN.flatMap((f, j) => (j === k ? [] : f));
      const ts = fitTwoStage(snapshot, train, fullCategories, model);
      const tp = test.map((p) => twoStageLogPred(ts, snapshot, p, model));
      const actual = test.map((p) => Math.log(p.mcap_usd!));
      nestedTs.push(round4(spearmanRaw(tp, actual)));
    }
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
    twostage_spearman_mean: round4(meanOf(tsRaw)),
    within_band_mean: round4(meanOf(spearmanSplits.map((s) => s.within_band_spearman))),
    twostage_within_band_mean: round4(meanOf(tsWithinRaw)),
    fresh_twostage_mean: round4(meanOf(freshTs)),
    fresh_radar_mean: round4(meanOf(freshRadar)),
    fresh_twostage_wins: freshTs.filter((v, i) => v > freshRadar[i]!).length,
    nested_twostage_mean: round4(meanOf(nestedTs)),
    nested_twostage_folds: nestedTs,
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
  twoStage?: TwoStageFit,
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
  // The two-stage, fitted on all live peers: a board row has no token yet, so it reads no
  // turnover, ATH, 90-day turnover, 31 Oct market cap, volume split, coupling-Spearman,
  // chain-LOO growth or momentum field — those are imputed at the fitted train median
  // (turnover, ATH, 90-day turnover, 31 Oct market cap, accDist, coupling-Spearman,
  // chain-LOO growth) or 0 (momentum, RSI bin), the same imputation validate() uses —
  // but most rows carry a real category momentum, built from category TVL. The catloo
  // stage-1 fit supplies the row's alpha, beta and growth, and the implied value — and
  // the board's order — is the two-stage's: exp(stage-1 log + stage-2 adjustment).
  const ts = twoStage ?? (() => {
    const peers = valuePeers(snapshot, model);
    const cats = [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
    return fitTwoStage(snapshot, peers, cats, model);
  })();
  const rows = [...chosen.values()];

  const watchlist = new Set(snapshot.watchlist);
  const scored = rows.map((p) => {
    const { alpha, beta, growthPct, growthMult, age } = impliedValue(p, snapshot.as_of, fit, model);
    const s1 = stage1Log(ts, snapshot, p, model);
    const adj = twoStageAdj(ts, p);
    const implied = twoStageImplied(ts, snapshot, p, model);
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
      stage1Log: s1,
      stage2Adj: adj,
      bandIdx: twoStageBandOf(ts, p),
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
      // Unrounded, so the page recomputes this row's implied value to the dollar.
      stage1_log: s.stage1Log,
      stage2_adj: s.stage2Adj,
      band_idx: s.bandIdx,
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
    stage1_log: row.model.stage1_log,
    stage2_adj: row.model.stage2_adj,
    band_idx: row.model.band_idx,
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
  // The two-stage, fitted once on all live peers: the board and the dashboard's model panel
  // share this one fit, so the coefficients the page shows are the board's own. The value
  // fit is the radar-15 catloo stage-1 fit, not the radar-4 baseline (validate() still fits
  // the radar-4 baseline separately, for the regression columns).
  const peers = valuePeers(snapshot, model);
  const fullCategories = [...new Set(snapshot.protocols.filter(isRankable).map((p) => p.category ?? 'Other'))].sort();
  const valueFit = fitValueGammaCatloo(snapshot, peers, fullCategories, model);
  const odds = fitOddsLogit(agedProtocols(snapshot), model);
  const tsFit = fitTwoStage(snapshot, peers, fullCategories, model);
  const twostage = twoStageSummary(tsFit);
  const board = buildBoard(snapshot, model, valueFit, odds, tsFit);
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
    twostage,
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

