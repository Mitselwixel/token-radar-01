// Frozen per-protocol round-5 signals for the v16 stage-2 regressors
// (radar-12, final assembly #250 — builders #201 and #217). Both fields are
// lagged to 31 Oct 2026; the snapshot's 14 Nov fields are the target only:
//   accDist — share of 90-day volume (3 Aug-31 Oct 2026) that fell on days
//     whose log-return was positive (CoinGecko market_chart cache, builder
//     06); present only when >= 70 days of price+volume cover the window.
//     The model residualizes it by OLS on [1, logTurnLag31Oct, logMcap31]
//     (fit TRAIN only, median-imputed) into accDistResid, a suppressor
//     (beta negative on 46/52 fits in the sweep).
//   couplingSpear — Spearman correlation of daily log TVL changes (DefiLlama
//     tvl-daily.json) vs daily log-returns (cache 06), 90d window
//     2026-08-02..2026-10-31, n >= 30 pairs; used RAW (not residualized).
//     Beta positive on 52/52 fits in the sweep.
// A protocol with no field here reads the fitted train median for it,
// exactly as the research did. Values are full precision: the held-out
// replication is rank-based, and rounding could flip a near-tie.

export const ACCDIST217_AS_OF = '2026-11-14';

/** One protocol's frozen round-5 fields; absent when its source had none. */
export interface AccDist217Signals {
  accDist?: number;
  couplingSpear?: number;
}

