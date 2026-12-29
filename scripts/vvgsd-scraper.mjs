// Haalt automatisch de stand en het wedstrijdschema van het VGSD-voetbalteam (VVGSD) op van
// Playpass en schrijft ze naar data/vvgsd-stand-auto.json en data/vvgsd-schema-auto.json.
//
// Draait periodiek via .github/workflows/vvgsd-scraper.yml (GitHub Action). Kan ook lokaal
// getest worden met: node scripts/vvgsd-scraper.mjs
//
// Gebruikt de openbare Playpass-API (uitleg: https://playpass.com/developers), niet de HTML van de
// website: die veranderde in december 2026 van opzet, waardoor de scraper stukging.
//
// De koppeling van "onze veldnaam" (bv. "punten") naar "de kolomtitel op Playpass" (bv. "Points")
// staat niet hier in de code, maar in data/paginas/vvgsd/standEnSchema.json (standKolommen),
// bewerkbaar via de beheerpagina (collectie "VVGSD", kopje "Stand en schema"). Verandert Playpass
// een koptekst, dan pas je alleen dat veldje aan — geen code-wijziging nodig. Dit script raakt
// de bestaande gegevens niet aan
// als het te weinig/rare data binnenkrijgt (bv. de pagina is onbereikbaar of van opzet
// veranderd), zodat een storing bij Playpass nooit goede gegevens overschrijft met niets.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const DATA_MAP = path.join(HIER, '..', 'data');
const INSTELLINGEN_PAD = path.join(DATA_MAP, 'paginas', 'vvgsd', 'standEnSchema.json');
const STAND_PAD = path.join(DATA_MAP, 'vvgsd-stand-auto.json');
const SCHEMA_PAD = path.join(DATA_MAP, 'vvgsd-schema-auto.json');

const API = 'https://playpass.com/api/schedules';
const VERZOEK_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; VGSD-website-scraper/1.0; +https://preview.vgsd.nl)',
  Accept: 'application/json',
  // De kolomtitels volgen de taal van het verzoek; de koppeling gaat uit van Engels.
  'Accept-Language': 'en',
  // Vaste versie, zodat een nieuwe API-versie de gegevens niet ongemerkt verandert. Geeft Playpass
  // "unsupported_api_version", zie dan https://playpass.com/developers#api-versioning-and-deprecations
  'X-Playpass-Api-Version': '2026-12-16',
};

async function haalOp(url) {
  const antwoord = await fetch(url, { headers: VERZOEK_HEADERS });
  if (!antwoord.ok) {
    const uitleg = (await antwoord.text()).slice(0, 300);
    throw new Error(`${url} gaf status ${antwoord.status}: ${uitleg}`);
  }
  return antwoord.json();
}

// De code van de poule is het laatste stukje van de link: ".../mel-26-27-19-00-20-00-RyMJz3Y".
function pouleCode(bronUrl) {
  const code = /([A-Za-z0-9]+)\/?$/.exec(new URL(bronUrl).pathname);
  if (!code) throw new Error(`Geen poulecode gevonden in de bronlink "${bronUrl}".`);
  return code[1];
}

function leesJson(bestand, standaard) {
  return readFile(bestand, 'utf-8').then(JSON.parse).catch(() => standaard);
}

// --- Stand -----------------------------------------------------------------------------------

async function haalStandOp(code, { standKolommen, teamNaam }) {
  const { data } = await haalOp(`${API}/${code}/standings`);

  // Voor elk ingesteld veld (bv. "punten" -> "Points"): hoe heet die kolom in de API?
  const sleutels = {};
  for (const [veld, titel] of Object.entries(standKolommen || {})) {
    const kolom = data.columns.find((k) => k.title.toLowerCase() === String(titel).trim().toLowerCase());
    if (!kolom) {
      throw new Error(
        `Kolom "${titel}" (voor het veld "${veld}") niet gevonden in de stand. ` +
        `Beschikbare kolomtitels: ${data.columns.map((k) => k.title).join(', ')}`
      );
    }
    sleutels[veld] = kolom.key;
  }

  // Bij meerdere poules: die van ons eigen team.
  const poule = data.groups.find((g) => g.contestants.some((t) => t.name === teamNaam)) || data.groups[0];
  const teams = (poule ? poule.contestants : []).map((t) => {
    const team = { positie: t.rank, naam: t.name };
    for (const [veld, sleutel] of Object.entries(sleutels)) team[veld] = t[sleutel];
    for (const [veld, waarde] of Object.entries(team)) {
      if (veld === 'naam' ? !waarde : !Number.isFinite(waarde)) {
        throw new Error(`Onverwachte waarde voor "${veld}" bij team "${t.name}": ${waarde}`);
      }
    }
    return team;
  });

  if (teams.length < 2) throw new Error(`Te weinig teams gevonden in de stand (${teams.length}).`);
  return teams;
}

// --- Wedstrijdschema ---------------------------------------------------------------------------

function naarWedstrijd(w) {
  const thuisScore = w.score?.contestant_a ?? null;
  const uitScore = w.score?.contestant_b ?? null;
  const gespeeld = w.played && thuisScore !== null && uitScore !== null;
  return {
    datum: w.start_date,
    tijd: w.start_time ? w.start_time.slice(0, 5) : null,
    thuis: w.contestant_a.name,
    uit: w.contestant_b.name,
    gespeeld,
    thuisScore: gespeeld ? thuisScore : null,
    uitScore: gespeeld ? uitScore : null,
    veld: w.court_name || null,
    wedstrijdnummer: w.game_n ?? null,
  };
}

async function haalWedstrijdenOp(code) {
  const ruw = [];
  let paginas = 1;
  let totaal = 0;
  for (let pagina = 1; pagina <= paginas; pagina += 1) {
    const { data, meta } = await haalOp(`${API}/${code}/games?page=${pagina}`);
    ruw.push(...data.schedule_games);
    paginas = meta.schedule_games.total_pages;
    totaal = meta.schedule_games.total_count;
  }
  if (ruw.length < 1) throw new Error('Geen wedstrijden gevonden in het schema.');
  if (ruw.length !== totaal) throw new Error(`Schema onvolledig: ${ruw.length} van ${totaal} wedstrijden.`);
  // Wedstrijden zonder datum of waarvan de teams nog niet bekend zijn, kan de site niet tonen.
  return ruw
    .filter((w) => w.start_date && w.contestant_a?.name && w.contestant_b?.name)
    .map(naarWedstrijd);
}

// --- Hoofdprogramma ----------------------------------------------------------------------------

async function main() {
  const standEnSchema = await leesJson(INSTELLINGEN_PAD, null);
  if (!standEnSchema || !standEnSchema.bronUrl) {
    throw new Error('data/paginas/vvgsd/standEnSchema.json ontbreekt of heeft geen "bronUrl".');
  }

  const code = pouleCode(standEnSchema.bronUrl);
  const teams = await haalStandOp(code, standEnSchema);
  const wedstrijden = await haalWedstrijdenOp(code);

  const nu = new Date().toISOString();
  await writeFile(STAND_PAD, JSON.stringify({ bijgewerkt: nu, teams }, null, 2) + '\n', 'utf-8');
  await writeFile(SCHEMA_PAD, JSON.stringify({ bijgewerkt: nu, wedstrijden }, null, 2) + '\n', 'utf-8');

  console.log(`VVGSD-scraper klaar: ${teams.length} teams, ${wedstrijden.length} wedstrijden.`);
}

main().catch((fout) => {
  console.error('VVGSD-scraper mislukt, bestaande gegevens blijven ongewijzigd:', fout.message);
  process.exitCode = 1;
});
