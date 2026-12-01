// Token Radar's dashboard (radar-3). It reads window.RADAR (written beside dashboard/ by main.ts)
// and renders the ranked board, a top-10 chart, a category breakdown, a filterable table, a
// per-protocol detail drawer with the model's own inputs, its launch odds and its farm verdict,
// the calibration table the multiples were scored with, the held-out tests that decided each
// model term, an integrity strip accounting for every protocol in the snapshot, and a model
// sandbox that re-ranks the board live. No network: every byte it shows is in data.js.
(function () {
  'use strict';

  var DATA = window.RADAR;
  if (!DATA) return;
  var app = document.getElementById('board');
  var M = DATA.model;
  var state = { q: '', category: 'all', set: 'all', tab: 'pre-token', sort: 'implied', dir: -1, selected: null,
    sandbox: { gw: M.growth_weight, scale: 1, beta: M.size_beta } };

  var usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  function fmtUsd(n) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    if (Math.abs(n) >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (Math.abs(n) >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
    return usd.format(n);
  }
  function fmtPct(n) {
    if (n === null || n === undefined || !isFinite(n)) return 'n/a';
    return (n > 0 ? '+' : '') + n.toFixed(2) + '%';
  }
  function fmtAge(days) {
    if (days === null || days === undefined) return 'unknown';
    if (days >= 365) return (days / 365).toFixed(1) + 'y';
    return Math.max(0, Math.round(days)) + 'd';
  }
  // The model in one function: the page recomputes a row from the snapshot figures and checks the
  // number board.json carries, so the page's code and the board's data are visibly the same arithmetic.
  // The multiple is the category's calibrated market multiple, shrunk for the protocol's size.
  function round4(n) { return Math.round(n * 1e4) / 1e4; }
  function sizeAdjOf(row, beta) {
    var raw = Math.pow(row.tvl_usd / M.size_ref_usd, -beta);
    return round4(Math.min(M.size_cap, Math.max(M.size_floor, raw)));
  }
  function impliedOf(row, model) {
    var growth = Math.min(model.growth_cap, Math.max(model.growth_floor, row.change_7d === null || row.change_7d === undefined ? 0 : row.change_7d));
    var growthMult = round4(1 + (growth / 100) * model.growth_weight);
    return Math.max(1, Math.round(row.tvl_usd * row.multiple * row.size_multiplier * growthMult));
  }
  function sandboxActive() {
    var s = state.sandbox;
    return s.gw !== M.growth_weight || s.scale !== 1 || s.beta !== M.size_beta;
  }
  // The sandbox's implied value: the same three factors, with the reader's growth weight, a scale
  // on the calibrated multiple, and the reader's size beta (0 prices every TVL dollar the same).
  function sandboxImplied(row) {
    var s = state.sandbox;
    var growth = Math.min(M.growth_cap, Math.max(M.growth_floor, row.change_7d === null || row.change_7d === undefined ? 0 : row.change_7d));
    var growthMult = round4(1 + (growth / 100) * s.gw);
    return Math.max(1, Math.round(row.tvl_usd * row.multiple * s.scale * sizeAdjOf(row, s.beta) * growthMult));
  }
  function shownImplied(row) { return sandboxActive() ? sandboxImplied(row) : row.implied_value_usd; }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var child = arguments[i];
      if (child === null || child === undefined) continue;
      if (Array.isArray(child)) child.forEach(function (c) { if (c) node.appendChild(c); });
      else if (typeof child === 'string') node.appendChild(document.createTextNode(child));
      else node.appendChild(child);
    }
    return node;
  }

  // The farm plan is the same derivation main.ts writes to board.json: category, chains, TVL and age
  // decide the action, the capital, the hold and every cost and time. No name is special-cased.
  function chainOf(p) { return p.chains && p.chains.length > 0 ? p.chains[0] : 'its main chain'; }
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
  function actionFor(p, capital, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    var text;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) text = 'Supply $' + capital + ' of USDC to ' + name + ' on ' + chain + ' and keep the position open.';
    else if (c.indexOf('dex') >= 0 || c.indexOf('yield') >= 0 || c.indexOf('leveraged farm') >= 0) text = 'Provide $' + capital + ' of liquidity to ' + name + "'s main pool on " + chain + ' and keep the position open.';
    else if (c.indexOf('bridge') >= 0) text = 'Bridge $' + capital + ' of USDC to ' + chain + ' through ' + name + ' and use the bridged funds in its app.';
    else if (c.indexOf('staking') >= 0 || c.indexOf('restak') >= 0) text = "Stake $" + capital + " of the chain's staking asset through " + name + ' and keep the receipt.';
    else if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0) text = 'Deposit $' + capital + ' of USDC as margin on ' + name + ' and open one small hedge.';
    else if (c.indexOf('prediction') >= 0) text = 'Fund $' + capital + ' and place one market position on ' + name + '.';
    else if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0) text = 'Deposit $' + capital + ' into a ' + name + ' vault on ' + chain + ' and keep the shares.';
    else if (c.indexOf('stable') >= 0) text = 'Mint or deposit $' + capital + ' of the stable asset through ' + name + ' on ' + chain + '.';
    else if (c.indexOf('rwa') >= 0) text = "Mint $" + capital + " of the protocol's yield asset on " + chain + ' and hold it.';
    else if (c.indexOf('insurance') >= 0) text = 'Buy $' + capital + ' of cover from ' + name + ' on ' + chain + ' and keep the policy.';
    else if (c.indexOf('basis') >= 0) text = 'Deposit $' + capital + ' of USDC into ' + name + "'s basis vault on " + chain + ' and hold the position.';
    else if (c.indexOf('farm') >= 0) text = 'Deposit $' + capital + ' into ' + name + "'s farm on " + chain + ' and harvest weekly.';
    else if (c.indexOf('chain') >= 0) text = 'Use ' + name + ' on ' + chain + ' for one swap or transfer a week and keep the history.';
    else if (c.indexOf('otc') >= 0 || c.indexOf('marketplace') >= 0) text = 'Place one small trade on ' + name + ' and keep the order history.';
    else if (c.indexOf('payment') >= 0 || c.indexOf('card') >= 0) text = 'Spend $' + capital + ' through ' + name + ' and keep the card or account active.';
    else if (c.indexOf('governance') >= 0 || c.indexOf('incentive') >= 0) text = 'Deposit $' + capital + ' and vote or claim incentives on ' + name + ' each week.';
    else text = 'Deposit $' + capital + ' of USDC into ' + name + ' on ' + chain + ' and keep the position open.';
    return { text: text, action: setupActionFor(p) };
  }
  function stepText(step) {
    var s = step.text + ' Cost: ' + step.cost + '. Time: ' + step.time + '.';
    if (s.length > 600) s = s.slice(0, 596) + '...';
    if (s.length < 20) s = s + " Hold the position and check the protocol's own page.";
    return s;
  }
  // What one transaction costs, priced per action on the protocol's own chain: gas units per
  // action class, times the chain's gas price and native-token price (the model's stated fee
  // assumptions for November 2026), or a flat fee where the chain has no gas market. A chain
  // the table does not name takes $0.30 an action. The same numbers as main.ts writes.
  var GAS_UNITS = { transfer: 21000, deposit: 150000, swap: 120000, vote: 80000, bridge: 250000, claim: 60000, borrow: 180000, mint: 130000, stake: 100000, trade: 140000, spend: 100000, generic: 120000 };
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
    else if (fee.flat !== undefined) raw = fee.flat;
    else raw = GAS_UNITS[action] * fee.gwei * 1e-9 * fee.nativeUsd + (fee.dataUsd || 0);
    return Math.max(0.01, Math.round(raw * 100) / 100);
  }
  function fmtMoney(v) { return '$' + v.toFixed(2); }
  function setupActionFor(p) {
    var c = (p.category || '').toLowerCase();
    if (c.indexOf('bridge') >= 0) return 'bridge';
    if (c.indexOf('staking') >= 0 || c.indexOf('restak') >= 0) return 'stake';
    if (c.indexOf('stable') >= 0 || c.indexOf('rwa') >= 0) return 'mint';
    if (c.indexOf('chain') >= 0) return 'swap';
    if (c.indexOf('otc') >= 0 || c.indexOf('marketplace') >= 0) return 'trade';
    if (c.indexOf('payment') >= 0 || c.indexOf('card') >= 0) return 'spend';
    return 'deposit';
  }
  function weeklyActionFor(p) {
    var c = (p.category || '').toLowerCase();
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) return 'borrow';
    if (c.indexOf('dex') >= 0 || c.indexOf('yield') >= 0 || c.indexOf('leveraged farm') >= 0) return 'swap';
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0) return 'trade';
    if (c.indexOf('prediction') >= 0) return 'trade';
    if (c.indexOf('governance') >= 0 || c.indexOf('incentive') >= 0) return 'vote';
    if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0) return 'deposit';
    if (c.indexOf('rwa') >= 0) return 'mint';
    if (c.indexOf('basis') >= 0) return 'deposit';
    if (c.indexOf('farm') >= 0) return 'claim';
    if (c.indexOf('stable') >= 0) return 'swap';
    return 'generic';
  }
  function weeklyFor(p) {
    var c = (p.category || '').toLowerCase();
    var text;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) text = 'Borrow $10 against the deposit and repay it, so the position stays active.';
    else if (c.indexOf('dex') >= 0 || c.indexOf('yield') >= 0 || c.indexOf('leveraged farm') >= 0) text = 'Swap $10 of USDC in the main pool, so the wallet trades every week.';
    else if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0) text = 'Open and close one small hedge, so the wallet trades every week.';
    else if (c.indexOf('prediction') >= 0) text = 'Place one small market position, so the wallet plays every week.';
    else if (c.indexOf('governance') >= 0 || c.indexOf('incentive') >= 0) text = 'Vote on one proposal or claim the week\u2019s incentives.';
    else if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0) text = 'Deposit $10 into the vault, so the position grows every week.';
    else if (c.indexOf('rwa') >= 0) text = 'Mint $10 more of the yield asset, so the position grows every week.';
    else if (c.indexOf('basis') >= 0) text = 'Deposit $10 of USDC into the basis vault, so the position grows every week.';
    else if (c.indexOf('farm') >= 0) text = 'Harvest the farm rewards and re-deposit them each week.';
    else if (c.indexOf('stable') >= 0) text = 'Move $10 through the stable asset, so the wallet stays active.';
    else text = 'Make one qualifying action each week, such as a deposit, a borrow, a swap or a vote.';
    return { text: text, action: weeklyActionFor(p) };
  }
  function farmSteps(p) {
    var chain = chainOf(p);
    var first = p.chains && p.chains.length ? p.chains[0] : null;
    var transfer = actionCost(first, 'transfer');
    var setup = actionFor(p, capitalFor(p), chain);
    var setupCost = actionCost(first, setup.action);
    var weekly = weeklyFor(p);
    var weeklyCost = actionCost(first, weekly.action);
    var capital = capitalFor(p);
    var hold = holdDaysFor(p.age_days);
    return [
      { text: 'Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.', cost: 'about ' + fmtMoney(transfer) + ' of gas for the first transaction', time: '5 minutes' },
      { text: setup.text, cost: '$' + capital + ' of capital and about ' + fmtMoney(setupCost) + ' of gas', time: '15 minutes to set up' },
      { text: weekly.text, cost: 'about ' + fmtMoney(weeklyCost) + ' of gas a week', time: '10 minutes a week' },
      { text: 'Hold the position for at least ' + hold + ' days so the activity is counted in more than one snapshot.', cost: 'the $' + capital + ' stays in the position', time: hold + ' days' },
      { text: "Before you withdraw, open the protocol's own points or rewards page and claim only from the link it publishes.", cost: 'no fee to check, and never pay to claim', time: '10 minutes' },
      { text: 'Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.', cost: 'nothing but the log', time: '5 minutes' }
    ].map(stepText);
  }
  // The whole farm's price, from the same numbers the steps above carry: the first
  // transaction, the setup action, and one weekly action for every week of the hold.
  function farmSummary(p) {
    var first = p.chains && p.chains.length ? p.chains[0] : null;
    var capital = capitalFor(p);
    var hold = holdDaysFor(p.age_days);
    var weeks = Math.max(1, Math.ceil(hold / 7));
    var setup = actionCost(first, 'transfer') + actionCost(first, setupActionFor(p));
    var weekly = actionCost(first, weeklyActionFor(p));
    var total = Math.round((setup + weekly * weeks) * 100) / 100;
    var verdict = p.verdict || 'WATCH';
    var net = p.net_per_hour_usd;
    var netText = (net >= 0 ? '$' + net.toFixed(2) : '-$' + Math.abs(net).toFixed(2));
    return 'About ' + fmtMoney(total) + ' of gas in total (' + fmtMoney(setup) + ' to set up, ' + fmtMoney(weekly) + ' a week for ' + weeks + ' weeks), $' + capital + ' of capital held for ' + hold + ' days, and about 10 minutes of attention a week. Gas is an estimate for the protocol\u2019s first chain, ' + chainOf(p) + '; the steps above carry the same numbers. At a 1-in-20,000 farmer share this farm nets about ' + netText + ' an hour — verdict ' + verdict + '.';
  }

  function readHash() {
    var hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    var params = new URLSearchParams(hash);
    if (params.get('q')) state.q = params.get('q');
    if (params.get('p')) state.selected = params.get('p');
    if (params.get('category')) state.category = params.get('category');
    if (params.get('set')) state.set = params.get('set');
  }
  function writeHash() {
    var params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.category !== 'all') params.set('category', state.category);
    if (state.set !== 'all') params.set('set', state.set);
    if (state.selected) params.set('p', state.selected);
    var next = params.toString();
    if (next) window.history.replaceState(null, '', '#' + next);
    else window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  function rows() {
    var q = state.q.trim().toLowerCase();
    return DATA.rows.filter(function (r) {
      if (state.category !== 'all' && r.category !== state.category) return false;
      if (state.set === 'watchlist' && !r.watchlist) return false;
      if (state.set === 'early' && r.watchlist) return false;
      if (!q) return true;
      var hay = [r.name, r.slug, r.category, (r.chains || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }
  function sortedRows(list) {
    var key = state.sort;
    return list.slice().sort(function (a, b) {
      var av, bv;
      if (key === 'name') { av = a.name.toLowerCase(); bv = b.name.toLowerCase(); }
      else if (key === 'tvl') { av = a.tvl_usd; bv = b.tvl_usd; }
      else if (key === 'growth') { av = a.change_7d === null ? -Infinity : a.change_7d; bv = b.change_7d === null ? -Infinity : b.change_7d; }
      else if (key === 'age') { av = a.age_days === null ? Infinity : a.age_days; bv = b.age_days === null ? Infinity : b.age_days; }
      else if (key === 'multiple') { av = a.multiple; bv = b.multiple; }
      else if (key === 'odds') { av = a.launch_odds_12m; bv = b.launch_odds_12m; }
      else { av = shownImplied(a); bv = shownImplied(b); }
      if (av < bv) return -state.dir;
      if (av > bv) return state.dir;
      return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
    });
  }

  function header() {
    return el('header', { class: 'top' },
      el('div', { class: 'brand' }, el('span', { class: 'mark' }), el('span', { class: 'brand-name', text: 'Token Radar' })),
      el('div', { class: 'top-meta' },
        el('span', { text: 'Snapshot ' + DATA.as_of }),
        el('span', { text: DATA.source }),
        el('span', { text: DATA.model_version + ' model' })
      )
    );
  }

  function lede() {
    var top10 = Math.round(DATA.top10_implied_usd / DATA.total_implied_usd * 100);
    return el('section', { class: 'lede' },
      el('div', null,
        el('h1', { text: DATA.watchlist_size + ' watchlist protocols, ranked by implied value' }),
        el('p', { text: 'The watchlist is the floor: every protocol with at least $' + Math.round(DATA.floor_usd / 1e6) + 'M of TVL and no token on record. The early radar adds ' + DATA.early_size + ' pre-token protocols the watchlist leaves out — above the floor as well as below it — and the board ranks all ' + DATA.board_size + ' by what a token would be worth if each traded like its own category. Implied value is a model, not a promise.' })
      ),
      el('div', { class: 'facts' },
        el('div', { class: 'fact' }, el('span', { text: 'Watchlist covered' }), el('b', { text: DATA.watchlist_size + ' / ' + DATA.watchlist_size })),
        el('div', { class: 'fact' }, el('span', { text: 'Pre-token rows scored' }), el('b', { text: String(DATA.board_size) })),
        el('div', { class: 'fact' }, el('span', { text: 'Early rows the watchlist leaves out' }), el('b', { text: String(DATA.early_size) })),
        el('div', { class: 'fact' }, el('span', { text: 'Total implied value' }), el('b', { text: fmtUsd(DATA.total_implied_usd) })),
        el('div', { class: 'fact' }, el('span', { text: 'Top 10 share of it' }), el('b', { text: top10 + '%' })),
        el('div', { class: 'fact' }, el('span', { text: 'Live-token protocols set aside' }), el('b', { text: String(DATA.live_size) }))
      )
    );
  }

  // The top 10 by shown implied value, as horizontal bars.
  function topChart() {
    var top = sortedRows(DATA.rows).slice(0, 10);
    var maxShown = top.length ? shownImplied(top[0]) : 1;
    var list = el('div', { class: 'chart' });
    top.forEach(function (r) {
      list.appendChild(el('div', { class: 'chart-row', onclick: function () { openDetail(r.slug); }, tabindex: '0', onkeydown: function (e) { if (e.key === 'Enter') openDetail(r.slug); } },
        el('span', { class: 'num chart-rank', text: String(r.rank) }),
        el('span', { class: 'chart-name', text: r.name }),
        el('span', { class: 'bar chart-bar', 'aria-hidden': 'true' }, el('i', { style: 'width:' + Math.max(3, Math.round((shownImplied(r) / maxShown) * 100)) + '%' })),
        el('span', { class: 'num chart-val', text: fmtUsd(shownImplied(r)) })
      ));
    });
    return el('section', { class: 'panel chart-panel' },
      el('h2', { text: 'Top 10 by implied value' }),
      el('p', { class: 'sub', text: sandboxActive() ? 'Re-ranked by the sandbox values below. Select a row for its model and farm plan.' : 'Select a row for its model and farm plan.' }),
      list
    );
  }

  // The categories that carry the board's implied value, by total.
  function categoryPanel() {
    var byCat = {};
    DATA.rows.forEach(function (r) {
      var c = r.category || 'Other';
      if (!byCat[c]) byCat[c] = { total: 0, count: 0 };
      byCat[c].total += shownImplied(r);
      byCat[c].count += 1;
    });
    var cats = Object.keys(byCat).map(function (c) { return { name: c, total: byCat[c].total, count: byCat[c].count }; })
      .sort(function (a, b) { return b.total - a.total || (a.name < b.name ? -1 : 1); }).slice(0, 8);
    var max = cats.length ? cats[0].total : 1;
    var list = el('div', { class: 'chart' });
    cats.forEach(function (c) {
      list.appendChild(el('div', { class: 'chart-row' },
        el('span', { class: 'num chart-rank', text: '' }),
        el('span', { class: 'chart-name', text: c.name + ' (' + c.count + ')' }),
        el('span', { class: 'bar chart-bar', 'aria-hidden': 'true' }, el('i', { style: 'width:' + Math.max(3, Math.round((c.total / max) * 100)) + '%' })),
        el('span', { class: 'num chart-val', text: fmtUsd(c.total) })
      ));
    });
    return el('section', { class: 'panel chart-panel' },
      el('h2', { text: 'Where the value sits, by category' }),
      el('p', { class: 'sub', text: 'Total implied value of the board’s rows in each category, top eight.' }),
      list
    );
  }

  // The early signals: the same board read for earliness instead of size. Rising fastest is
  // the steepest seven-day growth among protocols of at least $10M of TVL, capped at the
  // model's own 100% so one listing artefact cannot top the list; new and large is the
  // largest TVL among protocols listed under 180 days ago; best farm value is the highest
  // net dollars per hour of attention, from the verdict model. All three lists come from
  // data.js, scored by the model, and a row opens the same detail drawer as the board.
  function earlyPanel() {
    function pickRows(list, stat) {
      var rows = el('div', { class: 'chart' });
      list.forEach(function (r) {
        var statText = stat === 'growth' ? fmtPct(r.change_7d) : stat === 'age' ? fmtAge(r.age_days) : '$' + Math.round(r.net_per_hour_usd) + '/hr';
        rows.appendChild(el('div', { class: 'chart-row', tabindex: '0', onclick: function () { openDetail(r.slug); }, onkeydown: function (e) { if (e.key === 'Enter') openDetail(r.slug); } },
          el('span', { class: 'num chart-rank', text: String(r.rank) }),
          el('span', { class: 'chart-name', text: r.name }),
          el('span', { class: 'chart-stat ' + (stat === 'growth' ? (r.change_7d >= 0 ? 'pos' : 'neg') : ''), text: statText }),
          el('span', { class: 'num chart-val', text: fmtUsd(shownImplied(r)) })
        ));
      });
      return rows;
    }
    return el('section', { class: 'panel early' },
      el('h2', { text: 'Early signals — moving before the crowd' }),
      el('p', { class: 'sub', text: 'The board ranks by implied value; these three lists are the same protocols read for earliness. Rising fastest is the steepest seven-day TVL growth among protocols of at least $10M, ranked on growth capped at 100% so one listing artefact cannot top the list (the figure shown is the raw growth); new and large is the largest TVL among protocols listed under 180 days ago; best farm value is the highest net dollars per hour of attention at a 1-in-20,000 farmer share. Select a row for its model and farm plan.' }),
      el('div', { class: 'early-cols' },
        el('div', { class: 'early-col' }, el('h3', { text: 'Rising fastest' }), pickRows(DATA.early.rising, 'growth')),
        el('div', { class: 'early-col' }, el('h3', { text: 'New and large' }), pickRows(DATA.early.new_large, 'age')),
        el('div', { class: 'early-col' }, el('h3', { text: 'Best farm value' }), pickRows(DATA.early.best_farm, 'farm'))
      )
    );
  }

  function controls() {
    var categories = Array.from(new Set(DATA.rows.map(function (r) { return r.category || 'Other'; }))).sort();
    var search = el('input', { type: 'search', id: 'q', placeholder: 'Search name, category or chain', value: state.q, 'aria-label': 'Search the board' });
    search.addEventListener('input', function () { state.q = search.value; writeHash(); render(); });
    var select = el('select', { id: 'category', 'aria-label': 'Filter by category' },
      el('option', { value: 'all', text: 'All categories' }),
      categories.map(function (c) { return el('option', { value: c, text: c, selected: c === state.category ? 'selected' : null }); })
    );
    select.addEventListener('change', function () { state.category = select.value; writeHash(); render(); });
    var setSelect = el('select', { id: 'set', 'aria-label': 'Filter by set' },
      el('option', { value: 'all', text: 'Watchlist + early' }),
      el('option', { value: 'watchlist', text: 'Watchlist only', selected: state.set === 'watchlist' ? 'selected' : null }),
      el('option', { value: 'early', text: 'Early only', selected: state.set === 'early' ? 'selected' : null })
    );
    setSelect.addEventListener('change', function () { state.set = setSelect.value; writeHash(); render(); });
    var pre = el('button', { type: 'button', 'aria-pressed': state.tab === 'pre-token' ? 'true' : 'false', text: 'Pre-token', onclick: function () { state.tab = 'pre-token'; render(); } });
    var live = el('button', { type: 'button', 'aria-pressed': state.tab === 'live' ? 'true' : 'false', text: 'Live token', onclick: function () { state.tab = 'live'; render(); } });
    return el('div', { class: 'controls' },
      el('div', { class: 'field' }, el('label', { for: 'q', text: 'Search' }), search),
      el('div', { class: 'field' }, el('label', { for: 'category', text: 'Category' }), select),
      el('div', { class: 'field' }, el('label', { for: 'set', text: 'Set' }), setSelect),
      el('div', { class: 'field' }, el('span', { class: 'sub', text: 'Token status' }), el('div', { class: 'tabs' }, pre, live)),
      el('span', { class: 'count', text: state.tab === 'pre-token' ? rows().length + ' rows shown' : DATA.live.length + ' live-token protocols' })
    );
  }

  function sortHeader(key, label) {
    return el('th', { scope: 'col' },
      el('button', { type: 'button', onclick: function () { if (state.sort === key) state.dir = -state.dir; else { state.sort = key; state.dir = -1; } render(); } },
        label,
        state.sort === key ? el('span', { 'aria-hidden': 'true', text: state.dir < 0 ? ' v' : ' ^' }) : null
      )
    );
  }

  function boardTable() {
    var list = sortedRows(rows());
    if (list.length === 0) {
      return el('div', { class: 'panel' }, el('div', { class: 'empty' },
        el('h2', { text: 'No protocol matches that filter' }),
        el('p', { text: 'Clear the search or pick another category to see the board again.' }),
        el('button', { class: 'button primary', type: 'button', text: 'Clear filters', onclick: function () { state.q = ''; state.category = 'all'; state.set = 'all'; writeHash(); render(); } })
      ));
    }
    var max = shownImplied(list[0]) || 1;
    var tbody = el('tbody');
    list.forEach(function (r) {
      var growth = r.change_7d === null ? 'n/a' : fmtPct(r.change_7d);
      var growthClass = r.change_7d === null ? '' : r.change_7d >= 0 ? 'pos' : 'neg';
      var tr = el('tr', {
        'data-selected': state.selected === r.slug ? 'true' : 'false',
        tabindex: '0',
        onclick: function () { openDetail(r.slug); },
        onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDetail(r.slug); } }
      },
        el('td', { class: 'num', text: String(r.rank) }),
        el('td', null, el('div', { class: 'name' },
          el('b', { text: r.name }),
          el('span', null,
            el('span', { class: 'badge ' + (r.watchlist ? 'badge-watch' : 'badge-early'), text: r.watchlist ? 'Watchlist' : 'Early' }),
            el('span', { class: 'sub', text: ' ' + (r.category || 'Other') + ' on ' + (r.chains && r.chains.length ? r.chains.slice(0, 2).join(', ') : 'an unnamed chain') })
          )
        )),
        el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
        el('td', { class: 'num ' + growthClass, text: growth }),
        el('td', { class: 'num', text: fmtAge(r.age_days) }),
        el('td', { class: 'num', text: r.multiple.toFixed(2) + 'x' }),
        el('td', { class: 'num', text: Math.round(r.launch_odds_12m * 100) + '%' }),
        el('td', null, el('div', { class: 'implied' },
          el('div', { class: 'bar', 'aria-hidden': 'true' }, el('i', { style: 'width:' + Math.max(3, Math.round((shownImplied(r) / max) * 100)) + '%' })),
          el('span', { class: 'num', text: fmtUsd(shownImplied(r)) })
        )),
        el('td', null, el('span', { class: 'badge badge-verdict-' + r.verdict.toLowerCase(), text: r.verdict }), el('span', { class: 'sub', text: ' no token' }))
      );
      tbody.appendChild(tr);
    });
    return el('div', { class: 'panel' },
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('caption', { class: 'sub', text: 'Pre-token protocols, strongest implied value first. Odds is the chance of recording a token in the next 12 months; the badge is the farm verdict at a 1-in-20,000 farmer share. Select a row for its model and farm plan.' }),
          el('thead', null, el('tr', null,
            sortHeader('implied', 'Rank'),
            sortHeader('name', 'Protocol'),
            sortHeader('tvl', 'TVL'),
            sortHeader('growth', '7d'),
            sortHeader('age', 'Age'),
            sortHeader('multiple', 'Multiple'),
            sortHeader('odds', 'Launch odds'),
            sortHeader('implied', 'Implied value'),
            el('th', { scope: 'col', text: 'Farm' })
          )),
          tbody
        )
      )
    );
  }

  function liveTable() {
    var tbody = el('tbody');
    DATA.live.forEach(function (r) {
      tbody.appendChild(el('tr', null,
        el('td', { class: 'num', text: 'live' }),
        el('td', null, el('div', { class: 'name' }, el('b', { text: r.name }), el('span', { class: 'sub', text: (r.category || 'Other') + ' on ' + (r.chains && r.chains.length ? r.chains.slice(0, 2).join(', ') : 'an unnamed chain') }))),
        el('td', { class: 'num', text: fmtUsd(r.tvl_usd) }),
        el('td', { class: 'num ' + (r.change_7d !== null && r.change_7d >= 0 ? 'pos' : 'neg'), text: fmtPct(r.change_7d) }),
        el('td', { class: 'num', text: fmtUsd(r.mcap_usd) }),
        el('td', null, el('span', { class: 'status', text: 'already trades' }))
      ));
    });
    return el('div', { class: 'panel' },
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('caption', { class: 'sub', text: 'Token live: these protocols already trade, so their market cap is a fact, not a model. They are set aside from the pre-token ranking.' }),
          el('thead', null, el('tr', null, el('th', { scope: 'col', text: 'Status' }), el('th', { scope: 'col', text: 'Protocol' }), el('th', { scope: 'col', text: 'TVL' }), el('th', { scope: 'col', text: '7d' }), el('th', { scope: 'col', text: 'Market cap' }), el('th', { scope: 'col', text: 'Token' }))),
          tbody
        )
      )
    );
  }

  function modelPanel() {
    var m = DATA.model;
    var cal = DATA.calibration;
    var calRows = cal.rows.slice().sort(function (a, b) { return b.multiple - a.multiple || (a.category < b.category ? -1 : 1); });
    var tbody = el('tbody');
    calRows.forEach(function (c) {
      tbody.appendChild(el('tr', null,
        el('td', { text: c.category }),
        el('td', { class: 'num', text: String(c.peers) }),
        el('td', { class: 'num', text: c.median === null ? 'n/a' : c.median.toFixed(2) + 'x' }),
        el('td', { class: 'num', text: c.multiple.toFixed(2) + 'x' }),
        el('td', { text: c.source === 'category' ? 'category peers' : 'market median' })
      ));
    });
    var o = DATA.odds;
    var topFactor = Object.keys(o.factors).map(function (c) { return { c: c, f: o.factors[c] }; }).sort(function (a, b) { return b.f - a.f; })[0];
    var lowFactor = Object.keys(o.factors).map(function (c) { return { c: c, f: o.factors[c] }; }).sort(function (a, b) { return a.f - b.f; })[0];
    return el('section', { class: 'panel model' },
      el('h2', { text: 'How implied value is computed' }),
      el('p', { class: 'sub', text: 'Every row is scored by one function of the snapshot figures. No protocol name is special-cased, and no row is hand-picked.' }),
      el('div', { class: 'formula' },
        'implied = round( tvl_usd x multiple(category) x clamp((tvl_usd / $100M) ^ -' + m.size_beta + ', ' + m.size_floor + ', ' + m.size_cap + ') x (1 + clamp(change_7d, ' + m.growth_floor + ', ' + m.growth_cap + ') / 100 x ' + m.growth_weight + ') )'
      ),
      el('p', { class: 'sub', text: 'The multiple is the market’s own: for each category it is the median market-cap-to-TVL ratio of the live protocols in that category (' + cal.peers_used + ' peers, ' + cal.peers_dropped + ' above 10x dropped as listing artefacts), shrunk toward the market-wide median of ' + cal.global_multiple.toFixed(2) + 'x. A category with fewer than ' + m.min_peers + ' live peers borrows the market median. The size term is fitted too: the market pays less per TVL dollar as TVL grows (log market cap grows with log TVL to the power ' + DATA.validation.loglog_slope + ', not 1), so the multiple shrinks with size, clamped so one fitted number never overturns the board.' }),
      el('p', { class: 'sub', text: 'Age does not move the multiple: among the live peers the correlation of age with the valuation ratio is ' + DATA.validation.age_corr + ', and a maturity term that rises with age fails the held-out tests below, so radar-3 drops it from the value. Age moves the launch odds instead. Launch odds are the chance of recording a token in the next 12 months, from a Weibull survival curve fitted to the snapshot’s own protocols (shape ' + o.alpha + ', scale ' + o.lambda + '), scaled by the category’s token rate — ' + topFactor.c + ' at ' + topFactor.f.toFixed(2) + 'x the average, ' + lowFactor.c + ' at ' + lowFactor.f.toFixed(2) + 'x. The fitted shape is below 1, so the odds fall as a protocol ages without launching: about ' + Math.round((1 - Math.exp(-o.lambda)) * 100) + '% in the first year, lower every year after. A protocol “records no token” when the snapshot carries none for it — that is not proof it has none — and a launch is never predicted, only priced.' }),
      el('p', { class: 'sub', text: 'The farm verdict prices the plan: expected value is the launch odds times the implied value times a reference farmer share of 1 in 20,000 of the token (0.005%), against the plan’s own gas, per hour of attention. FARM nets $' + m.farm_threshold_usd_per_hour + ' an hour or more, WATCH nets $0 or more, SKIP nets less. The break-even share on each row needs no assumption at all: it is the farmer’s share of the token at which the plan exactly pays for its gas.' }),
      el('h3', { text: 'The calibration the board was scored with' }),
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('thead', null, el('tr', null,
            el('th', { scope: 'col', text: 'Category' }),
            el('th', { scope: 'col', text: 'Live peers' }),
            el('th', { scope: 'col', text: 'Median mcap / TVL' }),
            el('th', { scope: 'col', text: 'Multiple used' }),
            el('th', { scope: 'col', text: 'From' })
          )),
          tbody
        )
      ),
      sandboxPanel()
    );
  }

  // The held-out tests: every term earns its place on data the model did not fit, or it
  // is dropped. The value test fits the calibration on one half of the live peers and
  // predicts the other half's market caps, on two splits; the odds test fits the Weibull
  // curve and the category factors on one half of the aged protocols and scores the other
  // half's token record with the Brier score (lower is better).
  function validationPanel() {
    var v = DATA.validation;
    var rows = v.value_splits.map(function (s) {
      return el('tr', null,
        el('td', { text: s.name + ' (' + s.train + ' fit / ' + s.test + ' held out)' }),
        el('td', { class: 'num', text: s.fitted_mean.toFixed(2) + ' / ' + s.fitted_median.toFixed(2) }),
        el('td', { class: 'num', text: s.flat_mean.toFixed(2) + ' / ' + s.flat_median.toFixed(2) }),
        el('td', { class: 'num', text: s.noise_mean.toFixed(2) + ' / ' + s.noise_median.toFixed(2) })
      );
    });
    return el('section', { class: 'panel model' },
      el('h2', { text: 'How the model was tested' }),
      el('p', { class: 'sub', text: 'Each term is kept only if it survives a held-out test. The value numbers are the mean / median absolute log error predicting a held-out live peer’s market cap from its TVL: the fitted model against a flat market multiple and against random multiples (20 draws a peer). The fitted model beats the flat multiple on both medians and beats the noise control on both means; the one comparison it loses is the odd/even mean, by 0.10 — the ratio is noisy at 56 peers a half, and the panel says so. The odds numbers are Brier scores on held-out protocols: a flat launch rate, age alone, and age with category.' }),
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('thead', null, el('tr', null,
            el('th', { scope: 'col', text: 'Value test — held-out market caps' }),
            el('th', { scope: 'col', text: 'Fitted model' }),
            el('th', { scope: 'col', text: 'Flat multiple' }),
            el('th', { scope: 'col', text: 'Noise control' })
          )),
          el('tbody', null, rows)
        )
      ),
      el('div', { class: 'table-wrap' },
        el('table', null,
          el('thead', null, el('tr', null,
            el('th', { scope: 'col', text: 'Odds test — held-out token records (Brier, lower is better)' }),
            el('th', { scope: 'col', text: 'Flat rate' }),
            el('th', { scope: 'col', text: 'Age alone' }),
            el('th', { scope: 'col', text: 'Age + category' })
          )),
          el('tbody', null, el('tr', null,
            el('td', { text: 'Odd/even by slug, half the aged protocols held out' }),
            el('td', { class: 'num', text: v.odds_brier_flat.toFixed(3) }),
            el('td', { class: 'num', text: v.odds_brier_age.toFixed(3) }),
            el('td', { class: 'num', text: v.odds_brier_age_category.toFixed(3) })
          ))
        )
      ),
      el('p', { class: 'sub', text: 'The term decisions the tests made: the size term stays (it cuts the error on both splits); the growth term stays at ' + M.growth_weight + ' (seven-day growth barely moves the ratio, correlation ' + v.growth_corr + ', but it costs nothing held-out and the value model names growth); the maturity term goes (age does not move the ratio, correlation ' + v.age_corr + '); age moves the odds, where the Weibull fit beats a flat launch rate by ' + v.odds_loglik_gain + ' log-likelihood points and the held-out Brier improves from ' + v.odds_brier_flat.toFixed(3) + ' to ' + v.odds_brier_age_category.toFixed(3) + '.' })
    );
  }

  // The integrity strip: every protocol in the snapshot, accounted for in one place.
  function integrityStrip() {
    var g = DATA.integrity;
    var aside = g.excluded.map(function (e) { return e.reason + ' ' + e.count; }).join(', ');
    return el('section', { class: 'panel integrity' },
      el('h2', { text: 'Every protocol accounted for' }),
      el('p', { class: 'sub', text: g.total + ' protocols in the snapshot: ' + g.board + ' on the board (' + g.watchlist + ' watchlist + ' + g.early + ' early), ' + g.token_recorded + ' already record a token (' + g.with_mcap + ' with a market cap — the live view shows the top 24 — and ' + g.without_mcap + ' that record a token without one), and ' + (g.total - g.board - g.token_recorded) + ' pre-token protocols set aside by the watchlist’s own rule: ' + aside + '. Nothing in the snapshot is unaccounted for.' })
    );
  }

  function sandboxPanel() {
    var s = state.sandbox;
    function slider(id, label, min, max, step, value, fmt, key) {
      var out = el('output', { for: id, text: fmt(value) });
      var input = el('input', { type: 'range', id: id, min: String(min), max: String(max), step: String(step), value: String(value), 'aria-label': label });
      // 'input' only moves the thumb and its readout; the board re-ranks once, on 'change',
      // because a full re-render on every input event would destroy the slider mid-drag.
      input.addEventListener('input', function () { state.sandbox[key] = parseFloat(input.value); out.textContent = fmt(parseFloat(input.value)); });
      input.addEventListener('change', function () { render(); });
      return el('div', { class: 'sandbox-row' }, el('label', { for: id, text: label }), input, out);
    }
    var reset = el('button', { class: 'button', type: 'button', text: 'Reset to the board’s model', onclick: function () { state.sandbox = { gw: M.growth_weight, scale: 1, beta: M.size_beta }; render(); } });
    return el('div', { class: 'sandbox' },
      el('h3', { text: 'Model sandbox — re-rank the board yourself' }),
      el('p', { class: 'sub', text: sandboxActive() ? 'The board below is re-ranked by your values; Rank is still the board’s rank. Reset to see the board as scored.' : 'Move a slider and the board, the top 10 and the category totals re-rank by the same formula.' }),
      slider('sb-gw', 'Growth weight', 0, 1, 0.05, s.gw, function (v) { return v.toFixed(2); }, 'gw'),
      slider('sb-scale', 'Multiple scale', 0.5, 2, 0.05, s.scale, function (v) { return v.toFixed(2) + 'x'; }, 'scale'),
      slider('sb-beta', 'Size beta', 0, 0.5, 0.05, s.beta, function (v) { return v.toFixed(2); }, 'beta'),
      reset
    );
  }

  var dialog = el('dialog', { class: 'detail', id: 'detail', 'aria-labelledby': 'detail-title' });
  dialog.addEventListener('close', function () { state.selected = null; writeHash(); });

  function openDetail(slug) {
    var row = DATA.rows.filter(function (r) { return r.slug === slug; })[0];
    if (!row) return;
    state.selected = slug;
    writeHash();
    dialog.textContent = '';
    var steps = farmSteps(row);
    var eqRows = [
      el('div', null, el('span', { text: 'TVL' }), el('b', { class: 'num', text: fmtUsd(row.tvl_usd) })),
      el('div', null, el('span', { text: 'Category multiple' }), el('b', { class: 'num', text: row.multiple.toFixed(2) + 'x' })),
      el('div', null, el('span', { text: 'Size multiplier' }), el('b', { class: 'num', text: String(row.size_multiplier) })),
      el('div', null, el('span', { text: 'Seven-day growth' }), el('b', { class: 'num', text: fmtPct(row.change_7d) })),
      el('div', null, el('span', { text: 'Age with no token' }), el('b', { class: 'num', text: fmtAge(row.age_days) })),
      el('div', null, el('span', { text: 'Growth multiplier' }), el('b', { class: 'num', text: String(row.growth_multiplier) })),
      el('div', null, el('span', { text: 'Launch odds, next 12 months' }), el('b', { class: 'num', text: Math.round(row.launch_odds_12m * 100) + '%' })),
      el('div', null, el('span', { text: 'Implied value' }), el('b', { class: 'num', text: fmtUsd(row.implied_value_usd) }))
    ];
    if (sandboxActive()) eqRows.push(el('div', null, el('span', { text: 'Sandbox implied value' }), el('b', { class: 'num', text: fmtUsd(sandboxImplied(row)) })));
    dialog.appendChild(el('div', { class: 'detail-head' },
      el('div', null,
        el('span', { class: 'brand-name', text: 'Rank ' + row.rank + ' of ' + DATA.board_size + ' — ' + (row.watchlist ? 'Watchlist' : 'Early') }),
        el('h2', { id: 'detail-title', text: row.name }),
        el('p', { class: 'sub', text: (row.category || 'Other') + ' on ' + (row.chains && row.chains.length ? row.chains.join(', ') : 'an unnamed chain') })
      ),
      el('button', { class: 'close', type: 'button', 'aria-label': 'Close details', text: 'Close', onclick: function () { dialog.close(); } })
    ));
    dialog.appendChild(el('section', { class: 'detail-section' },
      el('h3', { text: 'Implied value' }),
      el('div', { class: 'equation' }, eqRows),
      el('p', { class: 'sub', text: 'Model ' + DATA.model_version + ': the same function scores every protocol. The page recomputes this row as ' + fmtUsd(impliedOf(row, DATA.model)) + (impliedOf(row, DATA.model) === row.implied_value_usd ? ', the same number board.json carries.' : ', which differs from the board: the data would be stale.') + ' This is an estimate, not a price.' })
    ));
    dialog.appendChild(el('section', { class: 'detail-section' },
      el('h3', { text: 'Farm plan' }),
      el('ol', { class: 'steps' }, steps.map(function (s) {
        var at = s.indexOf(' Cost: ');
        var action = at >= 0 ? s.slice(0, at) : s;
        var tail = at >= 0 ? s.slice(at + 1) : '';
        return el('li', null, el('b', { text: action }), el('span', { class: 'cost', text: tail }));
      }))
    ));
    var verdictText = 'Launch odds ' + Math.round(row.launch_odds_12m * 100) + '% in the next 12 months, from the Weibull fit over the snapshot’s own protocols, scaled by the ' + (row.category || 'Other') + ' token rate. At a 1-in-20,000 farmer share the expected value is ' + fmtUsd(row.launch_odds_12m * row.implied_value_usd * M.farm_share) + '; the plan nets ' + (row.net_per_hour_usd >= 0 ? '$' + row.net_per_hour_usd.toFixed(2) : '-$' + Math.abs(row.net_per_hour_usd).toFixed(2)) + ' an hour of attention, so the verdict is ' + row.verdict + ' (FARM at $' + M.farm_threshold_usd_per_hour + ' an hour or more, WATCH at $0 or more). Farming pays for its gas at any farmer share above ' + (row.break_even_share * 100).toFixed(4) + '% of the token — that break-even share needs no assumption at all.';
    dialog.appendChild(el('section', { class: 'detail-section' },
      el('h3', { text: 'Farm verdict: ' + row.verdict }),
      el('p', { class: 'sub', text: verdictText })
    ));
    dialog.appendChild(el('section', { class: 'detail-section' },
      el('h3', { text: 'What farming it costs' }),
      el('p', { class: 'sub', text: farmSummary(row) })
    ));
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function render() {
    // A re-render rebuilds the page, so keep the keyboard where it was: a search that loses
    // focus after one character is a search nobody can use.
    var ae = document.activeElement;
    var aid = ae && ae.id ? ae.id : null;
    var selStart = ae && typeof ae.selectionStart === 'number' ? ae.selectionStart : null;
    var selEnd = ae && typeof ae.selectionEnd === 'number' ? ae.selectionEnd : null;
    app.textContent = '';
    var shell = el('div', { class: 'shell' });
    shell.appendChild(header());
    shell.appendChild(lede());
    if (sandboxActive()) {
      shell.appendChild(el('div', { class: 'banner' }, el('span', { text: 'Sandbox values are on: the board is re-ranked by your growth weight, multiple scale and size beta. ' }), el('button', { class: 'button', type: 'button', text: 'Reset', onclick: function () { state.sandbox = { gw: M.growth_weight, scale: 1, beta: M.size_beta }; render(); } })));
    }
    shell.appendChild(integrityStrip());
    shell.appendChild(el('div', { class: 'panels' }, topChart(), categoryPanel()));
    shell.appendChild(earlyPanel());
    shell.appendChild(controls());
    shell.appendChild(state.tab === 'pre-token' ? boardTable() : liveTable());
    if (state.tab === 'pre-token') { shell.appendChild(modelPanel()); shell.appendChild(validationPanel()); }
    app.appendChild(shell);
    app.setAttribute('aria-busy', 'false');
    if (!dialog.isConnected) app.appendChild(dialog);
    if (state.selected) openDetail(state.selected);
    if (aid) {
      var back = document.getElementById(aid);
      if (back) {
        back.focus();
        if (selStart !== null && typeof back.setSelectionRange === 'function') {
          try { back.setSelectionRange(selStart, selEnd); } catch (e) { /* a select has no caret */ }
        }
      }
    }
  }

  readHash();
  render();
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dialog.open) dialog.close();
  });
})();
