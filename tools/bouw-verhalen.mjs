// Bouwt de rubriek "De (b)Lijsterij" uit de markdownbestanden in verhalen/.
//
// Gebruik (vanuit de projectmap):   node tools/bouw-verhalen.mjs
//
// Maakt of ververst:
//   - verhalen/<naam>.html      één pagina per verhaal
//   - verhalen.html             het overzicht
//   - index.html                het blok "Laatste verhaal" (tussen VERHALEN:START en VERHALEN:END)
//   - sitemap.xml               de regels tussen VERHALEN:START en VERHALEN:END
//
// Nieuw verhaal: zet <naam>.md in verhalen/ en de foto's in assets/images/verhalen/<naam>/,
// draai dit script en commit het resultaat. Zie verhalen/LEESMIJ.md voor de velden.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { marked } from 'marked';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://delijsterij.nl';
const STORY_DIR = path.join(ROOT, 'verhalen');
const IMAGE_DIR = path.join(ROOT, 'assets', 'images', 'verhalen');
const DEFAULT_AUTHOR = 'Karolien Kooiman';
const MONTHS = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december',
];

// Het menu staat ook uitgeschreven in de andere pagina's; houd deze lijst daarmee gelijk.
const MENU = [
  ['index.html', 'Home'],
  ['inlijsten.html', 'Inlijsten'],
  ['portfolio.html', 'Portfolio'],
  ['de-nieuwe-vermeer.html', 'De Nieuwe Vermeer'],
  ['restauraties.html', 'Restauraties'],
  ['workshop.html', 'Workshop'],
  ['kunstenaars.html', 'Kunstenaars'],
  ['exposities.html', 'Exposities'],
  ['verhalen.html', 'Verhalen'],
  ['over-ons.html', 'Over Karolien'],
];

const OVERVIEW = {
  eyebrow: 'Verhalen uit het atelier',
  intro:
    'Achter elke lijst zit een verhaal: over het werk, de maker en het ambacht. Karolien schrijft ze op. Elke paar weken komt er een nieuw verhaal bij.',
  description:
    'De (b)Lijsterij: verhalen van Karolien Kooiman uit het lijstenatelier in Voorhout, over het werk, de maker en het ambacht achter elke lijst.',
  quote: 'Dan ben je niet alleen een Lijsterij, maar ook een Blijsterij.',
  quoteAuthor: 'Anneke, de klant aan wie deze rubriek haar naam dankt',
};

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function fail(message) {
  console.error(`\nFOUT: ${message}\n`);
  process.exit(1);
}

function toDate(value, file) {
  const date = value instanceof Date ? value : new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) fail(`${file}: "datum" moet de vorm JJJJ-MM-DD hebben.`);
  return date;
}

const isoDate = (date) => date.toISOString().slice(0, 10);
const niceDate = (date) =>
  `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;

async function readImage(slug, fileName, alt, caption, sourceFile) {
  const file = path.join(IMAGE_DIR, slug, fileName);
  if (!fs.existsSync(file)) {
    fail(`${sourceFile}: foto "${fileName}" staat niet in assets/images/verhalen/${slug}/.`);
  }
  const info = await sharp(file).metadata();
  const rotated = (info.orientation || 1) >= 5;
  return {
    src: `assets/images/verhalen/${slug}/${fileName}`,
    width: rotated ? info.height : info.width,
    height: rotated ? info.width : info.height,
    alt: alt || '',
    caption: caption || '',
  };
}

async function loadStories() {
  const files = fs
    .readdirSync(STORY_DIR)
    .filter((name) => name.endsWith('.md') && name.toLowerCase() !== 'leesmij.md');
  const stories = [];
  for (const name of files) {
    const slug = name.replace(/\.md$/, '');
    const { data, content } = matter(fs.readFileSync(path.join(STORY_DIR, name), 'utf8'));
    for (const field of ['titel', 'datum', 'intro', 'foto']) {
      if (!data[field]) fail(`${name}: het veld "${field}" ontbreekt.`);
    }
    const date = toDate(data.datum, name);
    const photos = [];
    for (const photo of data.fotos || []) {
      photos.push(await readImage(slug, photo.bestand, photo.alt, photo.bijschrift, name));
    }
    stories.push({
      slug,
      url: `verhalen/${slug}.html`,
      title: String(data.titel),
      shortTitle: String(data.korte_titel || data.titel),
      author: String(data.auteur || DEFAULT_AUTHOR),
      date,
      intro: String(data.intro),
      image: await readImage(slug, data.foto, data.foto_alt, data.foto_bijschrift, name),
      sourceUrl: data.bron_url ? String(data.bron_url) : '',
      steps: Array.isArray(data.stappen) ? data.stappen : [],
      quote: data.quote && data.quote.tekst ? data.quote : null,
      photos,
      body: marked.parse(content, { breaks: true }).trim(),
    });
  }
  if (!stories.length) fail('Er staan geen verhalen (.md) in de map verhalen/.');
  // Nieuwste eerst; bij gelijke datum op naam, zodat de volgorde vast ligt.
  stories.sort((a, b) => b.date - a.date || a.slug.localeCompare(b.slug));
  return stories;
}

function assetVersions() {
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const other = fs.readFileSync(path.join(ROOT, 'exposities.html'), 'utf8');
  const css = index.match(/main\.css\?v=([^"']+)/);
  const js = other.match(/main\.js\?v=([^"']+)/);
  return { css: css ? css[1] : '1', js: js ? js[1] : '1' };
}

function head({ title, description, canonical, ogImage, ogType, prefix, versions, jsonLd }) {
  return `<!doctype html>
