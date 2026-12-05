// Doors: two questions (based in, invest in) lead to the right product sites.
// Edit PRODUCTS and DOORS to change what each answer shows.
(function () {
  var ARROW = '<svg class="arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12 H20 M14 6 L20 12 L14 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var PRODUCTS = {
    advisory: {
      tag: 'Advisory', title: 'We recommend, you approve.',
      text: 'We recommend your portfolio and every change to it. You approve each trade in your own broker account.',
      facts: [['Minimum', '₹10 lakh'], ['Your account', 'With your own broker']],
      url: 'https://advisory.flameback.com', site: 'advisory.flameback.com'
    },
    pms: {
      tag: 'Portfolio Management Service', title: 'We manage it for you.',
      text: 'We manage your portfolio by tested rules, in an account that stays in your name with an independent custodian.',
      facts: [['Minimum', '₹50 lakh'], ['Management', 'Discretionary']],
      url: 'https://pms.flameback.com', site: 'pms.flameback.com'
    },
    qx: {
      tag: 'QX India', title: 'Returns that do not depend only on the market going up.',
      text: 'Our absolute return funds for qualified investors run many rules-based strategies together: long-short, market-neutral and derivatives.',
      facts: [['Minimum', '₹1 crore'], ['For', 'Qualified investors']],
      url: 'https://qx.flameback.com', site: 'qx.flameback.com'
    },
    global: {
      tag: 'Global investing', title: 'Own the world’s businesses from India.',
      text: 'We build and manage a US portfolio for you in your own Interactive Brokers (IBKR) account. You send money under the Liberalised Remittance Scheme (LRS).',
      facts: [['Your account', 'Interactive Brokers'], ['Money sent via', 'LRS']],
      url: 'https://global.flameback.com', site: 'global.flameback.com'
    },
    usa: {
      tag: 'Flameback USA', title: 'Invest in the US, wherever you live.',
      text: 'We build and manage a US portfolio for you in your own Interactive Brokers (IBKR) account, by the same rules we use in India.',
      facts: [['Your account', 'Interactive Brokers'], ['For', 'Investors outside India']],
      url: 'https://flamebackusa.com', site: 'flamebackusa.com'
    }
  };

  var DOORS = {
    'in-in': {
      title: 'Investing in India, from India',
      lead: 'Choose how involved you want to be. Every option follows the same research and rules.',
      products: ['advisory', 'pms', 'qx']
    },
    'out-in': {
      title: 'Investing in India, from abroad',
      lead: 'The same options as investors in India. Choose how involved you want to be.',
      products: ['advisory', 'pms', 'qx'],
      fine: 'What you can invest in depends on your country of residence. We will confirm this with you on our first call.'
    },
    'in-us': {
      title: 'Investing in the US, from India',
      lead: 'Hold part of your wealth in dollars, in an account in your own name.',
      products: ['global'],
      fine: 'Under LRS, each resident Indian can send up to USD 250,000 abroad in a financial year.'
    },
    'out-us': {
      title: 'Investing in the US, from abroad',
      lead: 'Flameback USA serves investors outside India.',
      products: ['usa']
    }
  };

  var KEY = 'fb-door';
  var state = { from: null, to: null };
  var $ = function (s) { return document.querySelector(s); };
  var stepTo = $('#step-to'), result = $('#result');

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function card(p) {
    var facts = p.facts.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('');
    return '<article class="card"><p class="tag">' + esc(p.tag) + '</p><h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p>' +
      '<dl>' + facts + '</dl>' +
      '<div class="go"><a class="btn" href="' + esc(p.url) + '">Explore' + ARROW + '</a><span class="site">' + esc(p.site) + '</span></div></article>';
  }

  function press(attr, val) {
    document.querySelectorAll('[data-' + attr + ']').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-' + attr) === val));
    });
  }

  function render(scroll) {
    press('from', state.from); press('to', state.to);
    stepTo.hidden = !state.from;
    var d = state.from && state.to && DOORS[state.from + '-' + state.to];
    result.hidden = !d;
    if (!d) return;
    $('#result-title').textContent = d.title;
    $('#result-lead').textContent = d.lead;
    $('#cards').innerHTML = d.products.map(function (k) { return card(PRODUCTS[k]); }).join('');
    $('#result-fine').textContent = d.fine || '';
    $('#result-fine').hidden = !d.fine;
    try { localStorage.setItem(KEY, state.from + '-' + state.to); } catch (e) {}
    if (scroll) result.scrollIntoView({ block: 'start' });
  }

  document.querySelectorAll('[data-from]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.from = b.getAttribute('data-from');
      render(false);
      if (!state.to) stepTo.scrollIntoView({ block: 'nearest' });
    });
  });
  document.querySelectorAll('[data-to]').forEach(function (b) {
    b.addEventListener('click', function () { state.to = b.getAttribute('data-to'); render(true); });
  });
  $('#restart').addEventListener('click', function () {
    state = { from: null, to: null };
    try { localStorage.removeItem(KEY); } catch (e) {}
    render(false);
    $('#step-from').scrollIntoView({ block: 'start' });
  });

  // A returning visitor sees the door they chose last time.
  try {
    var saved = (localStorage.getItem(KEY) || '').split('-');
    if (DOORS[saved.join('-')]) { state.from = saved[0]; state.to = saved[1]; render(false); }
  } catch (e) {}
})();
