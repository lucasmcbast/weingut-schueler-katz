/* Weingut Schüler Katz – Verhalten, abgeleitet aus den XD-Screen-Varianten */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var mobile = window.matchMedia('(max-width: 1199px)');

  /* ---------- Einblenden beim Scrollen ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RV = '.section > .h-section, .section > .h-sub, .section > .copy, .section > .btn, .section > address, .event__body, .event__poster, .wine, .poster, .events-band > .h-sub, .map, .footer, .product, .pdp__info > :not(.sr-only), .tabs, .related > .h-sub, .legal__body, .form, .acc, .thanks .h-sub, .about__head, .about__max-text, .about__more, .values > .h-sub, .values__text, .values__michael-text, .values__steil-text, .about-mobile > *, .listing > .h-sub, .filters, .crumbs';
  var RVI = '.about__hof, .about__trauben, .about__max, .values__keller, .values__michael, .values__steil, .mobile-photo, .visit__map, .pdp__media img';
  var targets = [];
  $$(RV).forEach(function (el) { el.classList.add('rv'); targets.push(el); });
  $$(RVI).forEach(function (el) { el.classList.add('rv-img'); targets.push(el); });
  // Staffelung in Rastern
  [['.collection__grid .wine', 3], ['.carousel__track .poster', 3], ['[data-products] .product', 4], ['.related .product', 3]].forEach(function (g) {
    $$(g[0]).forEach(function (el, i) { el.style.setProperty('--d', (i % g[1]) * 0.12 + 's'); });
  });
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); rio.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- Navigation unten angedockt: Schatten, sobald Inhalt darunter liegt ---------- */
  var navBar = $('.nav');
  if (navBar) {
    var onScroll = function () { navBar.classList.toggle('is-floating', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- Mobil-Menü („M“-Button, XD: Shop 1 / Menü) ---------- */
  var menu = $('#menu');
  var opener = $('[data-menu-open]');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (opener) opener.setAttribute('aria-expanded', String(open));
    if (open) { var c = $('[data-menu-close]', menu); if (c) c.focus(); }
    else if (opener) opener.focus();
  }
  if (opener) opener.addEventListener('click', function () { setMenu(true); });
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) setMenu(false);
  });
  mobile.addEventListener && mobile.addEventListener('change', function (e) { if (!e.matches) setMenu(false); });

  /* ---------- Kollektion: Akkordeon (mobil, immer nur eins offen) ---------- */
  $$('[data-accordion]').forEach(function (acc) {
    var items = $$('details', acc);
    items.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });

  /* ---------- Lagenkarte: Lagen erscheinen nacheinander, Klick öffnet Vollflächen-Dialog ---------- */
  var map = $('[data-map]');
  var dlg = $('#lage-dlg');
  if (map && dlg) {
    var order = ['schlossberg', 'roseneck', 'rottland', 'klosterberg', 'graefenberg', 'sonnenberg'];
    var lagen = $$('.lage', map);
    var info = $('[data-dlg-info]', dlg), wines = $('[data-dlg-wines]', dlg);
    var zoom = $('.dlg__zoom', dlg), zimg = $('img', zoom);
    var current = null, lastTrigger = null, closeTimer = null;

    // Auftritt der Lagen, sobald die Karte ins Bild kommt
    var live = function () {
      map.classList.add('is-live');
      setTimeout(function () { map.classList.add('is-done'); }, reduce ? 0 : 3200);
    };
    if (reduce || !('IntersectionObserver' in window)) live();
    else {
      var mio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { live(); mio.disconnect(); }
      }, { threshold: 0.3 });
      mio.observe($('.map__stage', map));
    }

    var visibleLage = function (id) {
      return lagen.filter(function (g) { return g.getAttribute('data-lage') === id && g.getBoundingClientRect().width > 0; })[0];
    };
    var zoomTo = function (fx, fy, k, instant) {
      var W = zoom.clientWidth, H = zoom.clientHeight, iw = W, ih = W * (2396 / 3389);
      var tx = W / 2 - fx * iw * k, ty = H / 2 - fy * ih * k;
      if (instant) zimg.style.transition = 'none';
      zimg.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
      if (instant) { zimg.getBoundingClientRect(); zimg.style.transition = ''; }
    };
    var fill = function (id) {
      var tpl = document.getElementById('lage-' + id);
      if (!tpl) return;
      current = id;
      var frag = tpl.content.cloneNode(true);
      info.innerHTML = ''; wines.innerHTML = '';
      info.appendChild($('[data-part="info"]', frag));
      $$('[data-part="wines"] > li', frag).forEach(function (li) { wines.appendChild(li); });
      var i = order.indexOf(id);
      var prev = document.getElementById('lage-' + order[(i + order.length - 1) % order.length]);
      var next = document.getElementById('lage-' + order[(i + 1) % order.length]);
      $('[data-prev-name]', dlg).textContent = prev.getAttribute('data-name');
      $('[data-next-name]', dlg).textContent = next.getAttribute('data-name');
      var cur = $('[data-cur-name]', dlg); cur.textContent = tpl.getAttribute('data-name');
      cur.style.animation = 'none'; cur.getBoundingClientRect(); cur.style.animation = '';
      lagen.forEach(function (g) { g.setAttribute('aria-expanded', String(g.getAttribute('data-lage') === id)); });
      $('.dlg__scroll', dlg).scrollTop = 0;
      zoomTo(parseFloat(tpl.getAttribute('data-fx')), parseFloat(tpl.getAttribute('data-fy')), mobile.matches ? 2.4 : 2.6);
    };
    var focusables = function () { return $$('button, a[href], [tabindex="0"]', dlg).filter(function (el) { return el.offsetParent !== null; }); };

    var open = function (id, trigger) {
      clearTimeout(closeTimer);
      lastTrigger = trigger || visibleLage(id);
      map.classList.add('is-used');
      var r = (lastTrigger ? $('.lage__pin', lastTrigger) || lastTrigger : map).getBoundingClientRect();
      dlg.hidden = false;
      var d = dlg.getBoundingClientRect();
      dlg.style.setProperty('--ox', (r.left + r.width / 2 - d.left) + 'px');
      dlg.style.setProperty('--oy', (r.top + r.height / 2 - d.top) + 'px');
      // Startbild: ganze Karte, dann Zoom auf die Lage
      zoomTo(0.5, 0.5, 1, true);
      requestAnimationFrame(function () {
        dlg.classList.add('is-open');
        document.documentElement.classList.add('dlg-lock');
        setTimeout(function () { fill(id); }, reduce ? 0 : 120);
        $('[data-dlg-close]', dlg).focus({ preventScroll: true });
      });
    };
    var close = function () {
      if (!current) return;
      dlg.classList.remove('is-open');
      document.documentElement.classList.remove('dlg-lock');
      lagen.forEach(function (g) { g.setAttribute('aria-expanded', 'false'); });
      current = null;
      closeTimer = setTimeout(function () { dlg.hidden = true; }, reduce ? 0 : 700);
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    };
    var step = function (dir) {
      var i = order.indexOf(current);
      fill(order[(i + dir + order.length) % order.length]);
    };

    lagen.forEach(function (g) {
      g.setAttribute('aria-expanded', 'false');
      g.addEventListener('click', function () { open(g.getAttribute('data-lage'), g); });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(g.getAttribute('data-lage'), g); }
      });
    });
    $('[data-dlg-close]', dlg).addEventListener('click', close);
    // Wischen (mobil): links/rechts blättert zur nächsten/vorigen Lage
    var tx0 = null, ty0 = null;
    dlg.addEventListener('touchstart', function (e) { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (tx0 === null || !current) return;
      var dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
      tx0 = null;
    }, { passive: true });
    $$('[data-dlg-next]', dlg).forEach(function (b) { b.addEventListener('click', function () { step(1); }); });
    $('[data-dlg-prev]', dlg).addEventListener('click', function () { step(-1); });
    document.addEventListener('keydown', function (e) {
      if (!current) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) step(1);
      else if (e.key === 'ArrowLeft' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) step(-1);
      else if (e.key === 'Tab') {
        var f = focusables(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.addEventListener('resize', function () {
      if (!current) return;
      var tpl = document.getElementById('lage-' + current);
      zoomTo(parseFloat(tpl.getAttribute('data-fx')), parseFloat(tpl.getAttribute('data-fy')), mobile.matches ? 2.4 : 2.6, true);
    });
  }

  /* ---------- Hero: blurrt beim Wegscrollen leicht auf ---------- */
  var heroImg = $('.hero__img');
  if (heroImg && !reduce) {
    var hero = heroImg.closest('.hero'), ticking = false;
    var upd = function () {
      ticking = false;
      var p = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.85)));
      hero.style.setProperty('--hb', (p * 10).toFixed(2) + 'px');
      hero.style.setProperty('--hbr', (1 - p * 0.25).toFixed(3));
      hero.style.setProperty('--hs', (1 + p * 0.06).toFixed(3));
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- Vorschau: Footer-Variante umschalten ---------- */
  var FOOT_KEY = 'sk-footer-variant';
  var applyFoot = function (v) { document.body.classList.toggle('footer-corner', v === 'ecke'); };
  var savedFoot = null;
  try { savedFoot = localStorage.getItem(FOOT_KEY); } catch (e) {}
  if (document.documentElement.hasAttribute('data-variants')) {
    applyFoot(savedFoot);
    var sw = document.createElement('div');
    sw.className = 'variant-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'Footer-Variante (nur Vorschau)');
    sw.innerHTML = '<span>Footer</span><button type="button" data-v="schwebend">Schwebend</button><button type="button" data-v="ecke">In der Ecke</button>';
    document.body.appendChild(sw);
    var mark = function () { $$('button', sw).forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === 'ecke') === document.body.classList.contains('footer-corner'))); }); };
    $$('button', sw).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v'); applyFoot(v);
        try { localStorage.setItem(FOOT_KEY, v); } catch (e) {}
        mark();
      });
    });
    mark();
  }

  /* ---------- Event-Karussell (Pfeile links/rechts, mobil wischen) ---------- */
  $$('[data-carousel]').forEach(function (c) {
    var track = $('.carousel__track', c), prev = $('[data-prev]', c), next = $('[data-next]', c);
    var step = function () { var f = track.firstElementChild; return f ? f.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 300; };
    var update = function () {
      if (!prev) return;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Tickets (Platzhalter bis zur Shop-Anbindung) ---------- */
  $$('[data-ticket-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      // TODO: an Ticket-/Shopsystem anbinden. Bis dahin Anfrage über Kontakt.
      var n = f.tickets ? f.tickets.value : '';
      window.location.href = 'kontakt.html?tickets=' + encodeURIComponent(n) + '#anliegen';
    });
  });

  /* ---------- Kontaktformular → Sendebestätigung ---------- */
  var cf = $('[data-contact-form]');
  if (cf) {
    var params = new URLSearchParams(location.search);
    if (params.get('tickets')) {
      cf.anliegen.value = 'Ticketanfrage: ' + params.get('tickets') + ' Tickets für ' + (document.referrer ? 'das Event' : 'ein Event') + '.';
    }
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('[data-form-error]', cf);
      if (!cf.checkValidity()) {
        var bad = $$(':invalid', cf)[0];
        err.textContent = 'Bitte fülle Vorname, Name, E-Mail und Dein Anliegen aus.';
        if (bad) bad.focus();
        return;
      }
      err.textContent = '';
      // TODO: Formular an einen Versand-Dienst (z. B. Formspree, eigener Endpoint) anbinden.
      // Bewusst kein GET mit Formulardaten in der URL – nur Weiterleitung zur Bestätigung.
      window.location.href = 'danke.html';
    });
  }

  /* ---------- Shop: Filter ---------- */
  var filters = $('[data-filters]');
  if (filters) {
    var boxes = $$('input', filters), all = boxes.filter(function (b) { return b.value === 'alle'; })[0];
    var cards = $$('[data-products] .product'), status = $('[data-filter-status]');
    var apply = function () {
      var on = boxes.filter(function (b) { return b.checked && b.value !== 'alle'; }).map(function (b) { return b.value; });
      var n = 0;
      cards.forEach(function (c) { var vis = all.checked || on.length === 0 || on.indexOf(c.getAttribute('data-type')) > -1; c.hidden = !vis; if (vis) n++; });
      if (status) status.textContent = n + ' Weine angezeigt';
      var empty = $('[data-filter-empty]'); if (empty) empty.hidden = n > 0;
    };
    boxes.forEach(function (b) {
      b.addEventListener('change', function () {
        if (b === all && all.checked) boxes.forEach(function (o) { o.checked = true; });
        else if (b !== all && !b.checked) all.checked = false;
        apply();
      });
    });
    apply();
  }

  /* ---------- Produktseite: Tabs ---------- */
  $$('[data-tabs]').forEach(function (t) {
    var tabs = $$('[role="tab"]', t);
    var select = function (tab) {
      tabs.forEach(function (x) {
        var on = x === tab;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus();
      });
    });
  });

  /* ---------- Warenkorb (Demo-Zähler) ---------- */
  var badge = $('[data-cart-count]');
  var count = 0;
  try { count = parseInt(localStorage.getItem('sk-cart') || '0', 10) || 0; } catch (e) {}
  var renderBadge = function () { if (badge) { badge.textContent = count; badge.hidden = count === 0; } };
  renderBadge();
  $$('[data-cart-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      count += parseInt(f.anzahl.value, 10) || 1;
      try { localStorage.setItem('sk-cart', String(count)); } catch (err) {}
      renderBadge();
      var s = $('[data-cart-status]'); if (s) s.textContent = 'In den Warenkorb gelegt. ' + count + ' Flaschen im Warenkorb.';
    });
  });
})();
