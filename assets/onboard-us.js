// Get started, Flameback USA: the US app's steps in the paper look. Answers stay in memory; nothing is sent or saved.
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var start = $('[data-screen="start"]'), flow = $('[data-screen="flow"]');
  var ORDER = $$('.ob-step:not([data-side])').map(function (s) { return s.getAttribute('data-step'); });
  var answers = {}, chips = {}, history = [];

  function show(step, push) {
    if (push !== false) history.push(step);
    start.hidden = true; flow.hidden = false;
    $$('.ob-step').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-step') === step); });
    var i = ORDER.indexOf(step), n = ORDER.length - 1;
    $('#ob-count').textContent = i >= 0 && step !== 'done' ? 'Step ' + (i + 1) + ' of ' + n : '';
    $('#ob-bar').style.width = (step === 'done' ? 100 : Math.max(0, i) / n * 100) + '%';
    $('.ob-back').hidden = step === 'done';
    if (step === 'score') score();
    window.scrollTo(0, 0);
  }
  function next(from) { show(ORDER[ORDER.indexOf(from) + 1]); }
  function stepOf(el) { return el.closest('.ob-step').getAttribute('data-step'); }

  $$('[data-next]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-next')); }); });
  $$('[data-cont]').forEach(function (b) { b.addEventListener('click', function () { next(stepOf(b)); }); });
  $('.ob-back').addEventListener('click', function () {
    history.pop();
    if (!history.length) { flow.hidden = true; start.hidden = false; window.scrollTo(0, 0); return; }
    show(history[history.length - 1], false);
  });

  // One answer per screen: pick and move on.
  $$('.ob-opts').forEach(function (g) {
    var q = g.getAttribute('data-q');
    $$('button', g).forEach(function (b) {
      b.addEventListener('click', function () {
        answers[q] = b.getAttribute('data-v');
        $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        setTimeout(function () { var go = b.getAttribute('data-go'); go ? show(go) : next(stepOf(g)); }, 180);
      });
    });
  });

  // Chips: Yes/No and single picks, or several where the group is .ob-multi.
  $$('.ob-chips').forEach(function (g) {
    var name = g.getAttribute('data-chip'), multi = g.classList.contains('ob-multi');
    chips[name] = multi ? [] : null;
    $$('button', g).forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        if (multi) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        else $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var on = $$('button[aria-pressed="true"]', g).map(function (x) { return x.getAttribute('data-v'); });
        chips[name] = multi ? on : on[0];
        var f = g.closest('form'); if (f) $('.ob-err', f).textContent = '';
      });
    });
  });

  // Tax residency: add more countries.
  var taxRows = $('#tax-rows'), first = $('.ob-taxrow', taxRows);
  $('#tax-add').addEventListener('click', function () {
    var r = first.cloneNode(true);
    $$('select, input', r).forEach(function (x) { x.value = ''; });
    var d = $('.ob-del', r); d.hidden = false; d.addEventListener('click', function () { r.remove(); });
    taxRows.appendChild(r);
  });

  // Investment experience: Stocks to start, add other asset classes as in the app.
  var expRows = $('#exp-rows'), tpl = $('#exp-row');
  function addExp(asset, btn) {
    var r = tpl.content.firstElementChild.cloneNode(true);
    $('.ob-asset', r).textContent = asset;
    var d = $('.ob-del', r);
    if (!btn) d.hidden = true;
    else d.addEventListener('click', function () { r.remove(); btn.hidden = false; });
    $$('input', r).forEach(function (el) { el.addEventListener('input', function () { el.value = el.value.replace(/\D/g, ''); }); });
    expRows.appendChild(r);
  }
  addExp('Stocks');
  $$('#exp-add .ob-add').forEach(function (b) { b.addEventListener('click', function () { b.hidden = true; addExp(b.getAttribute('data-asset'), b); }); });

  // Source of wealth: the "used to fund" answer opens once the source is ticked.
  $$('.ob-wrow').forEach(function (r) {
    var c = $('input', r), sel = $('select', r);
    c.addEventListener('change', function () { sel.disabled = !c.checked; sel.required = c.checked; if (!c.checked) sel.value = ''; });
  });

  // Dollar fields: digits only, grouped as you type.
  function num(el) { var v = (el.value || '').replace(/[^\d]/g, ''); return v ? +v : 0; }
  $$('.ob-usd input').forEach(function (el) {
    el.addEventListener('input', function () { var n = num(el); el.value = n ? n.toLocaleString('en-US') : ''; });
  });

  function label(el) {
    if (el.closest('.ob-exprow')) return 'experience details for ' + $('.ob-asset', el.closest('.ob-exprow')).textContent.toLowerCase();
    if (el.closest('.ob-wrow')) return 'answer to whether ' + el.closest('.ob-wrow').querySelector('input').value.toLowerCase() + ' funds the account';
    var l = el.closest('label'); if (!l) return 'this';
    var t = (l.querySelector('span:not(.ob-pre):not(.ob-pre span)') || l).childNodes[0].textContent.trim();
    return t.replace(/\(USD\)/, '').trim().toLowerCase();
  }
  function adult(v) { var d = new Date(v), t = new Date(); t.setFullYear(t.getFullYear() - 18); return d <= t; }
  var CHECK = {
    'f-born': function (f) { return adult(f.dob.value) ? '' : 'You need to be 18 or older to open an account.'; },
    'f-contact': function (f) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()) ? (f.phone.value.replace(/\D/g, '').length >= 7 ? '' : 'Please enter a valid phone number.') : 'Please enter a valid email.'; },
    'f-wealth': function (f) { return $$('.ob-wrow input:checked', f).length ? '' : 'Please tick at least one source of wealth.'; },
    'f-invest': function (f) { return num(f.initial) >= 10000 ? '' : 'The minimum initial investment is $10,000.'; }
  };

  $$('.ob-form').forEach(function (f) {
    f.addEventListener('input', function () { $('.ob-err', f).textContent = ''; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = '';
      $$('[required]', f).some(function (el) {
        if (el.type === 'checkbox' ? !el.checked : !el.value.trim()) {
          var er = el.closest('.ob-exprow'), wr = el.closest('.ob-wrow');
          if (er) { msg = 'Please fill in ' + $('.ob-asset', er).textContent + ': knowledge level, years trading and trades per year.'; return true; }
          if (wr) { msg = 'Please say whether ' + $('input', wr).value.toLowerCase() + ' is used to fund the account.'; return true; }
          msg = el.type === 'checkbox' ? 'Please tick the box to confirm.' : (el.tagName === 'SELECT' ? 'Please choose your ' : 'Please enter your ') + label(el) + '.';
          return true;
        }
      });
      if (!msg) $$('.ob-chips[data-required]', f).some(function (g) {
        var v = chips[g.getAttribute('data-chip')];
        if (!v || !v.length) { msg = 'Please answer every question.'; return true; }
      });
      if (!msg && CHECK[f.id]) msg = CHECK[f.id](f);
      $('.ob-err', f).textContent = msg;
      if (!msg) next(stepOf(f));
    });
  });

  // Risk score from the five questions: 0% (most careful) to 100%.
  var PROFILES = ['Conservative', 'Moderate-Conservative', 'Moderate', 'Moderate-Aggressive', 'Aggressive'];
  function score() {
    var sum = ['horizon', 'drop', 'pick', 'exp', 'goal'].reduce(function (a, k) { return a + (+answers[k] || 1); }, 0);
    var pct = (sum - 5) / 15 * 100, p = PROFILES[Math.min(4, Math.floor(pct / 20))];
    $('#us-score').textContent = pct.toFixed(2) + '%';
    $('#us-meter').style.width = Math.max(2, pct) + '%';
    $('#us-profile').textContent = 'Your risk profile: ' + p + '. An adviser confirms it with you.';
    if (p === 'Moderate-Conservative') {
      $('#rec-name').textContent = 'Flameback Moderate-Conservative Hybrid Portfolio – Static';
      $('#rec-text').textContent = 'An all-ETF portfolio that holds 54% equity, 40% debt and 3% gold, for investors who want long-term growth as the primary driver but still want a substantial debt buffer against drawdown.';
    } else {
      $('#rec-name').textContent = 'Flameback ' + p + ' Portfolio';
      $('#rec-text').textContent = 'An all-ETF portfolio matched to your risk score, held in your own Interactive Brokers account.';
    }
    $('#deploy-name').textContent = $('#rec-name').textContent;
    $('#deploy-text').textContent = $('#rec-text').textContent;
  }
})();
