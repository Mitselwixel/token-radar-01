// Frozen per-protocol chain leave-one-out growth signal for the v19 stage-2
// regressor (radar-15, final assembly #500 — builder #452, chainLOO_residV263).
// The field is lagged to 31 Oct 2026; the snapshot's 14 Nov fields are the
// target only and are never used here:
//   chainLOO30d — log((Tot_c*(31 Oct) - own(31 Oct)) / (Tot_c*(1 Oct) -
//     own(1 Oct))), c* = the protocol's main chain by TVL share on 31 Oct
//     (key BASE), Tot_c from chain-history-per-chain.json #263, own from
//     chain-tvl-protocols.json #263, lastLE tolerance 14d. Present for
//     109/113 peers; null: astar-dapps-staking, chutes, gravity-bridge,
//     uranium.io.
// Stage 2 residualizes it by OLS on [1, logTurnLag31Oct, logMcap31,
// chainTvlSimple263_win1_99] (fit TRAIN only, median-imputed) — the CLEAN
// variant (c), which already discards the V263smp component, so it cannot be
// accused of repackaging chain-TVL growth (rank vs V263smp-win -0.32 pooled,
// 0.31 worst per split; per-split gate max 0.4884 s1 vs turnLag, margin
// 0.0116 from the 0.5 line — thin, confirmed by three independent
// verifications #452/#491/#500). A protocol with no field here reads the
// fitted train median for it, exactly as the research did. Values are full
// precision: the held-out replication is rank-based, and rounding could flip
// a near-tie.

export const CHAINLOO_AS_OF = '2026-11-14';

/** One protocol's frozen chain-LOO field; absent when its source had none. */
export interface ChainLOOSignals {
  chainLOO30d?: number;
}

