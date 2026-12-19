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

  // Prices are set in Egyptian pounds; the dollar price is the pound price at today's exchange rate.
  // The cloud subscription of the one-time plan is set in dollars; in pounds it is shown at today's rate.
  var EGP = { amounts: [7000, 60000, 80000], setup: 5000 };
  var CLOUD_USD = 350;
  var FALLBACK_RATE = 54; // pounds per dollar, used only when the rate service does not answer
  var rate = { egpPerUsd: FALLBACK_RATE, date: null, live: false };
  var CUR = { egp: { ar: 'جنيه', en: 'EGP' }, usd: { ar: 'دولار', en: 'USD' } };
  var PER = { ar: ['/ شهريًا', '/ سنويًا', 'مرة واحدة'], en: ['/ month', '/ year', 'one time'] };
  var currency = 'egp';
  function fmt(n) { return n.toLocaleString('en-US'); }
  function inCur(egp) { return currency === 'egp' ? egp : Math.round(egp / rate.egpPerUsd); }
  function money(egp) {
    var c = CUR[currency][lang], n = fmt(inCur(egp));
    return lang === 'ar' ? n + ' ' + c : c + ' ' + n;
  }
  function cloudPrice() {
    var usd = lang === 'ar' ? fmt(CLOUD_USD) + ' دولار' : 'USD ' + fmt(CLOUD_USD);
    if (currency === 'usd') return usd;
    var egp = fmt(Math.round(CLOUD_USD * rate.egpPerUsd / 50) * 50);
    return lang === 'ar' ? usd + ' (حوالي ' + egp + ' جنيه)' : usd + ' (about EGP ' + egp + ')';
  }
  var SUB = {
    ar: [
      function () { return 'شامل الاستضافة على الكلاود — رسوم تجهيز ' + money(EGP.setup) + ' مرة واحدة'; },
      function () { return 'شامل الاستضافة على الكلاود — يعادل ' + money(Math.round(EGP.amounts[1] / 12)) + ' شهريًا، ووفّرت ' + money(EGP.amounts[0] * 12 - EGP.amounts[1] + EGP.setup) + ' (أكتر من 3 شهور ورسوم التجهيز)'; },
      function () { return '+ ' + cloudPrice() + ' سنويًا اشتراك الكلاود (الاستضافة والنسخ الاحتياطي والتحديثات)'; }
    ],
    en: [
      function () { return 'Cloud hosting included — one-time set-up fee ' + money(EGP.setup); },
      function () { return 'Cloud hosting included — equals ' + money(Math.round(EGP.amounts[1] / 12)) + ' a month, you save ' + money(EGP.amounts[0] * 12 - EGP.amounts[1] + EGP.setup) + ' (over 3 months and the set-up fee)'; },
      function () { return '+ ' + cloudPrice() + ' a year cloud subscription (hosting, backups and updates)'; }
    ]
  };
  function renderPrices() {
    document.querySelectorAll('.plan[data-mode]').forEach(function (card) {
      var m = +card.getAttribute('data-mode');
      card.querySelector('[data-amount]').textContent = fmt(inCur(EGP.amounts[m]));
      card.querySelector('[data-per]').textContent = CUR[currency][lang] + ' ' + PER[lang][m];
      card.querySelector('[data-sub]').textContent = SUB[lang][m]();
    });
    var note = document.querySelector('[data-rate-note]');
    if (note) {
      note.hidden = currency !== 'usd';
      var r = rate.egpPerUsd.toFixed(2);
      note.textContent = lang === 'ar'
        ? (rate.live ? 'بسعر صرف النهارده' + (rate.date ? ' (' + rate.date + ')' : '') + ': 1 دولار = ' + r + ' جنيه. السعر بالدولار بيتغيّر مع سعر الصرف.' : 'سعر تقريبي: 1 دولار ≈ ' + r + ' جنيه، لأن سعر الصرف مش متاح دلوقتي.')
        : (rate.live ? "At today's rate" + (rate.date ? ' (' + rate.date + ')' : '') + ': USD 1 = EGP ' + r + '. Dollar prices follow the exchange rate.' : 'Approximate: USD 1 ≈ EGP ' + r + '; the exchange rate is not available right now.');
    }
  }
  // Today's rate, kept for 6 hours so every visit does not ask again.
  function loadRate() {
    try {
      var kept = JSON.parse(localStorage.getItem('sanadak-rate') || 'null');
      if (kept && Date.now() - kept.at < 6 * 3600 * 1000) { rate = kept.rate; renderPrices(); return; }
    } catch (e) { }
    fetch('https://open.er-api.com/v6/latest/EGP').then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.result === 'success' && j.rates && j.rates.USD > 0) {
        var d = new Date(j.time_last_update_unix * 1000);
        rate = { egpPerUsd: 1 / j.rates.USD, live: true, date: d.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) };
        try { localStorage.setItem('sanadak-rate', JSON.stringify({ at: Date.now(), rate: rate })); } catch (e) { }
        renderPrices();
      }
    }).catch(function () { renderPrices(); });
  }
  document.querySelectorAll('[data-currency-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      currency = b.getAttribute('data-currency-pick');
      document.querySelectorAll('[data-currency-pick]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderPrices();
    });
  });
  if (document.querySelector('.plan[data-mode]')) { renderPrices(); loadRate(); }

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
