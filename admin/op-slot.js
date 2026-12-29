// Uitleg in de mediapool bij mappen die op slot staan: waarom kun je hier niets verplaatsen, hernoemen
// of verwijderen, en wat dan wel. Het slot zelf is "readonly: true" bij asset_collections in config.yml;
// dit script leest daar welke mappen dat zijn en toont een balkje.
//
// Sveltia zelf blokkeert de foto's altijd, maar de submapjes alleen als je de map via de zijbalk opent. Na
// verversen of via een directe link kon je een submapje toch hernoemen of verwijderen. Daarom verbergt dit
// script in een map op slot het menu ⋮ op de submapjes.
(function () {
  'use strict';

  var mappen = [];
  var gesloten = '';
  var balk = document.createElement('div');
  var tekst = document.createElement('p');
  var sluit = document.createElement('button');

  function pad() {
    try { return decodeURI(location.hash.split('?')[0]); } catch (e) { return location.hash; }
  }
  function opSlot() {
    return mappen.some(function (map) { return (pad() + '/').indexOf('#/assets' + map + '/') === 0; });
  }

  function huidigeUitleg() {
    if (opSlot()) {
      return 'Deze map staat op slot. De foto\'s hieruit staan op de website met een eigen uitsnede. ' +
        'Verplaats, hernoem of verwijder je zo\'n foto, dan verdwijnt hij van de website. Daarom kan dat hier ' +
        'niet. Een andere foto kiezen of uploaden kan wel: doe dat op de pagina zelf.';
    }
    if (pad() === '#/assets' || pad() === '#/assets/-/all') {
      return 'Foto\'s uit mappen met "(op slot)" kun je niet verplaatsen, hernoemen of verwijderen, omdat ze ' +
        'dan van de website verdwijnen. Vervangen kan op de pagina zelf.';
    }
    return '';
  }

  function ververs() {
    document.body.classList.toggle('vs-slot', opSlot());
    var uitleg = document.querySelector('[role=toolbar]') ? huidigeUitleg() : '';
    if (location.hash !== gesloten) gesloten = '';
    balk.hidden = !uitleg || !!gesloten;
    if (tekst.textContent !== uitleg) tekst.textContent = uitleg;
  }

  var stijl = document.createElement('style');
  stijl.textContent = [
    '.vs-balk{position:fixed;z-index:80;left:50%;bottom:16px;transform:translateX(-50%);box-sizing:border-box;width:min(680px,calc(100vw - 32px));display:flex;gap:16px;align-items:center;padding:12px 16px;border-left:5px solid #7A1F35;border-radius:6px;background:#fff;color:#222;box-shadow:0 4px 20px rgba(0,0,0,.3);font-family:var(--sui-font-family-default,system-ui,sans-serif);font-size:15px;line-height:1.45}',
    '.vs-balk[hidden],.vs-slot [role=main] .subfolder .menu,.vs-slot main .subfolder .menu{display:none!important}',
    '.vs-balk p{margin:0;flex:1}',
    '.vs-balk button{height:34px;padding:0 12px;border:1px solid #7A1F35;border-radius:4px;background:#fff;color:#7A1F35;font:inherit;font-size:14px;font-weight:600;cursor:pointer}',
    '.vs-balk button:hover{background:#7A1F35;color:#fff}',
    '.vs-balk button:focus-visible{outline:2px solid #1565c0;outline-offset:2px}',
  ].join('\n');

  balk.className = 'vs-balk';
  balk.setAttribute('role', 'status');
  balk.hidden = true;
  sluit.type = 'button';
  sluit.textContent = 'Begrepen';
  sluit.onclick = function () { gesloten = location.hash; ververs(); };
  balk.append(tekst, sluit);

  fetch('config.yml').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  }).then(function (yml) {
    var deel = (yml.replace(/\r/g, '').split(/^asset_collections:\n/m)[1] || '').split(/^\S/m)[0];
    deel.split(/^ {2}- /m).forEach(function (blok) {
      var map = blok.match(/^ *media_folder: *(.+)$/m);
      if (map && /^ *readonly: *true *$/m.test(blok)) mappen.push(map[1].trim());
    });
    document.head.append(stijl);
    document.body.append(balk);
    ververs();
    // Sveltia meldt niet wanneer het scherm wisselt; daarom kijken we steeds even (net als rondleiding.js).
    setInterval(ververs, 500);
    window.addEventListener('hashchange', ververs);
  }).catch(function (fout) {
    console.error('Uitleg bij mappen op slot niet geladen:', fout);
  });
})();
