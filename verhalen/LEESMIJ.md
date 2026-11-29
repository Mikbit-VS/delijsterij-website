# Verhalen — De (b)Lijsterij

Elk verhaal is één markdownbestand in deze map. De pagina's op de website worden daaruit
opgebouwd door `tools/bouw-verhalen.mjs`. De `.html`-bestanden in deze map en `verhalen.html`
zijn dus uitvoer: wijzig die niet met de hand.

## Nieuw verhaal toevoegen

1. Maak een bestand `verhalen/<naam>.md`. De bestandsnaam wordt het webadres
   (`verhalen/<naam>.html`): alleen kleine letters, cijfers en streepjes.
2. Zet de foto's in `assets/images/verhalen/<naam>/` (jpg, liefst maximaal 1400 pixels breed).
3. Draai in de projectmap: `npm run verhalen`
4. Controleer het resultaat, commit en push.

Het nieuwste verhaal (op datum) komt vanzelf groot bovenaan het overzicht en in het blok
"Laatste verhaal" op de homepage. Vorig/volgend verhaal en de sitemap worden ook bijgewerkt.

## Opbouw van een verhaalbestand

```markdown
---
titel: "De volledige titel van het verhaal"
korte_titel: "Kortere titel voor kaarten" # optioneel
datum: 2026-11-15
auteur: "Karolien Kooiman" # optioneel, dit is de standaard
intro: "Twee regels die op de kaart en in het overzicht staan."
foto: hoofdfoto.jpg
foto_alt: "Wat er op de foto te zien is"
foto_bijschrift: "Tekst onder de foto" # optioneel
bron_url: https://www.blikoplisse.nl/... # optioneel
fotos: # optioneel: extra foto's onder de tekst
  - bestand: detail.jpg
    alt: "Wat er op de foto te zien is"
    bijschrift: "Tekst onder de foto" # optioneel
stappen: # optioneel: blok "Zo ontstond deze lijst"
  - titel: "Eerste stap"
    tekst: "Korte toelichting."
quote: # optioneel
  tekst: "De uitspraak, zonder aanhalingstekens."
  naam: "Van wie"
---

De tekst van het verhaal. Een lege regel begint een nieuwe alinea.

## Een tussenkopje

**Vet**, *cursief* en [een link](https://voorbeeld.nl) kunnen ook.
```

Verplicht zijn `titel`, `datum`, `intro` en `foto`. Ontbreekt er iets of bestaat een foto niet,
dan stopt het script met een melding.
