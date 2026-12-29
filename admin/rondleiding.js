// Rondleiding door de beheerpagina: knop in de bovenbalk plus een eenmalige vraag voor nieuwe
// beheerders. De teksten staan in rondleiding.json. De pagina's komen uit het menu zelf, dus een
// nieuwe of hernoemde collectie doet vanzelf mee.
//
// Sveltia CMS heeft geen officiële plek voor een eigen knop. Alles staat daarom in een eigen laag
// boven de pagina; aan de onderdelen van Sveltia zelf wordt niets veranderd. Onderdelen worden
// gezocht op rol en icoonnaam, niet op tekst, want Sveltia volgt de taal van de browser.
// Een stap waarvan het onderdeel ontbreekt, wordt overgeslagen. De rondleiding slaat nooit iets op.
(function () {
  'use strict';

  var SLEUTEL = 'vgsd-rondleiding';
  var teksten = null;
  var tour = null;
  var vraag = null;

  // ---- Onderdelen van Sveltia zoeken ----

  function zichtbaar(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function zoek(selector) {
    return Array.prototype.filter.call(document.querySelectorAll(selector), zichtbaar);
  }
  function inFormulier() {
    return /^#\/collections\/[^/]+\/(entries|new)/.test(location.hash);
  }
  function bovenbalk() {
    return zoek('[role=toolbar]').filter(function (b) { return knop(b, 'article'); })[0];
  }
  // Het icoon van de accountknop verschilt per manier van inloggen; het is wel altijd de laatste knop.
  function accountKnop(balk) {
    return Array.prototype.filter.call(balk.querySelectorAll('button'), zichtbaar).pop();
  }
  function knop(balk, icoon) {
    return Array.prototype.filter.call(balk.querySelectorAll('button'), function (b) {
      return Array.prototype.some.call(b.querySelectorAll('.icon'), function (i) {
        return i.textContent.trim() === icoon;
      });
    })[0];
  }
  function menuItems() { return zoek('[role=treeitem]'); }
  function blokken() { return zoek('.list-container [role=row]'); }
  function paginaKop() {
    return zoek('[role=main] [role=toolbar], main [role=toolbar]').map(function (b) { return b.textContent.trim(); })[0];
  }
  function opslaanKnop() { return zoek('.content-editor [role=toolbar] button.primary')[0]; }
  function deelvenster(nr) { return zoek('.content-editor .pane')[nr]; }
  function naam(el) { return el ? (el.getAttribute('aria-label') || el.textContent).trim() : ''; }

  function wachtOp(test) {
    var eind = Date.now() + 2500;
    return new Promise(function (klaar) {
      (function kijk() {
        var uitkomst = test();
        if (uitkomst || Date.now() > eind) klaar(uitkomst || null);
        else setTimeout(kijk, 50);
      })();
    });
  }

  // ---- Stappen: elke stap geeft { titel, tekst, doelen } of null (overslaan) ----

  function vast(sleutel, zoekDoelen) {
    return function () {
      return Promise.resolve(zoekDoelen()).then(function (doelen) {
        return doelen && { titel: teksten[sleutel].titel, tekst: teksten[sleutel].tekst, doelen: doelen };
      });
    };
  }

  function naarMenu() {
    if (inFormulier() || location.hash.indexOf('#/collections') !== 0) location.hash = '#/collections';
    return wachtOp(function () { return !inFormulier() && bovenbalk() && menuItems().length; });
  }

  function openPagina(label) {
    return naarMenu().then(function () {
      var item = menuItems().filter(function (i) { return i.dataset.label === label; })[0];
      if (!item) return null;
      item.scrollIntoView({ block: 'nearest' });
      item.click();
      // De lijst rechts wisselt iets later dan het menu. Wacht tot de kop en het aantal kloppen,
      // anders pakken we nog de blokken van de vorige pagina.
      var aantal = parseInt((item.textContent.match(/\d+\s*$/) || [])[0], 10);
      return wachtOp(function () {
        return item.getAttribute('aria-selected') === 'true' && paginaKop() === label &&
          blokken().length && (isNaN(aantal) || blokken().length === aantal) && item;
      }).then(function (gevonden) {
        return new Promise(function (klaar) { setTimeout(klaar, 60, gevonden); });
      });
    });
  }

  function paginaStap(label) {
    return function () {
      return openPagina(label).then(function (item) {
        if (!item) return null;
        var pagina = teksten.paginas[location.hash.split('/')[2]];
        return {
          titel: label,
          tekst: pagina ? pagina.tekst : teksten.nieuwePagina,
          doelen: function () { return [item].concat(blokken()); },
        };
      });
    };
  }

  // Ligt er een niet-opgeslagen concept, dan vraagt Sveltia of dat hersteld moet worden. Een verkeerde
  // klik gooit dat werk weg. Verlaat het formulier dan zonder antwoord en sla deze stappen over.
  function openFormulier(label) {
    if (inFormulier()) return Promise.resolve(true);
    if (tour.concept) return Promise.resolve(null);
    return openPagina(label).then(function (item) {
      if (!item) return null;
      blokken()[0].click();
      return wachtOp(function () { return inFormulier() && opslaanKnop() && deelvenster(0); });
    }).then(function (open) {
      return new Promise(function (klaar) { setTimeout(klaar, 500, open); });
    }).then(function (open) {
      if (!open || !zoek('.sui.modal.dialog').length) return open;
      if (tour) tour.concept = true;
      return naarMenu().then(function () { return null; });
    });
  }

  function maakStappen(labels) {
    function formulierStap(sleutel, zoekDoel) {
      return vast(sleutel, function () {
        return openFormulier(labels[0]).then(function () {
          var doel = inFormulier() && zoekDoel();
          return doel ? [doel] : null;
        });
      });
    }
    return [
      vast('welkom', function () { return naarMenu().then(function () { return []; }); }),
      vast('menu', function () {
        return naarMenu().then(function () { return menuItems(); });
      }),
    ].concat(labels.map(paginaStap), [
      formulierStap('velden', function () { return deelvenster(0); }),
      formulierStap('voorbeeld', function () { return deelvenster(1); }),
      formulierStap('opslaan', opslaanKnop),
      vast('bovenbalk', function () {
        return naarMenu().then(function () { return bovenbalk() && [bovenbalk()]; });
      }),
      vast('einde', function () {
        return naarMenu().then(function () { plaatsKnop(); return [startKnop]; });
      }),
    ]);
  }

  // Zet de knopnamen in de tekst zoals ze nu op het scherm staan.
  function vulIn(tekst) {
    var balk = bovenbalk();
    var namen = {
      opslaan: function () { return naam(opslaanKnop()); },
      site: function () { return naam(balk.querySelector('button')); },
      inhoud: function () { return naam(knop(balk, 'article')); },
      media: function () { return naam(knop(balk, 'photo')); },
      aanmaken: function () { return naam(knop(balk, 'add')); },
      account: function () { return naam(accountKnop(balk)); },
    };
    return tekst.replace(/\{(\w+)\}/g, function (heel, sleutel) {
      return namen[sleutel] ? '"' + namen[sleutel]() + '"' : heel;
    });
  }

  // ---- Weergave ----

  function maak(tag, klasse, tekst) {
    var el = document.createElement(tag);
    el.className = klasse;
    if (tag === 'button') el.type = 'button';
    if (tekst) el.textContent = tekst;
    return el;
  }

  function kaart(titel, tekst) {
    var el = maak('div', 'vr-kaart');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-labelledby', 'vr-titel');
    el.setAttribute('aria-describedby', 'vr-tekst');
    var kop = maak('h2', 'vr-titel', titel);
    kop.id = 'vr-titel';
    var alinea = maak('p', 'vr-tekst', tekst);
    alinea.id = 'vr-tekst';
    el.append(kop, alinea);
    return el;
  }

  // Eén rechthoek om een groep onderdelen die onder elkaar staan (menu, lijst met blokken).
  function vakken(doelen) {
    var uit = [];
    doelen.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var vorig = uit[uit.length - 1];
      if (vorig && Math.abs(vorig.links - r.left) < 2 && r.top - vorig.onder < 8) {
        vorig.onder = r.bottom;
      } else {
        uit.push({ links: r.left, boven: r.top, rechts: r.right, onder: r.bottom });
      }
    });
    return uit.map(function (v) {
      return {
        links: Math.max(v.links - 4, 2), boven: Math.max(v.boven - 4, 2),
        rechts: Math.min(v.rechts + 4, innerWidth - 2), onder: Math.min(v.onder + 4, innerHeight - 2),
      };
    });
  }

  function plaatsKaart(el, gaten) {
    var b = el.offsetWidth, h = el.offsetHeight, ruimte = 14;
    var plek = { x: (innerWidth - b) / 2, y: (innerHeight - h) / 2 };
    var laatste = gaten[gaten.length - 1];
    if (laatste) {
      var opties = [
        { x: laatste.rechts + ruimte, y: laatste.boven },
        { x: Math.max(laatste.links, 12), y: laatste.onder + ruimte },
        { x: laatste.rechts - b, y: laatste.onder + ruimte },
        { x: laatste.links - b - ruimte, y: laatste.boven },
        { x: laatste.links, y: laatste.boven - h - ruimte },
      ].filter(function (p) {
        return p.x >= 8 && p.y >= 8 && p.x + b <= innerWidth - 8 && p.y + h <= innerHeight - 8 &&
          gaten.every(function (g) {
            return p.x >= g.rechts || p.x + b <= g.links || p.y >= g.onder || p.y + h <= g.boven;
          });
      });
      plek = opties[0] || { x: innerWidth - b - 24, y: innerHeight - h - 24 };
    }
    el.style.left = Math.round(plek.x) + 'px';
    el.style.top = Math.round(plek.y) + 'px';
  }

  function teken() {
    if (!tour || !tour.kaart) return;
    var gaten = vakken((typeof tour.doelen === 'function' ? tour.doelen() : tour.doelen).filter(zichtbaar));
    var pad = 'M0 0H' + innerWidth + 'V' + innerHeight + 'H0Z';
    tour.randen.textContent = '';
    gaten.forEach(function (g) {
      pad += 'M' + g.links + ' ' + g.boven + 'H' + g.rechts + 'V' + g.onder + 'H' + g.links + 'Z';
      var rand = maak('div', 'vr-rand');
      rand.style.cssText = 'left:' + g.links + 'px;top:' + g.boven + 'px;width:' +
        (g.rechts - g.links) + 'px;height:' + (g.onder - g.boven) + 'px';
      tour.randen.append(rand);
    });
    tour.dim.style.clipPath = 'path(evenodd, "' + pad + '")';
    plaatsKaart(tour.kaart, gaten);
  }

  // ---- Verloop ----

  function toon(nr, richting) {
    var deze = tour;
    if (deze.bezig) return;
    deze.bezig = true;
    deze.stappen[nr]().then(function (stap) {
      if (tour !== deze) return;
      deze.bezig = false;
      if (!stap) {
        var volgende = nr + richting;
        if (volgende >= 0 && volgende < deze.stappen.length) toon(volgende, richting);
        return;
      }
      deze.nr = nr;
      deze.doelen = stap.doelen;
      if (deze.kaart) deze.kaart.remove();

      var el = kaart(stap.titel, vulIn(stap.tekst));
      el.setAttribute('aria-modal', 'true');
      var laatste = nr === deze.stappen.length - 1;
      var voet = maak('div', 'vr-voet');
      var stoppen = maak('button', 'vr-knop', 'Stoppen');
      var vorige = maak('button', 'vr-knop', 'Vorige');
      var verder = maak('button', 'vr-knop vr-hoofd', laatste ? 'Klaar' : 'Volgende');
      stoppen.onclick = stop;
      vorige.onclick = function () { toon(deze.nr - 1, -1); };
      verder.onclick = laatste ? stop : function () { toon(deze.nr + 1, 1); };
      voet.append(maak('span', 'vr-teller', (nr + 1) + ' van ' + deze.stappen.length));
      if (!laatste) voet.append(stoppen);
      if (nr > 0) voet.append(vorige);
      voet.append(verder);
      el.append(voet);
      deze.laag.append(el);
      deze.kaart = el;
      teken();
      verder.focus({ preventScroll: true });
    });
  }

  function start() {
    if (tour) return;
    onthoud();
    var beginHash = location.hash;
    var laag = maak('div', 'vr-laag');
    var dim = maak('div', 'vr-dim');
    var randen = maak('div', 'vr-randen');
    laag.append(dim, randen);
    document.body.append(laag);
    var deze = tour = { laag: laag, dim: dim, randen: randen, doelen: [], beginHash: beginHash };
    naarMenu().then(function () {
      if (tour !== deze) return;
      deze.stappen = maakStappen(menuItems().map(function (i) { return i.dataset.label; }));
      toon(0, 1);
    });
  }

  function stop() {
    if (!tour) return;
    tour.laag.remove();
    if (location.hash !== tour.beginHash) location.hash = tour.beginHash;
    tour = null;
    setTimeout(function () { ververs(); startKnop.focus(); }, 300);
  }

  // Tijdens de rondleiding blijven toetsen bij de rondleiding en komen ze niet bij Sveltia.
  window.addEventListener('keydown', function (e) {
    if (!tour) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); stop(); return; }
    if (!tour.kaart || (e.key !== 'Tab' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault();
    var knoppen = Array.prototype.slice.call(tour.kaart.querySelectorAll('button'));
    if (e.key === 'Tab') {
      var plek = knoppen.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      knoppen[(plek + knoppen.length) % knoppen.length].focus();
    } else if (e.key === 'ArrowRight' && tour.nr < tour.stappen.length - 1) {
      toon(tour.nr + 1, 1);
    } else if (e.key === 'ArrowLeft' && tour.nr > 0) {
      toon(tour.nr - 1, -1);
    }
  }, true);

  // ---- Knop en eenmalige vraag ----

  function onthoud() {
    try { localStorage.setItem(SLEUTEL, 'gezien'); } catch (e) { /* dan volgt de vraag nog eens */ }
    if (vraag) { vraag.remove(); vraag = null; }
  }
  function alGezien() {
    try { return !!localStorage.getItem(SLEUTEL); } catch (e) { return true; }
  }

  var startKnop = maak('button', 'vr-start', 'Rondleiding');
  startKnop.hidden = true;
  startKnop.onclick = start;

  function plaatsKnop() {
    var balk = !inFormulier() && bovenbalk();
    startKnop.hidden = !balk;
    if (!balk) return false;
    var plus = (knop(balk, 'add') || accountKnop(balk)).getBoundingClientRect();
    startKnop.style.right = Math.round(innerWidth - plus.left + 8) + 'px';
    startKnop.style.top = Math.round(plus.top) + 'px';
    return true;
  }

  function ververs() {
    var kan = plaatsKnop();
    if (tour) { teken(); return; }
    if (kan && !vraag && !alGezien()) {
      vraag = kaart('Nieuw hier?', 'In een paar minuten zie je waar alles staat. Later starten kan altijd met de knop Rondleiding.');
      var voet = maak('div', 'vr-voet');
      var nee = maak('button', 'vr-knop', 'Nee, bedankt');
      var ja = maak('button', 'vr-knop vr-hoofd', 'Rondleiding starten');
      nee.onclick = onthoud;
      ja.onclick = start;
      voet.append(nee, ja);
      vraag.append(voet);
      document.body.append(vraag);
    }
    if (vraag) {
      vraag.hidden = !kan;
      if (kan) {
        var r = startKnop.getBoundingClientRect();
        vraag.style.left = Math.round(r.right - vraag.offsetWidth) + 'px';
        vraag.style.top = Math.round(r.bottom + 10) + 'px';
      }
    }
  }

  var stijl = document.createElement('style');
  stijl.textContent = [
    '.vr-start,.vr-kaart{font-family:var(--sui-font-family-default,system-ui,sans-serif);box-sizing:border-box}',
    '.vr-start{position:fixed;z-index:90;height:32px;padding:0 12px;border:1px solid #7A1F35;border-radius:4px;background:#fff;color:#7A1F35;font-size:14px;font-weight:600;cursor:pointer}',
    '.vr-start:hover{background:#7A1F35;color:#fff}',
    '.vr-start[hidden],.vr-kaart[hidden]{display:none}',
    '.vr-laag{position:fixed;inset:0;z-index:99999}',
    '.vr-dim{position:absolute;inset:0;background:rgba(0,0,0,.55)}',
    '.vr-rand{position:absolute;box-sizing:border-box;border:3px solid #7A1F35;border-radius:4px}',
    '.vr-kaart{position:fixed;z-index:91;width:360px;padding:18px 20px 16px;border-radius:8px;background:#fff;color:#222;box-shadow:0 8px 30px rgba(0,0,0,.3)}',
    '.vr-titel{margin:0 0 8px;font-size:18px;line-height:1.3;font-weight:700;color:#222}',
    '.vr-tekst{margin:0 0 16px;font-size:15px;line-height:1.5}',
    '.vr-voet{display:flex;align-items:center;justify-content:flex-end;gap:8px}',
    '.vr-teller{margin-right:auto;font-size:13px;color:#595959}',
    '.vr-knop{height:34px;padding:0 12px;border:1px solid #bbb;border-radius:4px;background:#fff;color:#222;font:inherit;font-size:14px;cursor:pointer}',
    '.vr-knop:hover{background:#f0f0f0}',
    '.vr-hoofd,.vr-hoofd:hover{background:#7A1F35;border-color:#7A1F35;color:#fff}',
    '.vr-start:focus-visible,.vr-knop:focus-visible{outline:2px solid #1565c0;outline-offset:2px}',
  ].join('\n');

  fetch('rondleiding.json').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (json) {
    teksten = json;
    document.head.append(stijl);
    document.body.append(startKnop);
    ververs();
    // Sveltia meldt niet wanneer het scherm wisselt of inloggen klaar is; daarom kijken we steeds even.
    setInterval(ververs, 500);
    window.addEventListener('resize', ververs);
    window.addEventListener('hashchange', ververs);
  }).catch(function (fout) {
    console.error('Rondleiding niet geladen:', fout);
  });
})();
