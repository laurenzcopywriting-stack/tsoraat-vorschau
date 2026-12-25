/* tsoraat Startseite: Einblenden beim Hereinscrollen und hochzählende Zahlen.
   Wird von jeder ts-Section geladen, läuft aber nur einmal. Ohne Skript bleibt
   alles sichtbar (Endzustand im CSS). */
(function () {
  if (window.tsStartGeladen) return;
  window.tsStartGeladen = true;

  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function start() {
    var wurzeln = document.querySelectorAll('.ts');
    if (!wurzeln.length) return;
    if (ruhig || !('IntersectionObserver' in window)) return;

    wurzeln.forEach(function (w) { w.classList.add('ts-js'); });
    ketten();

    var beobachter = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('ist-da');
        if (e.target.hasAttribute('data-ts-zahl')) zaehle(e.target);
        beobachter.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    document.querySelectorAll('.ts .ts-einblenden, .ts [data-ts-zahl]').forEach(function (el) {
      if (el.hasAttribute('data-ts-zahl')) el.textContent = '0' + (el.getAttribute('data-ts-nachsatz') || '');
      beobachter.observe(el);
    });

    // Sicherheitsnetz: was nach 2,5 s noch verborgen ist, wird gezeigt.
    setTimeout(function () {
      document.querySelectorAll('.ts .ts-einblenden:not(.ist-da)').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('ist-da');
      });
    }, 2500);
  }

  // Ketten-Animation (Abschnitt „Aufatmen“), Ablauf wie im Original.
  var FLUG = [
    { x: '-215px', y: '-125px', r: '-140deg' }, { x: '-85px', y: '175px', r: '100deg' },
    { x: '5px', y: '-205px', r: '205deg' }, { x: '145px', y: '170px', r: '-88deg' },
    { x: '215px', y: '-95px', r: '122deg' }
  ];
  function warte(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function kettenTitel(sek) {
    var titel = sek.querySelector('.ts-kette__titel');
    var schluessel = (sek.getAttribute('data-ts-schluessel') || '').toLowerCase().split(/\s+/).filter(Boolean);
    var woerter = titel.textContent.trim().split(/\s+/);
    titel.textContent = '';
    woerter.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'ts-wort';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w;
      s.style.transitionDelay = (i * 100) + 'ms';
      var rein = w.toLowerCase().replace(/[^\p{L}]/gu, '');
      if (schluessel.indexOf(rein) > -1) s.classList.add('ist-schluessel');
      titel.appendChild(s);
      if (i < woerter.length - 1) titel.appendChild(document.createTextNode(' '));
    });
    return titel;
  }

  function glied(el, i, zustand) {
    el.style.transition = '';
    el.style.animation = '';
    if (zustand === 'rein') {
      el.style.opacity = '1';
      el.style.animation = 'ts-glied-rein .55s cubic-bezier(.16,1,.3,1) ' + (i * 90) + 'ms both';
    } else if (zustand === 'zittern') {
      el.style.filter = 'drop-shadow(0 0 7px rgba(115,103,255,.72))';
      el.style.animation = 'ts-glied-zittern .44s ease-in-out 3';
    } else if (zustand === 'reissen') {
      el.style.filter = 'drop-shadow(0 0 18px rgba(115,103,255,1)) drop-shadow(0 0 5px rgba(200,192,255,.8))';
      el.style.animation = 'ts-glied-reissen .22s ease-in-out 7';
    } else if (zustand === 'brechen') {
      el.style.opacity = '0';
      el.style.transition = 'opacity .4s ease ' + (i * 55) + 'ms, transform 1.05s cubic-bezier(.16,1,.3,1) ' + (i * 55) + 'ms';
      el.style.transform = 'translate(' + FLUG[i].x + ',' + FLUG[i].y + ') rotate(' + FLUG[i].r + ') scale(.05)';
    }
  }

  function funken(huelle) {
    for (var i = 0; i < 54; i++) {
      var winkel = (i / 54) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
      var weite = 55 + Math.random() * 220;
      var g = 2 + Math.random() * 5.5;
      var p = document.createElement('div');
      p.className = 'ts-kette__funke';
      p.style.width = g + 'px';
      p.style.height = g + 'px';
      p.style.background = Math.random() > 0.28 ? '#9088ff' : 'rgba(195,190,255,.92)';
      p.style.boxShadow = '0 0 ' + (g * 2.2).toFixed(1) + 'px rgba(115,103,255,.8)';
      p.style.setProperty('--x', Math.cos(winkel) * weite + 'px');
      p.style.setProperty('--y', Math.sin(winkel) * weite - 60 + 'px');
      p.style.setProperty('--dauer', (0.6 + Math.random() * 0.75).toFixed(2) + 's');
      p.style.setProperty('--verzug', (Math.random() * 0.3).toFixed(2) + 's');
      huelle.appendChild(p);
    }
  }

  async function kettenAblauf(sek) {
    var glieder = Array.prototype.slice.call(sek.querySelectorAll('.ts-kette__glied'));
    var zeilen = sek.querySelectorAll('.ts-kette__zeile');
    var titel = sek.querySelector('.ts-kette__titel');
    glieder.forEach(function (g, i) { glied(g, i, 'rein'); });
    await warte(700);
    requestAnimationFrame(function () { titel.classList.add('ist-da'); });
    await warte(1600);
    if (zeilen[0]) zeilen[0].classList.add('ist-da');
    await warte(1100);
    glieder.forEach(function (g, i) { glied(g, i, 'zittern'); });
    await warte(1300);
    glieder.forEach(function (g, i) { glied(g, i, 'reissen'); });
    await warte(1000);
    glieder.forEach(function (g, i) { glied(g, i, 'brechen'); });
    sek.querySelector('.ts-kette__blitz').classList.add('ist-aktiv');
    sek.classList.add('ist-warm');
    funken(sek.querySelector('.ts-kette__glieder'));
    await warte(650);
    for (var i = 1; i < zeilen.length; i++) {
      (function (z, v) { setTimeout(function () { z.classList.add('ist-da'); }, v); })(zeilen[i], (i - 1) * 850);
    }
  }

  function ketten() {
    document.querySelectorAll('[data-ts-kette]').forEach(function (sek) {
      if (sek.hasAttribute('data-ts-bereit')) return;
      sek.setAttribute('data-ts-bereit', '');
      kettenTitel(sek);
      var b = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        b.disconnect();
        kettenAblauf(sek);
      }, { threshold: 0.05 });
      b.observe(sek);
    });
  }

  // Vektorgleichgewicht (Kuboktaeder) als rotierendes Drahtmodell im Logo.
  // 12 Ecken = Permutationen von (±1, ±1, 0); 24 Kanten; 12 Speichen zur Mitte.
  function vektorgleichgewicht(box) {
    var leinwand = box.querySelector('.ts-logo__ve');
    if (!leinwand || !leinwand.getContext) return;
    var ctx = leinwand.getContext('2d');
    var ecken = [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]];
    var kanten = [];
    for (var i = 0; i < 12; i++) for (var j = i + 1; j < 12; j++) {
      var d = 0;
      for (var k = 0; k < 3; k++) d += Math.pow(ecken[i][k] - ecken[j][k], 2);
      if (Math.abs(d - 2) < 1e-6) kanten.push([i, j]);
    }
    var achsen = [[[0, 0, 1], '#e0261b'], [[1, 0, 0], '#27c23a'], [[0, 1, 0], '#1f3fe0']];
    var groesse = 0, dpr = 1;
    function mass() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      groesse = leinwand.clientWidth;
      leinwand.width = groesse * dpr;
      leinwand.height = groesse * dpr;
    }
    function dreh(p, a, b) {
      var x1 = p[0] * Math.cos(a) + p[2] * Math.sin(a), z1 = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
      return [x1, p[1] * Math.cos(b) - z1 * Math.sin(b), p[1] * Math.sin(b) + z1 * Math.cos(b)];
    }
    function strich(p1, p2) { ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
    function bild(a, b) {
      if (!groesse) mass();
      var s = groesse * dpr, m = s / 2, r = s * 0.33;
      ctx.clearRect(0, 0, s, s);
      var pkt = ecken.map(function (e) { return dreh(e, a, b); });
      function xy(p) { var f = 3.2 / (3.2 - p[2]); return [m + p[0] * r * f, m - p[1] * r * f]; }
      var linien = [];
      kanten.forEach(function (k) { linien.push([pkt[k[0]], pkt[k[1]], 'kante']); });
      pkt.forEach(function (p) { linien.push([[0, 0, 0], p, 'speiche']); });
      achsen.forEach(function (ach) {
        var v = dreh(ach[0], a, b);
        [1, -1].forEach(function (sg) {
          linien.push([[sg * v[0] * 1.05, sg * v[1] * 1.05, sg * v[2] * 1.05], [sg * v[0] * 1.45, sg * v[1] * 1.45, sg * v[2] * 1.45], ach[1]]);
        });
      });
      linien.sort(function (u, w) { return (u[0][2] + u[1][2]) - (w[0][2] + w[1][2]); });
      ctx.lineCap = 'round';
      linien.forEach(function (l) {
        var p1 = xy(l[0]), p2 = xy(l[1]);
        ctx.globalAlpha = 0.45 + 0.55 * (((l[0][2] + l[1][2]) / 2 + 1.5) / 3);
        if (l[2] === 'kante' || l[2] === 'speiche') {
          var dick = (l[2] === 'kante' ? 0.034 : 0.022) * r;
          ctx.strokeStyle = l[2] === 'kante' ? '#b98a5c' : '#9a9a9a';
          ctx.lineWidth = dick; strich(p1, p2);
          ctx.strokeStyle = l[2] === 'kante' ? '#f3d2a8' : '#cfcfcf';
          ctx.lineWidth = dick * 0.55; strich(p1, p2);
        } else {
          ctx.strokeStyle = l[2]; ctx.lineWidth = 0.03 * r; strich(p1, p2);
        }
      });
      ctx.globalAlpha = 1;
      var sonne = ctx.createRadialGradient(m - r * 0.04, m - r * 0.04, 0, m, m, r * 0.15);
      sonne.addColorStop(0, '#ffc04d');
      sonne.addColorStop(1, '#f28a00');
      ctx.fillStyle = sonne;
      ctx.beginPath(); ctx.arc(m, m, r * 0.15, 0, Math.PI * 2); ctx.fill();
    }
    var start = 0.42, neig = 0.5;
    mass(); bild(start, neig);
    window.addEventListener('resize', function () { mass(); bild(start, neig); });
    if (ruhig || !('IntersectionObserver' in window)) return;
    var sichtbar = false, laeuft = false, t0 = null;
    function schleife(t) {
      if (!sichtbar) { laeuft = false; return; }
      if (t0 === null) t0 = t;
      var zeit = (t - t0) / 1000;
      bild(start + zeit * 0.35 + window.scrollY * 0.004, neig + Math.sin(zeit * 0.4) * 0.18);
      requestAnimationFrame(schleife);
    }
    new IntersectionObserver(function (e) {
      sichtbar = e[0].isIntersecting;
      if (sichtbar && !laeuft) { laeuft = true; requestAnimationFrame(schleife); }
    }).observe(box);
  }

  // Tore: Beim senkrechten Scrollen laufen die Karten seitlich durch (Scrub,
  // nichts spielt von allein). Gegenläufig dazu wandert die Überschrift leicht
  // nach rechts. Ohne Skript oder bei reduzierter Bewegung bleibt das Wischen.
  function tore(sektion) {
    var spur = sektion.querySelector('.ts-tore__spur');
    var kopf = sektion.querySelector('.ts-tore__kopf');
    if (!spur) return;
    var weg = 0;
    function mass() {
      sektion.classList.add('ts-tore--scroll');
      sektion.style.height = '';
      weg = spur.scrollWidth - spur.clientWidth;
      if (weg < 40) { sektion.classList.remove('ts-tore--scroll'); weg = 0; return; }
      sektion.style.height = (sektion.offsetHeight + weg) + 'px';
      lauf();
    }
    function lauf() {
      if (!weg) return;
      var r = sektion.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / weg));
      spur.scrollLeft = p * weg;
      if (kopf) kopf.style.transform = 'translateX(' + (p * 32).toFixed(1) + 'px)';
    }
    var wartet = false;
    window.addEventListener('scroll', function () {
      if (wartet) return;
      wartet = true;
      requestAnimationFrame(function () { wartet = false; lauf(); });
    }, { passive: true });
    window.addEventListener('resize', mass);
    window.addEventListener('load', mass);
    mass();
  }

  // Hero: großes Vektorgleichgewicht als feine Linien, Lichtimpulse laufen
  // die Kanten entlang. Dreht langsam und folgt dem Scrollen; bei reduzierter
  // Bewegung steht ein ruhiges Bild.
  function heroVe(leinwand) {
    var ctx = leinwand.getContext && leinwand.getContext('2d');
    if (!ctx) return;
    var ecken = [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]];
    var kanten = [];
    for (var i = 0; i < 12; i++) for (var j = i + 1; j < 12; j++) {
      var d = 0;
      for (var k = 0; k < 3; k++) d += Math.pow(ecken[i][k] - ecken[j][k], 2);
      if (Math.abs(d - 2) < 1e-6) kanten.push([i, j]);
    }
    var impulse = [];
    for (var n = 0; n < 14; n++) impulse.push({ k: (n * 7) % kanten.length, t: n / 14, v: 0.12 + (n % 5) * 0.035, s: n % 3 === 0 });
    var g = 0, dpr = 1;
    function mass() { dpr = Math.min(window.devicePixelRatio || 1, 2); g = leinwand.clientWidth; leinwand.width = g * dpr; leinwand.height = g * dpr; }
    function dreh(p, a, b) {
      var x1 = p[0] * Math.cos(a) + p[2] * Math.sin(a), z1 = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
      return [x1, p[1] * Math.cos(b) - z1 * Math.sin(b), p[1] * Math.sin(b) + z1 * Math.cos(b)];
    }
    function bild(a, b, dt) {
      if (!g) mass();
      var s = g * dpr, m = s / 2, r = s * 0.34;
      ctx.clearRect(0, 0, s, s);
      var pkt = ecken.map(function (e) { return dreh(e, a, b); });
      function xy(p) { var f = 3.4 / (3.4 - p[2]); return [m + p[0] * r * f, m - p[1] * r * f]; }
      ctx.lineCap = 'round';
      pkt.forEach(function (p) {
        var q = xy(p);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.06 + 0.06 * (p[2] + 1)).toFixed(3) + ')';
        ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(m, m); ctx.lineTo(q[0], q[1]); ctx.stroke();
      });
      kanten.forEach(function (kk) {
        var p1 = pkt[kk[0]], p2 = pkt[kk[1]], q1 = xy(p1), q2 = xy(p2);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.16 + 0.12 * ((p1[2] + p2[2]) / 2 + 1)).toFixed(3) + ')';
        ctx.lineWidth = 1.4 * dpr; ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke();
      });
      pkt.forEach(function (p) {
        var q = xy(p);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(q[0], q[1], 2.2 * dpr, 0, Math.PI * 2); ctx.fill();
      });
      impulse.forEach(function (im) {
        im.t += im.v * dt;
        if (im.t > 1) { im.t -= 1; im.k = (im.k + 5) % kanten.length; }
        var kk = kanten[im.k], p1 = pkt[kk[0]], p2 = pkt[kk[1]];
        var p = [p1[0] + (p2[0] - p1[0]) * im.t, p1[1] + (p2[1] - p1[1]) * im.t, p1[2] + (p2[2] - p1[2]) * im.t];
        var q = xy(p), rr = (im.s ? 16 : 11) * dpr;
        var glanz = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr);
        glanz.addColorStop(0, im.s ? 'rgba(247,146,137,0.95)' : 'rgba(140,232,107,0.95)');
        glanz.addColorStop(1, 'rgba(140,232,107,0)');
        ctx.fillStyle = glanz; ctx.beginPath(); ctx.arc(q[0], q[1], rr, 0, Math.PI * 2); ctx.fill();
      });
      var sonne = ctx.createRadialGradient(m, m, 0, m, m, r * 0.32);
      sonne.addColorStop(0, 'rgba(255,192,77,0.95)');
      sonne.addColorStop(0.25, 'rgba(242,138,0,0.55)');
      sonne.addColorStop(1, 'rgba(242,138,0,0)');
      ctx.fillStyle = sonne; ctx.beginPath(); ctx.arc(m, m, r * 0.32, 0, Math.PI * 2); ctx.fill();
    }
    mass(); bild(0.5, 0.45, 0);
    window.addEventListener('resize', function () { mass(); bild(0.5, 0.45, 0); });
    if (ruhig || !('IntersectionObserver' in window)) return;
    var sichtbar = false, laeuft = false, t0 = null, letzt = null;
    function schleife(t) {
      if (!sichtbar) { laeuft = false; letzt = null; return; }
      if (t0 === null) t0 = t;
      var dt = letzt === null ? 0 : Math.min(0.05, (t - letzt) / 1000);
      letzt = t;
      var zeit = (t - t0) / 1000;
      bild(0.5 + zeit * 0.12 + window.scrollY * 0.0025, 0.45 + Math.sin(zeit * 0.25) * 0.12, dt);
      requestAnimationFrame(schleife);
    }
    new IntersectionObserver(function (e) {
      sichtbar = e[0].isIntersecting;
      if (sichtbar && !laeuft) { laeuft = true; requestAnimationFrame(schleife); }
    }).observe(leinwand);
  }

  function zaehle(el) {
    var ziel = parseFloat(el.getAttribute('data-ts-zahl'));
    var nachsatz = el.getAttribute('data-ts-nachsatz') || '';
    if (!isFinite(ziel)) return;
    var format = new Intl.NumberFormat('de-DE');
    var dauer = 1400;
    var t0 = null;
    function schritt(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dauer);
      var weich = 1 - Math.pow(1 - p, 3);
      el.textContent = format.format(Math.round(ziel * weich)) + nachsatz;
      if (p < 1) requestAnimationFrame(schritt);
    }
    requestAnimationFrame(schritt);
  }

  // Laufband anhalten und fortsetzen (Bewegung länger als 5 s braucht eine Pause).
  document.addEventListener('click', function (e) {
    var knopf = e.target.closest && e.target.closest('[data-ts-pause]');
    if (!knopf) return;
    var band = knopf.closest('section').querySelector('.ts-band');
    var an = band.classList.toggle('ist-angehalten');
    knopf.setAttribute('aria-pressed', an ? 'true' : 'false');
    knopf.textContent = an ? 'Laufband fortsetzen' : 'Laufband anhalten';
  });

  function logos() {
    document.querySelectorAll('.ts [data-ts-logo]').forEach(function (b) {
      if (b.hasAttribute('data-ts-bereit')) return;
      b.setAttribute('data-ts-bereit', '');
      vektorgleichgewicht(b);
    });
  }
  function alleTore() {
    if (ruhig) return;
    document.querySelectorAll('.ts [data-ts-tore]').forEach(function (t) {
      if (t.hasAttribute('data-ts-bereit')) return;
      t.setAttribute('data-ts-bereit', '');
      tore(t);
    });
  }
  function heroGrafik() {
    document.querySelectorAll('.ts [data-ts-hero-ve]').forEach(function (c) {
      if (c.hasAttribute('data-ts-bereit')) return;
      c.setAttribute('data-ts-bereit', '');
      heroVe(c);
    });
  }
  // Hero-Film: Pausenknopf, bei reduzierter Bewegung oder Datensparen kein Autoplay.
  function heroFilm() {
    document.querySelectorAll('.ts [data-ts-film]').forEach(function (v) {
      if (v.hasAttribute('data-ts-bereit')) return;
      v.setAttribute('data-ts-bereit', '');
      var knopf = v.parentNode.querySelector('[data-ts-film-knopf]');
      var sparen = navigator.connection && navigator.connection.saveData;
      var gewollt = !(ruhig || sparen);
      function zeigen() {
        if (!knopf) return;
        knopf.classList.toggle('ist-angehalten', !gewollt);
        knopf.setAttribute('aria-label', gewollt ? 'Film anhalten' : 'Film abspielen');
      }
      function spielen() {
        var p = v.play();
        if (p && p.catch) p.catch(function (e) {
          if (e && e.name === 'NotAllowedError') { gewollt = false; zeigen(); }
        });
      }
      v.muted = true;
      if (!gewollt) { v.removeAttribute('autoplay'); v.pause(); }
      zeigen();
      if (knopf) knopf.addEventListener('click', function () {
        gewollt = !gewollt;
        if (gewollt) spielen(); else v.pause();
        zeigen();
      });
      // Außerhalb des Bildschirms anhalten
      if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
        if (!gewollt) return;
        if (e[e.length - 1].isIntersecting) spielen(); else v.pause();
      }).observe(v);
    });
  }
  function alles() { start(); logos(); alleTore(); heroGrafik(); heroFilm(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', alles);
  else alles();

  // Theme-Editor: neu geladene Sections sofort zeigen.
  document.addEventListener('shopify:section:load', function (e) {
    e.target.querySelectorAll('.ts-einblenden, .ts-kette__titel, .ts-kette__zeile').forEach(function (el) { el.classList.add('ist-da'); });
  });
})();