<html lang="nl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="apple-touch-icon" sizes="180x180" href="${prefix}favicon/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="${prefix}favicon/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="${prefix}favicon/favicon-16x16.png" />
    <link rel="shortcut icon" href="${prefix}favicon/favicon.ico" />
    <!-- Google tag (gtag.js) -->
    <script async="" src="https://www.googletagmanager.com/gtag/js?id=G-C3B1YW6YL1"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag() {
        dataLayer.push(arguments);
      }
      gtag('js', new Date());

      gtag('config', 'G-C3B1YW6YL1');
    </script>
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${esc(canonical)}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:locale" content="nl_NL" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:site_name" content="De Lijsterij" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${esc(ogImage)}" />
    <meta name="twitter:card" content="summary_large_image" />${
      jsonLd
        ? `
    <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)
  .replace(/</g, '\\u003c')
  .split('\n')
  .map((line) => `      ${line}`)
  .join('\n')}
    </script>`
        : ''
    }
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
    <link
      href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&amp;family=DM+Sans:wght@300;400;500&amp;display=swap"
      rel="stylesheet"
    />
    <link
      rel="preload"
      href="${prefix}assets/css/main.css?v=${versions.css}"
      as="style"
      onload="
        this.onload = null;
        this.rel = 'stylesheet';
      "
    />
    <noscript><link rel="stylesheet" href="${prefix}assets/css/main.css?v=${versions.css}" /></noscript>
  </head>`;
}

function nav(prefix) {
  const items = MENU.map(([href, label]) => {
    const current = href === 'verhalen.html' ? ' aria-current="page"' : '';
    return `          <li><a href="${prefix}${href}"${current}>${label}</a></li>`;
  }).join('\n');
  return `      <nav aria-label="Hoofdnavigatie">
        <a class="nav-logo" href="${prefix}index.html" aria-label="Ga naar home">
          <img
            class="brand-mark brand-mark--nav"
            src="${prefix}assets/images/algemeen/logo-de-lijsterij-transparent.png?v=20260402g"
            alt=""
            aria-hidden="true"
            decoding="async"
            width="1024"
            height="1024"
          />
          <span>De <em>Lijsterij</em></span>
        </a>
        <ul class="nav-links">
${items}
          <li><a href="${prefix}index.html#contact" class="nav-cta">Afspraak maken</a></li>
        </ul>
        <button class="nav-menu-toggle" type="button" aria-expanded="false" aria-label="Open menu">
          <span class="nav-menu-toggle-bars" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </nav>`;
}

function footer(prefix, versions) {
  return `    <footer>
      <div class="footer-logo">
        <img
          class="brand-mark brand-mark--footer"
          src="${prefix}assets/images/algemeen/logo-de-lijsterij.png?v=20260402g"
          alt=""
          aria-hidden="true"
          decoding="async"
          width="1024"
          height="1024"
        />
        <span>De <em>Lijsterij</em></span>
      </div>
      <div class="footer-mid">
        <div class="footer-copy">© ${new Date().getFullYear()} De Lijsterij</div>
      </div>
      <div class="footer-links">
        <span>Design by Valknut</span>
        <a href="https://appifyxl.nl" target="_blank" rel="noopener">Powered by AppifyXL</a>
      </div>
    </footer>
    <script src="${prefix}assets/js/main.js?v=${versions.js}" defer=""></script>
  </body>
