// Controleert of de rondleiding in de beheerpagina nog klopt met admin/config.yml:
//
//   node scripts/rondleiding-controleren.mjs
//
// Meldt nieuwe, verwijderde of gewijzigde pagina's en blokken waarvoor admin/rondleiding.json nog
// niet is bijgewerkt, en een andere versie van Sveltia CMS (dan de rondleiding opnieuw doorklikken).
// Wijzigingen in losse velden ziet het script niet; lees de tekst van die pagina dan zelf na.
import fs from 'node:fs';

const lees = (pad) => fs.readFileSync(new URL('../admin/' + pad, import.meta.url), 'utf8');
const rondleiding = JSON.parse(lees('rondleiding.json'));
const fouten = [];

// config.yml heeft een vaste inspringing: collecties op 2 spaties, blokken op 6.
const paginas = {};
let huidige;
let inCollecties = false;
for (const regel of lees('config.yml').split(/\r?\n/)) {
  if (/^\S/.test(regel) && !regel.startsWith('#')) inCollecties = regel.startsWith('collections:');
  if (!inCollecties) continue;
  const collectie = regel.match(/^ {2}- name: (\S+)/);
  const blok = regel.match(/^ {6}- name: (\S+)/);
  if (collectie) paginas[collectie[1]] = huidige = [];
  else if (blok) huidige.push(blok[1]);
}
if (!Object.keys(paginas).length) fouten.push('Geen pagina\'s gevonden in config.yml; is de inspringing veranderd?');

for (const [naam, blokken] of Object.entries(paginas)) {
  const uitleg = rondleiding.paginas[naam];
  if (!uitleg?.tekst) {
    fouten.push(`Pagina "${naam}" heeft geen uitleg.`);
    continue;
  }
  const nieuw = blokken.filter((b) => !uitleg.blokken.includes(b));
  const weg = uitleg.blokken.filter((b) => !blokken.includes(b));
  if (nieuw.length) fouten.push(`Pagina "${naam}": nieuwe blokken ${nieuw.join(', ')}.`);
  if (weg.length) fouten.push(`Pagina "${naam}": verdwenen blokken ${weg.join(', ')}.`);
}
for (const naam of Object.keys(rondleiding.paginas)) {
  if (!paginas[naam]) fouten.push(`Pagina "${naam}" bestaat niet meer in config.yml.`);
}

const versie = lees('index.html').match(/@sveltia\/cms@([\d.]+)/)?.[1];
if (versie !== rondleiding.sveltia) {
  fouten.push(`Sveltia CMS is ${versie}, de rondleiding is getest met ${rondleiding.sveltia}. ` +
    'Klik hem helemaal door en pas daarna "sveltia" aan.');
}

if (fouten.length) {
  console.error('De rondleiding moet worden bijgewerkt (admin/rondleiding.json):');
  for (const fout of fouten) console.error('- ' + fout);
  process.exit(1);
}
console.log(`Rondleiding klopt: ${Object.keys(paginas).length} pagina's, Sveltia CMS ${versie}.`);
