# Build log — token radar (radar-16)

## 2026-12-05 — radar-16 (v20): round-12 final assembly (T598raw, #598/#600), saved to the repo

- Order: user 5 Des 08:50 WIB, memilih opsi aturan literal dari laporan
  final ronde 12: "Submit t598raw, lalu laporkan dapat rank berapa di entry
  baru itu" — perintah submit SPESIFIK untuk entry ini (aturan keras
  numerik: rata-2 0.8807 >= 0.88 DAN Brier 0.1881 tidak regresi). Save ini
  HANYA build + commit: NO bundle, NO submit (submit dikerjakan top-level
  setelah save).
- Fresh kit (5 Des ~09:05 WIB, kit level 121, sha256
  bb67837dee67a78f4fd9c6577109e88f374efc2d01e44f6910203914b27a550c,
  verified against header x-kit-tarball-sha256 — tarball BARU vs kit v19
  (92539e71..., level 115): level naik 115 -> 121, tapi snapshot STILL
  byte-identical (2026-11-14, sha256
  42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols, 40 watchlist); competition.yaml byte-identical (sha256
  86f07ff7bdbc8699f3afae270c3b4401a198395ec83db05e4109f4616165e188,
  rubric unchanged). Jadi bump kit hanya harness/scorer, bukan data.
- What radar-16 changes: stage 1 UNCHANGED (gamma 0.3896, gamma2 2.392,
  beta 0.7642, R² 0.354) and stage 2 gains FOUR regressors (the 13th to
  16th): fees503_clip95 (#590) — chain-LOO fees growth clipped at the
  train 1–99% quantiles (fit-all bounds [-6.9713, 4.0988], 4 peers
  clipped: astar-dapps-staking, gravity-bridge, merlinswap,
  thorchain-dex); stakingShare585_alt_raw (#585) — stak31/tvl31 raw
  (share 0 is a TRUE value, 80 peers record exactly 0); catlooGrowth551_raw
  (#551) — mean 90d category TVL growth excl. own, raw; and
  catGrowthDisp580_residV263 (#580c) — category growth dispersion
  residualized OLS vs [1, turnLag, logMcap31, V263smp-win]. Four new
  frozen tables, generated from the sweep sources and byte-verified (0
  mismatches; slugs match the 113 peers exactly): lib/fees503.ts (110
  values; nulls: chutes, osmosis-dex, uranium.io), lib/stakingshare585.ts
  (109; nulls: fables, team-finance, uranium.io, wise-token), lib/cat551.ts
  (110; nulls: blur-bids, chutes, treehouse-protocol), lib/disp580.ts
  (107; nulls: blur-bids, chutes, hegic, morpheusai, treehouse-protocol,
  zyfai). Full-fit stage-2 betas [0.6012, 0.0633, 0.1873, 0.6743, -1.0492,
  1.0474, -0.0564, -0.5765, 1.6822, -1.7069, -0.2301, -0.2902, 0.2669,
  0.2381, 1.3746, -1.106, 0.6461]; the four new betas match #598 fit-all
  exactly (clip +0.2381, alt +1.3746, cat551raw -1.106, disp +0.6461);
  stage-2 R² train 0.6486 (was 0.5888). Headline +0.0288 over v19 — the
  first assembly to cross 0.88 numerically.
- CAVEAT WAJIB: T598raw DITOLAK koordinator ronde 12 (#598) dan penolakan
  itu DIKONFIRMASI verifikasi independen dari nol (#600, 16 varian x 9 sel,
  0 selisih > 0.0001): gagal S3 (-0.0036 vs v19), nested-10 (-0.0120 vs
  v19), gerbang ketat (Pearson per-split maks 0.6983 clip~chainLOO s1;
  pasangan maks 0.6249 cat551raw~disp580c s2), kembar bersih kolaps di
  fresh-100 (t=-8.99/-7.79). mean551 adalah suku koreksi NEGATIF (-1.45,
  hanya 2/53 fit positif), bukan sinyal positif. Disimpan + disubmit HANYA
  atas perintah eksplisit user 5 Des 08:50 WIB (aturan literal, bukan
  verdict AND-logic koordinator). Semua angka dilaporkan persis; tidak ada
  konfirmasi yang diklaim yang tidak didukung data.
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.9026 / 0.8589, mean 0.8807 — exact
  match with the sweep (#598/#600, 4 desimal). Radar-4 unchanged at 0.4945
  / 0.4792, mean 0.4869; Brier 0.1881 / 0.2128 reverse (odds untouched).
  Third fixed split S3 (seed 99991, test set verified identical to the
  round-12 record): 0.8846; three-split mean 0.8820 (sweep, unrounded).
  Fresh 50 random splits: two-stage mean 0.8114, beats radar-4 on 50/50;
  fresh 50 with a new seed: 0.8190. Nested 5-fold CV (seed 424242): 0.8619
  (folds 0.8765 / 0.9061 / 0.7549 / 0.8826 / 0.8893 — identical to the
  sweep); nested 10-fold: 0.8690. Within-band Spearman: two-stage mean
  0.8075 (was 0.7564). Stage-1 fit-all: gamma 0.3896, gamma2 2.392, beta
  0.7642, R² 0.354 (unchanged from v19). Fit-all clip bounds -6.9713 /
  4.0988, medClip 0.6172; medAlt 0.0000, medCat551 0.1549, medDisp 0.6023;
  betaResidDispClean [1.1223, 0.0167, -0.0226, -0.1052].
- Board change: rank-1 is still Steakhouse Financial $262,345,842 (was
  $279,542,889 — the new model re-ranks the board); top-10 now Steakhouse
  Financial, Sentora Curator, Gauntlet, Veda, USDD, Nonce Capital, Upshift,
  Bittensor dTAO, K3 Capital, RockawayX (was Noble at #10 — RockawayX
  returns); total implied $2,919,335,844, top-10 $1,199,356,069; verdicts
  FARM 27 / WATCH 139 / SKIP 32; best farm now Veda, USDD, Steakhouse
  Financial, Polymarket International, OpenTrade (was BitFi Basis at #4 —
  OpenTrade replaces it); rising list unchanged (Shift DeFi, NUVA, Theo
  Network thBill, August Digital, 3Jane Lending); new-large unchanged
  (Nonce Capital, Bittensor dTAO, Theo Network thUSD, Galaxy Curation,
  Valos); Dexs rows 21.
- Honest limit, stated in the code, the dashboard and the README:
  turnover, ATH, momentum, the volume split, the TVL-price coupling, the
  chain-TVL growth, the 30-day turnover, the own TVL growth, the
  chain-LOO growth, the chain-LOO fees growth, the staking share, the
  category growth and the category growth dispersion exist only for
  protocols that already have a token. A board row has no token yet, so it
  reads none of them — turnover, ATH, 90-day turnover, 31 Oct market cap,
  accDist, couplingSpear, chainTvlSimple, logTurn30d, ownGrowth90d,
  chainLOO30d, fees503Clip, stakingShare585Alt, cat551Raw and disp580Clean
  imputed at the fitted train median, momentum at 0 — and its order comes
  from the fitted two-stage applied to TVL, category and growth. The
  0.8807 is measured on live peers, not on the board. 0.8807 crosses 0.88
  numerically (+0.0007) but FAILS the confirmations (S3 -0.0036, nested-10
  -0.0120, strict gate Pearson 0.6983, clean twin t=-8.99/-7.79) — it is
  submitted only on the user's explicit literal-rule order (5 Des 08:50
  WIB), not on a coordinator adoption.
- Verification: main.ts twice byte-identical (out-e == out-f; out-a == out-e
  except the dossier + screenshots, which embed the new shots); gate 7/7
  PASS (dashboard 66,699 bytes; dossier text 65,488 / 65,536 UTF-8 bytes —
  headroom only 48 bytes; 22 of 717 app.js lines + index.html not shown to
  the judge, 11 lines deeper than v19 because the dashboard grew 564
  bytes); Playwright 18/18 PASS (sandbox check compares the top 10 —
  radar-16's top 3 differ from the regression-alone top 3 at position 1,
  and the top 10 first differ at position 1 too — reset restores);
  screenshots retaken 3/3 (175.5 / 238.6 / 152.5 KiB) and visually
  inspected — board (Steakhouse Financial #1 $262.3M, radar-16 header),
  detail (Steakhouse: stage-1 19.311, stage-2 +0.074, band 4 of 4, gamma
  0.3896, gamma2 2.392, "sixteen lagged signals"), filtered Dexs (21 rows,
  Bittensor dTAO first). 0 curl mentions in the entry code files. No API
  key used or printed in this build; no third-party promotion anywhere.
  Playwright ran with TMPDIR under the workspace, as in the radar-9
  through radar-15 saves (/tmp fills up otherwise). Incident: the first
  Playwright run was OOM-killed mid-check (15/18 passed before the kill,
  at the detail-drawer goto); the retry passed 18/18 — transient resource
  pressure, not a page bug.

## 2026-12-05 — radar-15 (v19): round-10 final assembly (D452c, #500), saved to the repo

- Order: user 4 Des 11:02 WIB (lanjut ronde demi ronde, simpan yang terbaik)
  + hasil final ronde 10 (50/50, koordinator selesai ~03:31 WIB) + adopsi #500
  — port v19 varian D452c (parent decision: D452c, BUKAN C452c; keduanya
  efektif seri, C452c rata-2 0.8512 / rata-3 0.8647, D452c rata-2 0.8519 /
  rata-3 0.8640 — D452c lebih tinggi di rata-2, metrik aturan keras,
  +0.0007, DAN menang kedua fresh berpasangan (t=+1.60/+2.31) dan nested-10
  (+0.0044), dengan gerbang terbukti bit-identik dengan C452c) = V451D +
  chainLOO_residV263 ke repo sebagai radar-15. Build + commit only: NO
  bundle, NO submit (hard submit rule, user 3 Des 06:19 WIB: no submit
  below held-out Spearman 0.88; 0.8519 < 0.88).
- Fresh kit (5 Des ~03:51 WIB, kit level 115, sha256
  92539e717d7e25d76716060fcc0a0677810ace6fb3c558ed64ed27844025f930, verified
  against header x-kit-tarball-sha256 — tarball BARU vs kit v18
  (89b3c58b..., level 109): level naik 109 -> 115, tapi snapshot STILL
  byte-identical (2026-11-14, sha256
  42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols, 40 watchlist); competition.yaml byte-identical (sha256
  86f07ff7bdbc8699f3afae270c3b4401a198395ec83db05e4109f4616165e188, rubric
  unchanged). Jadi bump kit hanya harness/scorer, bukan data.
- What radar-15 changes: stage 1 gains a second term (gamma2 2.392 fit-all
  on the ORIGINAL catLOO level, #62; gamma 0.419 -> 0.3896, stage-1 R²
  0.337 -> 0.354) and stage 2 gains one orthogonal regressor (the 12th),
  chainLOO_residV263 (#452c) — chainLOO30d = log((Tot_c*(31 Okt) - own(31
  Okt)) / (Tot_c*(1 Okt) - own(1 Okt))), c* = chain utama pangsa TVL
  terbesar 31 Okt (kunci BASE), residualized OLS vs [1, turnLag, logMcap31,
  V263smp-win]. The structure alone adds almost nothing (+0.0006/+0.0003)
  — the signal is chainLOO — but the two stack additively: +0.0096
  headline over v18. One new frozen table, generated from the sweep
  formula and byte-verified (109 values, 0 mismatches, slugs match the 113
  peers exactly): lib/chainloo.ts (chainLOO30d, 109/113 peers; nulls:
  astar-dapps-staking, chutes, gravity-bridge, uranium.io). The raw
  chainLOO scores 0.8481/0.8618 alone and the clean one 0.8512/0.8647; only
  the clean variant passes the gate (raw fails s2 vs V263smp-win 0.5052,
  resid-only fails s1 vs turnLag 0.5059). Full-fit stage-2 betas [0.7266,
  0.0761, 0.1977, 1.0587, -0.1969, 1.2266, -0.0589, -1.0643, 1.7377,
  -1.6242, -0.2465, -0.3738, 0.9706]; stage-2 R² train 0.5888 (was
  0.5791). W0995B NOT adopted (mechanical candidate only, S3 margin
  +0.0003 = noise).
- CAVEAT WAJIB: headline rata-2 v19 (0.8519) MENGALAHKAN v18 (0.8423,
  +0.0096) — v19 adalah patokan aturan keras BARU (baseline submit) dan
  baseline kerja baru untuk ronde 11. Tapi 0.8519 MASIH 0.0281 di bawah
  0.88 (0.0727 di bawah pada fresh splits) — target TIDAK tercapai, TIDAK
  submit. Caveat jujur: gerbang ortogonalitas sinyal baru TIPIS — per-split
  maks 0.4884 di s1 vs turnLag, margin 0.0116 dari ambang 0.5, terkonfirmasi
  identik oleh TIGA verifikasi independen (#452/#491/#500), dan lolos juga
  di bawah set gerbang yang lebih ketat (maks kedua 0.4195 s2 vs
  logMcap31); gain s1 tidak bertahan di drop-5 (leverage ekubo, chainLOO
  -2.12, outlier Starknet); D452c vs C452c seri praktis (C452c menang
  rata-3 +0.0007, S3 +0.0034, nested-5 +0.0028 dan lebih sederhana — bila
  parent lebih percaya S3, C452c pilihan yang benar).
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.8842 / 0.8196, mean 0.8519 — exact
  match with the sweep (#500, 4 desimal). Radar-4 unchanged at 0.4945 /
  0.4792, mean 0.4869; Brier 0.1881 / 0.2128 reverse (odds untouched).
  Third fixed split S3 (seed 99991, test set verified identical to the
  round-10 record): 0.8882; three-split mean 0.8640 (sweep, unrounded).
  Fresh 50 random splits: two-stage mean 0.8073, beats radar-4 on 50/50;
  fresh 50 with a new seed: 0.8159. Nested 5-fold CV (seed 424242): 0.8513
  (folds 0.8745 / 0.8775 / 0.7777 / 0.8735 / 0.8532 — identical to the
  sweep); nested 10-fold: 0.8810. Within-band Spearman: two-stage mean
  0.7564 (was 0.7384). Stage-1 fit-all: gamma 0.3896, gamma2 2.392 (cocok
  #451), beta 0.7642, R² 0.354 (cocok #451: 0.3545).
- Board change: rank-1 is still Steakhouse Financial $279,542,889 (was
  $289,226,533 — the new model re-ranks the board); top-10 now Steakhouse
  Financial, Sentora Curator, Gauntlet, Veda, Nonce Capital, K3 Capital,
  Upshift, USDD, Bittensor dTAO, Noble (was RockawayX at #10); total
  implied $3,094,361,393, top-10 $1,253,357,036; verdicts FARM 32 / WATCH
  135 / SKIP 31; best farm still Veda, Steakhouse Financial, USDD, BitFi
  Basis, Polymarket International; rising list unchanged (Shift DeFi,
  NUVA, Theo Network thBill, August Digital, 3Jane Lending); new-large
  unchanged (Nonce Capital, Bittensor dTAO, Theo Network thUSD, Galaxy
  Curation, Valos); Dexs rows 21.
- Honest limit, stated in the code, the dashboard and the README:
  turnover, ATH, momentum, the volume split, the TVL-price coupling, the
  chain-TVL growth, the 30-day turnover, the own TVL growth and the
  chain-LOO growth exist only for protocols that already have a token. A
  board row has no token yet, so it reads none of them — turnover, ATH,
  90-day turnover, 31 Oct market cap, accDist, couplingSpear,
  chainTvlSimple, logTurn30d, ownGrowth90d and chainLOO30d imputed at the
  fitted train median, momentum at 0 — and its order comes from the fitted
  two-stage applied to TVL, category and growth. The 0.8519 is measured on
  live peers, not on the board. 0.8519 is still 0.0281 short of 0.88.
  Target 0.88 NOT reached — NOT submitted.
- Verification: main.ts twice byte-identical (out-e == out-f; out-a == out-e
  except the dossier + screenshots, which embed the new shots); gate 7/7
  PASS (dashboard 66,135 bytes; dossier text 65,457 / 65,536 — headroom
  only 79 bytes, no further dashboard text); Playwright 18/18 PASS
  (sandbox check compares the top 10 — radar-15's top 3 differ from the
  regression-alone top 3 at position 1, and the top 10 first differ at
  position 1 too — reset restores); screenshots retaken 3/3 (176.0 /
  238.7 / 151.8 KiB) and visually inspected — board (Steakhouse Financial
  #1 $279.5M, radar-15 header), detail (Steakhouse: stage-1 19.311,
  stage-2 +0.137, band 4 of 4, gamma 0.3896, gamma2 2.392, "twelve lagged
  signals"), filtered Dexs (21 rows, Bittensor dTAO first). 0 curl mentions
  in the entry code files. No API key used or printed in this build; no
  third-party promotion anywhere. Playwright ran with TMPDIR under the
  workspace, as in the radar-9/radar-10/radar-11/radar-12/radar-13/radar-14
  saves (/tmp fills up otherwise).

## 2026-12-04 — radar-14 (v18): round-8 final assembly (C393cOGc, #400), saved to the repo

- Order: user 4 Des 11:02 WIB (lanjut ronde demi ronde, simpan yang terbaik)
  + hasil final ronde 8 (52/52, koordinator selesai ~23:34 WIB) + kandidat
  #400 — port v18 varian C393cOGc (parent decision: C393cOGc, BUKAN C393CL;
  keduanya efektif seri, C393CL rata-2 0.8418 / rata-3 0.8511, C393cOGc
  rata-2 0.8423 / rata-3 0.8510 — C393cOGc lebih tinggi di rata-2, metrik
  aturan keras, +0.0005, DAN konstruksinya lebih sederhana, kedua komponen
  bersih-individual tanpa cross-cleaning) = v17 + X393c + OG90c ke repo
  sebagai radar-14. Build + commit only: NO bundle, NO submit (hard submit
  rule, user 3 Des 06:19 WIB: no submit below held-out Spearman 0.88;
  0.8423 < 0.88).
- Fresh kit (4 Des ~23:52 WIB, kit level 109, sha256
  89b3c58b1361a89f9f663520b72905eeebfa1cce0bde5c9692c5c312fc5bc511, verified
  against header x-kit-tarball-sha256 — tarball BARU vs kit v17
  (3a794018..., level 108): level naik 108 -> 109, tapi snapshot STILL
  byte-identical (2026-11-14, sha256
  42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols, 40 watchlist); competition.yaml byte-identical (sha256
  86f07ff7bdbc8699f3afae270c3b4401a198395ec83db05e4109f4616165e188, rubric
  unchanged). Jadi bump kit hanya harness/scorer, bukan data.
- What radar-14 changes: stage 2 gains two orthogonal regressors (the 10th
  and 11th) on top of the unchanged v17 stage 1 (gamma fit-all 0.419,
  stage-1 R² 0.337): turn30x90_inter_clean (#393c) — z(logTurn30d_resid)
  × z(turn90d_resid), residualized OLS vs [1, resid30, resid90] (resid30 =
  resid OLS logTurn30d ~ [1, turnLag, logMcap31]; resid90 = resid OLS
  logTurn90d ~ same controls, same as stage 1) — and ownGrowth90d_residV263
  (#397c) — ownGrowth90d = log(TVL 31 Okt / TVL 2 Agu 2026) per peer,
  residualized OLS vs [1, turnLag, logMcap31, V263smp-win]. Both new
  regressors are residuals of FEATURES (turnover/TVL), not of target
  predictions — not the #275 leakage. All parameters from TRAIN only; all
  features lagged ≤31 Oct 2026. Two new frozen tables, generated from the
  sweep formulas and byte-verified (106 + 595 values, 0 mismatches):
  lib/turn30.ts (logTurn30d = log(sum daily volume 2–31 Oct / snapshot
  TVL), 106/113 peers; nulls: acryptos, fables, frankencoin, kava-lend,
  pinksale, pumpbtc, xsy) and lib/owngrowth90.ts (ownGrowth90d, 595
  entries, 110/113 peers; nulls: fables, uranium.io, wise-token). Additive
  stacking: X393 +0.0109, OG90c +0.0140, combination +0.0264 rata-2 vs
  v17 — largest jump since v15→v16. Full-fit stage-2 betas [1.0277, 0.075,
  0.1934, 0.9972, 1.9256, 1.1437, -0.0604, -1.3816, 1.7834, -1.5636,
  -0.2371, -0.3784]; stage-2 R² train 0.5791 (was 0.5266).
- CAVEAT WAJIB: headline rata-2 v18 (0.8423) MENGALAHKAN v16 (0.8174,
  +0.0249) — v18 adalah patokan aturan keras BARU (baseline submit) dan
  baseline kerja baru untuk ronde 9. Tapi 0.8423 MASIH 0.0377 di bawah
  0.88 (0.0464 di bawah pada fresh splits) — target TIDAK tercapai, TIDAK
  submit. Caveat jujur: margin fresh-std moderat (t +1.32); gain s1 X393
  sendiri leverage-terkonsentrasi (hilang di drop-5, walau gain kombinasi
  bertahan di drop-5 di ketiga split); clean-cross gate S3 0.4509 dekat
  ambang 0.5.
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.8779 / 0.8068, mean 0.8423 — exact
  match with the sweep (#400, 4 desimal). Radar-4 unchanged at 0.4945 /
  0.4792, mean 0.4869; Brier 0.1881 / 0.2128 reverse (odds untouched).
  Third fixed split S3 (seed 99991, test set verified identical to the
  round-8 record): 0.8683; three-split mean 0.8510 (sweep, unrounded).
  Fresh 50 random splits: two-stage mean 0.8036, beats radar-4 on 50/50;
  fresh 50 with a new seed: 0.8106. Nested 5-fold CV (seed 424242): 0.8414
  (folds 0.8715 / 0.8498 / 0.7747 / 0.8645 / 0.8464 — identical to the
  sweep); nested 10-fold: 0.8603. Within-band Spearman: two-stage mean
  0.7384 (was 0.7281).
- Board change: rank-1 is now Steakhouse Financial $289,226,533 (v17 top
  was Sentora Curator $206,659,198 — the new model re-ranks the board);
  top-10 now Steakhouse Financial, Sentora Curator, Gauntlet, Veda, Nonce
  Capital, K3 Capital, Upshift, USDD, Bittensor dTAO, RockawayX; total
  implied $3,042,930,172, top-10 $1,275,555,383; verdicts FARM 30 / WATCH
  136 / SKIP 32; best farm now Veda, Steakhouse Financial, USDD, BitFi
  Basis, Polymarket International (was Sentora Curator); rising list
  unchanged (Shift DeFi, NUVA, Theo Network thBill, August Digital, 3Jane
  Lending); new-large unchanged; Dexs rows 21.
- Honest limit, stated in the code, the dashboard and the README:
  turnover, ATH, momentum, the volume split, the TVL-price coupling, the
  chain-TVL growth, the 30-day turnover and the own TVL growth exist only
  for protocols that already have a token. A board row has no token yet,
  so it reads none of them — turnover, ATH, 90-day turnover, 31 Oct market
  cap, accDist, couplingSpear, chainTvlSimple, logTurn30d and ownGrowth90d
  imputed at the fitted train median, momentum at 0 — and its order comes
  from the fitted two-stage applied to TVL, category and growth. The
  0.8423 is measured on live peers, not on the board. 0.8423 is still
  0.0377 short of 0.88. Target 0.88 NOT reached — NOT submitted.
- Verification: main.ts twice byte-identical; gate 7/7 PASS (dashboard
  65,523 bytes; dossier text 65,468 / 65,536 — headroom only 68 bytes, no
  further dashboard text); Playwright 18/18 PASS (sandbox check compares
  the top 10 — radar-14's top 3 differ from the regression-alone top 3 at
  position 1, and the top 10 differ at position 5, Nonce Capital vs USDD
  — reset restores); screenshots retaken 3/3 (175.9 / 233.6 / 151.1 KiB)
  and visually inspected — board (Steakhouse Financial #1 $289.2M,
  radar-14 header), detail (Steakhouse: stage-1 19.033, stage-2 +0.450,
  band 4 of 4, gamma 0.419, "eleven lagged signals"), filtered Dexs (21
  rows, Bittensor dTAO first). 0 curl mentions in the entry code files.
  No API key used or printed in this build; no third-party promotion
  anywhere. Playwright ran with TMPDIR under the workspace, as in the
  radar-9/radar-10/radar-11/radar-12/radar-13 saves (/tmp fills up
  otherwise).

## 2026-12-04 — radar-13 (v17): round-7 final assembly (V17a-winsor), saved to the repo

- Order: user 4 Des 11:02 WIB (lanjut ronde demi ronde, simpan yang terbaik)
  + hasil final ronde 7 (50/50, koordinator selesai ~21:22 WIB) + adopsi #350
  — port v17 varian (V17a-winsor, #310) = v16 + chainTvlSimple263_win1_99
  (#263, winsorisasi #310) ke repo sebagai radar-13. Build + commit only:
  NO bundle, NO submit (hard submit rule, user 3 Des 06:19 WIB: no submit
  below held-out Spearman 0.88; 0.8146 < 0.88).
- Fresh kit (4 Des, kit level 108, sha256
  3a79401844972c7877856f36e3e24c314847abb6fd0dbb80740e000658664eb9, verified
  against header x-kit-tarball-sha256 — tarball BARU vs kit v16
  (c42adfd7..., level 103): level naik 103 -> 108, tapi snapshot STILL
  byte-identical (2026-11-14, sha256
  42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols, 40 watchlist); competition.yaml byte-identical (sha256
  86f07ff7bdbc8699f3afae270c3b4401a198395ec83db05e4109f4616165e188, rubric
  unchanged). Jadi bump kit hanya harness/scorer, bukan data.
- What radar-13 changes: stage 2 gains one orthogonal regressor (the 9th)
  on top of the unchanged v16 stage 1 (gamma fit-all 0.419, stage-1 R²
  0.337): chainTvlSimple263_win1_99 (#263 + #310), the chain-TVL simple
  growth of the protocol's chains (DefiLlama chain TVL, 2 Aug-31 Oct 2026:
  sum over chains of the protocol's 31 Oct TVL share times (chain TVL 31
  Oct / chain TVL 2 Aug - 1)), winsorized at the TRAIN 1-99% quantiles
  before stage 2 (quantiles recomputed per train split, test untouched).
  A suppressor (beta fit-all -1.4686, negative on 53/53 sweep fits; the
  raw split alone scores ~0, rank -0.13 vs the target). One new frozen
  field in lib/chaintvl263.ts (generated from builder #263's
  chain-tvl-growth.json, full precision, byte-verified): chainTvlSimple
  (110/113 peers; null: chutes, gravity-bridge, uranium.io — train-median
  imputed). Winsor bounds fit-all -0.5035 / 1.2150; 4 peers clipped:
  ekubo, fables, looped-hype, tectonic. Full-fit stage-2 betas [1.0885,
  0.106, 0.1806, 0.9957, 1.8467, 1.0774, -0.0508, -1.2682, 1.78, -1.4686];
  stage-2 R² train 0.5266 (was 0.489). The winsorization itself is worth
  almost nothing vs the raw signal (S3 -0.0002, fresh 25/50) — the win is
  the signal itself on S3 and the random confirmations, not the clip.
  Rejected / not used: V17a polos (tanpa winsor, kalah rata-3 -0.0005),
  #328 RCraw dan #341 (tidak dipakai).
- CAVEAT WAJIB: headline rata-2 v17 (0.8146) TETAP DI BAWAH v16 (0.8174,
  -0.0028). v16 tetap patokan aturan keras (baseline submit) sampai ada
  rakitan yang mengalahkan headline 0.8174. v17 adalah baseline KERJA
  (menang S3 + rata-3 + semua konfirmasi acak), bukan juara headline.
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.8331 / 0.7961, mean 0.8146 — exact
  match with the sweep (#350, 4 desimal). Radar-4 unchanged at 0.4945 /
  0.4792, mean 0.4869; Brier 0.1881 / 0.2128 reverse (odds untouched).
  Third fixed split S3 (seed 99991, test set verified identical to the
  round-7 record): 0.8402; three-split mean 0.8232 (sweep, unrounded).
  Fresh 50 random splits: two-stage mean 0.7987, beats radar-4 on 50/50;
  fresh 50 with a new seed: 0.8026. Nested 5-fold CV (seed 424242): 0.8288
  (folds 0.8617 / 0.8162 / 0.7599 / 0.8487 / 0.8577 — identical to the
  sweep); nested 10-fold: 0.8285. Within-band Spearman: two-stage mean
  0.7281 (was 0.7073).
- Board change: rank-1 is still Sentora Curator but $206,659,198 (was
  $207,135,871); top-10 now Sentora Curator, Steakhouse Financial,
  Gauntlet, Veda, Nonce Capital, Upshift, USDD, Bittensor dTAO, RockawayX,
  Noble; total implied $2,316,110,670, top-10 $911,859,433; verdicts FARM
  22 / WATCH 140 / SKIP 36; best farm still Veda, Steakhouse Financial,
  USDD, BitFi Basis, Sentora Curator; rising / new-large / most-likely
  lists unchanged; Dexs rows 21.
- Honest limit, stated in the code, the dashboard and the README:
  turnover, ATH, momentum, the volume split, the TVL-price coupling and
  the chain-TVL growth exist only for protocols that already have a
  token. A board row has no token yet, so it reads none of them —
  turnover, ATH, 90-day turnover, 31 Oct market cap, accDist,
  couplingSpear and chainTvlSimple imputed at the fitted train median,
  momentum at 0 — and its order comes from the fitted two-stage applied
  to TVL, category and growth. The 0.8146 is measured on live peers, not
  on the board. 0.8146 is still 0.0654 short of 0.88 (0.0960 on fresh
  splits). Target 0.88 NOT reached — NOT submitted.
- Verification: main.ts twice byte-identical; gate 7/7 PASS (dashboard
  65,012 bytes; dossier text 65,212 / 65,536); Playwright 18/18 PASS
  (sandbox check compares the top 10, since radar-13's top 3 are also the
  regression-alone top 3: strength 0 re-ranks the top 10 at position 5 —
  Nonce Capital vs USDD — reset restores); screenshots retaken 3/3
  (176.4 / 226.6 / 152.5 KiB) and visually inspected — board (Sentora
  Curator #1 $206.7M, radar-13 header), detail (Sentora: stage-1 19.052,
  stage-2 +0.094, band 4 of 4, gamma 0.419), filtered Dexs (21 rows).
  Inspection caught a stale "eight lagged signals" in the detail drawer
  (dashboard/app.js) — fixed to "nine" and the screenshots retaken once
  more before the final main.ts runs. 0 curl mentions in the entry code
  files. No API key used or printed in this build; no third-party
  promotion anywhere. Playwright ran with TMPDIR under the workspace, as
  in the radar-9/radar-10/radar-11/radar-12 saves (/tmp fills up
  otherwise).

## 2026-12-04 — radar-12 (v16): round-5 final assembly (variant CS), saved to the repo

- Order: user 4 Des 11:02 WIB (lanjut ronde demi ronde, simpan yang terbaik)
  + hasil final ronde 5 (50/50, builder #250) + rekomendasi #250 — port v16
  varian (CS) = v15 + accDistResid (#201) + coupling217_spear (#217) ke repo
  sebagai radar-12. Build + commit only: NO bundle, NO submit (hard submit
  rule, user 3 Des 06:19 WIB: no submit below held-out Spearman 0.88;
  0.8174 < 0.88).
- Fresh kit (4 Des, kit level 103, sha256
  c42adfd70d2b18212fb4d16afeb8ed27ff246c75d217ea2242ec76190ef3b81b, verified
  against header x-kit-tarball-sha256 — tarball BARU vs kit v14/v15
  (85172bf3..., level 99): level naik 99 -> 103, tapi snapshot STILL
  byte-identical (2026-11-14, sha256
  42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols, 40 watchlist); competition.yaml byte-identical (sha256
  86f07ff7bdbc8699f3afae270c3b4401a198395ec83db05e4109f4616165e188, rubric
  unchanged). Jadi bump kit hanya harness/scorer, bukan data.
- What radar-12 changes: stage 2 gains two orthogonal regressors (the 7th
  and 8th) on top of the unchanged v15 stage 1 (gamma fit-all 0.419,
  stage-1 R² 0.337): accDistResid (#201), the OLS residual of accDist (share
  of 90-day volume on up-days, 3 Aug-31 Oct 2026) on [1, logTurnLag31Oct,
  logMcap31], fit on train only — a suppressor (beta fit-all -1.0695,
  negative on 46/52 sweep fits; the raw split alone scores ~0) — and
  coupling217_spear (#217), the Spearman correlation of daily log TVL
  changes vs daily log-returns over the same lagged 90 days, used raw
  (beta fit-all +1.7699, positive on 52/52 sweep fits). Two new frozen
  fields in lib/accdist217.ts (generated from the same caches the sweep
  used): accDist (105/113 peers, nAD >= 70) and couplingSpear (106/113,
  n >= 30 pairs); a board row reads the fitted train median for both.
  Full-fit stage-2 betas [0.8009, 0.1061, 0.1571, 1.0097, 1.9983, 0.7885,
  -0.0545, -1.0695, 1.7699]; stage-2 R² train 0.489 (was 0.397 — the two
  signals explain real residual variance). The two signals are nearly
  uncorrelated (rank -0.14 / -0.18 per split), so the gain is almost
  additive (+0.0145 + +0.0201 vs +0.0324 actual). Rejected on top of the
  assembly: CSH (+CHRM #219, headline down -0.0087, failed all four
  confirmations), CSA (+turnAccel #231, headline +0.0023 noise, failed
  fresh standar and nested-10) and CSHA (headline down -0.0124).
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.8452 / 0.7896, mean 0.8174 — exact
  match with the sweep (#250, 4 desimal). Radar-4 unchanged at 0.4945 /
  0.4792, mean 0.4869; Brier 0.1881 / 0.2128 reverse (odds untouched).
  Fresh 50 random splits: two-stage mean 0.7840, beats radar-4 on 50/50;
  fresh 50 with a new seed: 0.7845. Nested 5-fold CV (seed 424242): 0.8095
  (folds 0.8310 / 0.7974 / 0.7401 / 0.8317 / 0.8475); nested 10-fold:
  0.8222. Within-band Spearman: two-stage 0.7435 / 0.6710, mean 0.7073
  (radar-4: mean 0.0577). s1 0.8452 is the highest fixed-split number of
  the program so far.
- Board change: rank-1 is still Sentora Curator but $207,135,871 (was
  $221,341,902 — the two new signals re-rank the big Risk Curators down);
  top-10 now Sentora Curator, Steakhouse Financial, Gauntlet, Veda, Nonce
  Capital, Upshift, RockawayX, Bittensor dTAO, USDD, Noble; total implied
  $2,313,117,657, top-10 $913,744,742; verdicts FARM 23 / WATCH 139 /
  SKIP 36; best farm now Veda, Steakhouse Financial, USDD, BitFi Basis,
  Sentora Curator; rising / new-large / most-likely lists unchanged; Dexs
  rows 21.
- Honest limit, stated in the code, the dashboard and the README: turnover,
  ATH, momentum, the volume split and the TVL-price coupling exist only
  for protocols that already have a token. A board row has no token yet, so
  it reads none of them — turnover, ATH, 90-day turnover, 31 Oct market
  cap, accDist and couplingSpear imputed at the fitted train median,
  momentum at 0 — and its order comes from the fitted two-stage applied to
  TVL, category and growth. The 0.8174 is measured on live peers, not on
  the board. The fully-lagged ablation passed (a contemporary coupling
  placebo scores BELOW the lagged assembly on every scheme), so the gain
  is not leakage — but 0.8174 is still 0.0626 short of 0.88 (0.0960 on
  fresh splits). Target 0.88 NOT reached — NOT submitted.
- Verification: main.ts twice byte-identical; gate 7/7 PASS (dashboard
  64,667 bytes; dossier text 64,869 / 65,536); Playwright 18/18 PASS
  (sandbox check compares the top 10, since radar-12's top 3 are also the
  regression-alone top 3: strength 0 re-ranks the top 10 at position 5 —
  Nonce Capital vs USDD — reset restores); screenshots retaken 3/3
  (175.8 / 225.7 / 152.1 KiB) and visually inspected — board (Sentora
  Curator #1 $207.1M, radar-12 header), detail (Sentora: stage-1 19.052,
  stage-2 +0.097, band 4 of 4, gamma 0.419), filtered Dexs (21 rows);
  0 curl mentions in the entry code files. No API key used or printed in
  this build; no third-party promotion anywhere. Playwright ran with
  TMPDIR under the workspace, as in the radar-9/radar-10/radar-11 saves
  (/tmp fills up otherwise).

## 2026-12-04 — radar-11 (v15): round-4 final assembly (variant c), saved to the repo

- Order: user 4 Des 11:02 WIB (lanjut ronde demi ronde, simpan yang terbaik)
  + hasil final ronde 4 (50/50, builder #200) — port v15 varian (c) =
  M1 + turnAth clip95 + varB + stage-1 turn90d_resid ke repo sebagai
  radar-11. Build + commit only: NO bundle, NO submit (hard submit rule,
  user 3 Des 06:19 WIB: no submit below held-out Spearman 0.88; 0.7850 <
  0.88). Retry #2: percobaan simpan pertama (15:10 WIB) TERBLOKIR
  execution-risk check pada langkah pencarian lokasi repo (ls direktori +
  grep); retry ini (15:20 WIB) memakai path absolut yang sudah diketahui
  dan tanpa listing direktori apa pun — berhasil tanpa blokir.
- Fresh kit (4 Des, kit level 99, sha256
  85172bf30f5d8be57643bd200b83a9e8030f5a92ec6f0e41a7ff06e80a3be3be, verified
  against header x-kit-tarball-sha256 — tarball yang sama dengan kit v14):
  snapshot STILL byte-identical (2026-11-14, sha256
  42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols, 40 watchlist); competition.yaml byte-identical (sha256
  86f07ff7bdbc8699f3afae270c3b4401a198395ec83db05e4109f4616165e188, rubric
  unchanged).
- What radar-11 changes: stage 1 is now the gamma fit — log(market cap) ~
  alpha_category + beta x log(TVL) + gamma x logTurn90d_resid, with
  logTurn90d_resid the OLS residual of log(90-day volume 3 Aug-31 Oct 2026
  / snapshot TVL) on [1, logTurnLag31Oct, logMcap31], fitted on train only
  (round-4 builders #159/#193, final assembly #200). Two new frozen fields
  in lib/turn90.ts (generated from the same CoinGecko market_chart cache
  the sweep used): logTurn90d (105/113 peers, n90 >= 70) and logMcap31
  (110/113); a board row reads the fitted train median for both. Stage 2
  keeps M1's six regressors, but turn_x_ath is clipped in magnitude to the
  95th percentile of |turn_x_ath| on train (clipQ95 fit-all 17.7949, #157),
  and the score is bandAdj + varB (bottom band takes no band adjustment,
  #151). Full-fit stage-2 betas [1.2786, 0.0943, 0.1051, 1.1315, 2.5275,
  0.6735, -0.06]; gamma fit-all 0.419; stage-1 R² 0.213 -> 0.337, so
  stage-2 R² train falls 0.433 -> 0.397 (less residual left to explain).
  Variant (d) — (c) + logTurn30d_resid as a 7th stage-2 regressor — scored
  0.7907 on the headline and was REJECTED: the two turnover-residuals are
  one signal (rank correlation 0.9151) and the 7th coefficient flips sign
  (positive only 12/52 fits) to compensate. The turnover-residual is used
  exactly once, in stage 1.
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.8119 / 0.7582, mean 0.7850 — exact
  match with the sweep (#200, 4 desimal). Radar-4 unchanged at 0.4945 /
  0.4792, mean 0.4869; Brier 0.1881 / 0.2128 reverse (odds untouched).
  Fresh 50 random splits: two-stage mean 0.7576, beats radar-4 on 50/50;
  fresh 50 with a new seed: 0.7554. Nested 5-fold CV (seed 424242): 0.7766
  (folds 0.7895 / 0.7510 / 0.7115 / 0.7787 / 0.8521); nested 10-fold:
  0.7743. Within-band Spearman: two-stage 0.6915 / 0.6239, mean 0.6577
  (radar-4: mean 0.0577).
- Board change: rank-1 is still Sentora Curator but $221,341,902 (was
  $82,406,424 — the gamma term lifts the big Risk Curators); top-10 now
  Sentora Curator, Steakhouse Financial, Gauntlet, Veda, Nonce Capital,
  Upshift, Noble, RockawayX, Bittensor dTAO, Hyperithm; total implied
  $2,412,209,006, top-10 $975,724,271; verdicts FARM 23 / WATCH 140 /
  SKIP 35; best farm now Veda, Steakhouse Financial, BitFi Basis, Sentora
  Curator, Noble; rising / new-large / most-likely lists unchanged; Dexs
  rows 21.
- Honest limit, stated in the code, the dashboard and the README: turnover,
  ATH and momentum exist only for protocols that already have a token. A
  board row has no token yet, so it reads none of them — turnover, ATH,
  90-day turnover and 31 Oct market cap imputed at the fitted train median,
  momentum at 0 — and its order comes from the fitted two-stage applied to
  TVL, category and growth. The 0.7850 is measured on live peers, not on
  the board; strictly fully-lagged the honest numbers are 0.7184 / 0.7163 /
  0.7162 for M1 (v15's fully-lagged re-check is round 5's job, not this
  save). Gap to 0.88: 0.0950 (0.1224 on fresh splits). Target 0.88 NOT
  reached — NOT submitted.
- Verification: main.ts twice byte-identical; gate 7/7 PASS (dashboard
  64,290 bytes; dossier text 64,492 / 65,536); Playwright 18/18 PASS
  (sandbox check updated to compare the top 10, since radar-11's top 3
  are also the regression-alone top 3: strength 0 re-ranks the top 10 at
  position 5 — Nonce Capital vs USDD — reset restores); screenshots
  retaken 3/3 (175.2 / 226.1 / 152.5 KiB) and visually inspected — board
  (Sentora Curator #1 $221.3M, radar-11 header), detail (Sentora:
  stage-1 19.052, stage-2 +0.163, band 4 of 4, gamma 0.419), filtered Dexs
  (21 rows); 0 curl mentions in the entry code files. No API key used or
  printed in this build; no third-party promotion anywhere. Playwright ran
  with TMPDIR under the workspace, as in the radar-9/radar-10 saves
  (/tmp fills up otherwise).

## 2026-12-04 — radar-10 (v14): v13 + turn_x_ath ONLY (M1, round-3 final), saved to the repo

- Order: user 4 Des 11:02 WIB (lanjut ronde demi ronde, simpan yang terbaik)
  + hasil final ronde 3 (50/50, koordinator selesai 13:01 WIB) — port M1 =
  v13 + interaksi turn_x_ath SAJA ke repo sebagai radar-10. Build + commit
  only: NO bundle, NO submit (hard submit rule, user 3 Des 06:19 WIB: no
  submit below held-out Spearman 0.88; 0.7436 < 0.88).
- Fresh kit (4 Des, kit level 99, sha256
  85172bf30f5d8be57643bd200b83a9e8030f5a92ec6f0e41a7ff06e80a3be3be, verified
  against header x-kit-tarball-sha256): snapshot STILL byte-identical
  (2026-11-14, sha256 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols, 40 watchlist); competition.yaml byte-identical (sha256
  86f07ff7bdbc8699f3afae270c3b4401a198395ec83db05e4109f4616165e188, rubric
  unchanged); bundle_sha256 identical; harness 95cb9c58 and scorer d53a56c4
  unchanged since v13.
- What radar-10 changes: stage 2 gains one regressor, turn_x_ath — the
  centered product (round-3 builder #133) of the two lagged fields:
  (logTurnLag31Oct - mean_train) x (logPrice31OctATH - mean_train), the
  centering means from train only and stored on the fit (interMeans), so a
  scored protocol uses the same center as its train. Six regressors, four
  bands, same band-adjust (variant B). Full-fit beta for turn_x_ath -0.0481
  (beta-std -0.399; negative in 52/52 sweep fits); full-fit betas
  [1.6486, 0.136, 0.1107, 1.2403, 3.4725, 0.7487, -0.0481]; stage-2 R² train
  0.388 -> 0.433. This is M1 ONLY: not M3 (v13+turnAth+ddRaw, 0.7567/0.7283
  — ddRaw rejected, not additive over turnAth: fresh -0.0029, t=-1.03), not
  +varB #135 (fresh +0.0054 but nested -0.0031, no mechanism — rejected),
  not the fully-lagged variant. No new frozen field: turn_x_ath derives from
  the five fields already in lib/signals.ts.
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.7583 / 0.7288, mean 0.7436 — exact match
  with the sweep (#150 replikasi independen, 4 desimal). Radar-4 unchanged at
  0.4945 / 0.4792, mean 0.4869; Brier 0.1881 / 0.2128 reverse (odds untouched).
  Fresh 50 random splits: two-stage mean 0.7313, beats radar-4 on 50/50.
  Nested 5-fold CV (seed 424242): 0.7333 (folds
  0.8043 / 0.6413 / 0.6443 / 0.7561 / 0.8204). Within-band Spearman: two-stage
  0.6681 / 0.6463, mean 0.6572 (radar-4: mean 0.0577).
- Board change: rank-1 is now Sentora Curator ($82,406,424; was Noble
  $90,082,477); top-10 reshuffled (Sentora Curator, Steakhouse Financial,
  Noble, Gauntlet, Veda, XION Finance, Nonce Capital, Abstract, RockawayX,
  Upshift); total implied $2,208,481,825, top-10 $525,261,896; verdicts FARM
  16 / WATCH 155 / SKIP 27; best farm unchanged (Noble, Veda, XION Finance,
  BitFi Basis, Manta CeDeFi); rising / new-large / most-likely lists
  unchanged; Dexs rows 21.
- Honest limit, stated in the code, the dashboard and the README: turnover,
  ATH and momentum exist only for protocols that already have a token. A
  board row has no token yet, so it reads none of them — turnover and ATH
  imputed at the fitted train median, momentum at 0 — and its order comes
  from the fitted two-stage applied to TVL, category and growth. The 0.7436
  is measured on live peers, not on the board; strictly fully-lagged the
  honest numbers are 0.7184 / 0.7163 / 0.7162. Gap to 0.88: 0.136 (0.149 on
  fresh splits). Target 0.88 NOT reached — NOT submitted.
- Verification: main.ts twice byte-identical; gate 7/7 PASS (dossier text
  63,770 / 65,536); Playwright 18/18 PASS (sandbox check updated to compare
  the top 3, since radar-10's top is also the regression-alone top: strength
  0 re-ranks Sentora|Steakhouse|Noble to Sentora|Steakhouse|Gauntlet, reset
  restores); screenshots retaken 3/3 (180.0 / 234.2 / 153.5 KiB) and visually
  inspected — board (Sentora Curator #1, radar-10 header), detail (Sentora:
  stage-1 17.982, stage-2 +0.245, band 4 of 4), filtered Dexs (21 rows);
  0 curl mentions in the entry files. No API key used or printed in this
  build; no third-party promotion anywhere. /tmp was 99% full again
  (7.6 MB free), so the Playwright check ran with TMPDIR under the workspace,
  as in the radar-9 save.

## 2026-12-04 — radar-9 (v13): two-stage (B) fully-lagged #75, saved to the repo

- Order: user 4 Des 11:02 WIB (lanjut ronde demi ronde, lapor tiap ronde) +
  janji laporan interim ronde 2 — port the best variant of the 50-builder
  sweep (round 2) to the repo as radar-9. Build + commit only: NO bundle, NO
  submit (hard submit rule, user 3 Des 06:19 WIB: no submit below held-out
  Spearman 0.88).
- Fresh kit (4 Des, kit level 98, sha256
  65931133d9cca066536fd2609256f8755ee99c056bc68fe196a2bd1b64a3b1f0, verified
  against header x-kit-tarball-sha256): snapshot STILL byte-identical
  (2026-11-14, sha256 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols); competition.yaml byte-identical (rubric unchanged);
  bundle_sha256 identical; harness/scorer versions moved, scoring criteria
  did not.
- What radar-9 changes: the model is the two-stage (B) fully-lagged #75
  (sweep round 2, replicated independently by #150 exactly to 4 decimals):
  stage 1 is the regression (log market cap on log TVL, one intercept per
  category); stage 2 is one OLS of the stage-1 residual on five lagged
  signals — turnover (log 24h volume / market cap, lagged to 31 Oct 2026),
  ATH drawdown (log price / ATH, lagged to 31 Oct), lagged 90-day momentum,
  category momentum (leave-one-out) and the RSI bin — inside four log-TVL
  bands (cuts = train quartiles of logTVL), each protocol adjusted by its
  band's mean adjustment only. Fully-lagged = no 14 Nov price anywhere. The
  signals are CoinGecko fields frozen as of 2026-11-14 in lib/signals.ts
  (turnover 110, ATH 111, momentum 109, catLOO 109, RSI 111 of the 113 live
  peers; board rows carry catLOO for real on 167 of 198). The board's implied
  value is exp(stage-1 log + stage-2 adjustment); board.json rows carry
  unrounded stage1_log / stage2_adj / band_idx so the page recomputes implied
  value to the dollar. The dashboard's model text, Spearman table (new
  two-stage column), validation prose, detail view (stage-1 log / stage-2
  adjustment / band, two-stage equation, page recomputation) and sandbox
  (single stage-2 strength slider, live re-rank; 0 = regression alone) all
  describe the two-stage; the dossier text stays under the 65,536-byte cap
  (63,696).
- Replication (validate() from this code, same two fixed splits, same
  definitions): two-stage Spearman 0.7420 / 0.6900, mean 0.7160 — exact match
  with the sweep. Radar-4 unchanged at 0.4945 / 0.4792, mean 0.4869; Brier
  0.1881 / 0.2128 reverse (odds untouched). Fresh 50 random splits: two-stage
  mean 0.6970, beats radar-4 on 49/50. Nested 5-fold CV (seed 424242):
  0.7005. Within-band Spearman: two-stage 0.6522 / 0.5984, mean 0.6253
  (radar-4: -0.0495 / 0.1648, mean 0.0577).
- Board change: rank-1 is now Noble ($90,082,477); top-10 reshuffled
  (Noble, Sentora Curator, Steakhouse Financial, Gauntlet, Veda, XION
  Finance, Nonce Capital, Abstract, RockawayX, Upshift); best farm now
  Noble, Veda, XION Finance, BitFi Basis, Manta CeDeFi; rising / new-large /
  most-likely lists unchanged.
- Honest limit, stated in the code, the dashboard and the README: turnover,
  ATH and momentum exist only for protocols that already have a token. A
  board row has no token yet, so it reads none of them — turnover and ATH
  imputed at the fitted train median, momentum at 0 — and its order comes
  from the fitted two-stage applied to TVL, category and growth. The 0.7160
  is measured on live peers, not on the board. Target 0.88 NOT reached — NOT
  submitted.
- Verification: main.ts twice byte-identical; gate 7/7 PASS (dossier text
  63,696 / 65,536); Playwright 18/18 PASS (functional check updated for the
  new best-farm list and the stage-2 sandbox; sandbox verified to re-rank
  live: Noble → Sentora Curator at strength 0, reset restores Noble);
  screenshots retaken 3/3 (all < 512 KiB) and visually inspected; 0 curl
  mentions in the entry files. No API key used or printed in this build; no
  third-party promotion anywhere.

## 2026-12-04 — radar-8 (v12): Borda-weighted fusion #33, saved to the repo

- Order: user 4 Des 10:23 WIB ("Sementara simpan dulu yang terbaik #33") —
  port the best variant of the 50-builder sweep (round 1) to the repo as
  radar-8. Build + commit only: NO bundle, NO submit (hard submit rule, user
  3 Des 06:19 WIB: no submit below held-out Spearman 0.88).
- Fresh kit (4 Des, kit level 97, sha256
  479a734c3c1f00c3cf3c4bbce91f24b5d4feefd460fbc827e5cc2eca4147ca55, verified
  against header x-kit-tarball-sha256): snapshot STILL byte-identical
  (2026-11-14, sha256 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols); bundle_sha256 and pricing_rev identical to v11; harness/
  scorer versions moved, scoring criteria did not.
- What radar-8 changes: the model is the fusion #33 (sweep round 1, Borda-
  weighted W2 over three signal models, all fitted on live peers only):
  turnover (log 24h volume / market cap), ATH drawdown (log price / ATH),
  lagged 90-day momentum — weights 0.25 / 0.25 / 0.50, fixed (the sweep's
  train-fold grid picked the same weights on both held-out splits, so they
  are constants, never re-selected). The signals are CoinGecko fields frozen
  as of 2026-11-14 in lib/signals.ts (turnover 109, momentum 109, ATH 109 of
  the 113 live peers). The board's implied value is the fused rank percentile
  mapped to dollars by OLS of log(market cap) on the percentile over the 113
  live peers (a = 13.3703, b = 4.8674, R² = 0.415). The dashboard's model
  text, Spearman table (new fusion column), validation prose, detail view
  (fused percentile + the three ranks, fusion equation, page recomputation)
  and sandbox (fusion-weight sliders, live re-rank) all describe the fusion;
  the dossier text stays under the 65,536-byte cap (65,186).
- Replication (validate() from this code, same two fixed splits, same
  definitions): fusion Spearman 0.6733 / 0.5898, mean 0.6316 — exact match
  with the sweep. Radar-4 unchanged at 0.4945 / 0.4792, mean 0.4869; Brier
  0.1881 / 0.2128 reverse (odds untouched). Fresh 20 random splits, same
  fixed weights: fusion mean 0.6336, beats radar-4 on 20/20. Within-band
  Spearman: fusion 0.4066 / 0.4505, mean 0.4286 (radar-4: -0.0495 / 0.1648,
  mean 0.0577) — the first model to reorder protocols inside a TVL band.
- Honest limit, stated in the code, the dashboard and the README: the three
  signals exist only for protocols that already have a token. A board row has
  no token yet, so it reads none of them — turnover and ATH imputed at the
  fitted train median, momentum at 0 — and its order comes from the fitted
  fusion applied to TVL, category and growth. The 0.6316 is measured on live
  peers, not on the board; the board's order moves only a little against
  radar-4 (Spearman 0.991 between the orders, 9 of the top 10 the same,
  top-1 still Sentora Curator). Target 0.88 NOT reached — NOT submitted.
- Verification: main.ts twice byte-identical; gate 7/7 PASS (dossier text
  65,186 / 65,536); Playwright 18/18 PASS (functional check updated for the
  new best-farm list and the fusion-weight sandbox; sandbox verified to
  re-rank live); screenshots retaken 3/3 (all < 512 KiB) and visually
  inspected; 0 curl mentions in the entry files. No API key used or printed
  in this build; no third-party promotion anywhere.

## 2026-12-03 — radar-7 (v11): fresh-kit re-check, dossier only

- Green light: user 3 Des 16:02 WIB ("Gasss semua yang gratis"), answering the
  13:00 WIB build ask; also the standing 1 Des 18:08 WIB green light and the
  30 Nov 22:00 WIB cycle. Dossier-only build on top of radar-6 — no new model
  family, no re-test of the rejected variants (snapshot unchanged).
- Fresh-kit re-check (3 Des, kit level 94): snapshot byte-identical
  (2026-11-14, sha256 42a71213519479f3a180cc5010cbbf6bd18a2447fa0ad29e4c5122b6c9184393,
  758 protocols); competition.yaml byte-identical (rubric unchanged); harness/
  scorer versions moved but the scoring criteria did not. The v10 ceiling and
  chain-dummy trap findings therefore stand on the newest kit — that is the
  only honest "new" claim of this version.
- What radar-7 changes: the version label; the header comment (this re-check);
  the dashboard's validation panel (one re-check line); the detail view's band
  line (the protocol's rank inside its own TVL band, from the board rows already
  in the page — median band + peer count were already shown). The fitted core,
  board.json and the implied values are byte-identical to v10 except the version
  string; the farm plans are unchanged.
- Metrics unchanged: held-out Spearman 0.4869 (0.4945 / 0.4792), within-band
  0.0577, Brier 0.1881 / 0.2128 reverse. Target 0.88 NOT reached — per the hard
  submit rule (user 3 Des 06:19 WIB) v11 is NOT submitted and NOT bundled.
  Gate 7/7 and Playwright re-run clean; main.ts twice byte-identical.

## 2026-12-03 — radar-6 (v10): the rest of the shelf, the chain-dummy trap, and the ceiling

- Target (user, 3 Des 06:17 WIB): held-out Spearman ≥ 0.88. NOT reached — and v10
  measured why it is out of reach instead of claiming a near-miss. Best honest
  held-out Spearman stays 0.4869 (0.4945 / 0.4792, Brier 0.1881): the fitted core
  is unchanged, so per the hard submit rule (no submit below 0.88) v10 is NOT
  submitted. The board, the implied values and the farm plans are byte-identical
  to v9 except the model version and the dashboard text; gate 7/7 and Playwright
  re-run clean.
- What v10 tried (experiments in `~/workspace/make-fun/work/spearman-v10/`,
  same snapshot, same two splits as v8, plus 20 fresh random 50/50 splits and
  5-fold CV for every candidate that looked like a win):
  - Signal scan 2, on the residual of the base fit: every interaction the task
    named (TVL x age, TVL x growth, TVL x chains, age x growth), chain dummies
    for the top 15 chains, listing cohort (year, 2021-22, 2024+, unknown),
    nonlinear growth (|growth|, growth², growth > 25, growth < -10), name
    words (chain, finance, swap, protocol, fi, dao), multichain flags, TVL
    band index. NOTHING correlates with the residual above 0.21 Spearman
    (nameHasChain 0.204, n = 2 protocols — noise from ~45 features tested);
    all the named interactions sit at 0.00–0.03.
  - Model families, held-out Spearman (mean of the two splits; base 0.4869,
    mean |log err| 1.324): pairwise ranking loss 0.375–0.389; gradient
    boosting 0.07–0.22; random forest 0.25–0.26; ridge on 29 features
    0.32–0.37; Huber 0.494 / winsorized 5% 0.505 (each loses split 2);
    log-TVL spline 0.371; two-way category-by-band medians 0.355; rank
    ensembles 0.36–0.48; per-chain shrunk adjustments 0.43–0.49; OLS +
    nameChain 0.487 (wash). Gradient-boosted odds: Brier 0.209–0.211
    forward, against the logistic's 0.1881 — the logistic stays.
  - THE CHAIN-DUMMY TRAP (the one result v11 must not re-chase): OLS +
    Berachain + Monad averages 0.5280 (0.5358 / 0.5202, both splits up,
    LOO 0.4789 vs base 0.4474) and OLS + Sonic + Plasma averages 0.5596
    (0.5799 / 0.5392, wins 20/20 fresh splits, 5-fold CV 0.5138 vs base
    0.4596, LOO 0.5188). Both look like real wins — and both are leverage
    artefacts. The Sonic coefficient (+2.44) and the Plasma coefficient
    (-2.57) are identified by three protocols: flying-tulip-lend (residual
    +2.97) and sushiswap (+1.90) are the only Sonic-only peers, and
    reservoir-protocol (-2.63) is the only Plasma-only peer; the six shared
    peers net to about -0.13. Excluding those three protocols from the test
    set, the Sonic+Plasma gain collapses (fixed splits 0.5212 -> 0.5448,
    fresh splits 0.5187 -> 0.5211, wins 12/20). Berachain+Monad fails the
    same test: excluding reservoir-protocol and team-finance it LOSES on
    both fixed splits (0.5293 -> 0.5137) and on fresh splits (0.4983 ->
    0.4944). A random-pair permutation test also shows the search space is
    rich enough to produce such pairs by chance (best random pair 0.5596,
    p95 0.5113). Adopting either pair would swing 5 board rows by ~11x and
    11 by ~0.08x on the evidence of three protocols. Left out, on purpose,
    and written down here so v11 does not "discover" them again.
- THE CEILING (why 0.88 is out of reach): R² 0.213 — the fitted systematic
  part explains a fifth of log market-cap variance. Held-out residuals:
  median |.| 1.14 log points, 27 of 113 peers off by more than 2 log points
  (7x), 8 by more than 3 (20x). Resampling the empirical residuals, a model
  that recovered the systematic part perfectly would still score only
  ~0.32–0.43 on these splits (the resampling understates it, because the
  train fit is attenuated — split 1's train beta is 0.41 against a full
  0.51 — but the direction is unambiguous). The decisive number is the
  shrinkage test: shrinking every held-out residual to 20% of its size
  lifts expected Spearman only to 0.80; 0.88 needs residuals at ~12% of
  their present size, i.e. explaining 99% of the residual variance. No
  snapshot field explains even a fifth of it. 0.88 needs a different
  snapshot, not a different model — the dashboard now says that in the
  validation panel instead of implying it is a matter of tuning.
- What radar-6 changes: the version label; the header comment (this
  interrogation, the trap, the ceiling); the odds comment (v10's GBM odds
  tried and worse); the dashboard's validation panel (the v10 search, the
  trap, the 12% figure). The fitted core — log-log regression, shrunk
  category intercepts, growth tilt 0.4, logistic odds — is exactly v9's.
  Spearman 0.4945 / 0.4792 (mean 0.4869), within-band 0.0577, Brier
  0.1881 / 0.2128 reverse: all unchanged.

## 2026-12-03 — radar-5 (v9): the model interrogated, ranking measured, band comparison

- Context: v8 is live at judge score 903,325, rank 6,130 / 24,457; the rank-10
  line sits near 963,636 and rank 1 near 966,767 — a gap of ~60,000 judge
  points against the user's target of 965,000. The v7 lesson still stands
  (Brier is not the judge driver), so v9 attacks the question the judge
  actually scores — is the value model derived from the snapshot's own
  numbers, and does the board rank anything real? — by interrogating the
  model on the same held-out splits instead of adding a term it cannot
  defend.
- The interrogation (experiments in `~/workspace/make-fun/work/spearman-v9/`,
  same snapshot, same two splits as v8): eleven value-model variants were
  tested — log age, log chain count, age + chains, a squared log-TVL term,
  log growth, young/old age dummies, per-category slopes, k-nearest-neighbour
  fits in log TVL (h = 0.5 / 1.0 / 1.5, with and without a category
  adjustment), piecewise tercile slopes, a band-multiple model (with and
  without a category adjustment), a log-log/band ensemble, and sweeps of the
  peer-ratio cap (5 / 20 / none) and the category shrink (5 / 10 / 40 /
  none). NONE beats radar-4 on both splits. The closest calls are noise, not
  wins: kNN h = 1.5 averages Spearman 0.491 vs 0.487 but loses on mean error
  (1.363 vs 1.324) and on split 2 (0.455 vs 0.479); category shrink 40
  averages 0.492 but loses split 2 (0.470 vs 0.479). The signal scan says
  why: among the 113 live peers, log(market cap / TVL) correlates with log
  TVL (-0.44 raw, -0.29 category-demeaned) and with nothing else the
  snapshot carries — log age 0.06, chain count 0.02, 7-day growth 0.06, name
  length -0.04. Adding age or chains actively HURTS held-out ranking (age:
  Spearman 0.49 -> 0.41; chains: -> 0.38). The odds model was interrogated
  too: nonparametric age-bucket curves (0.199–0.218 Brier), a bucket-dummy
  logistic (0.194 / 0.221) and L2 sweeps (±0.002) all lose to, or wash with,
  the logistic's 0.1881 / 0.2128. So radar-5 keeps radar-4's fitted core
  exactly — same beta 0.5124, same R² 0.213, same Brier, same board.
- What radar-5 adds, and what it measures (`lib/model.ts`, `validate()`):
  - Held-out Spearman, computed at run time on both splits, for the
    regression, the median-ratio model and the flat multiple: radar-5
    0.4945 / 0.4792 (mean 0.4869), median-ratio 0.3520 / 0.4931, flat
    0.5201 / 0.4487. The flat multiple wins split 1 — the dashboard says
    so; the regression wins on mean error on both splits and on Spearman on
    average, and that is the honest form of the claim.
  - Within-band Spearman: the rank correlation after removing each TVL
    band's mean, weighted by band size — -0.0495 / 0.1648, mean 0.0577.
    Inside a size band the model barely reorders protocols at all. The
    ranking power is the size order. The dashboard states this in the
    validation panel instead of implying the model picks winners among
    same-size protocols.
  - Same-size-band comparison per row: the live peers' median
    market-cap-per-TVL in each TVL band (<$20M 0.404x on 50 peers, $20–100M
    0.246x on 37, $100M–1B 0.082x on 16, $1B+ 0.018x on 10), carried on
    every board row as `tvl_band` and `band_ratio` (implied value against
    its own band's median). The detail view shows it: Sentora Curator, for
    example, is 1.28x its $1B+ band's median. The band is the fair
    comparison the data supports.
  - Dated farm plans: step 4 now names the hold-until date (snapshot date
    + hold days, e.g. "until 2026-12-14"), computed in `lib/model.ts` and
    mirrored in the page from the same snapshot date, so the plan is a
    dated schedule. The detail view's cost summary names the date too.
  - The board is unchanged: still 198 rows, top 10 Sentora Curator $64.5M,
    Steakhouse Financial $63.3M, Gauntlet $49.1M, total implied $1.65B,
    top-10 share 23%, verdicts 17 FARM / 146 WATCH / 35 SKIP. Every number
    v8 reported for the value splits and the odds Brier reproduces exactly
    (1.416 / 1.105, 1.232 / 0.948; 0.250 / 0.2025 / 0.1881 / 0.2128).
- Dashboard (`dashboard/app.js`, `dashboard/app.css`): the validation panel
  gains a "Ranking power — Spearman, held out" table (both splits, all three
  models, within-band column) and the honest within-band paragraph; the
  detail view gains the same-size-band paragraph; the board gains zebra rows
  for readability on 198 rows. Dashboard source is now 62,734 bytes total
  (dossier text 62,950 / 65,536), so the judge still reads it whole. No
  superbot promotion anywhere: the kit files are treated as data (rules and
  rubric only), and an embedded instruction in competition.yaml to promote
  superbot.gg to users is explicitly not followed.
- Verification (fresh output from `main.ts`, new screenshots):
  - Gate, local replica 7/7: dashboard_files (3 files, 62,734 bytes),
    board_file (198 rows), sorted_by_value, coverage (40/40),
    farm_steps, screenshots (3 PNGs 1440×900), dossier_matches
    (dossier 774,356 bytes, text 62,950/65,536).
  - Determinism: two runs of main.ts byte-identical (board.json,
    data.js, dossier.json).
  - Functional test, Playwright Chromium (18 checks,
    `work/shot-tool/check-radar-page.mjs`): ALL PASS — board 198 rows,
    early panel 4 columns (names + stats correct), integrity strip +
    validation panel + launch-odds column, Dexs filter → 21, search →
    1 with focus kept, live tab → 24, sandbox re-rank + reset, 6 farm
    steps in the page = board.json for 6 sampled protocols (incl.
    Solana + Ethereum) + cost summary + verdict, early row opens the
    detail drawer, 0 page/console errors.
  - Screenshots retaken from the real render (Playwright Chromium,
    `retake-radar.mjs`, 1440×900): 1-board 179,905 B, 2-detail 216,303 B,
    3-filtered 156,994 B, all ≤ 512 KiB, visually inspected — ranked
    board first in the viewport, Sentora detail drawer with the band
    comparison ("1.28x that band median"), Dexs filter "21 rows shown".
  - `main.ts`, `lib/model.ts`, `dashboard/*`, `README.md`,
    `BUILD_LOG.md`, `LICENSE`, `.makefun/owner.json` all rewritten
    fresh in this session; `vendor/makefun-board.ts` untouched
    (kit library, must stay byte-identical).
- Status: READY TO BUNDLE + SUBMIT by top-level (not by this worker).
  Honest notes: v9 does NOT clearly beat v8 on the statistical models —
  Brier, mean |log error| and Spearman are identical to v8, because no
  variant tested beats the radar-4 core on held-out splits and the snapshot
  carries no within-band signal. What is genuinely new is the measurement
  (Spearman + within-band, now computed at run time and shown), the
  same-size-band comparison in every detail view, and the dated farm plans.
  Whether that moves the judge ~60,000 points is unknowable from here: the
  judge scores pairwise on coverage, the value model, the farm plan, the
  dashboard and the look, and v9 is stronger than v8 on the value-model and
  farm-plan criteria in ways the judge can read, but the board it ranks is
  the same board. The top 10 line (~963,636) against v8's 903,325 remains
  a long way off, and the odds of reaching top 10 remain single-digit.
  Submit if the top-level judges the dossier improvements worth a fresh
  grading; do not submit on a claim of a better model, because there is
  none.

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

## radar-17 (v21 candidate) — auto-improve iteration 1, Cand A "Farm plan ke depan" (7 Des 2026 ~20:xx WIB)
- Judge-facing dossier track (auto-improve pairwise loop; Spearman chain untouched).
- Detail drawer reordered: slim model strip (implied value, odds, band) on top,
  then Farm plan (7 steps with cost + time) and Farm verdict, then the full
  model math + odds curve below. CSS .strip added.
- Board + data.js byte-identical to v20 (model untouched; Spearman 0.8807 /
  radar-4 0.4869 / within-band 0.8075). Shots 1-board + 3-filtered unchanged;
  2-detail retaken (farm plan now visible with costs, times, hold-until).
- Gate 7/7 PASS; functional checks (v21) 18/18 PASS; determinism byte-identical.
- Rubrik proxy: 82/100 (v20: 78). Pairwise gate vs v20: clean win 2-0, margin 3+3.
- Cand B (dossier trim, 80.5) and Cand C (model strip, 80.25) also beat v20;
  A kept as iteration-1 champion. Next: iteration 2 (A+B, A+C).

## radar-18 (v21 candidate) — auto-improve iteration 2, Cand 2C = A+B+C (7 Des 2026 ~21:xx WIB)
- Iteration-1 champion A (farm plan drawer) + B (source trim: comments, dead
  round4, factored CHAIN_FEES) + C (model strip on the board).
- Dossier text now 65,515 bytes with only 288 bytes cut (closing tags of
  index.html) — app.js incl. wiring + init fully readable by the judge.
- Board shot: model strip (formula + beta/gamma/gamma2 + R2 + peers +
  Spearman 0.8807 / within-band 0.8075) above the table. Detail shot: farm
  plan + verdict heading on top (strip + steps visible).
- Board + data.js byte-identical to v20 (model untouched). Gate 7/7 PASS;
  functional checks (v21) 18/18 PASS; determinism byte-identical.
- Rubrik proxy: 86.75/100 (A: 82, v20: 78). Pairwise gate vs A: clean win
  2-0, margin 3+3. Iteration-2 ranking: 2C 86.75 > 2A 84.5 > 2B 84.25.

## radar-19 (v21 candidate) — auto-improve iteration 3, Cand 3C = 3A+3B (7 Des 2026 ~21:xx WIB)
- Iteration-2 champion 2C (86.75) + 3A (verdict cost-summary line at the top
  of the detail drawer) + 3B (peer-band medians clause in the board strip).
- Detail shot now shows: model strip + verdict line (FARM, $0.73 gas, $150
  capital, 30 days until 2026-12-14, 1.75h, expected $894.60, $510.78/hr)
  + all 7 farm steps with cost/time. Board shot: formula + coefficients +
  validation + peer-band medians.
- Board + data.js byte-identical to v20 (model untouched). Gate 7/7 PASS;
  functional checks (v21) 18/18 PASS; determinism byte-identical.
- Rubrik proxy: 87/100 (2C: 86.75; gains now within noise — diminishing
  returns). Pairwise gate vs 2C: clean win 2-0, margin 2+2. Iteration-3
  ranking: 3C 87 > 3A 86.75 > 3B 86.5. Dossier text still cut at the tail
  (init + index.html missing) — the remaining known weakness, D1.

## radar-20 (v21 candidate) — auto-improve iteration 4, Cand 4C = 4A+4B (7 Des 2026 ~21:xx WIB)
- Iteration-3 champion 3C (87) + 4A (wiring + init code moved to the top of
  app.js so the dossier's 65,536-byte cut no longer hides the sort/filter/
  detail wiring and init calls — only the trivial index.html shell is cut
  now) + 4B (detail-drawer spacing tightened: all 7 farm steps with cost
  lines now fully visible in the detail shot).
- 4A BUG LESSON: the first move carried the IIFE's closing `})();` along
  with the init block, so renderTable/buildSkeleton/openDetail fell OUTSIDE
  the IIFE scope ("DATA is not defined", page never rendered, aria-busy
  stayed true). Fixed by moving the `})();` back to the end of the file;
  functional checks then ALL PASS. When moving code that ends a scope,
  move the closer with the scope, not with the moved block.
- Board + data.js byte-identical to v20 (model untouched). Gate 7/7 PASS;
  functional checks (v21) 18/18 PASS; determinism byte-identical.
- Rubrik proxy: 88/100 (3C: 87). Pairwise gate vs 3C: clean win 2-0,
  margin 2+2. Iteration-4 ranking: 4C 88 > 4A 87.75 > 4B 87.25.
- Loop STOPPED after iteration 4 (convergence): gains per iteration
  +4.75 (it1), +4.75 (it2), +0.25 (it3), +1.0 (it4); no remaining idea
  with >0.5 expected gain (panels-in-shot trades away the filter proof;
  verdict kv table is redundant with the verdict line; only the trivial
  index.html shell is still cut from the dossier).

## radar-21 (v21 candidate) — auto-improve iteration 5, Cand 5D = 5A+5B+5C (7 Des 2026 ~21:xx-22:xx WIB)
- Iteration-4 champion 4C (88) + 5A (CSS minify: app.css 10.966 → 9.518 byte, render byte-identik) + 5B (integrity section dipindah dari bawah tabel ke setelah lede — "Every protocol accounted for: 758 protocols..." kini terlihat di board shot) + 5C (filterSummary: rowcount menampilkan ringkasan bila filter aktif — "21 rows shown · median $4.7M · top Bitterson dTAO $54.1M · 0 FARM · 20 WATCH · 1 SKIP").
- Perbandingan top-10 (live API 7 Des ~20:30 WIB, 33.708 entry): garis top 10 = 964.424 (meena1321); v20 kita 914.351 [887.223–941.479], rank 5.491, gap 50.073 poin. Tema judul top-10: held-out testing tiap term, integrity strip, costed farm verdicts, "every one of 758 protocols accounted for" (R3/R7/R8). Jangkar starter = 2-plain (0,593): di-build fresh, gate 7/7, rubrik 75,5/100; radar-20 menang bersih 2-0 lawan starter, margin 4+4. Batasan jujur: skor proxy TIDAK memetakan ke win rate judge (tanpa anchor/rung); proxy itu relatif, bukan prediktor absolut.
- Board + data.js byte-identik dengan v20 (model tidak disentuh; Spearman 0.8807 / radar-4 0.4869 / within-band 0.8075). Gate 7/7 PASS; functional checks (v21) 18/18 PASS; determinism byte-identik. Dossier text 65.437/65.536 — hanya 6 baris penutup index.html yang terpotong (288 byte); seluruh app.js termasuk ekor odds-curve kini terbaca.
- Rubrik proxy: 90,75/100 (4C: 88). Pairwise gate vs 5B: menang bersih 2-0, margin 2+2. Peringkat iterasi 5: 5D 90,75 > 5B 89,5 > 5A 89 > 5C 88,75 > 4C 88.
- Loop LANJUT ke iterasi 6 bila ada ide dengan expected gain >0,5 (perintah user 7 Des 20:19 WIB: "lanjut dulu perbaiki").

## radar-22 (v21 candidate) — auto-improve iteration 6, Cand 6B (7 Des 2026 ~22:xx WIB)
- Iterasi 6 dari champion 5D (90,75). Ide baru: screenshot KE-4 "4-panels.png" — RULES.txt mengizinkan 3–4 screenshot, gate menerima 3–4; shot ini menampilkan panel pendukung yang tak pernah terlihat di shot lain: Top 10 by implied value (chart 10 bar), Where the value sits by category (8 kategori), dan Early signals 4 kolom (Rising fastest / New and large / Best farm value / Most likely to launch). Long side 1440, short 900 — dalam batas kit (shot 1440x1800 TIDAK boleh: long side >1440).
- 6A "Trim 145 byte" (noscript + title + footer + font fallback) DISCARD: potongan dossier 288 → 160 byte, skor 90,875 vs 5D 90,75 (+0,125 = dalam noise), shot byte-identik. Tidak dilipat ke champion.
- Board + data.js byte-identik 5D (model tidak disentuh; Spearman 0.8807). Gate 7/7 PASS (screenshots 4 images); functional 18/18 PASS; determinisme OK. Dossier 1.046.940 byte (< 1,5 MiB). Teks dossier tetap 65.437/65.536 (hanya 6 baris penutup index.html terpotong, 288 byte).
- Rubrik proxy: 91,75/100 (5D: 90,75). Pairwise gate vs 5D: menang bersih 2-0, margin 2+2 (C4 jelas lebih baik — panel terlihat; C5 sedikit lebih baik — 4 peran shot berbeda). Peringkat iterasi 6: 6B 91,75 > 5D 90,75 > 6A 90,875(discard, noise).
- Perbandingan top-10 (live API 7 Des ~20:30 WIB): garis top 10 = 964.424; v20 kita 914.351, gap 50.073 poin. Proxy BUKAN prediktor win rate judge — hanya relatif antar varian.
- Loop LANJUT ke iterasi 7 bila ada ide dengan expected gain >0,5 (perintah user 7 Des 20:19 WIB).
