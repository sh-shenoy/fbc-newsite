// Get started: adviser first. The do-it-yourself flow asks the app's full risk profile (flameback-site),
// keeps answers in memory only, and sends or saves nothing.
(function () {
  var ORDER = ['who', 'you', 'age', 'money', 'worth', 'dependants', 'home', 'streams', 'security', 'outlook', 'family', 'drop', 'pick', 'experience', 'goal', 'restrictions', 'rec', 'kyc', 'agreement', 'plan', 'payment', 'brokers', 'deploy', 'done'];
  var PRODUCTS = { advisory: 'Advisory', pms: 'Portfolio Management Service', qx: 'QX India', global: 'Global investing', usa: 'Flameback USA' };
  var key = new URLSearchParams(location.search).get('product'), product = PRODUCTS[key] || '';

  // Only Advisory opens online here (Flameback USA has its own page). PMS, QX and Global investing: an adviser opens it with you.
  if (key === 'pms' || key === 'qx' || key === 'global') {
    document.getElementById('ob-diy').hidden = true;
    document.getElementById('ob-other').hidden = true;
    document.querySelector('.ob-paths').classList.add('ob-one');
    document.querySelector('.ob-primary .ob-tag').hidden = true;
    document.getElementById('ob-adv-text').textContent = 'You can\u2019t open ' + product + ' online yet. We talk to you, understand what you want from your money, and open your account with you, all the way to investing it.';
  }
  var answers = {}, chips = {}, history = [];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var start = $('[data-screen="start"]'), flow = $('[data-screen="flow"]');

  function show(step, push) {
    if (push !== false) history.push(step);
    start.hidden = true; flow.hidden = false;
    $$('.ob-step').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-step') === step); });
    var i = ORDER.indexOf(step), n = ORDER.length - 1;
    $('#ob-count').textContent = i >= 0 && step !== 'done' ? 'Step ' + (i + 1) + ' of ' + n : '';
    $('#ob-bar').style.width = (step === 'done' ? 100 : Math.max(0, i) / n * 100) + '%';
    $('.ob-back').hidden = step === 'done';
    if (step === 'kyc' && answers.dob) { var d = $('#f-kyc [name=dob]'); if (!d.value) d.value = answers.dob; }
    if (step === 'rec') result();
    if (step === 'payment') fees();
    if (step === 'deploy') { $('#deploy-name').textContent = answers.strategy; $('#deploy-broker').textContent = 'Placed through your ' + answers.broker + ' account.'; }
    window.scrollTo(0, 0);
  }
  function next(from) { show(ORDER[ORDER.indexOf(from) + 1]); }

  $$('[data-cont]').forEach(function (b) { if (b.hasAttribute('data-cont') && !b.getAttribute('data-cont')) b.addEventListener('click', function () { next(b.closest('.ob-step').getAttribute('data-step')); }); });
  $$('[data-next]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-next')); }); });
  $('.ob-back').addEventListener('click', function () {
    history.pop();
    if (!history.length) { flow.hidden = true; start.hidden = false; window.scrollTo(0, 0); return; }
    show(history[history.length - 1], false);
  });

  // Single-choice questions move on by themselves.
  $$('.ob-opts').forEach(function (g) {
    var q = g.getAttribute('data-q'), step = g.closest('.ob-step').getAttribute('data-step');
    $$('button', g).forEach(function (b) {
      b.addEventListener('click', function () {
        answers[q] = b.getAttribute('data-v');
        $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        setTimeout(function () {
          if (q === 'who' && answers.who !== 'individual') show('huf-note'); else next(step);
        }, 180);
      });
    });
  });

  // Chips: one choice, or several where the group is .ob-multi.
  $$('.ob-chips').forEach(function (g) {
    var name = g.getAttribute('data-chip'), multi = g.classList.contains('ob-multi');
    chips[name] = multi ? [] : null;
    $$('button', g).forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        if (multi) {
          var on = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', String(on));
          chips[name] = $$('button[aria-pressed="true"]', g).map(function (x) { return x.getAttribute('data-v'); });
        } else {
          $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          chips[name] = v;
        }
      });
    });
  });

  // An answer clears the last error.
  $$('.ob-form').forEach(function (f) {
    ['input', 'click'].forEach(function (t) {
      f.addEventListener(t, function (e) { if (e.target.matches('input, textarea, .ob-chips button')) $('.ob-err', f).textContent = ''; });
    });
  });

  function err(form, msg) { $('.ob-err', form).textContent = msg; return false; }
  function num(el) { var v = (el.value || '').replace(/[^\d]/g, ''); return v ? +v : 0; }

  // Money fields: digits only, Indian grouping as you type; savings rate updates live.
  var fin = $('#f-money');
  $$('#f-money .ob-pre input, #f-worth .ob-pre input').forEach(function (el) {
    el.addEventListener('input', function () {
      var n = num(el); el.value = n ? n.toLocaleString('en-IN') : '';
      if (!fin.contains(el)) return;
      var inc = num(fin.income), out = (num(fin.expenses) + num(fin.emis)) * 12;
      $('#ob-rate').textContent = inc ? Math.round((inc - out) / inc * 100) + '%' : '—';
    });
  });

  $('#f-you').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    if (!f.elements.name.value.trim()) return err(f, 'Please enter your name.');
    if (!/^[6-9]\d{9}$/.test(f.mobile.value.trim())) return err(f, 'Please enter a 10-digit Indian mobile number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) return err(f, 'Please enter a valid email.');
    err(f, ''); answers.first = f.elements.name.value.trim().split(/\s+/)[0]; next('you');
  });

  function adult(v) { var d = new Date(v), t = new Date(); t.setFullYear(t.getFullYear() - 18); return d <= t; }

  $('#f-age').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    if (!f.dob.value) return err(f, 'Please enter your date of birth.');
    if (!adult(f.dob.value)) return err(f, 'You need to be 18 or older to open an account.');
    err(f, ''); answers.dob = f.dob.value; next('age');
  });

  fin.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    if (!num(f.income)) return err(f, 'Please enter your annual income after tax.');
    if (!num(f.expenses)) return err(f, 'Please enter your monthly expenses.');
    err(f, ''); next('money');
  });

  $('#f-worth').addEventListener('submit', function (e) { e.preventDefault(); next('worth'); });

  $('[data-cont="experience"]').addEventListener('click', function () { next('experience'); });

  $('#f-restr').addEventListener('submit', function (e) {
    e.preventDefault(); next('restrictions');
  });

  $('#f-kyc').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, pan = f.pan.value.trim().toUpperCase();
    if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) return err(f, 'A PAN has 5 letters, 4 numbers and 1 letter, like ABCDE1234F.');
    if (!f.dob.value) return err(f, 'Please enter your date of birth.');
    if (!adult(f.dob.value)) return err(f, 'You need to be 18 or older to open an account.');
    if (!f.pname.value.trim()) return err(f, 'Please enter your name exactly as on your PAN.');
    if (f.addr.value.trim().length < 10) return err(f, 'Please enter your full address.');
    err(f, ''); next('kyc');
  });

  // After KYC: agreement, plan, payment, broker, deploy. Nothing is signed, paid or sent.
  function ticked(f) { return $('[name=ok]', f).checked; }
  $('#f-agree').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    if (!ticked(f)) return err(f, 'Please tick the box to sign the agreement.');
    err(f, ''); next('agreement');
  });

  $$('.ob-plan').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.ob-plan').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      answers.plan = b; $('#plan-err').textContent = '';
    });
  });
  $('#plan-go').addEventListener('click', function () {
    if (!answers.plan) { $('#plan-err').textContent = 'Please choose a plan.'; return; }
    next('plan');
  });

  function money(n) { return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fees() {
    var b = answers.plan, disc = answers.discount || 0, base = 10000 - disc, tax = base * 0.09;
    $('#fee-disc').textContent = money(disc);
    $('#fee-sgst').textContent = money(tax); $('#fee-cgst').textContent = money(tax);
    $('#fee-total').textContent = money(base + 2 * tax);
    $('#fee-rate').textContent = b.getAttribute('data-rate');
    $('#fee-plan').textContent = b.getAttribute('data-name');
  }
  $('#code-apply').addEventListener('click', function () {
    var c = $('#f-pay [name=code]').value.trim();
    $('#code-msg').textContent = c ? 'Codes are checked in the live app. This preview applies no discount.' : 'Please enter a code first.';
  });
  $('#f-pay').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, g = f.gst.value.trim().toUpperCase();
    if (g && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(g)) return err(f, 'A GST number has 15 characters, like 29ABCDE1234F1Z5.');
    err(f, ''); next('payment');
  });

  $('#f-deploy').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    if (num(f.amount) < 1000000) return err(f, 'The minimum for Advisory is ₹10 lakh.');
    err(f, ''); next('deploy');
  });
  $('#f-deploy [name=amount]').addEventListener('input', function (e) { var n = num(e.target); e.target.value = n ? n.toLocaleString('en-IN') : ''; });

  // Portfolio selection: our recommended risk level, or the one they prefer.
  var LEVELS = { MODERATELY_LOW: 'moderately low', MODERATE: 'moderate', MODERATELY_HIGH: 'moderately high', HIGH: 'high', VERY_HIGH: 'very high' };
  function pickLevel(v) {
    $$('#rec-levels button').forEach(function (x) {
      var k = x.getAttribute('data-v'), t = LEVELS[k];
      x.setAttribute('aria-pressed', String(k === v));
      x.textContent = t.charAt(0).toUpperCase() + t.slice(1) + (k === answers.recLevel ? ' (recommended)' : '');
    });
    answers.strategy = 'A Flameback ' + LEVELS[v] + '-risk strategy';
    $('#rec-link').href = 'https://www.flamebackcapital.com/strategies?risk_level=' + v;
    $('#rec-note').textContent = v === answers.recLevel ? '' : 'You chose a different level from the one we recommend. That is your choice; we note it on your profile.';
  }
  $$('#rec-levels button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { pickLevel(b.getAttribute('data-v')); }, 0); }); });

  // Indicative score: each answer on a 1-4 scale, averaged. The adviser agrees the final profile.
  function result() {
    var s = [];
    s.push(Math.min(4, Math.max(1, +answers.streams || 1)));
    s.push(+answers.security || 2);
    s.push([1, 1, 2, 3, 4][(+answers.outlook || 3) - 1]);
    if (answers.family && answers.family !== 'na') s.push(+answers.family);
    s.push(+answers.drop || 2);
    s.push(+answers.pick || 2);
    var x = (chips.experience || []).length; s.push(x === 0 ? 1 : x <= 2 ? 2 : x <= 5 ? 3 : 4);
    var g = +answers.goal || 2; s.push(g, g); // the app says the goal shapes the final score: counted twice
    var avg = s.reduce(function (a, b) { return a + b; }, 0) / s.length;
    var p = avg < 1.9 ? ['Conservative', 'You want to protect your capital first. We would start you on our steadier strategies.']
      : avg < 2.6 ? ['Moderate', 'You want steady growth and can live with some ups and downs.']
      : avg < 3.3 ? ['Growth', 'You are investing for the long term and can ride out a fall.']
      : ['Aggressive', 'You are after growth and are comfortable with large swings.'];
    // The app's strategies are grouped by risk level; link to the matching list.
    var lvl = { Conservative: ['MODERATELY_LOW', 'moderately low'], Moderate: ['MODERATE', 'moderate'], Growth: ['MODERATELY_HIGH', 'moderately high'], Aggressive: ['HIGH', 'high'] }[p[0]];
    answers.recLevel = lvl[0]; pickLevel(lvl[0]);
    $('#rec-title').textContent = (answers.first ? answers.first + ', h' : 'H') + 'ere is what we recommend.';
    $('#done-profile').textContent = p[0];
    $('#done-text').textContent = p[1] + ' We recommend our ' + lvl[1] + '-risk strategies.';
  }
})();