/** The frozen round-5 signal table, by snapshot slug. */
export const ACCDIST217: Record<string, AccDist217Signals> = {
  'across': { accDist: 0.6198268590321787, couplingSpear: 0.21333497962711445 },
  'acryptos': { couplingSpear: 0.45245650508808405 },
  'ankr': { accDist: 0.6450318571054635, couplingSpear: 0.4269086718524921 },
  'api3': { accDist: 0.6006400628087368, couplingSpear: 0.08021566448532741 },
  'aquarius-stellar': { accDist: 0.46739549576395073, couplingSpear: 0.6043626785199819 },
  'astar-dapps-staking': { accDist: 0.3010743686355403, couplingSpear: 0.9255625265342705 },
  'aura': { accDist: 0.38989025014488415, couplingSpear: 0.14254434703872906 },
  'b2-buzz': { accDist: 0.49725742799427397, couplingSpear: 0.15836523027534263 },
  'babylon-protocol': { accDist: 0.6609651332583393, couplingSpear: 0.3556241511297691 },
  'badger-dao': { accDist: 0.5515794129102671, couplingSpear: 0.43854796888504755 },
  'beefy': { accDist: 0.3753738069784354, couplingSpear: 0.4929250524756143 },
  'belt-finance': { accDist: 0.08184871745115484, couplingSpear: 0.777338766102811 },
  'benqi-lending': { accDist: 0.64844294693898, couplingSpear: 0.375313824752027 },
  'bifi': { accDist: 0.30365161180205863, couplingSpear: 0.1274699728787292 },
  'blur-bids': { accDist: 0.49671452374204, couplingSpear: 0.5514178705189942 },
  'brickken': { accDist: 0.4749489996407071, couplingSpear: 0.1308391982549286 },
  'cap': { accDist: 0.6609803812673158, couplingSpear: -0.06353870848252871 },
  'cbridge': { accDist: 0.4090651119041519, couplingSpear: 0.3413013952339795 },
  'chutes': { accDist: 0.34062890649797867, couplingSpear: 0.9278100176976581 },
  'concentrator': { accDist: 0.37938793940824966, couplingSpear: 0.16186635944700462 },
  'concrete': { couplingSpear: 0.25483870967741934 },
  'convex-finance': { accDist: 0.5501628068921456, couplingSpear: 0.7432769477713298 },
  'cronos-zkevm-bridge': { accDist: 0.5086856179859534, couplingSpear: 0.7777631020331147 },
  'dolomite': { accDist: 0.6142762070982387, couplingSpear: 0.24392311808042144 },
  'eigencloud': { accDist: 0.4938086635084268, couplingSpear: 0.5510062970737128 },
  'ekubo': { accDist: 0.7204429302537804, couplingSpear: 0.38444995261354525 },
  'enzyme-finance': { accDist: 0.5261731236559614, couplingSpear: 0.3488084948759106 },
  'equilibria': { accDist: 0.5255324524811827, couplingSpear: 0.21542611358168695 },
  'evaa-protocol': { accDist: 0.6210924003519442, couplingSpear: 0.3067127628925382 },
  'exactly': { accDist: 0.62943713979671, couplingSpear: 0.27130098366053423 },
  'falcon-finance': { accDist: 0.6199495509649905, couplingSpear: 0.000551508416676956 },
  'flying-tulip-lend': { accDist: 0.6115347913833287, couplingSpear: 0.1838498580071614 },
  'fuel-bridge': { accDist: 0.559307702809383, couplingSpear: 0.1394822406058361 },
  'fx-protocol': { accDist: 0.543832065007565, couplingSpear: 0.4314524426883977 },
  'gains-network': { accDist: 0.5209343668843519, couplingSpear: 0.14489854714573816 },
  'gearbox': { accDist: 0.4805167663339569, couplingSpear: 0.4477342881837264 },
  'gravity-bridge': { accDist: 0.23535628991589605, couplingSpear: 0.28580525731210665 },
  'grove-finance': { accDist: 0.652624738223974, couplingSpear: -0.06925134790303329 },
  'harmonix-finance': { accDist: 0.509202723295534, couplingSpear: 0.27979585957114045 },
  'harvest-finance': { accDist: 0.5647581896037157, couplingSpear: 0.1410132938222826 },
  'hegic': { accDist: 0.39667657133763073, couplingSpear: 0.8234679178499403 },
  'hipo': { accDist: 0.6230181792410001, couplingSpear: 0.5101617483639955 },
  'huma': { accDist: 0.5741214417750738, couplingSpear: -0.056772441042103966 },
  'hydration-dex': { accDist: 0.3948493271594451, couplingSpear: 0.5035691109669046 },
  'hyperlane': { accDist: 0.6119515012338888, couplingSpear: 0.4574144956167428 },
  'index-coop': { accDist: 0.8258065244784126, couplingSpear: 0.17043256369099066 },
  'infrared-finance': { accDist: 0.3779077057234104, couplingSpear: 0.18528213359674034 },
  'inverse-finance-firm': { accDist: 0.5308521585688261, couplingSpear: 0.37873811581676753 },
  'kaio': { accDist: 0.6258522275005488, couplingSpear: 0.10528871877186484 },
  'kinetic': { accDist: 0.6716256969814829, couplingSpear: 0.478250149695326 },
  'kyros': { accDist: 0.3441094576873647, couplingSpear: 0.6274437173313577 },
  'lido': { accDist: 0.565160894397814, couplingSpear: 0.5434991974317817 },
  'liqwid': { accDist: 0.49444716117118076, couplingSpear: 0.8041954685099847 },
  'looped-hype': { accDist: 0.5238188893261418, couplingSpear: 0.8787340000823147 },
  'mansory': { accDist: 0.44413629703007645, couplingSpear: 0.9432028645511792 },
  'manta-pacific': { accDist: 0.579237215465996, couplingSpear: 0.4837881219903692 },
  'merlins-seal': { accDist: 0.5559810667954179, couplingSpear: 0.35916368275918836 },
  'merlinswap': { accDist: 0.530720114057399, couplingSpear: 0.08034004299394176 },
  'metalx-lending': { accDist: 0.38647601464555953, couplingSpear: 0.30748652096966705 },
  'meth-protocol': { accDist: 0.37969634901238974, couplingSpear: 0.23012717619459191 },
  'morpheusai': { accDist: 0.28707209821486596, couplingSpear: 0.5112812281351607 },
  'obol': { accDist: 0.42931997873856725, couplingSpear: 0.16962587973823928 },
  'osmosis-dex': { accDist: 0.5876876945415054, couplingSpear: 0.7180886529201136 },
  'polygon-bridge': { accDist: 0.557153663176447, couplingSpear: 0.7573198337243281 },
  'portal': { accDist: 0.45727459958598443, couplingSpear: 0.6523192163641602 },
  'quickswap-dex': { accDist: 0.5095581567856146, couplingSpear: -0.05417129686792608 },
  'railgun': { accDist: 0.5181725384511103, couplingSpear: 0.42679343128781333 },
  're': { accDist: 0.5017333884469646, couplingSpear: 0.19476478577602174 },
  'renzo': { accDist: 0.6859785359467863, couplingSpear: 0.40349837428489116 },
  'reserve-protocol': { accDist: 0.5392438105867776, couplingSpear: 0.44533069926328356 },
  'reservoir-protocol': { accDist: 0.7267887137070573, couplingSpear: -0.0447874223155122 },
  'resolv-usr': { accDist: 0.49050144161049325, couplingSpear: -0.06337407910441618 },
  'resupply': { accDist: 0.45067530242536796, couplingSpear: -0.09096596287607524 },
  'rocket-pool': { accDist: 0.5319050940743726, couplingSpear: 0.63457216940363 },
  'sdai': { accDist: 0.44970339191412145, couplingSpear: 0.21101370539572786 },
  'serum': { accDist: 0.41035944555865883, couplingSpear: 0.21809276865456642 },
  'solomon-usdv': { accDist: 0.6092003547993383, couplingSpear: 0.08424908424908426 },
  'solstice': { accDist: 0.37862265246413795, couplingSpear: -0.1431534757377454 },
  'ssv-network': { accDist: 0.521069743152333, couplingSpear: 0.5647199242704861 },
  'stader': { accDist: 0.4867980397563465, couplingSpear: 0.33690579083837513 },
  'starknet-bridge': { accDist: 0.6776185175715038, couplingSpear: 0.9615755031485369 },
  'ston.fi': { accDist: 0.492768912568591, couplingSpear: 0.5436638268098942 },
  'streamflow': { accDist: 0.4775728484594419, couplingSpear: 0.2755319586780261 },
  'stusdt': { accDist: 0.6387558946105246, couplingSpear: -0.07401073105298457 },
  'superfluid': { accDist: 0.5148024068367191, couplingSpear: 0.219796755911667 },
  'sushiswap': { accDist: 0.5468321158135044, couplingSpear: 0.6523521422397827 },
  'symbiosis': { accDist: 0.3866977358302419, couplingSpear: 0.044978662873399716 },
  'synapse-cross-chain-bridge': { accDist: 0.6043217562656937, couplingSpear: 0.3074371321562333 },
  'taiko-bridge': { accDist: 0.5291230070351087, couplingSpear: 0.9567353994320287 },
  'team-finance': { accDist: 0.597269453944776, couplingSpear: 0.27650256720024163 },
  'tectonic': { accDist: 0.8369224441380164, couplingSpear: 0.4609540272461621 },
  'thorchain-dex': { accDist: 0.6073863704527157, couplingSpear: 0.8762645594106269 },
  'tornado-cash': { accDist: 0.5240660730615095, couplingSpear: 0.45224513314400955 },
  'treehouse-protocol': { accDist: 0.6809728272612896, couplingSpear: 0.4742231551220315 },
  'uranium.io': { accDist: 0.4876998518586389 },
  'usd-ai': { accDist: 0.5857666029847459, couplingSpear: 0.11412931637650739 },
  'usual-usd0': { accDist: 0.47281670615810506, couplingSpear: 0.14509610239947318 },
  'veno-finance': { accDist: 0.29549343947969703, couplingSpear: 0.7063670411985019 },
  'veranta': { accDist: 0.5669919771049361, couplingSpear: 0.0743054698110878 },
  'waterneuron': { accDist: 0.5549973750115317, couplingSpear: 0.5022760011524057 },
  'wise-token': { accDist: 0.764669372971867, couplingSpear: 0.9657608293224732 },
  'xdai-stake-bridge': { accDist: 0.26624047540253926, couplingSpear: 0.2351325343364535 },
  'yield-basis': { accDist: 0.6408807191673682, couplingSpear: 0.19040210725603984 },
  'yield-yak-aggregator': { accDist: 0.45412075389174217, couplingSpear: 0.4801827386097049 },
  'zama': { accDist: 0.621617266420184, couplingSpear: 0.45017080297979173 },
  'zerobase-cedefi': { accDist: 0.5335014733934167, couplingSpear: 0.13963040704613738 },
  'zyfai': { accDist: 0.6340263080779471, couplingSpear: 0.014001728608470182 },
};
