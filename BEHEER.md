# Beheer van de VGSD-website

Voor de webmaster. Je hoeft hiervoor niet in de code te zoeken: alles wat regelmatig verandert
staat in formulieren op de beheerpagina.

**Beheerpagina:** `https://preview.vgsd.nl/admin/` (straks het echte domein + `/admin/`)

**Nieuw hier?** Klik na het inloggen bovenaan op **Rondleiding**. Die loopt alle pagina's langs en laat
zien hoe je iets aanpast en opslaat. De eerste keer vraagt de beheerpagina zelf of je hem wilt starten.

## Wat kun je daar aanpassen?

| Formulier | Waarvoor |
|---|---|
| **Homepage** | Alle teksten en foto's op de homepage: titel en foto bovenaan, het "Over ons"-blok, de vier pijlers, de verhalen van leden (met pasfoto) en de Instagram-foto's |
| **Activiteiten** | De tekst bovenaan `activiteiten.html`, en de activiteitenkaarten zelf: titel, icoon, foto, tekst, "Lees meer"-tekst, kleur (rood/wit) en volgorde |
| **Open avonden** | De kalender met open avonden (de eerstvolgende komt automatisch in de footer), en de teksten op de pagina zelf |
| **Besturen** | Een nieuw bestuur toevoegen, of namen, foto, quote en bestuurstekst aanpassen; plus de introtekst bovenaan de pagina |
| **Geschiedenis** | De tekst bovenaan `geschiedenis.html`, en de stappen in de tijdlijn (toevoegen, aanpassen, volgorde) |
| **Verbanden** | De introtekst en de kaarten (titel, icoon, tekst, labeltjes zoals de steden) |
| **Disputen** | De introtekst en per dispuut: naam, logo, motto, foto (met bijsnijden, of "helemaal tonen" voor een logo/tekening) en tekst |
| **Kasten** | De introtekst en per kast: naam, plek op de kaart, foto (met bijsnijden) en de tekst in de popup |
| **VVGSD** | De teksten op de drie voetbalpagina's, groepsfoto, topscorers, wedstrijdverslagen, en (indien nodig) de handmatige invoer/instellingen voor de stand en het wedstrijdschema |
| **Fotoalbum** | De introtekst en de foto's (met onderschrift, volgorde, tijdelijk uitzetten) |
| **Wonen in Delft** | De teksten, de foto, en het rode contactblok (mailadres en voorgetypt WhatsApp-bericht) |
| **Langskomen** | De teksten, de foto, en het aanmeldblok: mailadres, de studies waarmee iemand kan meelopen en de zinnen waaruit het voorgetypte bericht wordt opgebouwd (met {naam} en {studie} als invulplekken) |
| **Contact** | De contactblokken (mailadressen; naam en nummer van de abactis komen uit Besturen, bovenste bestuur), het WhatsApp-blok en de tegels onderaan. Het postadres komt uit Instellingen |
| **Veelgestelde vragen** | De introtekst, de vragen en antwoorden (toevoegen, aanpassen, volgorde) en het rode blok onderaan |
| **Zakelijk (sponsors)** | De pagina `zakelijk.html`: logo's van sponsors en partners (met link naar hun website), de uitgelichte sponsoractie (Poliswijzer; alleen aan rond de jaarwisseling), SponsorKliks (tekst, uitleg, uitgelichte winkels en winkels per categorie), het blok "Partner worden" (met eigen mailadres voor sponsoring) en de logo's onder TrafficToday |
| **Instellingen** | De banner (melding boven elke pagina, bijvoorbeeld bij onderhoud), WhatsApp-nummer, adres, e-mailadressen, telefoonnummer, Instagram-link, het rode blok "Nieuwsgierig geworden?" dat onder meerdere pagina's staat, en de teksten in de footer |

**Tijdelijk uitzetten.** Veel blokken en lijstjes hebben bovenaan een schakelaar **Tonen op de site**
(bijvoorbeeld de Poliswijzer-actie, een sponsorlogo, een dispuut of een foto in het fotoalbum). Zet je
die uit, dan verdwijnt het van de site maar blijft alles bewaard; later zet je hem gewoon weer aan.

