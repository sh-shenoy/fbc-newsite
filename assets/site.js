/* Flameback paper site. Shared script: page state, menus and preview notices. */
(function () {
  var comp = null;
  function Logic() { this.state = {}; }
  Logic.prototype.setState = function (patch) {
    var p = typeof patch === 'function' ? patch(this.state) : patch;
    var next = {}; var k;
    for (k in this.state) next[k] = this.state[k];
    for (k in p) next[k] = p[k];
    this.state = next; render();
  };
  function vals() { return comp ? comp.renderVals() : {}; }
  function render() {
    var v = vals();
    document.querySelectorAll('[data-if]').forEach(function (el) { el.hidden = !v[el.getAttribute('data-if')]; });
    document.querySelectorAll('[data-display]').forEach(function (el) { el.style.display = v[el.getAttribute('data-display')] || 'none'; });
  }
  var toastEl, toastTimer;
  function toast(text) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'fb-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = text; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-on]') : null;
    if (t) { var f = vals()[t.getAttribute('data-on')]; if (typeof f === 'function') { e.preventDefault(); f(e); } return; }
    var b = e.target.closest('.menu-btn');
    if (b) { var nav = document.getElementById('site-nav'); var open = nav.classList.toggle('open'); b.setAttribute('aria-expanded', open ? 'true' : 'false'); return; }
    var s = e.target.closest('[data-submit]');
    if (s) {
      e.preventDefault();
      var note = s.parentNode.querySelector('.fb-form-note');
      if (!note) { note = document.createElement('p'); note.className = 'fb-form-note'; note.setAttribute('role', 'status'); s.parentNode.appendChild(note); }
      note.textContent = 'Preview only. Not sent.'; return;
    }
    var p = e.target.closest('[data-preview]');
    if (p) { e.preventDefault(); toast('Design preview. Not live.'); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var nav = document.getElementById('site-nav'); if (nav) nav.classList.remove('open'); if (document.activeElement) document.activeElement.blur(); }
  });
  // forms: the button that follows the fields shows the preview message
  var fields = document.querySelectorAll('input, select, textarea');
  if (fields.length) {
    var box = fields[0].closest('section') || fields[0].parentNode;
    while (box && !box.querySelector('button, a[data-preview]')) box = box.parentNode;
    if (box && box.querySelectorAll) {
      var last = fields[fields.length - 1];
      box.querySelectorAll('button, a').forEach(function (el) {
        if (last.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) { if (!box._done) { el.setAttribute('data-submit', ''); el.removeAttribute('data-preview'); box._done = true; } }
      });
    }
  }
  window.FB = { Logic: Logic, page: function (C) { comp = new C(); render(); } };
})();

