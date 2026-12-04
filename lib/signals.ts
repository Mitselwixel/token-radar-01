// Frozen per-protocol market signals, as of the snapshot date 2026-11-14.
//
// Three fields CoinGecko carried for the live-token protocols on that date, frozen here
// so the entry is a pure function of the snapshot plus this table (no network at run time):
//   logTurnover — log(24h volume / market cap), the turnover signal (builder 08);
//   mom90Lag30 — the 90-day price momentum lagged 30 days, before the snapshot date
//     (builder 06, varian A); the model reads log1p of it, missing means 0;
//   athLog — log(current price / all-time high) with the ATH dated on or before
//     2026-11-14 (builder 07; EVAA reads its ATH from the separate evaa cache).
//
// Only live-token protocols have these fields: a protocol with no token yet has no
// price, no volume and no ATH, so a board row reads none of them and the model imputes
// the fitted median (turnover, ATH) or 0 (momentum) — see lib/model.ts fitSignalModels.
// Coverage on this snapshot: turnover 109, momentum 109, ATH 109 of the 113 live peers
// (2 peers have no turnover entry at all, 2 more carry ok=false with no value; 3 peers have
// no usable 90-day momentum — all of those read as missing and are imputed, exactly as the
// research did).
// Values are full precision: the held-out replication (Spearman 0.6733 / 0.5898) is
// rank-based, and rounding could flip a near-tie.

export const SIGNALS_AS_OF = '2026-11-14';

/** One protocol’s frozen signal fields; every field is absent when CoinGecko had none. */
export interface ProtocolSignals {
  logTurnover?: number;
  mom90Lag30?: number;
  athLog?: number;
}

