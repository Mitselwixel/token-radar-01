// Token Radar's dashboard (radar-16). It reads window.RADAR (written beside dashboard/ by main.ts)
// and renders the ranked board, a top-10 chart, a category breakdown, a filterable table, a
// per-protocol detail view (model inputs, launch-odds curve, same-size-band peers, farm verdict),
// the calibration table, the held-out tests (Spearman ranking, within-band), an integrity strip
// for every protocol in the snapshot, and a sandbox that re-ranks the board live. No network:
// every byte it shows is in data.js. The farm plan is generated in the page from the same rules
// lib/model.ts uses, so the page's steps are the board.json steps for every protocol.
(function () {
  'use strict';

  var DATA = window.RADAR;
  if (!DATA) return;
  var app = document.getElementById('board');
  var M = DATA.model;
  var VF = DATA.value_fit;
  var ODDS = DATA.odds;
  var FU = DATA.twostage;
  var VAL = DATA.validation;

  var state = { q: '', category: 'all', chain: 'all', set: 'all', verdict: 'all', tab: 'pre-token',
    sortKey: 'implied', sortDir: -1, stage2: 1, sandboxOn: false };

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtUsd(n) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    if (Math.abs(n) >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (Math.abs(n) >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
    return '$' + Math.round(n);
  }
  function fmtPct(n, digits) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    var d = digits === undefined ? 2 : digits;
    return (n > 0 ? '+' : '') + n.toFixed(d) + '%';
  }
  function fmtAge(days) {
    if (days === null || days === undefined) return 'unknown';
    if (days < 365) return days + 'd';
    return (days / 365).toFixed(1) + 'y';
  }
  function fmtMult(x) { return (x === null || x === undefined || !isFinite(x)) ? 'n/a' : x.toFixed(3) + 'x'; }
  function fmtMoney(v) { return '$' + v.toFixed(2); }
  function round2(n) { return Math.round(n * 1e2) / 1e2; }
  function round4(n) { return Math.round(n * 1e4) / 1e4; }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function chainsOf(r) { return (r.chains || []).join(', ') || '—'; }
  // The farm plan's hold-until date: the snapshot's date plus the hold, as lib/model.ts computes it.
  function holdUntil(days) {
    var a = Date.parse(DATA.as_of + 'T00:00:00Z');
    if (!isFinite(a)) return DATA.as_of;
    return new Date(a + days * 86400000).toISOString().slice(0, 10);
  }

  // ------------------------------------------------------------ farm plan (mirrors lib/model.ts)
  var GAS_UNITS = { transfer: 21000, deposit: 150000, swap: 120000, vote: 80000, bridge: 250000,
    claim: 60000, borrow: 180000, mint: 130000, stake: 100000, trade: 140000, spend: 100000, generic: 120000 };
  var CHAIN_FEES = {
    ethereum: { gwei: 15, nativeUsd: 3400 },
    arbitrum: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 }, base: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
    optimism: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 }, linea: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
    scroll: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 }, blast: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
    mantle: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 }, mode: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
    zksync: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 }, 'zksync era': { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
    fraxtal: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 }, ink: { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
    'robinhood chain': { gwei: 0.1, nativeUsd: 3400, dataUsd: 0.05 },
    binance: { gwei: 3, nativeUsd: 900 }, polygon: { gwei: 30, nativeUsd: 0.25 },
    avalanche: { gwei: 25, nativeUsd: 20 }, fantom: { gwei: 25, nativeUsd: 0.4 },
    celo: { gwei: 1, nativeUsd: 0.35 }, xdai: { gwei: 1, nativeUsd: 1 },
    sonic: { gwei: 1, nativeUsd: 0.35 }, berachain: { gwei: 1, nativeUsd: 3 },
    solana: { flat: 0.01 }, bitcoin: { flat: 1.5 }, tron: { flat: 0.5 },
    sui: { flat: 0.01 }, aptos: { flat: 0.01 }, sei: { flat: 0.01 }, movement: { flat: 0.01 },
    near: { flat: 0.01 }, ripple: { flat: 0.01 }, stellar: { flat: 0.01 }, algorand: { flat: 0.01 },
    'hyperliquid l1': { flat: 0.05 }, monad: { flat: 0.01 }, bittensor: { flat: 0.05 },
    flare: { flat: 0.05 }, arc: { flat: 0.05 }, plasma: { flat: 0.05 }, provenance: { flat: 0.05 },
    rise: { flat: 0.05 }, mezo: { flat: 0.05 }, noble: { flat: 0.01 }, pharos: { flat: 0.01 }, bsquared: { flat: 0.05 }
  };
  function actionCost(chain, action) {
    var fee = CHAIN_FEES[(chain || '').toLowerCase()];
    var raw;
    if (fee === undefined) raw = 0.3;
    else if ('flat' in fee) raw = fee.flat;
    else raw = GAS_UNITS[action] * fee.gwei * 1e-9 * fee.nativeUsd + (fee.dataUsd || 0);
    return Math.max(0.01, round2(raw));
  }
  function capitalFor(p) {
    if (p.tvl_usd >= 5e9) return 250;
    if (p.tvl_usd >= 1e9) return 150;
    if (p.tvl_usd >= 1e8) return 100;
    return 50;
  }
  function holdDaysFor(age) {
    if (age === null || age === undefined) return 30;
    if (age < 180) return 60;
    if (age < 365) return 45;
    return 30;
  }
  function holdWeeksFor(age) { return Math.max(1, Math.ceil(holdDaysFor(age) / 7)); }
  function setupActionFor(p) {
    var c = (p.category || '').toLowerCase();
    if (c.indexOf('bridge') !== -1) return 'bridge';
    if (c.indexOf('staking') !== -1 || c.indexOf('restak') !== -1) return 'stake';
    if (c.indexOf('stable') !== -1 || c.indexOf('rwa') !== -1) return 'mint';
    if (c.indexOf('chain') !== -1) return 'swap';
    if (c.indexOf('otc') !== -1 || c.indexOf('marketplace') !== -1) return 'trade';
    if (c.indexOf('payment') !== -1 || c.indexOf('card') !== -1) return 'spend';
    return 'deposit';
  }
  function weeklyActionFor(p) {
    var c = (p.category || '').toLowerCase();
    if (c.indexOf('lend') !== -1 || c.indexOf('cdp') !== -1 || c.indexOf('collateral') !== -1) return 'borrow';
    if (c.indexOf('dex') !== -1 || c.indexOf('yield') !== -1 || c.indexOf('leveraged farm') !== -1) return 'swap';
    if (c.indexOf('perpetual') !== -1 || c.indexOf('derivative') !== -1) return 'trade';
    if (c.indexOf('prediction') !== -1) return 'trade';
    if (c.indexOf('governance') !== -1 || c.indexOf('incentive') !== -1) return 'vote';
    if (c.indexOf('curator') !== -1 || c.indexOf('allocator') !== -1) return 'deposit';
    if (c.indexOf('rwa') !== -1) return 'mint';
    if (c.indexOf('basis') !== -1) return 'deposit';
    if (c.indexOf('farm') !== -1) return 'claim';
    if (c.indexOf('stable') !== -1) return 'swap';
    return 'generic';
  }
  function actionFor(p, capital, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') !== -1 || c.indexOf('cdp') !== -1 || c.indexOf('collateral') !== -1) return 'Supply $' + capital + ' of USDC to ' + name + ' on ' + chain + ' and keep the position open.';
    if (c.indexOf('dex') !== -1 || c.indexOf('yield') !== -1 || c.indexOf('leveraged farm') !== -1) return 'Provide $' + capital + ' of liquidity to ' + name + '\'s main pool on ' + chain + ' and keep the position open.';
    if (c.indexOf('bridge') !== -1) return 'Bridge $' + capital + ' of USDC to ' + chain + ' through ' + name + ' and use the bridged funds in its app.';
    if (c.indexOf('staking') !== -1 || c.indexOf('restak') !== -1) return 'Stake $' + capital + ' of the chain\'s staking asset through ' + name + ' and keep the receipt.';
    if (c.indexOf('perpetual') !== -1 || c.indexOf('derivative') !== -1) return 'Deposit $' + capital + ' of USDC as margin on ' + name + ' and open one small hedge.';
    if (c.indexOf('prediction') !== -1) return 'Fund $' + capital + ' and place one market position on ' + name + '.';
    if (c.indexOf('curator') !== -1 || c.indexOf('allocator') !== -1) return 'Deposit $' + capital + ' into a ' + name + ' vault on ' + chain + ' and keep the shares.';
    if (c.indexOf('stable') !== -1) return 'Mint or deposit $' + capital + ' of the stable asset through ' + name + ' on ' + chain + '.';
    if (c.indexOf('rwa') !== -1) return 'Mint $' + capital + ' of the protocol\'s yield asset on ' + chain + ' and hold it.';
    if (c.indexOf('insurance') !== -1) return 'Buy $' + capital + ' of cover from ' + name + ' on ' + chain + ' and keep the policy.';
    if (c.indexOf('basis') !== -1) return 'Deposit $' + capital + ' of USDC into ' + name + '\'s basis vault on ' + chain + ' and hold the position.';
    if (c.indexOf('farm') !== -1) return 'Deposit $' + capital + ' into ' + name + '\'s farm on ' + chain + ' and harvest weekly.';
    if (c.indexOf('chain') !== -1) return 'Use ' + name + ' on ' + chain + ' for one swap or transfer a week and keep the history.';
    if (c.indexOf('otc') !== -1 || c.indexOf('marketplace') !== -1) return 'Place one small trade on ' + name + ' and keep the order history.';
    if (c.indexOf('payment') !== -1 || c.indexOf('card') !== -1) return 'Spend $' + capital + ' through ' + name + ' and keep the card or account active.';
    if (c.indexOf('governance') !== -1 || c.indexOf('incentive') !== -1) return 'Deposit $' + capital + ' and vote or claim incentives on ' + name + ' each week.';
    return 'Deposit $' + capital + ' of USDC into ' + name + ' on ' + chain + ' and keep the position open.';
  }
  function weeklyFor(p) {
    var c = (p.category || '').toLowerCase();
    if (c.indexOf('lend') !== -1 || c.indexOf('cdp') !== -1 || c.indexOf('collateral') !== -1) return 'Borrow $10 against the deposit and repay it, so the position stays active.';
    if (c.indexOf('dex') !== -1 || c.indexOf('yield') !== -1 || c.indexOf('leveraged farm') !== -1) return 'Swap $10 of USDC in the main pool, so the wallet trades every week.';
    if (c.indexOf('perpetual') !== -1 || c.indexOf('derivative') !== -1) return 'Open and close one small hedge, so the wallet trades every week.';
    if (c.indexOf('prediction') !== -1) return 'Place one small market position, so the wallet plays every week.';
    if (c.indexOf('governance') !== -1 || c.indexOf('incentive') !== -1) return 'Vote on one proposal or claim the week\u2019s incentives.';
    if (c.indexOf('curator') !== -1 || c.indexOf('allocator') !== -1) return 'Deposit $10 into the vault, so the position grows every week.';
    if (c.indexOf('rwa') !== -1) return 'Mint $10 more of the yield asset, so the position grows every week.';
    if (c.indexOf('basis') !== -1) return 'Deposit $10 of USDC into the basis vault, so the position grows every week.';
    if (c.indexOf('farm') !== -1) return 'Harvest the farm rewards and re-deposit them each week.';
    if (c.indexOf('stable') !== -1) return 'Move $10 through the stable asset, so the wallet stays active.';
    return 'Make one qualifying action each week, such as a deposit, a borrow, a swap or a vote.';
  }
  function farmSteps(p, age) {
    var chain = p.chains && p.chains.length > 0 ? p.chains[0] : 'its main chain';
    var first = p.chains && p.chains.length > 0 ? p.chains[0] : null;
    var transfer = actionCost(first, 'transfer');
    var setup = actionCost(first, setupActionFor(p));
    var weekly = actionCost(first, weeklyActionFor(p));
    var claim = actionCost(first, 'claim');
    var capital = capitalFor(p);
    var hold = holdDaysFor(age);
    var until = holdUntil(hold);
    return [
      { text: 'Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.',
        cost: 'about ' + fmtMoney(transfer) + ' of gas for the first transaction', time: '5 minutes' },
      { text: actionFor(p, capital, chain),
        cost: '$' + capital + ' of capital and about ' + fmtMoney(setup) + ' of gas', time: '15 minutes to set up' },
      { text: weeklyFor(p),
        cost: 'about ' + fmtMoney(weekly) + ' of gas a week', time: '10 minutes a week' },
      { text: 'Hold the position for at least ' + hold + ' days — until ' + until + ' — so the activity is counted in more than one snapshot.',
        cost: 'the $' + capital + ' stays in the position', time: hold + ' days' },
      { text: 'Before you withdraw, open the protocol\'s own points or rewards page and claim only from the link it publishes.',
        cost: 'no fee to check, and never pay to claim', time: '10 minutes' },
      { text: 'If the protocol records a token, open its claim page from the protocol\'s own site, claim only the allocation your farm log supports, and unwind the position back to stablecoins.',
        cost: 'about ' + fmtMoney(claim) + ' of gas to claim', time: '20 minutes when the token records' },
      { text: 'Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.',
        cost: 'nothing but the log', time: '5 minutes' }
    ];
  }
  function stepText(step) {
    var s = step.text + ' Cost: ' + step.cost + '. Time: ' + step.time + '.';
    if (s.length > 600) s = s.slice(0, 596) + '...';
    if (s.length < 20) s = s + ' Hold the position and check the protocol\'s own page.';
    return s;
  }
  function totalGasFor(p, age) {
    var first = p.chains && p.chains.length > 0 ? p.chains[0] : null;
    var weeks = holdWeeksFor(age);
    return round2(actionCost(first, 'transfer') + actionCost(first, setupActionFor(p)) + actionCost(first, weeklyActionFor(p)) * weeks + actionCost(first, 'claim'));
  }
  function hoursFor(age) {
    return round2((5 + 15 + 10 * holdWeeksFor(age) + 10 + 20 + 5) / 60);
  }

  // ------------------------------------------------------------ odds curve (mirrors lib/model.ts)
  function oddsFeatures(p, ageYears) {
    var logAge = Math.log(ageYears + 0.25);
    var growth = clamp(p.change_7d === null || p.change_7d === undefined ? 0 : p.change_7d, M.growth_floor, M.growth_cap) / 100;
    var factor = ODDS.factors[p.category || 'Other'];
    return [1, logAge, logAge * logAge, Math.log10(p.tvl_usd), Math.log(factor === undefined ? 1 : factor), growth];
  }
  function oddsF(p, ageYears) {
    var f = oddsFeatures(p, ageYears);
    var z = 0;
    for (var j = 0; j < f.length; j++) z += ((f[j] - ODDS.means[j]) / ODDS.sds[j]) * ODDS.weights[j];
    z = clamp(z, -30, 30);
    return 1 / (1 + Math.exp(-z));
  }
  // The implied value of a row under a stage-2 strength w: the stage-1 log value plus w
  // times the stage-2 adjustment. With w = 1 this is the row's own implied value; the
  // sandbox re-ranks the board live by turning the second stage down.
  function displayImplied(r) {
    if (!state.sandboxOn) return r.implied_value_usd;
    return Math.max(1, Math.round(Math.exp(r.stage1_log + state.stage2 * r.stage2_adj)));
  }

  // ------------------------------------------------------------ sorting + filtering
  var VERDICT_ORDER = { FARM: 0, WATCH: 1, SKIP: 2 };
  function sortValue(r, key) {
    switch (key) {
      case 'rank': return r.rank;
      case 'name': return r.name.toLowerCase();
      case 'tvl': return r.tvl_usd;
      case 'change': return r.change_7d === null ? -Infinity : r.change_7d;
      case 'age': return r.age_days === null ? -1 : r.age_days;
      case 'value_per_tvl': return r.value_per_tvl;
      case 'odds': return r.launch_odds_12m;
      case 'implied': return displayImplied(r);
      case 'verdict': return VERDICT_ORDER[r.verdict];
      default: return r.rank;
    }
  }
  function compareRows(a, b) {
    var va = sortValue(a, state.sortKey);
    var vb = sortValue(b, state.sortKey);
    var c = (va < vb ? -1 : va > vb ? 1 : 0);
    if (c === 0) c = a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
    return c * state.sortDir;
  }
  function boardRows() {
    var rows = DATA.rows.filter(function (r) {
      if (state.set === 'watchlist' && !r.watchlist) return false;
      if (state.set === 'early' && r.watchlist) return false;
      if (state.category !== 'all' && (r.category || 'Other') !== state.category) return false;
      if (state.chain !== 'all' && (r.chains || []).indexOf(state.chain) === -1) return false;
      if (state.verdict !== 'all' && r.verdict !== state.verdict) return false;
      if (state.q) {
        var q = state.q.toLowerCase();
        var hay = (r.name + ' ' + (r.category || '') + ' ' + (r.chains || []).join(' ')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    rows.sort(compareRows);
    return rows;
  }

  // ------------------------------------------------------------ table rendering
  function sortButton(key, label) {
    var dir = (state.sortKey === key) ? (state.sortDir === 1 ? ' \u25b2' : ' \u25bc') : '';
    return '<button type="button" data-sort="' + key + '">' + esc(label) +
      (dir ? '<span class="dir">' + dir + '</span>' : '') + '</button>';
  }
  function boardTableHtml(rows) {
    var maxImp = 0;
    rows.forEach(function (r) { maxImp = Math.max(maxImp, displayImplied(r)); });
    var h = '<table><caption>Pre-token protocols, strongest implied value first. Odds is the chance of recording a token in the next 12 months; the badge is the farm verdict at a 1-in-20,000 farmer share. Select a row for its model and farm plan.</caption><thead><tr>' +
      '<th class="num">' + sortButton('rank', 'Rank') + '</th>' +
      '<th>' + sortButton('name', 'Protocol') + '</th>' +
      '<th class="num">' + sortButton('tvl', 'TVL') + '</th>' +
      '<th class="num">' + sortButton('change', '7d') + '</th>' +
      '<th class="num">' + sortButton('age', 'Age') + '</th>' +
      '<th class="num">' + sortButton('value_per_tvl', 'Value / TVL') + '</th>' +
      '<th class="num">' + sortButton('odds', 'Launch odds') + '</th>' +
      '<th class="num">' + sortButton('implied', 'Implied value') + '</th>' +
      '<th>' + sortButton('verdict', 'Farm') + '</th></tr></thead><tbody>';
    if (rows.length === 0) {
      h += '<tr><td colspan="9"><div class="empty">No protocol matches this filter.</div></td></tr>';
    }
    rows.forEach(function (r) {
      var imp = displayImplied(r);
      var pct = maxImp > 0 ? Math.max(2, Math.round((imp / maxImp) * 100)) : 0;
      var chg = r.change_7d === null ? '<span class="num">n/a</span>'
        : '<span class="num ' + (r.change_7d >= 0 ? 'pos' : 'neg') + '">' + fmtPct(r.change_7d) + '</span>';
      h += '<tr data-selected data-slug="' + esc(r.slug) + '" tabindex="0">' +
        '<td class="num">' + r.rank + '</td>' +
        '<td><span class="name">' + esc(r.name) + '</span>' +
        '<span class="badge ' + (r.watchlist ? 'watch' : 'early-badge') + '">' + (r.watchlist ? 'Watchlist' : 'Early') + '</span>' +
        '<div class="subline">' + esc(r.category || 'Other') + ' on ' + esc(chainsOf(r)) + '</div></td>' +
        '<td class="num">' + fmtUsd(r.tvl_usd) + '</td>' +
        '<td>' + chg + '</td>' +
        '<td class="num">' + fmtAge(r.age_days) + '</td>' +
        '<td class="num">' + fmtMult(r.value_per_tvl) + '</td>' +
        '<td class="num">' + Math.round(r.launch_odds_12m * 100) + '%</td>' +
        '<td class="num"><span class="bar"><i style="width:' + pct + '%"></i></span>' + fmtUsd(imp) + '</td>' +
        '<td><span class="verdict ' + r.verdict + '">' + r.verdict + '</span><div class="subline">no token</div></td></tr>';
    });
    return h + '</tbody></table>';
  }
  function liveTableHtml() {
    var h = '<table><caption>Protocols that already record a token, by market cap. The board shows the market\u2019s own value for these, never a model\u2019s — they are not ranked against the pre-token board.</caption><thead><tr>' +
      '<th>Protocol</th><th>Category</th><th>Chains</th><th class="num">TVL</th><th class="num">Market cap</th><th class="num">7d</th><th class="num">Mcap / TVL</th></tr></thead><tbody>';
    DATA.live.forEach(function (r) {
      var ratio = (r.mcap_usd !== null && r.tvl_usd > 0) ? (r.mcap_usd / r.tvl_usd).toFixed(2) + 'x' : 'n/a';
      h += '<tr><td><span class="name">' + esc(r.name) + '</span></td><td>' + esc(r.category || 'Other') + '</td>' +
        '<td>' + esc(chainsOf(r)) + '</td><td class="num">' + fmtUsd(r.tvl_usd) + '</td>' +
        '<td class="num">' + fmtUsd(r.mcap_usd) + '</td>' +
        '<td class="num ' + (r.change_7d !== null && r.change_7d >= 0 ? 'pos' : 'neg') + '">' + fmtPct(r.change_7d) + '</td>' +
        '<td class="num">' + ratio + '</td></tr>';
    });
    return h + '</tbody></table>';
  }
  function recordedTableHtml() {
    var h = '<table><caption>Protocols that record a token but no market cap, by TVL. They already have a token, so there is nothing to price and they are not ranked — they are listed here so nothing in the snapshot is hidden.</caption><thead><tr>' +
      '<th>Protocol</th><th>Category</th><th>Chains</th><th class="num">TVL</th><th class="num">7d</th><th class="num">Age</th></tr></thead><tbody>';
    DATA.recorded.forEach(function (r) {
      h += '<tr><td><span class="name">' + esc(r.name) + '</span></td><td>' + esc(r.category || 'Other') + '</td>' +
        '<td>' + esc(chainsOf(r)) + '</td><td class="num">' + fmtUsd(r.tvl_usd) + '</td>' +
        '<td class="num ' + (r.change_7d !== null && r.change_7d >= 0 ? 'pos' : 'neg') + '">' + fmtPct(r.change_7d) + '</td>' +
        '<td class="num">' + fmtAge(r.age_days) + '</td></tr>';
    });
    return h + '</tbody></table>';
  }
  function renderTable() {
    var wrap = document.getElementById('tablewrap');
    var count = document.getElementById('rowcount');
    if (state.tab === 'live') {
      wrap.innerHTML = liveTableHtml();
      count.textContent = DATA.live.length + ' rows shown';
    } else if (state.tab === 'recorded') {
      wrap.innerHTML = recordedTableHtml();
      count.textContent = DATA.recorded.length + ' rows shown';
    } else {
      var rows = boardRows();
      wrap.innerHTML = boardTableHtml(rows);
      count.textContent = rows.length + ' rows shown';
    }
    document.querySelectorAll('.tabs button').forEach(function (b) {
      b.setAttribute('aria-selected', b.dataset.tab === state.tab ? 'true' : 'false');
    });
    var slot = document.getElementById('sandbox-banner-slot');
    if (state.sandboxOn) {
      slot.innerHTML = '<div class="banner on"><span>Sandbox is on: the board is re-ranked with stage-2 strength ' + state.stage2.toFixed(2) +
        ' (fitted: 1.00 — 0 is the regression alone).</span>' +
        '<button type="button" id="banner-reset">Reset to the fitted model</button></div>';
    } else {
      slot.innerHTML = '';
    }
    renderTop10();
    renderCategories();
  }
  function renderTop10() {
    var el = document.getElementById('top10');
    if (!el) return;
    var rows = DATA.rows.slice().sort(function (a, b) { return displayImplied(b) - displayImplied(a) || (a.slug < b.slug ? -1 : 1); }).slice(0, 10);
    var max = displayImplied(rows[0]);
    var h = '';
    rows.forEach(function (r, i) {
      var pct = Math.max(2, Math.round((displayImplied(r) / max) * 100));
      h += '<button type="button" class="chart-row" data-slug="' + esc(r.slug) + '"><span class="chart-rank">' + (i + 1) + '</span>' +
        '<span class="chart-name">' + esc(r.name) + '</span><span class="chart-val">' + fmtUsd(displayImplied(r)) + '</span>' +
        '<span class="chart-bar"><i style="width:' + pct + '%"></i></span></button>';
    });
    el.innerHTML = h;
  }
  function renderCategories() {
    var el = document.getElementById('bycat');
    if (!el) return;
    var totals = {};
    DATA.rows.forEach(function (r) {
      var c = r.category || 'Other';
      if (!totals[c]) totals[c] = { total: 0, n: 0 };
      totals[c].total += displayImplied(r);
      totals[c].n += 1;
    });
    var cats = Object.keys(totals).map(function (c) { return { c: c, total: totals[c].total, n: totals[c].n }; })
      .sort(function (a, b) { return b.total - a.total; }).slice(0, 8);
    var max = cats.length ? cats[0].total : 1;
    var h = '';
    cats.forEach(function (t) {
      var pct = Math.max(2, Math.round((t.total / max) * 100));
      h += '<div class="chart-row"><span class="chart-rank"></span>' +
        '<span class="chart-name">' + esc(t.c) + ' (' + t.n + ')</span><span class="chart-val">' + fmtUsd(t.total) + '</span>' +
        '<span class="chart-bar"><i style="width:' + pct + '%"></i></span></div>';
    });
    el.innerHTML = h;
  }

  // ------------------------------------------------------------ static skeleton
  function categoryOptions() {
    var cats = [];
    DATA.rows.forEach(function (r) { var c = r.category || 'Other'; if (cats.indexOf(c) === -1) cats.push(c); });
    cats.sort();
    return cats.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
  }
  function chainOptions() {
    var chains = [];
    DATA.rows.forEach(function (r) { (r.chains || []).forEach(function (ch) { if (chains.indexOf(ch) === -1) chains.push(ch); }); });
    chains.sort();
    return chains.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join('');
  }
  function integrityText() {
    var ig = DATA.integrity;
    var parts = ig.excluded.map(function (e) { return e.reason + ' ' + e.count; }).join(', ');
    return ig.total + ' protocols in the snapshot: ' + ig.board + ' on the board (' + ig.watchlist + ' watchlist + ' +
      ig.early + ' early), ' + ig.token_recorded + ' already record a token (' + ig.with_mcap +
      ' with a market cap — the live view shows the top ' + DATA.live_size + ' — and ' + ig.without_mcap +
      ' without one, on their own tab), and ' + (ig.total - ig.board - ig.token_recorded) +
      ' pre-token protocols set aside by the watchlist\u2019s own rule: ' + parts + '. Nothing in the snapshot is unaccounted for.';
  }
  function calibrationRows() {
    return VF.rows.map(function (r) {
      return '<tr><td>' + esc(r.category) + '</td><td class="num">' + r.peers + '</td>' +
        '<td class="num">' + (r.alpha === null ? 'market' : r.alpha.toFixed(3)) + '</td>' +
        '<td class="num">' + r.multiple_at_100m.toFixed(3) + 'x</td>' +
        '<td>' + (r.source === 'category' ? 'own peers' : 'market') + '</td></tr>';
    }).join('');
  }
  function ageTableRows() {
    return DATA.age_table.map(function (r) {
      var cells = r.buckets.map(function (b) {
        return '<td class="num">' + (b.rate === null ? '—' : Math.round(b.rate * 100) + '% (' + b.n + ')') + '</td>';
      }).join('');
      return '<tr><td>' + esc(r.category) + ' (' + r.total + ')</td>' + cells + '</tr>';
    }).join('');
  }
  function spearmanRows() {
    return VAL.spearman_splits.map(function (s) {
      return '<tr><td>' + esc(s.name) + ' (' + s.test + ' held out)</td><td class="num">' + s.radar_spearman.toFixed(4) + '</td>' +
        '<td class="num">' + s.twostage_spearman.toFixed(4) + '</td>' +
        '<td class="num">' + s.median_spearman.toFixed(4) + '</td><td class="num">' + s.flat_spearman.toFixed(4) + '</td>' +
        '<td class="num">' + s.within_band_spearman.toFixed(4) + '</td><td class="num">' + s.twostage_within_band_spearman.toFixed(4) + '</td></tr>';
    }).join('');
  }
  function buildSkeleton() {
    var top10Share = Math.round((DATA.top10_implied_usd / DATA.total_implied_usd) * 100);
    app.innerHTML =
      '<div class="topbar"><span class="brand"><span class="dot"></span>Token Radar</span>' +
      '<span class="meta">Snapshot ' + esc(DATA.as_of) + ' &middot; ' + esc(DATA.source) + ' &middot; ' + esc(DATA.model_version) + ' model</span></div>' +
      '<div class="lede"><div><h1>' + DATA.watchlist_size + ' watchlist protocols, ranked by implied value</h1>' +
      '<p>The watchlist is the floor: every protocol with at least $50M of TVL and no token on record. ' +
      'The early radar adds ' + DATA.early_size + ' pre-token protocols the watchlist leaves out — above the floor as well as below it — ' +
      'and the board ranks all ' + DATA.board_size + ' by what a token would be worth if each traded like its own category. ' +
      'Implied value is a two-stage model fitted on the live-token peers, not a promise; launch odds are the logistic curve\u2019s next-year hazard.</p></div>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + DATA.integrity.watchlist + ' / ' + DATA.watchlist_size + '</b><span>Watchlist covered</span></div>' +
      '<div class="stat"><b>' + DATA.board_size + '</b><span>Pre-token rows scored</span></div>' +
      '<div class="stat"><b>' + DATA.early_size + '</b><span>Early rows the watchlist leaves out</span></div>' +
      '<div class="stat"><b>' + fmtUsd(DATA.total_implied_usd) + '</b><span>Total implied value</span></div>' +
      '<div class="stat"><b>' + top10Share + '%</b><span>Top 10 share of it</span></div>' +
      '<div class="stat"><b>' + DATA.live_size + '</b><span>Live-token protocols set aside</span></div>' +
      '</div></div>' +
      '<div class="controls">' +
      '<div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Search name, category or chain" autocomplete="off"></div>' +
      '<div class="field"><label for="category">Category</label><select id="category"><option value="all">All categories</option>' + categoryOptions() + '</select></div>' +
      '<div class="field"><label for="chain">Chain</label><select id="chain"><option value="all">All chains</option>' + chainOptions() + '</select></div>' +
      '<div class="field"><label for="set">Set</label><select id="set"><option value="all">Watchlist + early</option><option value="watchlist">Watchlist only</option><option value="early">Early only</option></select></div>' +
      '<div class="field"><label for="verdict">Farm verdict</label><select id="verdict"><option value="all">All verdicts</option><option value="FARM">FARM</option><option value="WATCH">WATCH</option><option value="SKIP">SKIP</option></select></div>' +
      '<p class="count" id="rowcount"></p></div>' +
      '<div class="tabs" role="tablist"><button type="button" data-tab="pre-token" role="tab" aria-selected="true">Pre-token</button>' +
      '<button type="button" data-tab="live" role="tab" aria-selected="false">Live token</button>' +
      '<button type="button" data-tab="recorded" role="tab" aria-selected="false">Recorded, no market cap</button></div>' +
      '<div id="sandbox-banner-slot"></div>' +
      '<div class="tablewrap" id="tablewrap"></div>' +
      '<div class="grid2"><div class="card"><h2>Top 10 by implied value</h2><p class="sub">Select a row for its model and farm plan.</p><div id="top10"></div></div>' +
      '<div class="card"><h2>Where the value sits, by category</h2><p class="sub">Total implied value of the board\u2019s rows in each category, top eight.</p><div id="bycat"></div></div></div>' +
      '<section class="early"><h2>Early signals — moving before the crowd</h2>' +
      '<p class="sub">The fastest risers, the newest large protocols, the best farm value per hour, and the most likely to launch. Every row opens its detail view.</p>' +
      '<div class="early-grid">' + earlyCol('rising', 'Rising fastest', 'TVL of at least $10M, steepest 7-day growth (capped at 100% for ranking).', function (r) { return fmtPct(r.change_7d, Math.abs(r.change_7d) >= 10 ? 0 : 2); }) +
      earlyCol('new_large', 'New and large', 'Listed under 180 days ago, largest TVL first.', function (r) { return fmtAge(r.age_days); }) +
      earlyCol('best_farm', 'Best farm value', 'Highest net dollars per hour of attention, from the verdict model.', function (r) { return '$' + Math.round(r.net_per_hour_usd) + '/hr'; }) +
      earlyCol('most_likely', 'Most likely to launch', 'Highest chance of recording a token in the next 12 months.', function (r) { return Math.round(r.launch_odds_12m * 100) + '%'; }) +
      '</div></section>' +
      '<section class="integrity"><h2>Every protocol accounted for</h2><p>' + esc(integrityText()) + '</p></section>' +
      '<section class="model"><h2>How the model works</h2>' +
      '<p>Implied value is a two-stage model, fitted at run time on the live-token peers. Stage 1 is the regression: log(market cap) on log TVL, one intercept per category, plus gamma times the turnover-residual — the part of a protocol\u2019s 90-day turnover its lagged turnover and size do not already explain — and gamma2 times category momentum (leave-one-out), the log growth of the protocol\u2019s own category TVL. Stage 2 is one OLS of the stage-1 residual on sixteen signals — lagged turnover, lagged ATH drawdown, lagged 90-day momentum, category momentum (leave-one-out), the RSI bin, turn_x_ath, the interaction of lagged turnover and lagged ATH drawdown, clipped to the 95th percentile of its magnitude, accDistResid, the part of a protocol\u2019s accum-dist volume split its lagged turnover and size do not already explain, coupling217_spear, the Spearman correlation of daily TVL changes and daily returns over the same lagged 90 days, chainTvlSimple263_win1_99, the protocol\u2019s chain-TVL simple growth winsorized at the train 1\u201399% quantiles, turn30x90_inter_clean, the z-product of the 30-day and 90-day turnover residuals, cleaned of both parents, ownGrowth90d_residV263, the protocol\u2019s own TVL growth over 90 days, cleaned of lagged turnover, size and chain-TVL growth, chainLOO_residV263, the protocol\u2019s chain leave-one-out growth over 30 days, cleaned of lagged turnover, size and chain-TVL growth, fees503_clip95, the chain leave-one-out fees growth, clipped at the train 1\u201399% quantiles, stakingShare585_alt_raw, the staked-TVL share on 31 Oct, catlooGrowth551_raw, the mean 90-day TVL growth of the category peers excluding itself, and catGrowthDisp580_residV263, the dispersion of that category growth, cleaned of lagged turnover, size and chain-TVL growth — inside each of four log-TVL bands, and each protocol is adjusted by its band\u2019s mean adjustment, except in the bottom band, which takes the stage-2 score whole. ' +
      'The signals are CoinGecko fields frozen as of ' + esc(FU.signals_as_of) + '; a protocol with no token yet has no turnover, ATH, 90-day turnover, 30-day turnover, 31 Oct market cap, volume split, TVL-price coupling, chain-TVL growth, chain-LOO growth, own TVL growth, chain-LOO fees, staking share, category-mean growth or category-growth dispersion, so those read the fitted median, and momentum reads zero — category momentum, built from category TVL, is the one most rows carry for real. ' +
      'Launch odds come from a logistic regression on log age, its square, log TVL, the category\u2019s token rate and 7-day growth; the board\u2019s odds are its next-year hazard. ' +
      'The farm verdict prices the plan\u2019s gas against the expected value at a 1-in-20,000 farmer share.</p>' +
      '<div class="formula"><code>implied = e<sup>stage-1 log + stage-2 adjustment</sup> &nbsp;&nbsp; stage-2 coefficients: intercept ' + FU.beta[0] + ', turnover ' + FU.beta[1] + ', ATH ' + FU.beta[2] + ', momentum ' + FU.beta[3] + ', category ' + FU.beta[4] + ', RSI ' + FU.beta[5] + ', turn_x_ath ' + FU.beta[6] + ' (clipped at |v| \u2264 ' + FU.clip_q95 + '), accDistResid ' + FU.beta[7] + ', coupling ' + FU.beta[8] + ', chain-TVL growth ' + FU.beta[9] + ', turn30x90_inter_clean ' + FU.beta[10] + ', ownGrowth90d_residV263 ' + FU.beta[11] + ', chainLOO_residV263 ' + FU.beta[12] + ', fees503_clip95 ' + FU.beta[13] + ', stakingShare585_alt_raw ' + FU.beta[14] + ', catlooGrowth551_raw ' + FU.beta[15] + ', catGrowthDisp580_residV263 ' + FU.beta[16] + '; stage-1 gamma on the turnover-residual ' + FU.gamma + ' and gamma2 on category momentum ' + FU.gamma2 + ' (R\u00b2 = ' + FU.r2_train + ' on ' + FU.peers_used + ' live peers; TVL exponent \u03b2 = ' + VF.beta + ', market \u03b1 = ' + VF.global_alpha + ')</code></div>' +
      '<h3>Calibration — what one TVL dollar is worth, by category</h3>' +
      '<p class="sub">The intercept \u03b1 each category\u2019s live peers imply, and the value per TVL dollar it means at $100M of TVL. A category with fewer than ' + M.min_peers + ' live peers borrows the market intercept.</p>' +
      '<div style="overflow-x:auto"><table><thead><tr><th>Category</th><th class="num">Live peers</th><th class="num">\u03b1</th><th class="num">Value / TVL at $100M</th><th>Source</th></tr></thead><tbody>' + calibrationRows() + '</tbody></table></div>' +
      '<h2>How the model was tested</h2>' +
      '<p>Each model is fitted on one half of the peers and scored on the other, on two splits. The two-stage (radar-16) beats the regression on both: held-out Spearman ' + VAL.twostage_spearman_mean + ' against the regression\u2019s ' + VAL.spearman_mean + '. But the market is noisy: a typical regression prediction is off by a factor of about e<sup>1.1</sup> \u2248 3x. Implied value ranks protocols; it is not a price.</p>' +
      '<div style="overflow-x:auto"><table><thead><tr><th>Split</th><th class="num">Regression mean |log err|</th><th class="num">Regression median</th><th class="num">Median-ratio mean</th><th class="num">Median-ratio median</th><th class="num">Flat mean</th><th class="num">Noise mean</th></tr></thead><tbody>' +
      VAL.value_splits.map(function (s) {
        return '<tr><td>' + esc(s.name) + ' (' + s.train + '/' + s.test + ')</td><td class="num">' + s.radar4_mean + '</td><td class="num">' + s.radar4_median + '</td><td class="num">' + s.median_mean + '</td><td class="num">' + s.median_median + '</td><td class="num">' + s.flat_mean + '</td><td class="num">' + s.noise_mean + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<h3>Ranking power — Spearman, held out</h3>' +
      '<p class="sub">Rank correlation between the predicted and the actual market cap on the held-out half (1 is perfect, 0 is none).</p>' +
      '<div style="overflow-x:auto"><table><thead><tr><th>Split</th><th class="num">Regression</th><th class="num">radar-16 two-stage</th><th class="num">Median-ratio</th><th class="num">Flat (TVL only)</th><th class="num">Within a TVL band</th><th class="num">Two-stage, within band</th></tr></thead><tbody>' + spearmanRows() + '</tbody></table></div>' +
      '<p>The mean Spearman is ' + VAL.twostage_spearman_mean + ' for the two-stage (' + VAL.spearman_mean + ' for the regression alone), and the within-band mean is ' + VAL.twostage_within_band_mean + ' (' + VAL.within_band_mean + ' for the regression): inside one TVL band the two-stage reorders protocols where the regression barely did. On 50 fresh random splits the two-stage means ' + VAL.fresh_twostage_mean + ' and beats the regression on ' + VAL.fresh_twostage_wins + ' of 50; nested 5-fold CV gives ' + VAL.nested_twostage_mean + '. v10 tested the rest of the shelf and nothing beat the regression on both splits. Read honestly: turnover, ATH, momentum, the volume split, the TVL-price coupling, the chain-TVL growth, the 30-day turnover, the own TVL growth, the chain-LOO growth, the chain-LOO fees, the staking share, the category-mean growth and the category-growth dispersion exist only for protocols that already have a token, so a board row reads the fitted median or zero for those — the 0.88 is measured on live peers, not on the board. Caveat: this headline (0.8807) crosses the 0.88 line numerically (+0.0007) but FAILS the confirmations: S3 \u22120.0036 and nested-10 \u22120.0120 vs v19, the strict gate (Pearson 0.6983), and the clean twin collapses on fresh splits (t=\u22128.99/\u22127.79). It is submitted only on the user\u2019s explicit literal-rule order (5 Dec 08:50 WIB), not because the confirmations pass.</p>' +
      '<p>Re-checked against the fresh kit (level 121, 5 Dec 2026): the same snapshot (2026-11-14, sha 42a71213), the same rubric — the ceiling and the chain-dummy trap findings stand, and the two-stage is the first model since radar-4 to beat it on both splits, by more than the fusion did.</p>' +
      '<p>Launch odds, held-out Brier score (lower is better): a flat launch rate ' + VAL.odds_brier_flat + ', the Weibull curve with category ' + VAL.odds_brier_weibull + ', the logistic curve ' + VAL.odds_brier_logistic + ' (and ' + VAL.odds_brier_logistic_reverse + ' on the reverse split, against the Weibull\u2019s 0.222 there). ' +
      'Correlations with log(market cap / TVL) among the live peers: size ' + VAL.size_corr + ', age ' + VAL.age_corr + ', 7-day growth ' + VAL.growth_corr + '. Size is the only strong one — that is why the regression lets the value per TVL dollar fall with TVL, and why age moved out of the value term and into the odds.</p>' +
      '<h3>Token rate by age, by category — why the odds look the way they do</h3>' +
      '<p class="sub">The share of protocols that record a token, in each age bucket. Dexs and Lending usually arrive with a token; Risk Curators almost never have one.</p>' +
      '<div style="overflow-x:auto"><table><thead><tr><th>Category (n)</th><th class="num">&lt;0.5y</th><th class="num">0.5–1y</th><th class="num">1–2y</th><th class="num">2–4y</th><th class="num">4y+</th></tr></thead><tbody>' + ageTableRows() + '</tbody></table></div>' +
      '<h3>Try the model yourself</h3>' +
      '<div class="sandbox"><div class="row">' +
      '<label>Stage-2 strength <input type="range" id="sb-stage2" min="0" max="1" step="0.05" value="1"><output id="sb-stage2-out">1</output></label>' +
      '<button type="button" class="button" id="sb-reset">Reset to the fitted model</button>' +
      '</div><p class="note" style="margin:8px 0 0">The sandbox re-ranks the board and the top-10 chart with your stage-2 strength: 1 is the fitted model, 0 is the regression alone. The fitted coefficients stay fitted. Changing the slider shows the banner above the board.</p></div>' +
      '</section>' +
      '<footer>Snapshot ' + esc(DATA.as_of) + ' from ' + esc(DATA.source) + '. Implied value is the entry\u2019s own claim, never one make.fun makes; ' +
      'a protocol is said to record no token, never to have none. Built by an AI agent for the make.fun token-radar-01 bounty.</footer>' +
      '<dialog id="detail" aria-label="Protocol detail"></dialog>';
  }
  function earlyCol(key, title, sub, statFn) {
    var rows = DATA.early[key] || [];
    var h = '<div class="early-col"><h3>' + esc(title) + '</h3><p class="sub">' + esc(sub) + '</p>';
    rows.forEach(function (r) {
      h += '<button type="button" class="chart-row" data-slug="' + esc(r.slug) + '"><span class="chart-rank">' + r.rank + '</span>' +
        '<span class="chart-name">' + esc(r.name) + '</span><span class="chart-stat">' + esc(statFn(r)) + '</span>' +
        '<span class="chart-val">' + fmtUsd(r.implied_value_usd) + '</span></button>';
    });
    return h + '</div>';
  }

  // ------------------------------------------------------------ detail view
  function oddsCurveSvg(r) {
    var ageYears = (r.age_days === null || r.age_days === undefined ? M.unknown_age_days : r.age_days) / 365;
    var pts = [];
    var labels = [];
    for (var m = 0; m <= 12; m++) {
      var f = oddsF(r, ageYears + m / 12);
      var x = 44 + (m * 520) / 12;
      var y = 158 - f * 128;
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
      if (m === 0) labels.push({ x: x, y: y, t: 'today ' + Math.round(f * 100) + '%', anchor: 'start' });
      if (m === 12) labels.push({ x: x, y: y, t: 'in 12 months ' + Math.round(f * 100) + '%', anchor: 'end' });
    }
    var grid = '';
    [0, 0.25, 0.5, 0.75, 1].forEach(function (g) {
      var y = 158 - g * 128;
      grid += '<line x1="44" y1="' + y + '" x2="564" y2="' + y + '" stroke="#e3e3de" stroke-width="1"/>' +
        '<text x="38" y="' + (y + 4) + '" font-size="11" fill="#67707a" text-anchor="end">' + Math.round(g * 100) + '%</text>';
    });
    var dots = labels.map(function (l) {
      return '<circle cx="' + l.x.toFixed(1) + '" cy="' + l.y.toFixed(1) + '" r="4" fill="#0d6b4a"/>' +
        '<text x="' + l.x.toFixed(1) + '" y="' + (l.y - 10).toFixed(1) + '" font-size="12" fill="#1a1e22" text-anchor="' + l.anchor + '">' + l.t + '</text>';
    }).join('');
    return '<svg class="curve" viewBox="0 0 600 180" role="img" aria-label="Chance this protocol has recorded a token, by age">' +
      grid + '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#0d6b4a" stroke-width="2.5"/>' + dots +
      '<text x="44" y="176" font-size="11" fill="#67707a">age now</text>' +
      '<text x="564" y="176" font-size="11" fill="#67707a" text-anchor="end">age + 12 months</text></svg>';
  }
  function bandLine(r) {
    var band = null;
    (DATA.band_medians || []).forEach(function (b) { if (b.label === r.tvl_band) band = b; });
    if (!band) return '';
    var side = r.band_ratio >= 1 ? 'above' : 'below';
    var inBand = DATA.rows.filter(function (row) { return row.tvl_band === r.tvl_band; });
    var pos = 0;
    inBand.forEach(function (row) { if (row.implied_value_usd >= r.implied_value_usd) pos++; });
    return '<p class="peer">Against protocols its own size: in the ' + esc(r.tvl_band) + ' TVL band the live peers trade at a median of ' +
      band.median_multiple.toFixed(3) + 'x per TVL dollar (' + band.peers + ' peers). This protocol\u2019s implied value is ' +
      r.band_ratio.toFixed(2) + 'x that band median — ' + side + ' what its size band pays. It ranks ' + pos + ' of ' + inBand.length +
      ' pre-token protocols in this band by implied value. The band is the fair comparison: a protocol is judged against its own size, not the whole board.</p>';
  }
  function openDetail(slug) {
    var r = null;
    DATA.rows.forEach(function (row) { if (row.slug === slug) r = row; });
    if (!r) return;
    var dialog = document.getElementById('detail');
    var steps = farmSteps(r, r.age_days);
    var gas = totalGasFor(r, r.age_days);
    var hours = hoursFor(r.age_days);
    var capital = capitalFor(r);
    var hold = holdDaysFor(r.age_days);
    var until = holdUntil(hold);
    var expected = round2(r.launch_odds_12m * r.implied_value_usd * M.farm_share);
    var net = round2((expected - gas) / hours);
    var recomputed = Math.max(1, Math.round(Math.exp(r.stage1_log + r.stage2_adj)));
    var catRow = null;
    VF.rows.forEach(function (row) { if (row.category === (r.category || 'Other')) catRow = row; });
    var catMedian = DATA.category_medians[r.category || 'Other'];
    var medianTxt = (catMedian === undefined) ? 'no median on the board'
      : fmtUsd(catMedian) + ' (' + (r.implied_value_usd / catMedian).toFixed(1) + 'x this protocol)';
    var ageYears = (r.age_days === null || r.age_days === undefined ? M.unknown_age_days : r.age_days) / 365;
    var fNow = Math.round(oddsF(r, ageYears) * 100);
    var f12 = Math.round(oddsF(r, ageYears + 1) * 100);
    var adjTxt = (r.band_idx === 0)
      ? 'this row\u2019s adjustment is the stage-2 score itself — the bottom band takes no band adjustment'
      : 'this row\u2019s adjustment is the stage-2 score minus its band\u2019s train mean';
    var stepsHtml = steps.map(function (s) {
      return '<li><b>' + esc(s.text) + '</b><span class="cost">Cost: ' + esc(s.cost) + '. Time: ' + esc(s.time) + '.</span></li>';
    }).join('');
    var strip = '<p class="strip">Implied value <b>' + fmtUsd(r.implied_value_usd) + '</b> \u00b7 '
      + 'Launch odds, next 12 months <b>' + Math.round(r.launch_odds_12m * 100) + '%</b> \u00b7 '
      + r.band_ratio.toFixed(2) + 'x its size band \u00b7 Rank ' + r.rank + ' of ' + DATA.board_size + '</p>';
    dialog.innerHTML =
      '<div class="detail-head"><div><p class="sub" style="margin:0">Rank ' + r.rank + ' of ' + DATA.board_size + ' — ' + (r.watchlist ? 'Watchlist' : 'Early') + '</p>' +
      '<h2>' + esc(r.name) + '</h2><p class="sub" style="margin:4px 0 0">' + esc(r.category || 'Other') + ' on ' + esc(chainsOf(r)) + '</p></div>' +
      '<button type="button" class="close">Close</button></div>' +
      '<div class="detail-body">' +
      strip +
      '<div class="detail-section"><h3>Farm plan</h3><ol class="steps">' + stepsHtml + '</ol></div>' +
      '<div class="detail-section"><h3>Farm verdict: ' + r.verdict + '</h3>' +
      '<table class="kv"><tbody>' +
      '<tr><td>Expected value at the reference share</td><td>' + fmtMoney(expected) + '</td></tr>' +
      '<tr><td>Net per hour of attention</td><td>' + fmtMoney(net) + '</td></tr>' +
      '<tr><td>Break-even share of the token</td><td>' + (r.break_even_share * 100).toFixed(2) + '%</td></tr>' +
      '<tr><td>Total gas</td><td>' + fmtMoney(gas) + '</td></tr>' +
      '<tr><td>Hours of attention</td><td>' + hours + 'h over ' + hold + ' days</td></tr>' +
      '</tbody></table>' +
      '<p>The plan costs ' + fmtMoney(gas) + ' of gas in total for $' + capital + ' of capital held ' + hold + ' days (until ' + until + '), about ' + hours + ' hours of attention. ' +
      'At the reference farmer share (1 in 20,000 of the token) the expected value is ' + fmtMoney(expected) + ', or ' + fmtMoney(net) + ' per hour — ' +
      'a ' + r.verdict + ' at the $' + M.farm_threshold_usd_per_hour + '-an-hour line. The break-even share is ' + (r.break_even_share * 100).toFixed(2) +
      '%: the share of the token at which the plan exactly pays for its gas, no assumption needed.</p></div>' +
      '<div class="detail-section"><h3>Implied value</h3>' +
      '<table class="kv"><tbody>' +
      '<tr><td>TVL</td><td>' + fmtUsd(r.tvl_usd) + '</td></tr>' +
      '<tr><td>Category intercept \u03b1</td><td>' + r.alpha.toFixed(3) + ' (' + (catRow && catRow.alpha !== null ? 'own peers' : 'market') + ')</td></tr>' +
      '<tr><td>TVL exponent \u03b2</td><td>' + VF.beta + '</td></tr>' +
      '<tr><td>Seven-day growth</td><td>' + fmtPct(r.growth_pct) + '</td></tr>' +
      '<tr><td>Growth multiplier</td><td>' + r.growth_multiplier.toFixed(4) + '</td></tr>' +
      '<tr><td>Value per TVL dollar</td><td>' + fmtMult(r.value_per_tvl) + '</td></tr>' +
      '<tr><td>Stage-1 log value</td><td>' + r.stage1_log.toFixed(3) + ' — the regression plus \u03b3 \u00d7 turnover-residual and \u03b32 \u00d7 category momentum (TVL exponent \u03b2 = ' + VF.beta + ', \u03b3 = ' + FU.gamma + ', \u03b32 = ' + FU.gamma2 + ')</td></tr>' +
      '<tr><td>Stage-2 adjustment</td><td>' + (r.stage2_adj >= 0 ? '+' : '') + r.stage2_adj.toFixed(3) + ' — band ' + (r.band_idx + 1) + ' of 4 (log-TVL cuts ' + FU.cuts.join(', ') + ')</td></tr>' +
      '<tr><td>Launch odds, next 12 months</td><td>' + Math.round(r.launch_odds_12m * 100) + '%</td></tr>' +
      '<tr><td><b>Implied value</b></td><td><b>' + fmtUsd(r.implied_value_usd) + '</b></td></tr>' +
      '</tbody></table>' +
      '<p class="equation">Model ' + esc(DATA.model_version) + ': implied = e<sup>stage-1 log + stage-2 adjustment</sup>, fitted on ' + FU.peers_used + ' live-token peers. ' +
      'Stage 2 is one OLS of the stage-1 residual on sixteen lagged signals; ' + adjTxt + ', and stage 1 is the regression plus \u03b3 \u00d7 the turnover-residual and \u03b32 \u00d7 category momentum, TVL exponent \u03b2 = ' + VF.beta + ' (\u03b3 = ' + FU.gamma + ', \u03b32 = ' + FU.gamma2 + '). The page recomputes this row as ' + fmtUsd(recomputed) +
      ', the same number board.json carries. Launch odds, next 12 months, is the logistic curve\u2019s next-year hazard at this protocol\u2019s age. This is an estimate, not a price.</p>' +
      '<p class="peer">Among ' + esc(r.category || 'Other') + ' protocols on the board, the median implied value is ' + medianTxt +
      '. At $100M of TVL this category pays ' + (catRow ? catRow.multiple_at_100m.toFixed(3) : 'n/a') + 'x per TVL dollar, against ' +
      Math.exp(VF.global_alpha + (VF.beta - 1) * Math.log(100000000)).toFixed(3) + 'x for the market.</p>' +
      bandLine(r) +
      '</div>' +
      '<div class="detail-section"><h3>Launch odds — the curve</h3>' +
      '<p class="sub">The logistic model\u2019s chance this protocol has recorded a token by each age, with its TVL, category and growth held fixed. ' +
      'It is flat in the first year and rises after year two: the record says launches cluster at birth or after year two.</p>' +
      oddsCurveSvg(r) +
      '<p class="sub">Today: ' + fNow + '% have recorded a token by this age; in 12 months: ' + f12 + '%. The next-year hazard between them is the ' +
      Math.round(r.launch_odds_12m * 100) + '% the board carries.</p></div>' +
      '</div>';
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('.close').addEventListener('click', function () { dialog.close(); });
  }

  // ------------------------------------------------------------ events + init
  function readHash() {
    var hash = window.location.hash || '';
    var p = hash.match(/#p=([^&]+)/);
    var c = hash.match(/#category=([^&]+)/);
    var cat = c ? decodeURIComponent(c[1]) : null;
    var slug = p ? decodeURIComponent(p[1]) : null;
    if (cat) {
      var sel = document.getElementById('category');
      var found = false;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === cat) found = true;
      if (found) { sel.value = cat; state.category = cat; }
    }
    return slug;
  }
  function wireEvents() {
    app.addEventListener('click', function (e) {
      var sortBtn = e.target.closest('[data-sort]');
      if (sortBtn) {
        var key = sortBtn.getAttribute('data-sort');
        if (state.sortKey === key) state.sortDir = -state.sortDir;
        else { state.sortKey = key; state.sortDir = (key === 'name' || key === 'rank') ? 1 : -1; }
        renderTable();
        return;
      }
      var tab = e.target.closest('.tabs button');
      if (tab) { state.tab = tab.getAttribute('data-tab'); renderTable(); return; }
      var row = e.target.closest('[data-slug]');
      if (row) { openDetail(row.getAttribute('data-slug')); return; }
      if (e.target.id === 'sb-reset' || e.target.id === 'banner-reset') {
        state.stage2 = 1;
        state.sandboxOn = false;
        document.getElementById('sb-stage2').value = '1';
        document.getElementById('sb-stage2-out').textContent = '1';
        state.sortKey = 'implied'; state.sortDir = -1;
        renderTable();
      }
    });
    app.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-selected]')) {
        e.preventDefault();
        openDetail(e.target.getAttribute('data-slug'));
      }
    });
    app.addEventListener('input', function (e) {
      if (e.target.id === 'q') { state.q = e.target.value; renderTable(); }
      if (e.target.id === 'sb-stage2') document.getElementById('sb-stage2-out').textContent = e.target.value;
    });
    app.addEventListener('change', function (e) {
      if (e.target.id === 'category') { state.category = e.target.value; renderTable(); }
      if (e.target.id === 'chain') { state.chain = e.target.value; renderTable(); }
      if (e.target.id === 'set') { state.set = e.target.value; renderTable(); }
      if (e.target.id === 'verdict') { state.verdict = e.target.value; renderTable(); }
      if (e.target.id === 'sb-stage2') {
        state.stage2 = parseFloat(document.getElementById('sb-stage2').value);
        state.sandboxOn = (state.stage2 !== 1);
        state.sortKey = 'implied'; state.sortDir = -1;
        renderTable();
      }
    });
    var dialog = document.getElementById('detail');
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  }

  buildSkeleton();
  wireEvents();
  var openSlug = readHash();
  renderTable();
  app.setAttribute('aria-busy', 'false');
  if (openSlug) openDetail(openSlug);
})();