/** The frozen chain-LOO table, by snapshot slug. */
export const CHAINLOO: Record<string, ChainLOOSignals> = {
  'across': { chainLOO30d: -0.1403 },
  'acryptos': { chainLOO30d: -0.08077 },
  'ankr': { chainLOO30d: -0.140321 },
  'api3': { chainLOO30d: -0.140265 },
  'aquarius-stellar': { chainLOO30d: -0.227174 },
  'aura': { chainLOO30d: -0.140335 },
  'b2-buzz': { chainLOO30d: -0.038258 },
  'babylon-protocol': { chainLOO30d: -0.104737 },
  'badger-dao': { chainLOO30d: -0.14035 },
  'beefy': { chainLOO30d: -0.140322 },
  'belt-finance': { chainLOO30d: -0.080646 },
  'benqi-lending': { chainLOO30d: -0.170008 },
  'bifi': { chainLOO30d: -0.116866 },
  'blur-bids': { chainLOO30d: -0.140278 },
  'brickken': { chainLOO30d: -0.081063 },
  'cap': { chainLOO30d: -0.138777 },
  'cbridge': { chainLOO30d: -0.140305 },
  'concentrator': { chainLOO30d: -0.140301 },
  'concrete': { chainLOO30d: -0.142902 },
  'convex-finance': { chainLOO30d: -0.139853 },
  'cronos-zkevm-bridge': { chainLOO30d: -0.140293 },
  'dolomite': { chainLOO30d: -0.139129 },
  'eigencloud': { chainLOO30d: -0.131281 },
  'ekubo': { chainLOO30d: -2.116602 },
  'enzyme-finance': { chainLOO30d: -0.140437 },
  'equilibria': { chainLOO30d: -0.1403 },
  'evaa-protocol': { chainLOO30d: -0.184342 },
  'exactly': { chainLOO30d: -0.068088 },
  'fables': { chainLOO30d: 0.091776 },
  'falcon-finance': { chainLOO30d: -0.15501 },
  'flying-tulip-lend': { chainLOO30d: -0.140367 },
  'frankencoin': { chainLOO30d: -0.140398 },
  'fuel-bridge': { chainLOO30d: -0.140313 },
  'fx-protocol': { chainLOO30d: -0.140106 },
  'gains-network': { chainLOO30d: 0.013122 },
  'gearbox': { chainLOO30d: -0.140333 },
  'grove-finance': { chainLOO30d: -0.110628 },
  'harmonix-finance': { chainLOO30d: -0.022492 },
  'harvest-finance': { chainLOO30d: -0.067256 },
  'hegic': { chainLOO30d: 0.011918 },
  'hipo': { chainLOO30d: -0.275428 },
  'huma': { chainLOO30d: -0.177416 },
  'hydration-dex': { chainLOO30d: -0.260725 },
  'hyperlane': { chainLOO30d: -0.0806 },
  'index-coop': { chainLOO30d: -0.140313 },
  'infrared-finance': { chainLOO30d: 0.241451 },
  'inverse-finance-firm': { chainLOO30d: -0.140461 },
  'kaio': { chainLOO30d: -0.818748 },
  'kava-lend': { chainLOO30d: -0.199723 },
  'kinetic': { chainLOO30d: -0.160413 },
  'kyros': { chainLOO30d: -0.162053 },
  'lido': { chainLOO30d: -0.084437 },
  'liqwid': { chainLOO30d: -0.168279 },
  'looped-hype': { chainLOO30d: -0.022043 },
  'mansory': { chainLOO30d: -0.080582 },
  'manta-pacific': { chainLOO30d: -0.140316 },
  'merlins-seal': { chainLOO30d: -0.077667 },
  'merlinswap': { chainLOO30d: -0.380629 },
  'metalx-lending': { chainLOO30d: -0.166743 },
  'meth-protocol': { chainLOO30d: -0.139919 },
  'morpheusai': { chainLOO30d: -0.140134 },
  'obol': { chainLOO30d: -0.147288 },
  'osmosis-dex': { chainLOO30d: 0.201332 },
  'pinksale': { chainLOO30d: -0.081114 },
  'polygon-bridge': { chainLOO30d: -0.144403 },
  'portal': { chainLOO30d: -0.139904 },
  'pumpbtc': { chainLOO30d: -0.078958 },
  'quickswap-dex': { chainLOO30d: 0.017483 },
  'railgun': { chainLOO30d: -0.140511 },
  're': { chainLOO30d: -0.143502 },
  'renzo': { chainLOO30d: -0.140228 },
  'reserve-protocol': { chainLOO30d: -0.140458 },
  'reservoir-protocol': { chainLOO30d: -0.197415 },
  'resolv-usr': { chainLOO30d: -0.140358 },
  'resupply': { chainLOO30d: -0.140397 },
  'rocket-pool': { chainLOO30d: -0.137399 },
  'sdai': { chainLOO30d: -0.181013 },
  'serum': { chainLOO30d: -0.162337 },
  'solomon-usdv': { chainLOO30d: -0.162584 },
  'solstice': { chainLOO30d: -0.165719 },
  'ssv-network': { chainLOO30d: -0.125504 },
  'stader': { chainLOO30d: -0.139559 },
  'starknet-bridge': { chainLOO30d: -0.141324 },
  'ston.fi': { chainLOO30d: -0.195719 },
  'streamflow': { chainLOO30d: -0.1615 },
  'stusdt': { chainLOO30d: -0.020834 },
  'superfluid': { chainLOO30d: -0.166448 },
  'sushiswap': { chainLOO30d: -0.140317 },
  'symbiosis': { chainLOO30d: -0.020929 },
  'synapse-cross-chain-bridge': { chainLOO30d: -0.140352 },
  'taiko-bridge': { chainLOO30d: -0.140328 },
  'team-finance': { chainLOO30d: -0.140363 },
  'tectonic': { chainLOO30d: -0.305197 },
  'thorchain-dex': { chainLOO30d: -0.048511 },
  'tornado-cash': { chainLOO30d: -0.142743 },
  'treehouse-protocol': { chainLOO30d: -0.140247 },
  'usd-ai': { chainLOO30d: -0.008963 },
  'usual-usd0': { chainLOO30d: -0.140497 },
  'veno-finance': { chainLOO30d: -0.284768 },
  'veranta': { chainLOO30d: -0.067836 },
  'waterneuron': { chainLOO30d: 0.736078 },
  'wise-token': { chainLOO30d: -0.140286 },
  'xdai-stake-bridge': { chainLOO30d: -0.140298 },
  'xsy': { chainLOO30d: -0.068022 },
  'yield-basis': { chainLOO30d: -0.140113 },
  'yield-yak-aggregator': { chainLOO30d: -0.175581 },
  'zama': { chainLOO30d: -0.14134 },
  'zerobase-cedefi': { chainLOO30d: -0.080584 },
  'zyfai': { chainLOO30d: -0.067732 },
};