</html>
`;
}

function img(image, prefix, { lazy = true, indent = '' } = {}) {
  return `${indent}<img
${indent}  src="${prefix}${image.src}"
${indent}  alt="${esc(image.alt)}"
${indent}  decoding="async"${lazy ? `\n${indent}  loading="lazy"` : ''}
${indent}  width="${image.width}"
${indent}  height="${image.height}"
${indent}/>`;
}

// Groot blok met het nieuwste verhaal: foto links, tekst rechts (overzicht en homepage).
function featured(story, prefix, headingTag, indent) {
  const href = `${prefix}${story.url}`;
  return `${indent}<article class="expo-card verhaal-uitgelicht">
${indent}  <a class="expo-card-image" href="${href}" tabindex="-1" aria-hidden="true">
${img({ ...story.image, alt: '' }, prefix, { indent: `${indent}    ` })}
${indent}  </a>
${indent}  <div class="expo-card-copy">
${indent}    <div class="section-eyebrow">Nieuwste verhaal · ${niceDate(story.date)}</div>
${indent}    <${headingTag} class="verhaal-titel"><a href="${href}">${esc(story.shortTitle)}</a></${headingTag}>
${indent}    <p>${esc(story.intro)}</p>
${indent}    <a class="verhaal-link" href="${href}" aria-label="Lees het verhaal: ${esc(story.shortTitle)}">Lees het verhaal</a>
${indent}  </div>
${indent}</article>`;
}

function card(story, prefix, indent) {
  const href = `${prefix}${story.url}`;
  return `${indent}<article class="verhaal-kaart">
${indent}  <a class="verhaal-kaart-foto" href="${href}" tabindex="-1" aria-hidden="true">
${img({ ...story.image, alt: '' }, prefix, { indent: `${indent}    ` })}
${indent}  </a>
${indent}  <div class="verhaal-kaart-tekst">
${indent}    <p class="verhaal-datum">${niceDate(story.date)}</p>
${indent}    <h3><a href="${href}">${esc(story.shortTitle)}</a></h3>
${indent}    <p>${esc(story.intro)}</p>
${indent}    <a class="verhaal-link" href="${href}" aria-label="Lees verder: ${esc(story.shortTitle)}">Lees verder</a>
${indent}  </div>
${indent}</article>`;
}

function overviewPage(stories, versions) {
  const [latest, ...older] = stories;
  const olderBlock = older.length
    ? `
      <section class="verhalen-eerder" aria-labelledby="eerder-verschenen">
        <h2 id="eerder-verschenen">Eerder verschenen</h2>
        <div class="verhalen-grid">
${older.map((story) => card(story, '', '          ')).join('\n')}
        </div>
      </section>
`
    : '';
  return `${head({
    title: 'De (b)Lijsterij — verhalen uit het atelier | De Lijsterij Voorhout',
    description: OVERVIEW.description,
    canonical: `${SITE}/verhalen.html`,
    ogImage: `${SITE}/${latest.image.src}`,
    ogType: 'website',
    prefix: '',
    versions,
  })}
  <body class="page-verhalen">
    <!-- Deze pagina wordt opgebouwd door tools/bouw-verhalen.mjs. Wijzig de bestanden in verhalen/. -->
    <header class="site-header">
${nav('')}

      <section class="verhalen-kop">
        <div>
          <p class="eyebrow">${OVERVIEW.eyebrow}</p>
          <h1>De <em>(b)Lijsterij</em></h1>
        </div>
        <p class="hero-sub">${esc(OVERVIEW.intro)}</p>
      </section>
    </header>

    <main>
      <section class="verhalen-nieuwste" aria-label="Nieuwste verhaal">
${featured(latest, '', 'h2', '        ')}
      </section>