/* Live calculators. Standard compounding formulas, with the same defaults and wording as the scenario design. */
(function () {
  var V = function (n) { return 'var(--c-' + n + ')'; };
  function inr(x) {
    if (x >= 1e7) return ('₹' + (x / 1e7).toFixed(2) + ' crore').replace('.00 crore', ' crore');
    if (x >= 1e5) return ('₹' + (x / 1e5).toFixed(1) + ' lakh').replace('.0 lakh', ' lakh');
    return '₹' + Math.round(x).toLocaleString('en-US');
  }
  function inrs(x) { return '₹' + Math.round(x).toLocaleString('en-IN'); }
  function pc(v) { return (Math.round(v * 10) / 10).toString() + '%'; }
  function mr(r) { return Math.pow(1 + r, 1 / 12) - 1; }
  function fv(p, s, r, yrs, step) {
    var m = mr(r), v = p, pts = [[0, p, p]], inv = p, mon = s;
    for (var y = 1; y <= Math.floor(yrs); y++) {
      for (var k = 0; k < 12; k++) { v = v * (1 + m) + mon; inv += mon; }
      pts.push([y, inv, v]); mon = mon * (1 + (step || 0));
    }
    return { v: v, inv: inv, pts: pts };
  }
  function solve(f, lo, hi) { var mid; for (var i = 0; i < 100; i++) { mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; } return mid; }
  function cvt(x, y, t, c, a, sz) { return '<text x="' + x + '" y="' + y + '" font-family="Caveat" font-size="' + (sz || 17) + '" style="fill:' + c + '" text-anchor="' + (a || 'start') + '">' + t + '</text>'; }
  function txt(x, y, t, anchor, size, c, w) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + anchor + '" font-size="' + size + '" font-family="Inter"' + (w ? ' font-weight="600"' : '') + ' style="fill:' + (c || V('muted')) + '">' + t + '</text>'; }
  function growth(pts, note, goal) {
    var W = 560, H = 290, L = 58, R = 20, T = 22, B = 36, n = pts[pts.length - 1][0];
    var mx = Math.max.apply(null, pts.map(function (p) { return p[2]; }).concat([goal || 0, 1])) * 1.08;
    var X = function (y) { return L + y / n * (W - L - R); }, Y = function (v) { return T + (1 - v / mx) * (H - T - B); };
    var val = pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[2]).toFixed(1); }).join(' ');
    var inv = pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ');
    var base = X(0).toFixed(1) + ',' + Y(0).toFixed(1), end = X(n).toFixed(1) + ',' + Y(0).toFixed(1);
    var s = '';
    for (var k = 1; k < 4; k++) { var v = mx / 4 * k; s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" style="stroke:' + V('line') + '"/>' + txt(L - 8, Y(v) + 4, inr(v).replace('₹', '₹ ').replace(' lakh', 'L').replace(' crore', 'Cr'), 'end', 10.5); }
    s += '<polygon points="' + base + ' ' + val + ' ' + end + '" style="fill:' + V('growth') + '"/><polygon points="' + base + ' ' + inv + ' ' + end + '" style="fill:' + V('put') + '"/>';
    s += '<polyline points="' + val + '" fill="none" stroke-width="2.5" style="stroke:' + V('brick') + '"/><polyline points="' + inv + '" fill="none" stroke-width="1.5" style="stroke:' + V('putline') + '"/>';
    if (goal) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(goal).toFixed(1) + '" y2="' + Y(goal).toFixed(1) + '" stroke-dasharray="5 4" style="stroke:' + V('navy') + '"/>' + cvt(L + 6, Y(goal) - 7, 'your goal', V('navy'));
    var last = pts[pts.length - 1];
    s += '<circle cx="' + X(n).toFixed(1) + '" cy="' + Y(last[2]).toFixed(1) + '" r="4.5" style="fill:' + V('brick') + '"/>' + cvt(X(n) - 8, Y(last[2]) - 12, note, V('brick'), 'end', 18);
    var step = Math.max(1, Math.round(n / 5));
    for (var y = 0; y <= n; y += step) s += txt(X(y), H - 12, 'Year ' + y, 'middle', 11);
    return s;
  }
  var money = { fmt: inrs, unit: 1 }, big = { fmt: inr, unit: 1 };
  var years = { fmt: function (v) { return v + ' years'; } }, rate = { fmt: function (v) { return pc(v); } };
  function S(key, min, max, step, kind) { return { key: key, min: min, max: max, step: step, fmt: kind.fmt }; }
  var CALCS = {
    'future-value': {
      sliders: [S('p', 0, 5000000, 50000, money), S('s', 0, 100000, 1000, money), S('n', 1, 30, 1, years)], init: { p: 1000000, s: 25000, n: 15 }, chip: 'r', chips: [8, 10, 12, 15],
      run: function (a) {
        var f = fv(a.p, a.s, a.r / 100, a.n), g = f.v - f.inv;
        return { big: inr(f.v), sent: 'You put in ' + inr(f.inv) + ' over ' + a.n + ' years. Growth adds ' + inr(g) + ', which is ' + (f.v ? g / f.v * 100 : 0).toFixed(0) + '% of the final amount.',
          stats: [inr(f.inv), inr(g), (f.inv ? f.v / f.inv : 0).toFixed(1) + '×'], svg: growth(f.pts, inr(f.v)) };
      }
    },
    'required-return': {
      sliders: [S('p', 0, 10000000, 100000, money), S('s', 0, 100000, 1000, money), S('n', 1, 30, 1, years)], init: { p: 2000000, s: 20000, n: 15 }, chip: 'g', chips: [10000000, 20000000, 30000000],
      run: function (a) {
        var r = solve(function (x) { return fv(a.p, a.s, x, a.n).v - a.g; }, -0.5, 1.0), z;
        if (r < 0.07) z = ['Within reach of debt', 'Fixed deposits and debt funds have historically earned around this level.'];
        else if (r < 0.11) z = ['Needs a mix of equity and debt', 'This is a balanced portfolio, with a meaningful share in equities.'];
        else if (r < 0.14) z = ['Needs mostly equity', 'You will need to accept large falls along the way.'];
        else z = ['Rarely sustained for long', 'Few portfolios have earned this for ' + a.n + ' years. Consider a longer horizon or a larger SIP.'];
        var W = 520, fx = function (v) { return 20 + Math.min(Math.max(v, 0), 0.2) / 0.2 * (W - 40); }, s = '';
        [[0, 0.07, V('put'), 'Debt'], [0.07, 0.11, V('z2'), 'Balanced'], [0.11, 0.14, V('clay'), 'Mostly equity'], [0.14, 0.2, V('brick'), 'Stretch']].forEach(function (q) {
          s += '<rect x="' + fx(q[0]).toFixed(1) + '" y="30" width="' + (fx(q[1]) - fx(q[0])).toFixed(1) + '" height="16" style="fill:' + q[2] + '"/>' + txt((fx(q[0]) + fx(q[1])) / 2, 66, q[3], 'middle', 11);
        });
        [0, 0.07, 0.11, 0.14, 0.2].forEach(function (v) { s += txt(fx(v), 84, Math.round(v * 100) + '%', 'middle', 10.5); });
        s += '<line x1="' + fx(r).toFixed(1) + '" x2="' + fx(r).toFixed(1) + '" y1="20" y2="54" stroke-width="2.5" style="stroke:' + V('navy') + '"/><circle cx="' + fx(r).toFixed(1) + '" cy="18" r="5" style="fill:' + V('navy') + '"/>' + cvt((fx(r) + 8).toFixed(1), 14, 'you need ' + (r * 100).toFixed(1) + '%', V('navy'));
        return { big: (r * 100).toFixed(1) + '%', sent: 'To turn ' + inr(a.p) + ' and ' + inrs(a.s) + ' a month into ' + inr(a.g) + ' in ' + a.n + ' years, your money needs to earn ' + (r * 100).toFixed(1) + '% a year.', callout: [z[0] + '.', z[1]], svg: s };
      }
    },
    'time-horizon': {
      sliders: [S('p', 0, 5000000, 50000, money), S('g', 1000000, 20000000, 500000, big), S('r', 4, 20, 0.5, rate)], init: { p: 1000000, g: 10000000, r: 12 }, chip: 's', chips: [15000, 30000, 50000],
      run: function (a) {
        var m = mr(a.r / 100), v = a.p, mo = 0, marks = {}, fs = [0.25, 0.5, 0.75, 1.0];
        fs.forEach(function (f) { if (v >= a.g * f) marks[f] = 0; });
        while (v < a.g && mo < 720) { v = v * (1 + m) + a.s; mo++; fs.forEach(function (f) { if (marks[f] === undefined && v >= a.g * f) marks[f] = mo; }); }
        var yrs = mo / 12, W = 520, X = function (mm) { return 20 + (mo ? mm / mo : 1) * (W - 40); };
        var s = '<line x1="20" x2="' + (W - 20) + '" y1="42" y2="42" stroke-width="6" stroke-linecap="round" style="stroke:' + V('line') + '"/>';
        fs.forEach(function (f) { var x = X(marks[f]); s += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="34" y2="50" stroke-width="2" style="stroke:' + V('brick') + '"/>' + txt(x, 70, Math.round(f * 100) + '%', 'middle', 11.5, V('navy'), true) + txt(x, 86, 'year ' + (marks[f] / 12).toFixed(1), 'middle', 10.5); });
        s += cvt(20, 22, 'the first half takes the longest', V('muted'));
        var first = marks[0.5] / 12, second = (marks[1.0] - marks[0.5]) / 12;
        return { big: yrs.toFixed(1) + ' years', sent: 'With ' + inrs(a.s) + ' a month, you reach ' + inr(a.g) + ' in about ' + yrs.toFixed(1) + ' years. The first half of the target takes ' + first.toFixed(1) + ' years, and the second half takes ' + second.toFixed(1) + ' years.', svg: s };
      }
    },
    'sip': {
      sliders: [S('g', 1000000, 20000000, 500000, big), S('r', 1, 20, 0.5, rate)], init: { g: 10000000, r: 12 }, chip: 'n', chips: [8, 12, 16],
      run: function (a) {
        var R = a.r / 100, m = mr(R), s = a.g * m / (Math.pow(1 + m, 12 * a.n) - 1), f = fv(0, s, R, a.n);
        var s0 = solve(function (x) { return fv(0, x, R, a.n, 0.10).v - a.g; }, 1, 1e7);
        return { big: inrs(s), sent: 'Investing ' + inrs(s) + ' a month for ' + a.n + ' years at ' + pc(a.r) + ' could reach ' + inr(a.g) + '. You put in ' + inr(f.inv) + ', and growth adds ' + inr(a.g - f.inv) + '.',
          stats: [inr(f.inv), inr(a.g - f.inv), inrs(s0)], svg: growth(f.pts, inr(a.g), a.g) };
      }
    },
    'emi': {
      sliders: [S('l', 500000, 10000000, 100000, big), S('r', 5, 14, 0.1, rate)], init: { l: 5000000, r: 9 }, chip: 'n', chips: [10, 15, 20],
      run: function (a) {
        var n = 12 * a.n, m = a.r / 100 / 12, e = a.l * m * Math.pow(1 + m, n) / (Math.pow(1 + m, n) - 1), bal = a.l, yrs = [], mo = 0, ti = 0;
        while (bal > 0.5 && mo < n) { var yi = 0, yp = 0; for (var k = 0; k < 12; k++) { if (bal <= 0.5) break; var it = bal * m, pr = Math.min(e - it, bal); bal -= pr; yi += it; yp += pr; mo++; } yrs.push([yi, yp]); ti += yi; }
        var W = 560, HH = 250, Lm = 48, T = 18, B = 30, mx = Math.max.apply(null, yrs.map(function (q) { return q[0] + q[1]; })) * 1.1, bw = (W - Lm - 10) / yrs.length, s = '';
        yrs.forEach(function (q, k) {
          s += '<rect x="' + (Lm + k * bw + 2).toFixed(1) + '" y="' + (T + (1 - (q[0] + q[1]) / mx) * (HH - T - B)).toFixed(1) + '" width="' + (bw - 4).toFixed(1) + '" height="' + (q[0] / mx * (HH - T - B)).toFixed(1) + '" style="fill:' + V('brick') + '"/>';
          s += '<rect x="' + (Lm + k * bw + 2).toFixed(1) + '" y="' + (T + (1 - q[1] / mx) * (HH - T - B)).toFixed(1) + '" width="' + (bw - 4).toFixed(1) + '" height="' + (q[1] / mx * (HH - T - B)).toFixed(1) + '" style="fill:' + V('bar2') + '"/>';
          if ((k + 1) % Math.max(1, Math.floor(yrs.length / 5)) === 0 || k === 0) s += txt(Lm + k * bw + bw / 2, HH - 10, String(k + 1), 'middle', 10.5);
        });
        s += cvt(Lm + 4, T + 6, 'early payments are mostly interest', V('brick'));
        return { big: inrs(e), sent: 'Over ' + a.n + ' years you pay ' + inr(e * n) + ' in total. Of this, ' + inr(ti) + ' is interest, which is ' + (ti / a.l * 100).toFixed(0) + '% of the amount you borrowed.',
          stats: [inr(ti), inr(e * n), (yrs[0][0] / (yrs[0][0] + yrs[0][1]) * 100).toFixed(0) + '% of payments'], svg: s };
      }
    }
  };

  function num(v) { return String(Math.round(v * 100) / 100); }
  function P1(v) { return (v * 100).toFixed(1) + '%'; }
  function suf(t) { return { fmt: function (v) { return num(v) + t; } }; }
  function usd(v) { return '$' + Math.round(v).toLocaleString('en-US'); }
  function yl(n) { var a = []; for (var y = 0; y <= n; y++) a.push('Year ' + y); return a; }
  function line(series, labels, ymin, note, fmtv) {
    var W = 560, H = 280, Lm = 58, R = 20, T = 22, B = 36, all = [];
    series.forEach(function (q) { all = all.concat(q[0]); });
    var mn = ymin === null ? Math.min.apply(null, all.concat([0])) : ymin, mx = (Math.max.apply(null, all) * 1.08) || 1, n = series[0][0].length - 1;
    var X = function (i) { return Lm + (n ? i / n : 0) * (W - Lm - R); }, Y = function (v) { return T + (mx - v) / (mx - mn) * (H - T - B); }, s = '';
    fmtv = fmtv || function (v) { return inr(v).replace(' lakh', 'L').replace(' crore', 'Cr'); };
    for (var k = 1; k < 4; k++) { var v = mn + (mx - mn) / 4 * k; s += '<line x1="' + Lm + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" style="stroke:' + V('line') + '"/>' + txt(Lm - 8, Y(v) + 4, fmtv(v), 'end', 10.5); }
    series.forEach(function (q) { s += '<polyline points="' + q[0].map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ') + '" fill="none" stroke-width="' + q[2] + '" style="stroke:' + q[1] + '"/>'; });
    if (note) s += cvt((X(n) - 8).toFixed(1), (Y(series[0][0][n]) - 12).toFixed(1), note, V('brick'), 'end', 18);
    var step = Math.max(1, Math.round(n / 5));
    for (var i = 0; i <= n; i += step) s += txt(X(i), H - 12, labels[i], 'middle', 11);
    return s;
  }
  function sipFor(target, r, n) { var m = mr(r); return target * m / (Math.pow(1 + m, 12 * n) - 1); }
  var NIFTY = [-4.5,-3.8,6.6,-1.9,-1.6,5.3,3.5,-8.8,-4,4.1,0.7,-1.8,-0.5,7.2,0.6,1.5,-1.5,-6.3,-0.7,4,3.7,1.3,0.6,-0.1,-6.3,-24.3,14.5,-2.4,8.3,6.6,3.7,-0.3,2.6,11.9,7.5,-1.9,7.8,1.1,0.4,7,1.9,1.4,6.5,3.4,0.2,-2.9,2.4,-0.5,-4.1,4.1,-0.8,-4.5,-5.2,9.5,4.5,-3.2,4,3.4,-3.1,-3.3,-2.8,0.3,4.5,3.6,4.2,3.8,-0.8,2.2,-2.8,7.1,8,1.9,1.4,0.8,3.7,0.5,6.9,4.3,0.9,2.1,-6.4,0,-1.4,-3.5,-7.9,7.3,3.2,3.5,3.6,-3,-2,1.2,4.3,0.9,-0.3,-3.3,0.4,-11.4,10.5,-0.1,1.5,2,0,-5.9];
  var pa = suf('% a year');
  CALCS['net-returns'] = { sliders: [S('amt', 1000000, 25000000, 500000, big), S('n', 1, 25, 1, years), S('mf', 0, 3, 0.25, pa), S('pf', 0, 30, 1, suf('% above 10%'))], init: { amt: 10000000, n: 10, mf: 1, pf: 10 }, chip: 'g', chips: [8, 14, 20],
    run: function (a) {
      var g = a.g / 100, net = function (soft) { var r1 = (1 + g) * (1 - a.mf / 100) - 1, p = a.pf / 100; return r1 - (soft ? (r1 > 0.10 ? r1 * p : 0) : Math.max(0, r1 - 0.10) * p); };
      var n1 = net(false), ns = net(true), gv = a.amt * Math.pow(1 + g, a.n), nv = a.amt * Math.pow(1 + n1, a.n), sv = a.amt * Math.pow(1 + ns, a.n), s0 = [], s1 = [];
      for (var y = 0; y <= a.n; y++) { s0.push(a.amt * Math.pow(1 + g, y)); s1.push(a.amt * Math.pow(1 + n1, y)); }
      return { big: P1(n1), sent: 'A return of ' + a.g + '% before fees becomes ' + P1(n1) + ' after fees. Over ' + a.n + ' years, fees take ' + inr(gv - nv) + ' of the ' + inr(gv) + ' you would have had.', stats: [inr(gv), inr(nv), inr(sv)], svg: line([[s1, V('brick'), 2.5], [s0, V('putline'), 1.5]], yl(a.n), 0, inr(nv)) };
    } };
  CALCS['debt-mix'] = { sliders: [S('eq', 5, 30, 0.5, suf('%')), S('db', 0, 20, 0.5, suf('%'))], init: { eq: 20, db: 6 }, chip: 'd', chips: [0, 20, 40, 60],
    run: function (a) {
      var e = 1 - a.d / 100, ann = e * a.eq + a.d / 100 * a.db, vol = e * 18, mdd = e * 30;
      return { big: ann.toFixed(1) + '%', sent: 'With ' + a.d + '% in debt, a fall of 30% in equities becomes a fall of about ' + mdd.toFixed(0) + '% in your portfolio.', hbars: [[ann, ann.toFixed(1) + '%'], [vol, vol.toFixed(1) + '%'], [mdd, mdd.toFixed(1) + '%']], hmax: 30, split: [100 - a.d, a.d, (100 - a.d) + '% equity', a.d + '% debt'] };
    } };
  CALCS['cost-of-a-fall'] = { sliders: [S('r', 2, 20, 0.5, pa)], init: { r: 12 }, chip: 'f', chips: [20, 30, 50],
    run: function (a) {
      var f = a.f / 100, need = 1 / (1 - f) - 1, yr = Math.log(1 / (1 - f)) / Math.log(1 + a.r / 100), W = 520, HH = 230, c = Math.ceil(yr);
      var Y = function (v) { return 20 + (110 - v) / 110 * (HH - 50); }, path = '30,' + Y(100).toFixed(1) + ' 60,' + Y(100 * (1 - f)).toFixed(1);
      for (var t = 0; t <= c; t++) path += ' ' + (60 + t * (W - 120) / Math.max(1, c)).toFixed(1) + ',' + Y(Math.min(100 * (1 - f) * Math.pow(1 + a.r / 100, t), 105)).toFixed(1);
      var s = '<line x1="20" x2="' + (W - 10) + '" y1="' + Y(100).toFixed(1) + '" y2="' + Y(100).toFixed(1) + '" stroke-dasharray="5 4" style="stroke:' + V('navy') + '"/><polyline points="' + path + '" fill="none" stroke-width="2.5" style="stroke:' + V('brick') + '"/>' + cvt(70, (Y(100 * (1 - f)) + 22).toFixed(1), 'down ' + a.f + '%', V('brick')) + cvt(W - 20, (Y(100) - 10).toFixed(1), 'back in about ' + yr.toFixed(1) + ' years at ' + pc(a.r), V('navy'), 'end');
      return { big: P1(need), sent: 'After a fall of ' + a.f + '%, you need a gain of ' + P1(need) + ' just to get back to where you started. At ' + pc(a.r) + ' a year, that takes about ' + yr.toFixed(1) + ' years.', stats: [a.f + '%', P1(need), yr.toFixed(1)], statLabels: [null, null, 'Years at ' + pc(a.r)], svg: s };
    } };
  CALCS['missing-best-months'] = { sliders: [S('amt', 10000, 500000, 10000, money)], init: { amt: 100000 }, chip: 'k', chips: [3, 6, 12],
    run: function (a) {
      var rets = NIFTY.map(function (x) { return x / 100; }), n = rets.length, yrs = n / 12;
      var grow = function (skip) { var idx = rets.map(function (r, i) { return i; }).sort(function (p, q) { return rets[q] - rets[p]; }).slice(0, skip), v = a.amt, s = [v]; rets.forEach(function (r, i) { if (idx.indexOf(i) < 0) v *= 1 + r; s.push(v); }); return s; };
      var base = grow(0), s = grow(a.k), lbl = [], cagr = function (q) { return Math.pow(q[n] / q[0], 1 / yrs) - 1; };
      for (var j = 0; j <= n; j++) lbl.push(j === 0 ? '2018' : String(2018 + Math.floor(j / 12)));
      return { big: inr(s[n]), label: 'If you missed the best ' + a.k + ' months', sent: inr(a.amt) + ' in the Nifty 500 grew to ' + inr(base[n]) + ' for an investor who stayed invested. Missing just the best ' + a.k + ' months left ' + inr(s[n]) + '.',
        stats: [(cagr(base) * 100).toFixed(1) + '% a year', (cagr(s) * 100).toFixed(1) + '% a year', String(n)], statLabels: [null, 'Missed ' + a.k + ' months', null], legend: [null, 'Missed the best ' + a.k + ' months'],
        svg: line([[base, V('brick'), 2.5], [s, V('putline'), 2]], lbl, null, inr(base[n]), function (v) { return '₹' + (v / 1e5).toFixed(1) + 'L'; }) };
    } };
  CALCS['dollar-rupee'] = { sliders: [S('amt', 100000, 3000000, 100000, big), S('us', 0, 20, 0.5, suf('% in dollars')), S('n', 1, 25, 1, years)], init: { amt: 1000000, us: 10, n: 10 }, chip: 'c', chips: [3, 0, -2],
    run: function (a) {
      var rr = (1 + a.us / 100) * (1 + a.c / 100) - 1, s1 = [], s0 = [], lab = a.c === 3 ? 'Rupee falls 3% a year' : a.c === 0 ? 'Rupee does not move' : 'Rupee rises 2% a year';
      for (var y = 0; y <= a.n; y++) { s1.push(a.amt * Math.pow(1 + rr, y)); s0.push(a.amt * Math.pow(1 + a.us / 100, y)); }
      return { big: P1(rr), sent: lab + ', so a ' + num(a.us) + '% return in dollars becomes ' + P1(rr) + ' in rupees. Over ' + a.n + ' years, ' + inr(a.amt) + ' grows to ' + inr(s1[a.n]) + '.', svg: line([[s1, V('brick'), 2.5], [s0, V('putline'), 1.5]], yl(a.n), 0, inr(s1[a.n])) };
    } };
  CALCS['retirement'] = { sliders: [S('exp', 10000, 300000, 5000, money), S('inf', 1, 15, 0.5, pa), S('life', 10, 50, 1, years), S('pre', 1, 20, 0.5, pa)], init: { exp: 100000, inf: 6, life: 30, pre: 12 }, chip: 't', chips: [10, 20, 30],
    run: function (a) {
      var inf = a.inf / 100, e = a.exp * 12 * Math.pow(1 + inf, a.t), rr = 1.08 / (1 + inf) - 1, corpus = Math.abs(rr) < 1e-9 ? e * a.life : e * (1 - Math.pow(1 + rr, -a.life)) / rr * (1 + rr);
      var sip = sipFor(corpus, a.pre / 100, a.t), f = fv(0, sip, a.pre / 100, a.t);
      return { big: inr(corpus), sent: 'Your expenses of ' + inrs(a.exp) + ' a month today will be ' + inrs(e / 12) + ' a month in ' + a.t + ' years. To pay them for ' + a.life + ' years, you need about ' + inr(corpus) + '. That takes a SIP of ' + inrs(sip) + ' a month.', stats: [inrs(sip), inrs(e / 12) + ' a month', inr(f.inv)], svg: growth(f.pts, inr(corpus), corpus) };
    } };
  CALCS['education'] = { sliders: [S('n', 1, 25, 1, years), S('ei', 0, 16, 0.5, pa), S('r', 1, 20, 0.5, pa)], init: { n: 10, ei: 8, r: 12 }, chip: 'i', chips: [0, 1, 2],
    run: function (a) {
      var cs = [[2500000, 'A degree in India'], [6000000, 'A top private college'], [15000000, 'A degree abroad']][a.i], fc = cs[0] * Math.pow(1 + a.ei / 100, a.n), sip = sipFor(fc, a.r / 100, a.n), f = fv(0, sip, a.r / 100, a.n);
      return { big: inr(fc), sent: cs[1] + ' that costs ' + inr(cs[0]) + ' today could cost ' + inr(fc) + ' in ' + a.n + ' years. A SIP of ' + inrs(sip) + ' a month could pay for it.', stats: [inrs(sip), inr(f.inv), inr(fc - f.inv)], svg: growth(f.pts, inr(fc), fc) };
    } };
  CALCS['income'] = { sliders: [S('corp', 1000000, 50000000, 1000000, big), S('ret', 0, 20, 0.5, suf('%')), S('inf', 0, 15, 0.5, pa)], init: { corp: 20000000, ret: 8, inf: 6 }, chip: 'w', chips: [100000, 150000, 200000],
    run: function (a) {
      var m = mr(a.ret / 100), v = a.corp, mo = 0, wd = a.w, s = [v];
      while (v > 0 && mo < 720) { v = v * (1 + m) - wd; mo++; if (mo % 12 === 0) { wd *= 1 + a.inf / 100; s.push(Math.max(v, 0)); } }
      var yrs = mo / 12; s.push(Math.max(v, 0));
      return { big: mo < 720 ? yrs.toFixed(0) + ' years' : '60+ years', sent: 'Taking ' + inrs(a.w) + ' a month, rising ' + num(a.inf) + '% a year, your ' + inr(a.corp) + ' ' + (mo < 720 ? 'lasts about ' + yrs.toFixed(0) + ' years' : 'lasts more than 60 years') + '.', stats: [inr(a.w * 12), (a.w * 12 / a.corp * 100).toFixed(1) + '% a year'], svg: line([[s, V('brick'), 2.5]], yl(s.length - 1), 0, '') };
    } };
  CALCS['inflation'] = { sliders: [S('amt', 100000, 25000000, 100000, big), S('n', 1, 40, 1, years)], init: { amt: 10000000, n: 20 }, chip: 'r', chips: [4, 6, 8],
    run: function (a) {
      var k = Math.pow(1 + a.r / 100, a.n), real = a.amt / k, s = [];
      for (var y = 0; y <= a.n; y++) s.push(a.amt / Math.pow(1 + a.r / 100, y));
      return { big: inr(real), label: 'What ' + inr(a.amt) + ' buys in ' + a.n + ' years, in today’s money', sent: 'At ' + a.r + '% inflation, prices rise ' + k.toFixed(1) + ' times in ' + a.n + ' years. ' + inr(a.amt) + ' then buys what ' + inr(real) + ' buys today.',
        rows: [3000, 200000, 1200000].map(function (b) { return [null, inrs(b) + ' today, ' + inrs(b * k) + ' in ' + a.n + ' years']; }), svg: line([[s, V('brick'), 2.5]], yl(a.n), 0, inr(real)) };
    } };
  CALCS['capital-gains'] = { sliders: [S('gain', 0, 1250000, 10000, money)], init: { gain: 500000 }, chip: 'i', chips: [0, 1, 2],
    run: function (a) {
      var cs = [['Indian shares, held 12 months or less', 0.20, 0], ['Indian shares, held more than 12 months', 0.125, 125000], ['Foreign shares, held more than 24 months', 0.125, 0]][a.i], tax = Math.max(0, a.gain - cs[2]) * cs[1] * 1.04;
      return { big: inrs(tax), sent: cs[0] + ': you pay ' + inrs(tax) + ' on a gain of ' + inrs(a.gain) + ', and you keep ' + inrs(a.gain - tax) + '.', rows: [[null, inrs(a.gain)], [null, inrs(cs[2])], [null, (cs[1] * 100).toFixed(1) + '%'], [null, inrs(tax)]] };
    } };
  CALCS['lrs-tcs'] = { sliders: [S('fx', 70, 118, 0.5, { fmt: function (v) { return '₹' + num(v) + ' to a dollar'; } })], init: { fx: 94 }, chip: 'a', chips: [800000, 2500000, 10000000],
    run: function (a) {
      var tcs = Math.max(0, a.a - 1000000) * 0.20, u = a.a / a.fx;
      return { big: inrs(tcs), sent: 'Sending ' + inr(a.a) + ' in a year means TCS of ' + inrs(tcs) + '. You can adjust it against your tax, or claim it back, in your tax return.', stats: [usd(u), usd(Math.max(0, 250000 - u)), inrs(tcs)], split: [Math.min(a.a, 1000000), Math.max(0, a.a - 1000000)] };
    } };
  CALCS['ppf'] = { sliders: [S('rate', 4, 10, 0.1, pa), S('n', 1, 30, 1, years)], init: { rate: 7.1, n: 15 }, chip: 'd', chips: [50000, 100000, 150000],
    run: function (a) {
      var v = 0, pts = [[0, 0, 0]];
      for (var y = 1; y <= a.n; y++) { v = (v + a.d) * (1 + a.rate / 100); pts.push([y, a.d * y, v]); }
      var inv = a.d * a.n;
      return { big: inr(v), label: 'Your PPF after ' + a.n + ' years', sent: 'Depositing ' + inrs(a.d) + ' every year for ' + a.n + ' years at ' + num(a.rate) + '% gives you ' + inr(v) + '. You put in ' + inr(inv) + ', and the interest is ' + inr(v - inv) + ', all tax-free.', stats: [inr(inv), inr(v - inv)], svg: growth(pts, inr(v)) };
    } };
  CALCS['fd'] = { sliders: [S('amt', 100000, 3000000, 100000, big), S('rate', 3, 13, 0.1, pa), S('slab', 0, 39, 1, suf('%'))], init: { amt: 1000000, rate: 7, slab: 30 }, chip: 't', chips: [1, 3, 5],
    run: function (a) {
      var mat = a.amt * Math.pow(1 + a.rate / 400, 4 * a.t), intr = mat - a.amt, tax = intr * a.slab / 100 * 1.04, post = a.amt + intr - tax, pr = Math.pow(post / a.amt, 1 / a.t) - 1, real = (1 + pr) / 1.05 - 1;
      return { big: P1(pr), sent: 'A ' + num(a.rate) + '% deposit earns ' + P1(pr) + ' a year after tax at ' + num(a.slab) + '%. After 5% inflation, that is ' + P1(real) + ' a year in real terms.', rows: [[null, inrs(intr)], ['Tax at ' + num(a.slab) + '% plus cess', '−' + inrs(tax)], [null, inrs(intr - tax)]], stats: [a.rate.toFixed(1) + '%', P1(pr), P1(real)] };
    } };
  CALCS['nps'] = { sliders: [S('age', 18, 58, 1, years), S('ret', 1, 20, 0.5, suf('%')), S('ann', 1, 15, 0.5, pa)], init: { age: 30, ret: 10, ann: 6 }, chip: 'c', chips: [5000, 10000, 20000],
    run: function (a) {
      var f = fv(0, a.c, a.ret / 100, 60 - a.age), lump = f.v * 0.8, annu = f.v * 0.2, pen = annu * a.ann / 100 / 12;
      return { big: inr(f.v), sent: inrs(a.c) + ' a month from age ' + a.age + ' could grow to ' + inr(f.v) + ' at 60. You can take up to ' + inr(lump) + ' as a lump sum, and ' + inr(annu) + ' buys a pension of about ' + inrs(pen) + ' a month.', stats: [inr(lump), inr(annu), inrs(pen)], svg: growth(f.pts, inr(f.v)) };
    } };
  CALCS['hra'] = { sliders: [S('basic', 10000, 250000, 5000, money), S('hra', 0, 125000, 2500, money)], init: { basic: 100000, hra: 50000 }, chip: 'i', chips: [0, 1, 2],
    run: function (a) {
      var cs = [['Bengaluru', 40000, 0.5], ['Bengaluru', 25000, 0.5], ['A non-metro city', 40000, 0.4]][a.i], x = a.hra, y = cs[1] - 0.1 * a.basic, z = cs[2] * a.basic, lo = Math.min(x, y, z), ex = Math.max(0, lo);
      var which = ['the HRA you receive', 'rent minus 10% of basic', 'the city limit'][[x, y, z].indexOf(lo)], sg = function (v) { return (v < 0 ? '−' : '') + inrs(Math.abs(v)); };
      return { big: inrs(ex * 12), sent: 'In ' + cs[0] + ' with rent of ' + inrs(cs[1]) + ' a month, ' + inrs(ex) + ' a month is exempt. The lowest of the three limits, ' + which + ', decides it.', rows: [[null, sg(x), x === lo], [null, sg(y), y === lo], [Math.round(cs[2] * 100) + '% of basic in ' + cs[0], sg(z), z === lo]], stats: [inrs(ex), inrs(a.hra - ex)] };
    } };
  function parse(t) {
    var s = String(t).toLowerCase(), n = parseFloat(s.replace(/[^0-9.]/g, ''));
    if (isNaN(n)) return null;
    if (s.indexOf('crore') >= 0) n *= 1e7; else if (s.indexOf('lakh') >= 0) n *= 1e5;
    return n;
  }
  document.querySelectorAll('[data-calc]').forEach(function (panel) {
    var cfg = CALCS[panel.getAttribute('data-calc')]; if (!cfg) return;
    var left = panel.children[0], right = panel.children[1], a = {}, k;
    for (k in cfg.init) a[k] = cfg.init[k];
    var chips = [].slice.call(left.querySelectorAll('[data-chip]')), onStyle, offStyle, ci = 0;
    chips.forEach(function (c, i) { if (c.getAttribute('aria-pressed') === 'true') { onStyle = c.getAttribute('style'); ci = i; } else offStyle = c.getAttribute('style'); });
    a[cfg.chip] = cfg.chips[ci];
    var rowEls = [].filter.call(right.children, function (el) { return el.tagName === 'DIV' && el.children.length === 2 && el.children[0].tagName === 'SPAN' && el.children[1].tagName === 'SPAN' && /space-between/.test(el.getAttribute('style') || ''); });
    var hiStyle, loStyle; rowEls.forEach(function (el) { var st = el.children[1].getAttribute('style') || ''; if (/font-weight: 700/.test(st)) hiStyle = st; else loStyle = st; });
    var barEls = [].filter.call(right.children, function (el) { return /190px 1fr 130px/.test(el.getAttribute('style') || ''); });
    var splitEl = [].filter.call(right.children, function (el) { return /height: 36px/.test(el.getAttribute('style') || ''); })[0];
    var legendEl = [].filter.call(right.children, function (el) { return el.tagName === 'DIV' && el.children.length && el.children[0].tagName === 'SPAN' && el.children[0].children.length === 1 && !/space-between|height: 36px/.test(el.getAttribute('style') || ''); })[0];
    function draw() {
      var o = cfg.run(a);
      right.children[1].textContent = o.big; right.children[2].textContent = o.sent;
      if (o.label) right.children[0].textContent = o.label;
      if (o.stats) [].forEach.call(right.querySelectorAll(':scope > div > div > span:nth-child(2)'), function (el, i) { if (o.stats[i] !== undefined) el.textContent = o.stats[i]; });
      if (o.statLabels) [].forEach.call(right.querySelectorAll(':scope > div > div > span:nth-child(1)'), function (el, i) { if (o.statLabels[i]) el.textContent = o.statLabels[i]; });
      if (o.callout) [].forEach.call(right.querySelectorAll(':scope > div > span'), function (el, i) { if (o.callout[i] !== undefined) el.textContent = o.callout[i]; });
      if (o.rows) rowEls.forEach(function (el, i) { var r = o.rows[i]; if (!r) return; if (r[0]) el.children[0].textContent = r[0]; el.children[1].textContent = r[1]; if (hiStyle && r.length > 2) el.children[1].setAttribute('style', r[2] ? hiStyle : loStyle); });
      if (o.hbars) barEls.forEach(function (el, i) { var h = o.hbars[i]; if (!h) return; el.children[1].children[0].style.width = Math.max(0, Math.min(100, h[0] / o.hmax * 100)).toFixed(0) + '%'; el.children[2].textContent = h[1]; });
      if (o.split && splitEl) [0, 1].forEach(function (i) { var el = splitEl.children[i]; if (!el) return; el.style.flex = o.split[i] + ' 1 0'; el.style.display = o.split[i] > 0 ? 'flex' : 'none'; if (o.split[i + 2]) el.textContent = o.split[i + 2]; });
      if (o.legend && legendEl) o.legend.forEach(function (t, i) { if (t && legendEl.children[i]) legendEl.children[i].lastChild.nodeValue = t; });
      var svg = right.querySelector(':scope > svg'); if (svg && o.svg) svg.innerHTML = o.svg;
    }
    var blocks = [].filter.call(left.children, function (b) { return b.tagName === 'DIV' && b.children.length === 2 && !b.querySelector('button') && b.children[1].children.length === 2; });
    blocks.forEach(function (b, i) {
      var s = cfg.sliders[i]; if (!s) return;
      var old = b.children[0].children[1], box = document.createElement('input');
      box.type = 'text'; box.setAttribute('inputmode', 'decimal'); box.setAttribute('aria-label', b.children[0].children[0].textContent);
      box.setAttribute('style', old.getAttribute('style') + '; width: 8.4em; text-align: right; font-family: Inter, system-ui, sans-serif; outline-offset: 2px');
      old.parentNode.replaceChild(box, old);
      var track = b.children[1], fill = track.children[0], knob = track.children[1], rng = document.createElement('input');
      rng.type = 'range'; rng.min = s.min; rng.max = s.max; rng.step = s.step; rng.className = 'fb-range'; rng.setAttribute('aria-label', box.getAttribute('aria-label'));
      track.appendChild(rng);
      function set(v, from) {
        v = Math.min(s.max, Math.max(s.min, v)); a[s.key] = v;
        var f = (v - s.min) / (s.max - s.min) * 100;
        fill.style.width = f + '%'; knob.style.left = 'calc(' + f + '% - 8px)';
        if (from !== 'range') rng.value = v; if (from !== 'box') box.value = s.fmt(v);
        draw();
      }
      rng.addEventListener('input', function () { set(parseFloat(rng.value), 'range'); });
      box.addEventListener('input', function () { var n = parse(box.value); if (n !== null) set(n, 'box'); });
      box.addEventListener('blur', function () { box.value = s.fmt(a[s.key]); });
      set(a[s.key]);
    });
    chips.forEach(function (c, i) {
      c.addEventListener('click', function () {
        chips.forEach(function (o, j) { o.setAttribute('aria-pressed', j === i ? 'true' : 'false'); o.setAttribute('style', j === i ? onStyle : offStyle); });
        a[cfg.chip] = cfg.chips[i]; draw();
      });
    });
    draw();
  });
})();

/* Strategy filters on the Track Record page. */
(function () {
  var chips = [].slice.call(document.querySelectorAll('[data-filter]')); if (!chips.length) return;
  var sel = {}, styles = {};
  chips.forEach(function (c) { var k = c.getAttribute('data-filter'); styles[k] = styles[k] || {}; styles[k][c.getAttribute('data-value') === '' ? 'on' : 'off'] = c.getAttribute('style'); c.style.cursor = 'pointer'; });
  function apply() {
    var counts = {};
    document.querySelectorAll('[data-strat]').forEach(function (el) {
      var ok = true, k;
      for (k in sel) if (sel[k] && (el.getAttribute('data-' + k) || '').toLowerCase() !== sel[k].toLowerCase()) ok = false;
      el.hidden = !ok;
      var box = el.closest('[data-if]'); if (ok && box) { var n = box.getAttribute('data-if'); counts[n] = (counts[n] || 0) + 1; }
    });
    document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = counts[el.getAttribute('data-count')] || 0; });
  }
  function pick(c) {
    var k = c.getAttribute('data-filter'); sel[k] = c.getAttribute('data-value');
    chips.forEach(function (o) { if (o.getAttribute('data-filter') === k) { o.setAttribute('style', styles[k][o === c ? 'on' : 'off']); o.style.cursor = 'pointer'; o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); } });
    apply();
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () { pick(c); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } });
  });
})();