/** The frozen signal table, by snapshot slug. */
export const SIGNALS: Record<string, ProtocolSignals> = {
  'across': { logTurnover: -6.235323512537871, mom90Lag30: 0.042576788934018284, athLog: -3.662220690355213 },
  'acryptos': { logTurnover: -10.869920914097673, mom90Lag30: -0.0030828771438574654, athLog: -8.23761855992876 },
  'ankr': { logTurnover: -2.0939109442838633, mom90Lag30: 0.25194819431539717, athLog: -4.123953062417059 },
  'api3': { logTurnover: -2.8151812743544893, mom90Lag30: 0.3348376795752379, athLog: -3.878117271428352 },
  'aquarius-stellar': { logTurnover: -4.121456047746409, mom90Lag30: -0.1053038308193559, athLog: -16.308654963781734 },
  'astar-dapps-staking': { logTurnover: -3.5656710577901793, mom90Lag30: 0.2523166921870523, athLog: -4.459748474229892 },
  'aura': { logTurnover: -14.353842146707596, mom90Lag30: 1.2637259127204832, athLog: -5.257259159552332 },
  'b2-buzz': { logTurnover: -1.8453597557337271, mom90Lag30: -0.18014726736431053, athLog: -1.634839380121424 },
  'babylon-protocol': { logTurnover: -1.6665819871715968, mom90Lag30: -0.07640010398773778, athLog: -2.8698169066140755 },
  'badger-dao': { logTurnover: -5.876451886693307, mom90Lag30: -0.06745594867324678, athLog: -5.8291801301163915 },
  'beefy': { logTurnover: -6.319980098568187, mom90Lag30: 0.6453139782794639, athLog: -4.3026188323138195 },
  'belt-finance': { logTurnover: -11.297583068872918, mom90Lag30: -0.1127146784608214, athLog: -9.142293894354907 },
  'benqi-lending': { logTurnover: -2.5384791590270286, mom90Lag30: 1.43928197152445, athLog: -5.442803891727005 },
  'bifi': { logTurnover: -4.563326265050041, mom90Lag30: -0.6495115094802897, athLog: -7.12832531406022 },
  'blur-bids': { logTurnover: -1.139692426993058, mom90Lag30: -0.34709213647330117, athLog: -6.643798460154049 },
  'brickken': { logTurnover: -4.300259341241938, mom90Lag30: 0.34833947527467046, athLog: -3.138527227694702 },
  'cap': { logTurnover: -2.203625239178508, mom90Lag30: 3.011095408446673, athLog: -0.1998140500432789 },
  'cbridge': { logTurnover: -1.984520439081688, mom90Lag30: 0.7241713049792442, athLog: -4.513609234750301 },
  'chutes': { logTurnover: -6.310352742486393, mom90Lag30: 0.281869373887764, athLog: -2.0737924971884834 },
  'concentrator': { logTurnover: -4.880790683215569, mom90Lag30: -0.1287931167304347, athLog: -4.154173732984062 },
  'concrete': { logTurnover: -1.0888704002508582, athLog: -1.7193334243681178 },
  'convex-finance': { logTurnover: -2.9177796181314837, mom90Lag30: 0.5281072044498438, athLog: -3.629951765795402 },
  'cronos-zkevm-bridge': { logTurnover: -13.237103709975743, mom90Lag30: -0.12429639241382573, athLog: -2.0087946778402235 },
  'dolomite': { logTurnover: -1.0893541850770365, mom90Lag30: 0.18871244372674956, athLog: -2.8886674321729395 },
  'eigencloud': { logTurnover: -2.3368166940948303, mom90Lag30: -0.021230933932544716, athLog: -3.6087891088683715 },
  'ekubo': { logTurnover: -4.342900155511046, mom90Lag30: 1.8672316342581392, athLog: -2.294376952987464 },
  'enzyme-finance': { logTurnover: -4.602958574166122, mom90Lag30: 0.06259171607913228, athLog: -5.331392213731565 },
  'equilibria': { logTurnover: -9.40254481517282, mom90Lag30: 3.866844816385705, athLog: -2.5857273032258927 },
  'evaa-protocol': { logTurnover: -1.7855287952768573, mom90Lag30: -0.4361417237945905, athLog: -0.9302241165201666 },
  'exactly': { logTurnover: -7.019668400077898, mom90Lag30: 0.22177667004286383, athLog: -4.9648755227244745 },
  'fables': { logTurnover: -1.466103599500009, athLog: -0.8261515151725624 },
  'falcon-finance': { logTurnover: -3.652452574421161, mom90Lag30: 0.6101174096172026, athLog: -2.154640739673776 },
  'flying-tulip-lend': { logTurnover: -7.845279221670868, mom90Lag30: 0.6335831631670712, athLog: -0.46094199511627865 },
  'frankencoin': { logTurnover: -12.120770278351976, athLog: -0.03548299951650641 },
  'fuel-bridge': { logTurnover: -3.490874515971896, mom90Lag30: 0.2188960396980102, athLog: -4.767138801538685 },
  'fx-protocol': { logTurnover: -3.3550224472581935, mom90Lag30: 0.6938841467915793, athLog: -2.6509846731689524 },
  'gains-network': { logTurnover: -2.6139851392905107, mom90Lag30: -0.13650127052402428, athLog: -3.5918304060427726 },
  'gearbox': { logTurnover: -7.447570957654546, mom90Lag30: 0.3283963113842614, athLog: -4.7202375130181125 },
  'gravity-bridge': { logTurnover: -10.737417663528907, mom90Lag30: -0.9370327160736851, athLog: -8.898383288166734 },
  'grove-finance': { logTurnover: -2.9704865470610042, mom90Lag30: -0.5161414242936323, athLog: -1.8745038707735082 },
  'harmonix-finance': { logTurnover: -6.42680909015938, mom90Lag30: 0.1031525665719164, athLog: -2.0291167744925116 },
  'harvest-finance': { logTurnover: -4.847886221952648, mom90Lag30: 0.44263936993300446, athLog: -4.754549566108378 },
  'hegic': { logTurnover: -6.523479671896229, mom90Lag30: 0.037048555108833536, athLog: -4.022746056199914 },
  'hipo': { logTurnover: -8.716101005992686, mom90Lag30: 0.341143493304231, athLog: -2.1372650588694992 },
  'huma': { logTurnover: -0.000800247987224146, mom90Lag30: 0.5075129637774309, athLog: -2.7146627023053083 },
  'hydration-dex': { logTurnover: -8.020609534521547, mom90Lag30: 0.37864413284676846, athLog: -1.8645311961184132 },
  'hyperlane': { logTurnover: -2.4326880259286727, mom90Lag30: -0.05436366911423429, athLog: -2.6669319397796247 },
  'index-coop': { logTurnover: -3.7594522945354893, mom90Lag30: 0.09708012279855383, athLog: -5.731449678443125 },
  'infrared-finance': { logTurnover: -1.6475314610487608, mom90Lag30: -0.6738824596826516, athLog: -5.089657613753759 },
  'inverse-finance-firm': { logTurnover: -5.958747423665671, mom90Lag30: 0.08794621775941591, athLog: -5.398300387391305 },
  'kaio': { logTurnover: -4.215632028153903, mom90Lag30: 0.678533269895726, athLog: -2.4985152562756983 },
  'kinetic': { logTurnover: -8.698392806806579, mom90Lag30: -0.2948487800109464, athLog: -5.624839149582511 },
  'kyros': { logTurnover: -7.004803393362118, mom90Lag30: -0.19150040401844137, athLog: -2.883865927014167 },
  'lido': { logTurnover: -2.481603518063849, mom90Lag30: 0.1018240731567217, athLog: -3.1802657819252063 },
  'liqwid': { logTurnover: -7.490209944940667, mom90Lag30: 0.702673933923134, athLog: -6.5768688633084365 },
  'looped-hype': { logTurnover: -10.026729452330503, mom90Lag30: 0.3313904516217876, athLog: -0.3098853307738894 },
  'mansory': { logTurnover: -3.828647831853654, mom90Lag30: -0.02391771353923955, athLog: -2.622021363965328 },
  'manta-pacific': { logTurnover: -2.5061149407710124, mom90Lag30: 0.15512843281214628, athLog: -4.465098394678799 },
  'merlins-seal': { logTurnover: -2.1110818549093637, mom90Lag30: 0.6797693764267081, athLog: -3.856104299897506 },
  'merlinswap': { logTurnover: -10.451968246185142, mom90Lag30: -0.571883442830645, athLog: -5.2672142668500594 },
  'metalx-lending': { logTurnover: -3.915565702154009, mom90Lag30: -0.22639456389084323, athLog: -2.3677160097214527 },
  'meth-protocol': { logTurnover: -4.394762933000153, mom90Lag30: -0.23014877303836367, athLog: -3.1710506744348756 },
  'morpheusai': { logTurnover: -6.491766259345371, mom90Lag30: -0.583185146666476, athLog: -5.231566197960424 },
  'obol': { logTurnover: -1.3450262200621423, mom90Lag30: -0.19357475050700002, athLog: -5.183969155089771 },
  'osmosis-dex': { logTurnover: -0.5891993091771219, mom90Lag30: 0.5058487091330897, athLog: -5.776338082078089 },
  'pinksale': { mom90Lag30: 0.1789222465118343 },
  'polygon-bridge': { logTurnover: -2.979243815311708, mom90Lag30: 0.17008262352991999, athLog: -2.7225234183442444 },
  'portal': { logTurnover: -1.633893718923364, mom90Lag30: 0.5728924146617496, athLog: -5.130351522045067 },
  'pumpbtc': { mom90Lag30: -0.47739360807016107 },
  'quickswap-dex': { logTurnover: -3.2218551080534645, mom90Lag30: -0.03308074292589991, athLog: -4.224493163968248 },
  'railgun': { logTurnover: -6.271339130169259, mom90Lag30: 0.8231259519883014, athLog: -1.1788928471135556 },
  're': { logTurnover: -1.4981966866471375, mom90Lag30: -0.13832762169608104, athLog: -1.459327374116658 },
  'renzo': { logTurnover: -1.5037734434470869, mom90Lag30: 0.6154547566673532, athLog: -4.4612403718177935 },
  'reserve-protocol': { logTurnover: -2.60906216839485, mom90Lag30: 0.6363218993429565, athLog: -4.405934957145487 },
  'reservoir-protocol': { logTurnover: -6.172985160806893, mom90Lag30: 0.10239437835755205, athLog: -4.076859533240345 },
  'resolv-usr': { logTurnover: -1.3947370268728896, mom90Lag30: -0.1856076876519731, athLog: -3.431802404427234 },
  'resupply': { logTurnover: -7.4611784625287525, mom90Lag30: 0.5915294183370341, athLog: -4.558001625603497 },
  'rocket-pool': { logTurnover: -3.8870003103789976, mom90Lag30: -0.0587366143433673, athLog: -3.8504412826163543 },
  'sdai': { logTurnover: -5.610124544529725, mom90Lag30: 0.009806569828222367, athLog: -0.10661717481630703 },
  'serum': { logTurnover: -4.7644037363715634, mom90Lag30: -0.3111009222790764, athLog: -8.125639332599862 },
  'solomon-usdv': { logTurnover: -5.166541278253345, mom90Lag30: 0.14467744838383156, athLog: -0.9547845808960214 },
  'solstice': { logTurnover: -0.5671028308050566, mom90Lag30: -0.5947612878310784, athLog: -2.8932511630383524 },
  'ssv-network': { logTurnover: -2.183641122073514, mom90Lag30: 0.3183733685230965, athLog: -3.489883860521343 },
  'stader': { logTurnover: -2.3599169528263384, mom90Lag30: 0.23823468864662356, athLog: -5.749602498335574 },
  'starknet-bridge': { logTurnover: -2.0818393216963957, mom90Lag30: 1.7253812618842548, athLog: -4.770830712406629 },
  'ston.fi': { logTurnover: -7.832160633796898, mom90Lag30: 0.03897605499431056, athLog: -4.3423968160537845 },
  'streamflow': { logTurnover: -6.037030170240676, mom90Lag30: 0.10638718194365793, athLog: -3.1288319327021332 },
  'stusdt': { mom90Lag30: -0.003989017063710909 },
  'superfluid': { logTurnover: -2.585089775780132, mom90Lag30: -0.5577940894885443, athLog: -3.1393672058799336 },
  'sushiswap': { logTurnover: -2.6292456787780356, mom90Lag30: 0.4070266149236039, athLog: -4.9300335680832585 },
  'symbiosis': { logTurnover: -3.38179944321387, mom90Lag30: -0.18307322662555037, athLog: -5.8585643178907585 },
  'synapse-cross-chain-bridge': { logTurnover: -2.0384973289320514, mom90Lag30: -0.1758079250917316, athLog: -3.726759024806125 },
  'taiko-bridge': { logTurnover: -1.403706516734906, mom90Lag30: -0.025742913980500104, athLog: -4.08578486363557 },
  'team-finance': { logTurnover: -3.5839022867015857, mom90Lag30: -0.022622493022290358, athLog: -5.008614637609643 },
  'tectonic': { logTurnover: -5.56770968386459, mom90Lag30: -0.5678354730534312, athLog: -6.325491729732644 },
  'thorchain-dex': { logTurnover: -0.7057179150131957, mom90Lag30: 0.5172679146447592, athLog: -3.644305681782056 },
  'tornado-cash': { logTurnover: -5.284632549992708, mom90Lag30: 0.2108837754323325, athLog: -4.529118625316644 },
  'treehouse-protocol': { logTurnover: -0.9334097466573305, mom90Lag30: -0.07998421055440974, athLog: -3.800594140295096 },
  'uranium.io': { logTurnover: -2.996966966370113, mom90Lag30: 0.03396147993661125, athLog: -0.20723252382937196 },
  'usd-ai': { logTurnover: -2.5257220379850707, mom90Lag30: 0.6754911192334139, athLog: -1.4843155401426318 },
  'usual-usd0': { logTurnover: -2.1641452253689426, mom90Lag30: 0.23885351245377517, athLog: -4.9843387323623665 },
  'veno-finance': { logTurnover: -7.47945659138352, mom90Lag30: -0.34015192471683786, athLog: -5.497478792343302 },
  'veranta': { logTurnover: -1.9096458937979421, mom90Lag30: 0.400744870538398, athLog: -3.462590367307949 },
  'waterneuron': { logTurnover: -7.429685179579152, mom90Lag30: -0.15914494453937011, athLog: -4.616364999013993 },
  'wise-token': { logTurnover: -6.717322615483195, mom90Lag30: 0.2589391671230339, athLog: -2.2273874405174174 },
  'xdai-stake-bridge': { logTurnover: -7.402703357421301, mom90Lag30: -0.13597534378444287, athLog: -7.425453880593566 },
  'xsy': { logTurnover: -15.854933362388525, mom90Lag30: -0.00020597685656631448, athLog: -0.014966469710085984 },
  'yield-basis': { logTurnover: -2.434883880275299, mom90Lag30: -0.03128280947288409, athLog: -2.8428335328570142 },
  'yield-yak-aggregator': { logTurnover: -8.77399473465111, mom90Lag30: -0.3482776063908706, athLog: -6.123094579042233 },
  'zama': { logTurnover: -2.9744056768332428, mom90Lag30: 0.9266763199616674, athLog: -0.61716704432478 },
  'zerobase-cedefi': { logTurnover: -2.041901616935872, mom90Lag30: -0.17527884846363562, athLog: -2.8851532649356777 },
  'zyfai': { logTurnover: -4.893051039369068, mom90Lag30: 0.40307129333686764, athLog: -1.861033893454713 },
};