${olderBlock}
      <section class="verhalen-slot">
        <blockquote>
          <p class="quote-text">“${esc(OVERVIEW.quote)}”</p>
          <p class="quote-author">${esc(OVERVIEW.quoteAuthor)}</p>
        </blockquote>
        <a href="index.html#contact" class="btn-primary">Plan een afspraak</a>
      </section>
    </main>

${footer('', versions)}`;
}

function storyPage(story, older, newer, versions) {
  const prefix = '../';
  const canonical = `${SITE}/${story.url}`;
  const indentBody = story.body
    .split('\n')
    .map((line) => `          ${line}`)
    .join('\n');

  const caption = story.image.caption
    ? `\n          <figcaption>${esc(story.image.caption)}</figcaption>`
    : '';

  const photos = story.photos.length
    ? `
        <div class="verhaal-fotos">
${story.photos
  .map(
    (photo) => `          <figure style="--verhouding: ${(photo.width / photo.height).toFixed(3)}">
            <a href="${prefix}${photo.src}" target="_blank" rel="noopener" aria-label="Bekijk de foto groot">
${img(photo, prefix, { indent: '              ' })}
            </a>${photo.caption ? `\n            <figcaption>${esc(photo.caption)}</figcaption>` : ''}
          </figure>`
  )
  .join('\n')}
        </div>
`
    : '';

  const steps = story.steps.length
    ? `
        <section class="verhaal-stappen" aria-labelledby="zo-ontstond">
          <h2 id="zo-ontstond">Zo ontstond deze lijst</h2>
          <ol>
${story.steps
  .map(
    (step) => `            <li>
              <strong>${esc(step.titel)}</strong>${step.tekst ? `\n              <p>${esc(step.tekst)}</p>` : ''}
            </li>`
  )
  .join('\n')}
          </ol>
        </section>
`
    : '';

  const quote = story.quote
    ? `
        <blockquote class="quote-block verhaal-quote">
          <p class="quote-text">“${esc(story.quote.tekst)}”</p>${
            story.quote.naam ? `\n          <p class="quote-author"><strong>${esc(story.quote.naam)}</strong></p>` : ''
          }
        </blockquote>
`
    : '';

  const source = story.sourceUrl
    ? `
        <p class="verhaal-bron">
          Dit verhaal verscheen eerder op
          <a href="${esc(story.sourceUrl)}" target="_blank" rel="noopener">Blik op Lisse</a>.
        </p>
`
    : '';

  const neighbour = (other, label, className) =>
    other
      ? `          <a class="${className}" href="${other.slug}.html">
            <span class="verhaal-datum">${label}</span>
            <span class="verhaal-nav-titel">${esc(other.shortTitle)}</span>
          </a>`
      : `          <span class="${className}" aria-hidden="true"></span>`;

  const more =
    older || newer
      ? `
      <section class="verhaal-meer" aria-label="Meer verhalen">
        <div class="verhaal-nav">
${neighbour(older, 'Vorig verhaal', 'verhaal-nav-vorig')}
${neighbour(newer, 'Volgend verhaal', 'verhaal-nav-volgend')}
        </div>
      </section>
`
      : '';

  return `${head({
    title: `${story.shortTitle} | De (b)Lijsterij — De Lijsterij Voorhout`,
    description: story.intro,
    canonical,
    ogImage: `${SITE}/${story.image.src}`,
    ogType: 'article',
    prefix,
    versions,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: story.title,
      datePublished: isoDate(story.date),
      author: { '@type': 'Person', name: story.author },
      publisher: { '@id': `${SITE}/#business` },
      image: `${SITE}/${story.image.src}`,
      mainEntityOfPage: canonical,
    },
  })}
  <body class="page-verhaal">
    <!-- Deze pagina wordt opgebouwd door tools/bouw-verhalen.mjs uit verhalen/${story.slug}.md. -->
    <header class="site-header">
${nav(prefix)}
    </header>

    <main>
      <article class="verhaal">
        <header class="verhaal-kop">
          <a class="verhaal-terug" href="${prefix}verhalen.html">← Alle verhalen</a>
          <h1>${esc(story.title)}</h1>
          <p class="verhaal-meta">
            ${esc(story.author)} · <time datetime="${isoDate(story.date)}">${niceDate(story.date)}</time>
          </p>
        </header>

        <figure class="verhaal-foto">
