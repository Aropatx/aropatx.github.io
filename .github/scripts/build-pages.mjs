// Tworzy strony aplikacji (/<id>/index.html), stronę prywatności, mapę witryny
// oraz nagłówki do udostępniania linków. Źródłem jest index.html i apps.js.
// Uruchom po zmianie index.html lub apps.js: node .github/scripts/build-pages.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';

const SITE = 'https://aropatx.github.io';
const ctx = { window: {} };
vm.runInNewContext(readFileSync('apps.js', 'utf8'), ctx);
const apps = ctx.window.APPS;
const rel = existsSync('releases.json') ? JSON.parse(readFileSync('releases.json', 'utf8')).apps || {} : {};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const text = (app, o) => o.pl.split('{v}').join(rel[app.id]?.v || app.fallbackVersion);
const between = (html, name, value) => {
  const a = `<!-- ${name}:start -->`, b = `<!-- ${name}:end -->`;
  const i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < i) throw new Error(`Brak znaczników ${name} w index.html`);
  return html.slice(0, i + a.length) + value + html.slice(j);
};
const head = ({ title, desc, path, image, ld }) => `
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${SITE}${path}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="SAT">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:locale" content="pl_PL">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">${ld ? `
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
  `;

const template = readFileSync('index.html', 'utf8');
const page = (meta, body) => between(between(template, 'head', head(meta)), 'view', `<div class="prerender">${body}</div>`);
const names = apps.map((a) => a.name);
const home = 'SAT — aplikacje dla Windows';

writeFileSync('index.html', page({
  title: home, path: '/', image: '/og/home.jpg',
  desc: `Pobierz ${names.slice(0, -1).join(', ')} i ${names.at(-1)} na Windows. Każdą aplikację wypróbujesz najpierw w przeglądarce.`,
}, `<h1>SAT</h1>${apps.map((a) => `<h2><a href="/${a.id}/">${esc(a.name)}</a></h2><p>${esc(text(a, a.tagline))}</p>`).join('')}`));

for (const app of apps) {
  mkdirSync(app.id, { recursive: true });
  writeFileSync(`${app.id}/index.html`, page({
    title: `${app.name} — SAT`, path: `/${app.id}/`, desc: text(app, app.tagline),
    image: existsSync(`og/${app.id}.jpg`) ? `/og/${app.id}.jpg` : '/og/home.jpg',
    ld: {
      '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: app.name,
      operatingSystem: 'Windows', description: text(app, app.description), url: `${SITE}/${app.id}/`,
      image: `${SITE}/${app.icon}`, downloadUrl: `https://github.com/${app.repo}/releases/latest`,
    },
  }, `<h1>${esc(app.name)}</h1><p>${esc(text(app, app.description))}</p><p><a href="https://github.com/${esc(app.repo)}/releases/latest">Pobierz z GitHuba</a></p><ul>${app.features.map((f) => `<li>${esc(text(app, f.title))}: ${esc(text(app, f.text))}</li>`).join('')}</ul>`));
}

mkdirSync('privacy', { recursive: true });
writeFileSync('privacy/index.html', page({
  title: 'Prywatność — SAT', path: '/privacy/', image: '/og/home.jpg',
  desc: 'Jakie dane przetwarza strona SAT i serwisy, z których korzysta.',
}, '<h1>Prywatność</h1><p>Strona nie ma kont użytkowników, reklam ani narzędzi analitycznych.</p>'));

mkdirSync('android', { recursive: true });
writeFileSync('android/index.html', page({
  title: 'Gry i aplikacje na Androida — SAT', path: '/android/', image: '/og/android.jpg',
  desc: 'Gry i aplikacje SAT na Androida są w planach. Na razie możesz zagrać w minigrę w przeglądarce.',
}, '<h1>Gry i aplikacje na Androida</h1><p>Kiedyś tu będą. Nie ma jeszcze daty ani listy tytułów.</p><p><a href="/">Zobacz aplikacje na Windows</a></p>'));

writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...apps.map((a) => `/${a.id}/`), '/android/', '/privacy/'].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`Zapisano strony: ${apps.map((a) => a.id).join(', ')}, android, privacy`);
