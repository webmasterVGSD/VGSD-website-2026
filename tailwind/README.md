# Tailwind-CSS van de site

De opmaak-klassen (zoals `text-brand-600`) komen uit `css/tailwind.css`. Dat bestand wordt hier
gebouwd, in plaats van dat elke bezoeker Tailwind van een externe site (CDN) laadt. Dat is veiliger
(er draait geen code van derden op de site) en sneller.

**Wanneer opnieuw bouwen?** Alleen als je in de HTML- of JS-bestanden een Tailwind-klasse gebruikt die
nog nergens op de site voorkwam. Teksten en foto's aanpassen via de beheerpagina hoeft dit nooit.

```
cd tailwind
npm install      # alleen de eerste keer
npm run build    # schrijft ../css/tailwind.css
```

Commit daarna `css/tailwind.css` mee. Kleuren en lettertypen staan in `tailwind.config.js`.

De iconen (Phosphor) en de kaart op de kasten-pagina (Leaflet) staan om dezelfde reden in `vendor/`.