${img(story.image, prefix, { lazy: false, indent: '          ' })}${caption}
        </figure>

        <div class="verhaal-tekst">
${indentBody}
        </div>
${photos}${steps}${quote}${source}      </article>

      <section class="cta-panel-wrap">
        <div class="cta-panel cta-panel--dark">
          <div>
            <div class="section-eyebrow">Op afspraak in Voorhout</div>
            <h2>Ook iets dat een mooie plek <em>verdient</em>?</h2>
            <p>
              Kom gerust langs in het atelier. Ik werk op afspraak, zodat ik alle tijd voor u heb.
            </p>
          </div>
          <div class="btn-row">
            <a href="${prefix}index.html#contact" class="btn-primary">Plan een afspraak</a>
          </div>
        </div>
      </section>
${more}    </main>

${footer(prefix, versions)}`;
}

function homeBlock(story) {
  return `<!-- VERHALEN:START — automatisch opgebouwd door tools/bouw-verhalen.mjs; niet met de hand wijzigen -->
      <section class="verhalen-home" id="verhalen">
        <div class="section-header">
          <div class="section-eyebrow">De (b)Lijsterij</div>
          <h2>Laatste <em>verhaal</em></h2>
        </div>
${featured(story, '', 'h3', '        ')}
        <div class="section-actions">
          <a href="verhalen.html" class="btn-outline">Alle verhalen</a>
        </div>
      </section>
      <!-- VERHALEN:END -->`;
}

function replaceBetween(text, startPattern, endPattern, replacement, file) {
  const start = text.search(startPattern);
  const endMatch = text.match(endPattern);
  if (start < 0 || !endMatch) {
    fail(`${file}: de markeringen VERHALEN:START en VERHALEN:END ontbreken.`);
  }
  const end = text.indexOf(endMatch[0]) + endMatch[0].length;
  return text.slice(0, start) + replacement + text.slice(end);
}

function write(relative, content) {
  const file = path.join(ROOT, relative);
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (before === content) return;
  fs.writeFileSync(file, content, 'utf8');
  console.log(`  ${before === null ? 'nieuw   ' : 'gewijzigd'}  ${relative}`);
}

const stories = await loadStories();
const versions = assetVersions();

console.log(`${stories.length} verhalen gevonden (nieuwste eerst):`);
stories.forEach((story) => console.log(`  ${isoDate(story.date)}  ${story.shortTitle}`));
console.log('');

stories.forEach((story, i) => {
  write(story.url, storyPage(story, stories[i + 1] || null, stories[i - 1] || null, versions));
});

// Pagina's van verhalen die zijn weggehaald, ruimen we op.
fs.readdirSync(STORY_DIR)
  .filter((name) => name.endsWith('.html'))
  .filter((name) => !stories.some((story) => `${story.slug}.html` === name))
  .forEach((name) => {
    fs.unlinkSync(path.join(STORY_DIR, name));
    console.log(`  verwijderd  verhalen/${name}`);
  });

write('verhalen.html', overviewPage(stories, versions));

const indexFile = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
write(
  'index.html',
  replaceBetween(
    indexFile,
    /<!-- VERHALEN:START[^>]*-->/,
    /<!-- VERHALEN:END -->/,
    homeBlock(stories[0]),
    'index.html'
  )
);

const sitemapEntries = [
  `  <url>\n    <loc>${SITE}/verhalen.html</loc>\n    <lastmod>${isoDate(stories[0].date)}</lastmod>\n  </url>`,
  ...stories.map(
    (story) =>
      `  <url>\n    <loc>${SITE}/${story.url}</loc>\n    <lastmod>${isoDate(story.date)}</lastmod>\n  </url>`
  ),
].join('\n');
const sitemapFile = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
write(
  'sitemap.xml',
  replaceBetween(
    sitemapFile,
    /<!-- VERHALEN:START -->/,
    /<!-- VERHALEN:END -->/,
    `<!-- VERHALEN:START -->\n${sitemapEntries}\n  <!-- VERHALEN:END -->`,
    'sitemap.xml'
  )
);

console.log('\nKlaar.');