Wat (nog) niet via de beheerpagina kan: het menu bovenaan, de vormgeving (kleuren, lettertypes,
opbouw van de pagina's) en de titel die in het browsertabblad staat. Daarvoor moet de code worden
aangepast. Het menu staat voor alle pagina's op één plek, in `scripts/menu-bijwerken.mjs`: pas het
daar aan en draai `node scripts/menu-bijwerken.mjs`, dan wordt het op elke pagina tegelijk
bijgewerkt (ook op een nieuwe pagina, zolang die een `<header></header>` heeft).

**Opmaak in langere teksten.** In de grotere tekstvakken kun je een lege regel laten voor een nieuwe
alinea, en daarnaast:

- `**vet**` voor **vetgedrukte** tekst
- `[linktekst](adres)` voor een link, bijvoorbeeld `[de activiteitenpagina](activiteiten.html)` of
  `[Instagram](https://www.instagram.com/vgsdelft/)`
- `~~doorgestreept~~` voor doorgestreepte tekst (gebruikt bij Halte Boszicht op de kastenpagina)
- `{emailPr}`, `{email}` of `{telefoon}`: wordt het e-mailadres/telefoonnummer uit Instellingen, als
  aanklikbare link. Zo hoef je een nieuw adres maar op één plek aan te passen.

Na het opslaan staat de wijziging na ongeveer 1 tot 2 minuten op de website.

## Inloggen

Er zijn drie manieren. In een Nederlandse browser zijn de knoppen Nederlands, anders Engels.

**1. Met GitHub**

Klik op **Inloggen met GitHub** (*Sign In with GitHub*) en log in met een GitHub-account dat in deze
repository mag schrijven. Dit werkt op `preview.vgsd.nl`; voor een ander domein moet dat eerst worden
toegestaan (zie `TODO.md`, "Als het echte domein live gaat").

**2. Met een toegangstoken**

1. Log in op GitHub met het verenigingsaccount en ga naar
   *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*.
2. Naam: bijvoorbeeld "Website beheer". Vervaldatum: maximaal 1 jaar.
3. *Repository access*: kies **Only select repositories** en selecteer `VGSD-website-2026`.
4. *Permissions → Repository permissions*: zet **Contents** op **Read and write**. Verder niets.
5. Kopieer het token, ga naar de beheerpagina, klik op **Inloggen met een toegangstoken**
   (*Sign In Using Access Token*) en plak het.

Het token blijft alleen in jouw browser bewaard. Tref je een nieuw apparaat, maak dan een nieuw token.
Bij overdracht aan een nieuwe webmaster: trek het oude token in (GitHub → dezelfde pagina → *Delete*).

**3. Lokaal (op de computer waar de projectmap staat)**

Start `site-bekijken.bat`, ga naar `http://localhost:8000/admin/`, klik op **Werken met een lokale
repository** (*Work with Local Repository*) en kies de projectmap. Wijzigingen worden
dan in de bestanden opgeslagen; daarna moet je ze zelf committen en pushen.

## Een nieuw bestuur toevoegen

1. Open **Besturen → Alle besturen** en klik bovenaan op de knop om een bestuur toe te voegen.
   Het nieuwe bestuur komt **bovenaan**; dat is het huidige bestuur en wordt op de website groot getoond.
2. Vul de naam in (de achternaam van de praeses, zonder "Bestuur"; bij een herhaling een Romeins cijfer,
   bv. "de Jong III"), en de namen bij de functies. Fiscus en assessor zijn optioneel.
3. Foto: klik op **Foto uploaden…** (of sleep een foto in het veld). De foto wordt automatisch
   verkleind (maximaal 1600 pixels) en als JPEG bewaard, dus je hoeft hem niet zelf aan te passen.
   Daarna verschijnt een kader dat laat zien hoe de foto op een kaartje komt te staan. **Sleep de foto
   in dat kader** (of gebruik de pijltjestoetsen) om te bepalen welk deel zichtbaar blijft; de twee
   kleine voorbeelden eronder laten het grote blok en de popup zien. Met *Uitlijning herstellen* ga je
   terug naar de standaard. Met *Bestaande foto kiezen…* gebruik je een foto die al op de site staat.
4. Vul optioneel een quote en bestuurstekst in.
5. Klik op **Save** (opslaan). Na 1 tot 2 minuten staat het op de website. Tot die tijd kan het
   voorbeeld in het foto-veld nog leeg zijn, omdat de foto dan nog niet online staat.

Wat je in het kader ziet is een beperkte weergave: dezelfde foto wordt op de website ook in andere
verhoudingen getoond. De foto zelf blijft dus altijd heel; alleen de uitlijning wordt opgeslagen
(`"foto": { "src": "...", "positie": "50% 30%" }` in `data/besturen.json`).

## Een activiteitenkaart toevoegen, aanpassen of verwijderen

1. Open **Activiteiten → Activiteitenpagina**.
2. Bovenaan het formulier staat de tekst die boven de kaarten op de pagina staat (titel en twee
   alinea's); die kun je los aanpassen.
3. Daaronder staat de lijst **Activiteitenkaarten**. Nieuwe kaart: knop **Add Activiteit** (komt
   bovenaan de lijst). Verwijderen: menu **⋮** op de kaart zelf. Volgorde wijzigen: sleep de kaart
   aan het handvat (**≡**) links op de kaartbalk naar de gewenste plek.
4. Per kaart vul je een titel, een icoonnaam (zoek deze op [phosphoricons.com](https://phosphoricons.com),
   bijvoorbeeld "book-open-text"), en een korte omschrijving in (die staat altijd op de kaart).
   "Uitgebreide tekst" is optioneel: laat die leeg als de kaart geen "Lees meer"-knop moet krijgen.
5. Foto (optioneel): zelfde bijsnij-werking als bij Besturen — uploaden of slepen, dan het kader
   verslepen om te bepalen welk deel zichtbaar blijft. Zonder foto toont de kaart alleen het icoon.
6. **Rood uitgelicht**: zet dit aan voor de belangrijkste of meest kenmerkende activiteiten (op de
   site krijgt de kaart dan een rode in plaats van een witte achtergrond). Zet dit niet bij te veel
   kaarten na elkaar in de volgorde — verspreid ze liever over de lijst voor een rustiger geheel.

## Een sponsorlogo toevoegen of weghalen

Open **Zakelijk (sponsors) → Sponsors en partners (logo's)** (of **TrafficToday** voor de logo's
onderaan). Klik op **Sponsor toevoegen**, vul de naam in, upload het logo en vul eventueel de website
in (https://...): dan opent een klik op het logo die website. Gebruik liefst een PNG met transparante achtergrond van hooguit zo'n
600 pixels breed; logo's staan in `images/logos/`. Slepen verandert de volgorde, het prullenbakje
haalt een sponsor weg.

Het mailadres bij "Partner worden" pas je aan in **Zakelijk (sponsors) → Partner worden** (veld
"E-mailadres voor sponsoring"). Net als de mailadressen op Wonen in Delft, Langskomen en Contact staat het
bewust niet in de HTML van de pagina maar wordt het door het script ingevuld, zodat spambots die de
broncode doorzoeken het niet vinden. Er zijn daarom ook geen formulieren die iets opslaan: bezoekers
mailen of appen gewoon. Op Langskomen maakt het keuzeblok alleen een voorgetypt bericht, dat de
bezoeker zelf verstuurt.

## Foto's ordenen in mapjes (mediapool)

Klik in de bovenbalk op het foto-icoon (*Assets*). Links staan de mappen: Homepage, Activiteiten, Besturen
enzovoort. Overige mappen staan onder *Global Assets*; *All Assets* toont alles door elkaar.

- **Mapje maken**: open een map en klik op het map-icoon met een plusje (*New Folder*).
- **Openen**: dubbelklik op het mapje. Uploaden doe je in de map die openstaat.
- **Hernoemen of verwijderen**: via het menu ⋮ op het mapje. Verwijderen haalt ook alle foto's erin weg.
- **Foto verplaatsen**: klik de foto aan, dan ⋮ bovenaan → *Move*.

**Mappen op slot.** Bij Activiteiten, Besturen, Disputen, Kasten en Langskomen staat een slotje. Daar kun je niets
verplaatsen, hernoemen of verwijderen. De reden: die foto's staan op de website met een eigen uitsnede, en
Sveltia past de pagina dan niet aan. De foto zou van de website verdwijnen. (De foto van Wonen in Delft
staat in de map Kasten.) Een foto vervangen kan wel: doe dat op de pagina zelf, met *Andere foto uploaden…* of
*Bestaande foto kiezen…*. Een oude foto uit zo'n map opruimen kan alleen op GitHub; controleer eerst of
hij nergens meer gebruikt wordt.

In de andere mappen, ook die van de Homepage, past Sveltia de pagina vanzelf aan als je een foto verplaatst
of hernoemt.

Technisch: het slot is `readonly: true` bij `asset_collections` in `admin/config.yml`; de uitleg op het scherm komt uit
`admin/op-slot.js`. Krijgt een nieuwe pagina een bijsnijdveld (`vgsd-foto…`), zet de map van dat veld dan ook op slot.

## Een stap aan de geschiedenis-tijdlijn toevoegen

Open **Geschiedenis → Geschiedenispagina**. Bovenaan staat de tekst boven de tijdlijn; daaronder de
lijst **Tijdlijn** (periode, titel, tekst — van oud naar nieuw, van boven naar onder). Toevoegen,
verwijderen en de volgorde wijzigen werkt hetzelfde als bij de activiteitenkaarten hierboven. Zet
"Dit is de huidige/laatste stap" alleen aan bij de laatste stap in de lijst (die krijgt een iets
groter bolletje op de tijdlijn).

## VVGSD: stand en wedstrijdschema (automatisch, met handmatige noodrem)

De pagina's `vvgsd.html`, `wedstrijdschema.html` en `stand.html` horen bij het voetbalteam. De
**stand en het wedstrijdschema komen automatisch binnen**: een schema (GitHub Action) haalt die
elke 3 uur op van Playpass (de plek waar de TU Delft-studentencompetitie het bijhoudt) en zet ze
in `data/vvgsd-stand-auto.json` / `data/vvgsd-schema-auto.json`. Daar hoef je normaal niets voor
te doen. Open **VVGSD** in de beheerpagina voor de rest — dat formulier is opgedeeld in vier
inklapbare kopjes:

- **Groepsfoto**: de foto bovenaan `vvgsd.html`, gewoon uploaden.
- **Statistieken**: de lijst topscorers (naam + aantal doelpunten), met een knop om er één toe te voegen.
- **Wedstrijdverslagen**: lijst met verslagen (titel, datum, tekst), ook met een toevoegknop.
- **Stand en schema**: hier staat alles rond de automatische ophaling en de noodrem:
  - **Bron op Playpass**: de link naar de poule van VVGSD. Verandert die (nieuw seizoen), pas 'm hier aan.
  - **Koppeling kolomkoppen op Playpass**: de Engelse kolomtitels waaraan de stand herkend wordt
    (bijvoorbeeld "Points"). Hernoemt Playpass er een, dan mislukt de automatische bijwerking en mailt
    GitHub daarover. Open in die mail "View workflow run" en klik op de stap "Scraper draaien": daar
    staat welke titel niet gevonden is en welke er wel zijn. Zet de nieuwe titel hier bij het juiste
    veld. Geen code-wijziging nodig.
  - **"Stand handmatig invoeren" / "Wedstrijdschema handmatig invoeren"**: laatste redmiddel, voor als
  de automatische ophaling om wat voor reden dan ook niet meer werkt (bijvoorbeeld Playpass is
  helemaal van opzet veranderd). Zet de schakelaar aan en vul de tabel/lijst daaronder zelf in — de
  site gebruikt dan die gegevens in plaats van de automatische. Zet 'm weer uit zodra het probleem
  verholpen is (of de code is aangepast) om weer automatisch bij te werken.

## Waar staan de gegevens echt?

In de map `data/`. Elk blok dat je in de beheerpagina ziet is een eigen bestand:

- `data/paginas/<pagina>/<blok>.json`: de teksten, foto's en lijsten per pagina (bijvoorbeeld
  `data/paginas/home/hero.json` = Homepage > Bovenaan de pagina). Ook de VVGSD-gegevens (groepsfoto,
  topscorers, verslagen, Playpass-koppeling) staan in `data/paginas/vvgsd/`.
- `data/instellingen/<blok>.json`: WhatsApp, contactgegevens, sociale media, het gedeelde rode blok
  en de footer; die worden op elke pagina gebruikt.
- `data/besturen.json` (alle besturen) en `data/activiteiten.json` (de kalender met open avonden).
- `data/vvgsd-stand-auto.json`/`data/vvgsd-schema-auto.json`: automatisch gegenereerd, niet met de
  hand bewerken.

De formulieren staan beschreven in `admin/config.yml`. Elke pagina heeft bovenaan
`<body data-pagina="paginas/home" data-blokken="hero overOns ...">`: `js/site.js` laadt die blokken
en vult ze in op alle plekken met een `data-inhoud`-attribuut (de uitleg staat bovenaan die functie
in `js/site.js`). Een nieuw blok toevoegen = een bestand in de map, een regel in `admin/config.yml`,
de bloknaam in `data-blokken`, en `data-inhoud`-attributen in de HTML. `activiteiten.html`,
`besturen.html`, `geschiedenis.html`, `kasten.html`, `veelgestelde-vragen.html`, `vvgsd.html`,
`wedstrijdschema.html` en `stand.html` bouwen daarnaast lijsten op met een eigen script. De
VVGSD-scraper staat in `scripts/vvgsd-scraper.mjs` en draait volgens het schema in
`.github/workflows/vvgsd-scraper.yml`. Bewerk je de bestanden liever met de hand, dan kan dat ook;
let op de haakjes en komma's.

## De rondleiding bijwerken

De teksten staan in `admin/rondleiding.json`, de werking in `admin/rondleiding.js`. Nieuwe, hernoemde en
verplaatste pagina's in `admin/config.yml` doen vanzelf mee; een nieuwe pagina krijgt een algemene
tekst tot je er een schrijft. Controleer na elke wijziging van de beheerpagina of alles nog klopt:

```
node scripts/rondleiding-controleren.mjs
```

Het script meldt pagina's en blokken die nieuw of verdwenen zijn. Pas dan de tekst en de lijst
`blokken` van die pagina aan. Wijzigingen in losse velden ziet het script niet.

## Sveltia CMS bijwerken

De beheeromgeving (Sveltia CMS) staat bewust op een vaste versie met een controlesom in `admin/index.html`.
Wil je bijwerken: zoek het nieuwste versienummer op npmjs.com (`@sveltia/cms`), pas het nummer in de link aan
en bereken de nieuwe controlesom met:

```
curl -sL https://cdn.jsdelivr.net/npm/@sveltia/cms@NIEUW/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A
```

Zet het resultaat achter `sha384-` bij `integrity`. Klik daarna de rondleiding helemaal door, want onderdelen
kunnen verplaatst zijn (een onderdeel dat niet wordt gevonden, slaat hij over). Klopt alles, zet dan het
nieuwe versienummer bij `sveltia` in `admin/rondleiding.json`.

## Opmaak (Tailwind), iconen en kaart

De site laadt geen code meer van externe sites: de opmaak staat in `css/tailwind.css`, de iconen en de kaart
in `vendor/`. Gebruik je in de HTML een nieuwe Tailwind-klasse, bouw dan `css/tailwind.css` opnieuw;
zie `tailwind/README.md`. Voor teksten en foto's via de beheerpagina is dat nooit nodig.