/* Insights: search a company, and sort a table by clicking a column heading. Works on the sample data in the page. */
(function () {
  [].forEach.call(document.querySelectorAll('span'), function (sp) {
    if (sp.children.length || sp.textContent.trim() !== '⌕ Search a company') return;
    var box = document.createElement('input'); box.type = 'search'; box.placeholder = '⌕ Search a company'; box.setAttribute('aria-label', 'Search a company');
    box.setAttribute('style', (sp.getAttribute('style') || '') + '; font-family: inherit; min-width: 190px; outline-offset: 2px');
    sp.parentNode.replaceChild(box, sp);
    box.addEventListener('input', function () {
      var q = box.value.trim().toLowerCase(), scope = box.closest('[data-if]') || document;
      [].forEach.call(scope.querySelectorAll('table tr'), function (tr) { var c = tr.querySelector('td'); if (c) tr.hidden = !!q && c.textContent.toLowerCase().indexOf(q) < 0; });
    });
  });
  if (!document.body.hasAttribute('data-sortable')) return;
  [].forEach.call(document.querySelectorAll('table'), function (tb) {
    var head = [].filter.call(tb.querySelectorAll('tr'), function (tr) { return tr.querySelector('th'); })[0]; if (!head) return;
    var ths = [].slice.call(head.children), n = ths.length;
    var rows = [].filter.call(tb.querySelectorAll('tr'), function (tr) { return tr !== head && tr.children.length === n && !tr.querySelector('th,[colspan],[rowspan]'); });
    if (rows.length < 3 || head.querySelector('[colspan],[rowspan]') || rows.some(function (r) { return r.parentNode !== rows[0].parentNode; })) return;
    ths.forEach(function (th, i) {
      th.style.cursor = 'pointer'; th.setAttribute('role', 'button'); th.tabIndex = 0;
      function go() {
        var dir = th.getAttribute('aria-sort') === 'ascending' ? -1 : 1, key = function (r) { return r.children[i].textContent.trim(); };
        var numv = function (t) { return parseFloat(t.replace('−', '-').replace(/[^0-9.\-]/g, '')); }, nums = rows.filter(function (r) { return !isNaN(numv(key(r))); }).length > rows.length / 2;
        rows.sort(function (p, q) { var x = key(p), y = key(q); if (nums) { x = numv(x); y = numv(y); if (isNaN(x)) x = -Infinity; if (isNaN(y)) y = -Infinity; return (x - y) * dir; } return x.localeCompare(y) * dir; });
        ths.forEach(function (o) { o.removeAttribute('aria-sort'); }); th.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
        rows.forEach(function (r) { r.parentNode.appendChild(r); });
      }
      th.addEventListener('click', go); th.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    });
  });
})();

