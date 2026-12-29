# VGSD-website

Statische website van de studentenvereniging VGSD (HTML, Tailwind, JavaScript), met een
beheerpagina (Sveltia CMS) op `/admin/`. Staat op GitHub (`webmasterVGSD/VGSD-website-2026`)
en wordt via GitHub Pages gepubliceerd op `preview.vgsd.nl`.

De gebruiker is de webmaster. Antwoord in het Nederlands.

## Begin van een sessie

1. Controleer met `git status` of er nog niet-gecommit werk ligt, en meld dat.
2. Haal de laatste versie op (`git fetch`). De beheerpagina en de VVGSD-scraper committen
   rechtstreeks op GitHub, dus de lokale kopie loopt vaak achter.
3. Lees `TODO.md` (openstaande punten en eerdere keuzes). Werk het bij na het werk.

## Lokaal bekijken

`site-bekijken.bat` start een server op http://localhost:8000. Pagina's niet als bestand openen:
ze laden hun gegevens uit `data/`.

## Indeling

- `*.html` in de hoofdmap: de pagina's.
- `data/`: teksten, foto's en lijsten. `js/site.js` vult die in de pagina's in.
- `admin/config.yml`: de formulieren van de beheerpagina. `BEHEER.md` is de handleiding.
- `images/`: foto's en logo's. `vendor/`: iconen en kaart (lokaal, niet via een CDN).
- `astro-site/`: apart, ouder opzetje met Astro; hoort niet bij de gepubliceerde pagina's.

## Aandachtspunten

- Teksten horen in `data/`, niet vast in de HTML, zodat de beheerpagina ze kan aanpassen.
- Menu aanpassen: in `scripts/menu-bijwerken.mjs`, daarna `node scripts/menu-bijwerken.mjs`.
- Nieuwe Tailwind-klasse gebruikt: in `tailwind/` `npm run build` draaien en `css/tailwind.css`
  mee committen.
- `data/vvgsd-*-auto.json` worden automatisch gemaakt; niet met de hand bewerken.
- Beheerpagina gewijzigd (`admin/config.yml`, eigen velden of de versie van Sveltia CMS)? Werk in
  dezelfde commit de rondleiding bij (`admin/rondleiding.json`) en draai
  `node scripts/rondleiding-controleren.mjs`; dat moet zonder meldingen eindigen. Zijn alleen velden
  gewijzigd, lees dan de tekst van die pagina na: dat ziet het script niet.
- Alles in deze map kan openbaar worden: geen wachtwoorden of tokens in bestanden zetten.
