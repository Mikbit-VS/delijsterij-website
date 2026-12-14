// Bouwt reviews.html: alle Google-reviews van De Lijsterij, met de foto's die
// klanten er zelf bij plaatsten.
//
// Review toevoegen: zet een blok in REVIEWS hieronder (nieuwste bovenaan) en
// draai `npm run reviews`. Foto's van een klant staan in
// assets/images/Reviews/ als de-lijsterij-review-<naam>-<nummer>.jpg; dit
// script maakt er zelf een lichte webversie van (map web/).
//
// Foto's worden onbewerkt getoond (niet bijgesneden) en altijd met de naam van
// de klant die ze maakte.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FOTO_MAP = 'assets/images/Reviews';
const WEB_MAP = `${FOTO_MAP}/web`;
const WEB_BREEDTE = 800;

const REVIEWS = [
  // Volgorde: nieuwste eerst. Teksten letterlijk zoals op Google (opgehaald 14 december 2026).
  {
    naam: 'matti rau',
    jaar: 2026,
    tekst:
      'Mijn ervaring met De Lijsterij zijn uitstekend. Ik heb enorm goede advies gekregen. Fantastisch afgewerkt met enorm hoogwaardige materiaal. Het geeft mijn schilderijen enorm veel uitdruk en de werking jad ik nooit verwacht. Hier ben je 100% juist voor persoonlijke aandacht en vakmanschap! Ben ontzettend blij! Aanrader.',
  },
  {
    naam: 'Diana Deist',
    jaar: 2026,
    tekst:
      'Ik ben ontzettend tevreden met het resultaat! Het inlijsten van mijn kaart is heel mooi en vakkundig gedaan. Karolien gaf uitstekend advies bij het bespreken van de mogelijkheden voor de lijst. Het werk was snel klaar, zonder lange wachttijd/ Een geweldige service en een prachtig resultaat. Zeker een aanrader!',
    fotos: [
      ['diana-deist-1', 'Oude stadsplattegrond van Leiden met passe-partout, in een donkerrode lijst'],
    ],
  },
  {
    naam: 'Jaco',
    jaar: 2026,
    tekst:
      'Dit is een ontzettend mooi bedrijf waar je heel goed en heel vriendelijk ontvangen wordt. En ze luisteren ontzettend goed naar je wensen zodat je echt een product krijgt die helemaal naar je wensen voldoet. Echt een topper👍🏼😊💪🏻\nHele mooie lijsten eromheen gemaakt en prachtig schoongemaakt',
    fotos: [
      ['jaco-1', 'Schilderij van een boerderij en een molen aan het water, in een sierlijke gouden lijst'],
      ['jaco-2', 'Schilderij van een paard en wagen op een landweg bij een kerk, in een gouden lijst'],
    ],
  },
  {
    naam: 'Astrid Kwaak',
    jaar: 2026,
    tekst: 'Zeer goed en vriendelijk geholpen. Makkelijke communicatie. Ruime keuze aan lijsten. Zeker aan te bevelen.',
    fotos: [
      ['astrid-kwaak-1', 'Ingelijst schilderij van een bosrijk landschap bij zonsondergang, aan de muur'],
    ],
  },
  {
    naam: 'Jackie Scheel',
    jaar: 2026,
    tekst: 'Geweldige service, goede adviezen en een onwijs mooi eindresultaat',
    fotos: [
      ['jackie-scheel-1', 'Werk met een scarabee op handgeschept papier, in een lichte houten lijst'],
      ['jackie-scheel-2', 'Langwerpig, kleurrijk schilderij met vissen en vogels op donkerblauw, in een zwarte lijst'],
      ['jackie-scheel-3', 'Zebra op een zwarte ondergrond, in een zwarte baklijst'],
    ],
  },
  {
    naam: 'Edwin van Tulder',
    jaar: 2026,
    tekst: 'Zeer professioneel, goed advies, mooi atelier en prachtige lijsten gemaakt.',
  },
  {
    naam: 'Harry Oost',
    jaar: 2026,
    tekst:
      'Karolien heeft voor mij een prachtige lijst gemaakt, een echte vakvrouw. Ze vertelt ook vol enthousiasme over haar werk. Nogmaals bedankt, je bent een toppertje 😉',
  },
  {
    naam: 'Cees van Walraven',
    jaar: 2026,
    tekst:
      'De Lijsterij heeft meerdere schilderijen voor mij schoongemaakt en ingelijst. Hier was ook een moeilijke klus bij met een winterlandschap, en Karolien heeft dat werkelijk prachtig opgelost, waar ik haar nog steeds dankbaar voor ben.\nDe klantvriendelijkheid mag je met een hoofdletter schrijven. Echt een aanrader voor advies en lijstwerk',
  },
  {
    naam: 'MB',
    jaar: 2026,
    taal: 'en',
    tekst:
      'My mirror frame was perfectly restored. Very happy with the result. Karolien is a passionate professional and a very warm and friendly person. Thank you Karolien!',
  },
  {
    naam: 'Yvonne Heemskerk',
    jaar: 2026,
    tekst:
      'Ik ben ontzettend blij en dankbaar voor onze jarenlange vriendschap en samenwerking,\nKaroliens (handgemaakte)lijsten geven een extra betekenis aan mijn werk. Wat n vakvrouw!',
    fotos: [
      ['yvonne-heemskerk-4', 'Schilderij van een zeemeermin onder water, in een achthoekige gouden lijst'],
      ['yvonne-heemskerk-3', 'Twee vrouwen naast het schilderij van de zeemeermin op een expositie'],
      ['yvonne-heemskerk-1', 'Karolien aan het werk in het atelier, met een portret van een vrouw met hoed op de werktafel'],
      ['yvonne-heemskerk-2', 'Portret van een vrouw met zwarte hoed in een zwarte lijst, met de tekst Honorable mention'],
    ],
  },
  {
    naam: 'Stefanie Harries',
    jaar: 2026,
    tekst:
      'Karolien heeft voor ons 2 glas in lood raampjes uit onze oude kamerdeur ingelijst, zelfs mét verlichting. Wij zijn nog steeds flabbergasted door Karolien\'s invoelingsvermogen, de kunst om materiaal, geschiedenis en personen te verbinden én precies de juiste snaar te raken. Chapeau!',
  },
  {
    naam: 'Sprietje Zon',
    jaar: 2026,
    tekst:
      'Karolien heeft een prachtige lijst gemaakt voor een “entrecote” (cadeau voor mijn zoon in zijn keuken!)\nDaarnaast heb ik een workshop “pimp mijn lijst” gedaan bij Karolien. Naast dat het een bijzonder gezellige ochtend is geweest, was het een leerzame workshop en ben ik met een mooie lijst naar huis gegaan… nogmaals dank Karolien🙏😘',
    fotos: [['sprietje-zon-1', 'Schilderij van een bij op een gouden ondergrond, in een houten lijst']],
  },
  {
    naam: 'Kitty van Deventer',
    jaar: 2026,
    tekst: 'Meedenken en geweldig vakwerk, daardoor zijn mijn werken opgehaald door de lijst. Dank Carolien',
    fotos: [
      ['kitty-van-deventer-1', 'Portret van een moeder met kind in oranje tinten, in een donkerbruine houten lijst'],
      ['kitty-van-deventer-2', 'Tekening van een vogelkop met passe-partout, in een groene houten lijst'],
    ],
  },
  {
    naam: 'Mik Brokke',
    jaar: 2026,
    tekst:
      'Karolien heeft enkele diploma’s en getuigschriften voor mij ingelijst. Elke keer ben ik weer onder de indruk van haar vakmanschap, oog voor detail en de kwaliteit van het eindresultaat. Ze neemt echt de tijd om mee te denken over de juiste lijst en afwerking. Ben je op zoek naar iemand die met zorg en passie jouw herinneringen, diploma’s of kunstwerk inlijst? Dan kan ik De Lijsterij van harte aanbevelen!',
  },
  {
    naam: 'Silvia Vink-Heemskerk',
    jaar: 2026,
    tekst:
      'Ik ben zo blij met Karolien, zij maakt mijn schilderijen af. De kleuren, het thema alles komt helemaal tot zijn recht. Door met je in gesprek te gaan, te voelen wat er bij het verhaal hoort krijg je een prachtige lijst die echt op gevoel en met vakman(vrouw)schap gemaakt is. En dat voor een hele mooie redelijke prijs. Dank je wel Karolien, ik geniet er iedere dag van.',
  },
  {
    naam: 'Mirella van Elk',
    jaar: 2026,
    tekst: 'Erg tevreden, zo fijn geholpen met het kiezen van de lijst! En het resultaat is dan ook super!',
    fotos: [['mirella-van-elk-1', 'Portret van een vrouw met strohoed en sigaar, in een donkere lijst']],
  },
  {
    naam: 'MikeWoningArt',
    jaar: 2026,
    tekst:
      'Karolien is vakkundig, geduldig en als je er om vraagt helpt ze richting bepalen (wat ik af en toe heel goed kon gebruiken). Ik wil dat mijn werk professioneel (en met liefde) wordt ingelijst en daarom kies ik voor De Lijsterij.',
  },
  {
    naam: 'Lies Griek',
    jaar: 2026,
    tekst:
      'Bij Karolien een oude (en voor mij waardevolle) lijst op laten knappen. Prachtig resultaat. Daarna ook 2 zelfgemaakte schilderijen laten inlijsten. Samen met Karolien de juiste en mooiste lijst uitgezocht en voor een prima prijs zijn ze beide afgeleverd. Kortom: heel erg blij met z\'n professionele lijstenmaker bij ons in dorp. Erg tevreden.',
  },
  {
    naam: 'Yvonne Dobbe',
    jaar: 2026,
    tekst:
      'Verschillende schilderijen heb ik in laten lijsten bij De Lijsterij met super mooi resultaat! Karolien kan goed adviseren en heeft een ruim aanbod aan mogelijkheden.',
  },
  {
    naam: 'George Ninaber',
    jaar: 2026,
    tekst:
      'Zeer goede lijstenmaker, gedreven, zeer vakkundig, enthousiast en bovenal geïnteresseerd in de mens achter de klant. Een echte aanrader.',
  },
];

