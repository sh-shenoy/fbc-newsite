// Get started: adviser first; the do-it-yourself flow keeps answers in memory only (nothing is sent or saved).
(function () {
  var ORDER = ['who', 'you', 'q1', 'q2', 'q3', 'q4', 'q5', 'kyc', 'done'];
  var PRODUCTS = { advisory: 'Advisory', pms: 'Portfolio Management Service', qx: 'QX India', global: 'Global investing', usa: 'Flameback USA' };
  var product = PRODUCTS[new URLSearchParams(location.search).get('product')] || '';
  var answers = {}, history = [];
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
    if (step === 'done') result();
    window.scrollTo(0, 0);
    var f = $('.ob-step.on input'); if (f) f.focus({ preventScroll: true });
  }
  function next(from) { show(ORDER[ORDER.indexOf(from) + 1]); }

  $$('[data-next]').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-next')); }); });
  $('.ob-back').addEventListener('click', function () {
    history.pop();
    if (!history.length) { flow.hidden = true; start.hidden = false; window.scrollTo(0, 0); return; }
    show(history[history.length - 1], false);
  });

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

  function err(form, msg) { $('.ob-err', form).textContent = msg; return false; }

  $('#f-you').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    if (!f.name.value.trim()) return err(f, 'Please enter your name.');
    if (!/^[6-9]\d{9}$/.test(f.mobile.value.trim())) return err(f, 'Please enter a 10-digit Indian mobile number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) return err(f, 'Please enter a valid email.');
    err(f, ''); answers.first = f.name.value.trim().split(/\s+/)[0]; next('you');
  });

  $('#f-kyc').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, pan = f.pan.value.trim().toUpperCase();
    if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) return err(f, 'A PAN has 5 letters, 4 numbers and 1 letter, like ABCDE1234F.');
    if (!f.dob.value) return err(f, 'Please enter your date of birth.');
    var d = new Date(f.dob.value), t = new Date(); t.setFullYear(t.getFullYear() - 18);
    if (d > t) return err(f, 'You need to be 18 or older to open an account.');
    if (!f.pname.value.trim()) return err(f, 'Please enter your name exactly as on your PAN.');
    if (f.addr.value.trim().length < 10) return err(f, 'Please enter your full address.');
    err(f, ''); next('kyc');
  });

  function result() {
    var s = ['horizon', 'drop', 'pick', 'exp', 'goal'].reduce(function (a, k) { return a + (+answers[k] || 2); }, 0);
    var p = s <= 8 ? ['Conservative', 'You want to protect your capital first. We would start you on our steadier strategies.']
      : s <= 12 ? ['Moderate', 'You want steady growth and can live with some ups and downs.']
      : s <= 16 ? ['Growth', 'You are investing for the long term and can ride out a fall.']
      : ['Aggressive', 'You are after growth and are comfortable with large swings.'];
    $('#done-title').textContent = 'Thank you' + (answers.first ? ', ' + answers.first : '') + '.';
    $('#done-profile').textContent = p[0];
    $('#done-text').textContent = p[1] + (product ? ' You were looking at ' + product + '; we will confirm it suits you.' : '');
  }
})();
