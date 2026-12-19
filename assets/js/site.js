// Sanadak company site: menu, showcase tabs, prices by country and way of paying, contact form to WhatsApp.
(function () {
  'use strict';
  var doc = document.documentElement;
  var lang = doc.lang === 'en' ? 'en' : 'ar';
  var WHATSAPP = '201027453613';

  // Header shadow and mobile menu
  var head = document.querySelector('.site-head');
  var onScroll = function () { head && head.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Showcase tabs
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = list.querySelectorAll('[role="tab"]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', on ? 'true' : 'false');
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.classList.toggle('is-active', on);
        });
      });
      tab.addEventListener('keydown', function (e) {
        var i = Array.prototype.indexOf.call(tabs, tab);
        var next = { ArrowRight: lang === 'ar' ? -1 : 1, ArrowLeft: lang === 'ar' ? 1 : -1 }[e.key];
        if (next) { var t = tabs[(i + next + tabs.length) % tabs.length]; t.focus(); t.click(); }
      });
    });
  });

  // Prices: AE and SA share the numbers (dirham / riyal), Egypt in pounds.
  var PRICES = {
    gulf: { start: [199, 1990, 4999], grow: [399, 3990, 9999], pro: [799, 7990, 19999], setup: 999, hosting: 990 },
    eg: { start: [1250, 12500, 30000], grow: [2500, 25000, 60000], pro: [5000, 50000, 120000], setup: 5000, hosting: 5000 }
  };
  var CURRENCY = {
    ae: { ar: 'درهم', en: 'AED', table: 'gulf' },
    sa: { ar: 'ريال', en: 'SAR', table: 'gulf' },
    eg: { ar: 'جنيه', en: 'EGP', table: 'eg' }
  };
  var PER = {
    ar: ['/ شهريًا', '/ سنويًا', 'مرة واحدة'],
    en: ['/ month', '/ year', 'one time']
  };
  var SUB = {
    ar: [
      function (c, p) { return 'رسوم تجهيز ' + fmt(p.setup) + ' ' + c + ' مرة واحدة'; },
      function (c, p, v) { return 'يعادل ' + fmt(Math.round(v / 12)) + ' ' + c + ' شهريًا — والتجهيز مجاني'; },
      function (c, p, v) { return 'ملكك للأبد مع سنة دعم وتحديثات — بعدها صيانة اختيارية ' + fmt(Math.round(v * 0.2)) + ' ' + c + ' سنويًا'; }
    ],
    en: [
      function (c, p) { return 'One-time setup fee ' + c + ' ' + fmt(p.setup); },
      function (c, p, v) { return 'Equals ' + c + ' ' + fmt(Math.round(v / 12)) + ' a month — setup free'; },
      function (c, p, v) { return 'Yours for good, with a year of support and updates — then optional upkeep ' + c + ' ' + fmt(Math.round(v * 0.2)) + ' a year'; }
    ]
  };
  function fmt(n) { return n.toLocaleString('en-US'); }
  var state = { country: 'ae', mode: 0 };
  function renderPrices() {
    var cur = CURRENCY[state.country]; var table = PRICES[cur.table]; var c = cur[lang];
    document.querySelectorAll('[data-plan]').forEach(function (card) {
      var v = table[card.getAttribute('data-plan')][state.mode];
      card.querySelector('[data-amount]').textContent = fmt(v);
      card.querySelector('[data-currency]').textContent = (lang === 'ar' ? c + ' ' : c + ' ') + PER[lang][state.mode];
      card.querySelector('[data-sub]').textContent = SUB[lang][state.mode](c, table, v);
    });
    var hosting = document.querySelector('[data-hosting]');
    if (hosting) hosting.textContent = lang === 'ar' ? fmt(table.hosting) + ' ' + c : c + ' ' + fmt(table.hosting);
  }
  document.querySelectorAll('[data-country]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.country = b.getAttribute('data-country');
      document.querySelectorAll('[data-country]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderPrices();
    });
  });
  document.querySelectorAll('[data-mode]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.mode = +b.getAttribute('data-mode');
      document.querySelectorAll('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderPrices();
    });
  });
  if (document.querySelector('[data-plan]')) renderPrices();

  // "Choose this plan" opens WhatsApp with the plan already written
  document.querySelectorAll('[data-choose]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var card = a.closest('[data-plan]');
      var name = card.querySelector('h3').textContent.trim();
      var mode = document.querySelector('[data-mode][aria-pressed="true"]').textContent.trim();
      var country = document.querySelector('[data-country][aria-pressed="true"]').textContent.trim();
      var text = lang === 'ar'
        ? 'مرحبًا سندك، أريد الاشتراك في باقة ' + name + ' (' + mode + ' — ' + country + ') لسندك ستور.'
        : 'Hello Sanadak, I would like the ' + name + ' plan (' + mode + ' — ' + country + ') of Sanadak Store.';
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  });

  // Contact form: nothing is stored on a server; the message opens in WhatsApp or e-mail, ready to send.
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var f = new FormData(form);
      var lines = lang === 'ar'
        ? ['طلب من موقع سندك', 'الاسم: ' + f.get('name'), 'الجوال: ' + f.get('phone'), 'النشاط: ' + f.get('trade'), 'الدولة: ' + f.get('country'), 'الرسالة: ' + (f.get('message') || '—')]
        : ['Request from the Sanadak site', 'Name: ' + f.get('name'), 'Mobile: ' + f.get('phone'), 'Business: ' + f.get('trade'), 'Country: ' + f.get('country'), 'Message: ' + (f.get('message') || '—')];
      var text = lines.join('\n');
      if (e.submitter && e.submitter.value === 'email') {
        window.location.href = 'mailto:karimhazem074@gmail.com?subject=' + encodeURIComponent(lines[0]) + '&body=' + encodeURIComponent(text);
      } else {
        window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      }
    });
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('is-in'); });

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
