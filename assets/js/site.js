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

  // Prices: one package with every feature, paid monthly, yearly or once; in US dollars or Egyptian pounds.
  var PRICES = {
    usd: { amounts: [99, 990, 2499], setup: 249, hosting: 399 },
    egp: { amounts: [2500, 25000, 60000], setup: 5000, hosting: 10000 }
  };
  var CUR = { usd: { ar: 'دولار', en: 'USD' }, egp: { ar: 'جنيه', en: 'EGP' } };
  var PER = { ar: ['/ شهريًا', '/ سنويًا', 'مرة واحدة'], en: ['/ month', '/ year', 'one time'] };
  function fmt(n) { return n.toLocaleString('en-US'); }
  function money(n, c) { return lang === 'ar' ? fmt(n) + ' ' + c : c + ' ' + fmt(n); }
  var SUB = {
    ar: [
      function (t, c) { return 'رسوم تجهيز ' + money(t.setup, c) + ' مرة واحدة'; },
      function (t, c) { return 'يعادل ' + money(Math.round(t.amounts[1] / 12), c) + ' شهريًا — وفّرت ' + money(t.amounts[0] * 12 - t.amounts[1], c); },
      function (t, c) { return 'بعد السنة الأولى: صيانة اختيارية ' + money(Math.round(t.amounts[2] * 0.2), c) + ' سنويًا'; }
    ],
    en: [
      function (t, c) { return 'One-time set-up fee ' + money(t.setup, c); },
      function (t, c) { return 'Equals ' + money(Math.round(t.amounts[1] / 12), c) + ' a month — you save ' + money(t.amounts[0] * 12 - t.amounts[1], c); },
      function (t, c) { return 'After year one: optional upkeep ' + money(Math.round(t.amounts[2] * 0.2), c) + ' a year'; }
    ]
  };
  var currency = 'usd';
  function renderPrices() {
    var t = PRICES[currency], c = CUR[currency][lang];
    document.querySelectorAll('.plan[data-mode]').forEach(function (card) {
      var m = +card.getAttribute('data-mode');
      card.querySelector('[data-amount]').textContent = fmt(t.amounts[m]);
      card.querySelector('[data-per]').textContent = c + ' ' + PER[lang][m];
      card.querySelector('[data-sub]').textContent = SUB[lang][m](t, c);
    });
    document.querySelectorAll('[data-hosting]').forEach(function (h) { h.textContent = money(t.hosting, c); });
  }
  document.querySelectorAll('[data-currency-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      currency = b.getAttribute('data-currency-pick');
      document.querySelectorAll('[data-currency-pick]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderPrices();
    });
  });
  if (document.querySelector('.plan[data-mode]')) renderPrices();

  // A card's button opens WhatsApp with the chosen way of paying already written
  document.querySelectorAll('[data-choose]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var card = a.closest('.plan');
      var way = card.querySelector('h3').textContent.trim();
      var price = card.querySelector('[data-amount]').textContent + ' ' + card.querySelector('[data-per]').textContent;
      var text = lang === 'ar'
        ? 'مرحبًا سندك، أريد الاشتراك في سندك ستور (' + way + ': ' + price + ').'
        : 'Hello Sanadak, I would like Sanadak Store (' + way + ': ' + price + ').';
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