// Voor het scoreblok bovenaan. Alle reviews zijn 5 sterren; komt er ooit een
// lagere bij, pas dan ook het cijfer 5,0 in pagina() aan (en op de homepage).
const aantal = REVIEWS.length;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function versies() {
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = index.match(/main\.css\?v=([^"']+)/);
  const js = index.match(/main\.js\?v=([^"']+)/);
  return { css: css ? css[1] : '1', js: js ? js[1] : '1' };
}

async function maakWebversie(id) {
  const bron = path.join(ROOT, FOTO_MAP, `de-lijsterij-review-${id}.jpg`);
  if (!fs.existsSync(bron)) throw new Error(`Foto ontbreekt: ${bron}`);
  const doel = path.join(ROOT, WEB_MAP, `de-lijsterij-review-${id}-${WEB_BREEDTE}.webp`);
  fs.mkdirSync(path.dirname(doel), { recursive: true });
  if (!fs.existsSync(doel) || fs.statSync(doel).mtimeMs < fs.statSync(bron).mtimeMs) {
    await sharp(bron)
      .rotate()
      .resize({ width: WEB_BREEDTE, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(doel);
  }
  const { width, height } = await sharp(doel).metadata();
  return {
    origineel: `${FOTO_MAP}/de-lijsterij-review-${id}.jpg`,
    web: `${WEB_MAP}/de-lijsterij-review-${id}-${WEB_BREEDTE}.webp`,
    width,
    height,
  };
}

async function kaart(review) {
  const fotos = review.fotos || [];
  let fotoHtml = '';
  if (fotos.length) {
    const items = [];
    for (const [id, alt] of fotos) {
      const f = await maakWebversie(id);
      items.push(`            <a href="${f.origineel}" target="_blank" rel="noopener" aria-label="${esc(alt)} (foto in volle grootte)">
              <img src="${f.web}" alt="${esc(alt)}" loading="lazy" decoding="async" width="${f.width}" height="${f.height}" />
            </a>`);
    }
    const bijschrift = `${fotos.length === 1 ? 'Foto' : 'Foto’s'}: ${esc(review.naam)}, bij de Google-review`;
    fotoHtml = `
          <figure class="review-fotos review-fotos--${Math.min(fotos.length, 4)}">
            <div class="review-fotos-grid">
${items.join('\n')}
            </div>
            <figcaption>${bijschrift}</figcaption>
          </figure>`;
  }
  const taal = review.taal ? ` lang="${review.taal}"` : '';
  return `        <article class="review-card${fotos.length ? ' review-card--fotos' : ''}">${fotoHtml}
          <div class="stars" role="img" aria-label="5 van 5 sterren">★★★★★</div>
          <p class="review-text"${taal}>“${esc(review.tekst).replace(/\n/g, "<br />")}”</p>
          <div class="review-author"><strong>${esc(review.naam)}</strong> — Google-review, ${review.jaar}</div>
        </article>`;
}

function pagina(kaarten, v) {
  const titel = 'Reviews en foto’s van klanten | De Lijsterij';
  const omschrijving =
    'Lees wat klanten op Google over De Lijsterij in Voorhout schrijven, met de foto’s van hun ingelijste werk die zij er zelf bij plaatsten.';
  const ogFoto = `https://delijsterij.nl/${FOTO_MAP}/de-lijsterij-review-kitty-van-deventer-1.jpg`;
  return `<!doctype html>
<html lang="nl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="apple-touch-icon" sizes="180x180" href="favicon/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="favicon/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="favicon/favicon-16x16.png" />
    <link rel="shortcut icon" href="favicon/favicon.ico" />
    <!-- Google tag (gtag.js) -->
    <script async="" src="https://www.googletagmanager.com/gtag/js?id=G-C3B1YW6YL1"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());

      gtag('config', 'G-C3B1YW6YL1');
    </script>
    <!-- Deze pagina wordt opgebouwd door tools/bouw-reviews.mjs (npm run reviews). Pas daar de reviews aan, niet hier. -->
    <title>${titel}</title>
    <meta name="description" content="${esc(omschrijving)}" />
    <link rel="canonical" href="https://delijsterij.nl/reviews.html" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="nl_NL" />
    <meta property="og:url" content="https://delijsterij.nl/reviews.html" />
    <meta property="og:site_name" content="De Lijsterij" />
    <meta property="og:title" content="${titel}" />
    <meta property="og:description" content="${esc(omschrijving)}" />
    <meta property="og:image" content="${ogFoto}" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&amp;family=DM+Sans:wght@300;400;500&amp;display=swap" rel="stylesheet" />
    <link rel="preload" href="assets/css/main.css?v=${v.css}" as="style" onload="this.onload=null;this.rel='stylesheet'" />
    <noscript><link rel="stylesheet" href="assets/css/main.css?v=${v.css}" /></noscript>
  </head>
  <body class="page-reviews">
    <header class="site-header">
      <nav aria-label="Hoofdnavigatie">
        <a class="nav-logo" href="index.html" aria-label="Ga naar home">
          <img class="brand-mark brand-mark--nav" src="assets/images/algemeen/logo-de-lijsterij-transparent.png?v=20260402g" alt="" aria-hidden="true" decoding="async" width="1024" height="1024" />
          <span>De <em>Lijsterij</em></span>
        </a>
        <ul class="nav-links">
          <li><a href="index.html">Home</a></li>
          <li><a href="inlijsten.html">Inlijsten</a></li>
          <li><a href="portfolio.html">Portfolio</a></li>
          <li><a href="de-nieuwe-vermeer.html">De Nieuwe Vermeer</a></li>
          <li><a href="restauraties.html">Restauraties</a></li>
          <li><a href="workshop.html">Workshop</a></li>
          <li><a href="kunstenaars.html">Kunstenaars</a></li>
          <li><a href="exposities.html">Exposities</a></li>
          <li><a href="verhalen.html">Verhalen</a></li>
          <li><a href="over-ons.html">Over Karolien</a></li>
          <li><a href="index.html#contact" class="nav-cta">Vraag advies</a></li>
        </ul>
        <button class="nav-menu-toggle" type="button" aria-expanded="false" aria-label="Open menu">
          <span class="nav-menu-toggle-bars" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </nav>

      <section class="reviews-kop">
        <div>
          <p class="eyebrow">Reviews</p>
          <h1>Wat klanten <em>vertellen</em></h1>
        </div>
        <div class="reviews-kop-rechts">
          <div class="review-score review-score--rij">
            <p class="review-score-cijfer" aria-hidden="true">5,0</p>
            <div>
              <div class="stars" aria-hidden="true">★★★★★</div>
              <p class="review-score-uitleg">
                <span class="visually-hidden">Gemiddeld 5 van de 5 sterren, </span>uit ${aantal} Google-reviews
              </p>
            </div>
          </div>
          <p class="hero-sub">Alle reviews die klanten op Google over De Lijsterij schreven. Veel klanten plaatsten er een foto van hun ingelijste werk bij; die ziet u hier zoals zij hem maakten.</p>
        </div>
      </section>
    </header>

    <main>
      <section class="reviews-wand" aria-label="Google-reviews">
        <div class="reviews-kolommen">
${kaarten.join('\n')}
        </div>
      </section>

      <section class="reviews-slot">
        <p class="quote-text">Wilt u ook uw werk laten inlijsten?</p>
        <a href="index.html#contact" class="btn-primary">Plan een afspraak</a>
      </section>
    </main>

    <footer>
      <div class="footer-logo">
        <img class="brand-mark brand-mark--footer" src="assets/images/algemeen/logo-de-lijsterij.png?v=20260402g" alt="" aria-hidden="true" decoding="async" width="1024" height="1024" />
        <span>De <em>Lijsterij</em></span>
      </div>
      <div class="footer-mid">
        <div class="footer-copy">© 2026 De Lijsterij</div>
      </div>
      <div class="footer-links">
        <span>Design by Valknut</span>
        <a href="https://appifyxl.nl" target="_blank" rel="noopener">Powered by AppifyXL</a>
      </div>
    </footer>
    <script src="assets/js/main.js?v=${v.js}" defer=""></script>
  </body>
</html>
`;
}

const kaarten = [];
for (const review of REVIEWS) kaarten.push(await kaart(review));
fs.writeFileSync(path.join(ROOT, 'reviews.html'), pagina(kaarten, versies()));
const aantalFotos = REVIEWS.reduce((n, r) => n + (r.fotos ? r.fotos.length : 0), 0);
console.log(`reviews.html gebouwd: ${REVIEWS.length} reviews, ${aantalFotos} foto's.`);