/* Booking page. Demo times only; nothing is sent or booked. */
(function () {
  var root = document.getElementById('book'); if (!root) return;
  var $ = function (s) { return root.querySelector(s); }, MON = ['January','February','March','April','May','June','July','August','September','October','November','December'], DAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var view = new Date(today.getFullYear(), today.getMonth(), 1), last = new Date(today.getFullYear(), today.getMonth() + 3, 1), pick = { date: null, time: null };
  function label(d) { return DAY[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function cal() {
    $('.bk-month').textContent = MON[view.getMonth()] + ' ' + view.getFullYear();
    $('.bk-prev').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1); $('.bk-next').disabled = view >= last;
    var g = $('.bk-days'), first = (new Date(view.getFullYear(), view.getMonth(), 1).getDay() + 6) % 7, n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate(), h = '';
    for (var i = 0; i < first; i++) h += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var dt = new Date(view.getFullYear(), view.getMonth(), d), off = dt < today || dt.getDay() === 0, on = pick.date && +pick.date === +dt;
      h += '<button type="button" class="bk-day' + (on ? ' on' : '') + '"' + (off ? ' disabled' : '') + ' data-d="' + d + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + label(dt) + '">' + d + '</button>';
    }
    g.innerHTML = h;
  }
  function slots() {
    var h = '';
    for (var t = 10; t < 20; t++) { var s = (t > 12 ? t - 12 : t) + ':00 ' + (t < 12 ? 'am' : 'pm'); h += '<button type="button" class="bk-slot' + (pick.time === s ? ' on' : '') + '" data-t="' + s + '" aria-pressed="' + (pick.time === s ? 'true' : 'false') + '">' + s + '</button>'; }
    $('.bk-slots').innerHTML = h; $('.bk-slots').hidden = !pick.date; $('.bk-pickfirst').hidden = !!pick.date;
    $('.bk-chosen').textContent = pick.date ? label(pick.date) + (pick.time ? ', ' + pick.time + ' Indian time' : '') : '';
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('bk-prev')) { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); cal(); }
    else if (b.classList.contains('bk-next')) { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); cal(); }
    else if (b.classList.contains('bk-day')) { pick.date = new Date(view.getFullYear(), view.getMonth(), +b.getAttribute('data-d')); pick.time = null; cal(); slots(); }
    else if (b.classList.contains('bk-slot')) { pick.time = b.getAttribute('data-t'); slots(); }
    else if (b.classList.contains('bk-edit')) { $('.bk-done').hidden = true; $('.bk-flow').hidden = false; }
  });
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, v = function (n) { return f.elements[n].value.trim(); }, err = '';
    if (!pick.date) err = 'Please choose a day.'; else if (!pick.time) err = 'Please choose a time.';
    else if (!v('name')) err = 'Please enter your name.';
    else if (v('phone').replace(/\D/g, '').length !== 10) err = 'Please enter a 10 digit phone number.';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) err = 'Please enter a valid email address.';
    else if (!v('topic')) err = 'Please choose a topic.';
    $('.bk-error').textContent = err; if (err) return;
    var rows = [['Day', label(pick.date)], ['Time', pick.time + ' Indian time'], ['Name', v('name')], ['Phone', '+91 ' + v('phone')], ['Email', v('email')], ['Topic', v('topic')], ['Note', v('note') || 'None']], dl = $('.bk-summary'); dl.innerHTML = '';
    rows.forEach(function (r) { var a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = r[0]; b.textContent = r[1]; dl.appendChild(a); dl.appendChild(b); });
    $('.bk-flow').hidden = true; $('.bk-done').hidden = false; $('.bk-done').scrollIntoView({ block: 'start' }); window.scrollBy(0, -110);
  });
  cal(); slots();
})();
/* One place for the button links: config.js sets FB_LINKS, and every button with a data-cta key (or the header button) reads it. */
(function () {
  var L = window.FB_LINKS || {}, s = document.querySelector('script[src*="assets/site.js"]'), root = s ? s.getAttribute('src').replace(/assets\/site\.js.*$/, '') : '';
  function abs(u) { return /^(https?:|mailto:|tel:)/.test(u); }
  [].forEach.call(document.querySelectorAll('[data-cta],[data-book]'), function (a) {
    var k = a.getAttribute('data-cta') || 'book', v = L[k]; if (!v) return;
    if (k === 'whatsapp' && !abs(v)) v = 'https://wa.me/+' + v.replace(/\D/g, '');
    if (abs(v)) { a.setAttribute('href', v); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
    else { a.setAttribute('href', root + v); a.removeAttribute('target'); }
  });
})();
