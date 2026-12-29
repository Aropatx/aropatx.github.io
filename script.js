/* =========================================================
   SAT — biblioteka aplikacji
   Dane aplikacji są w apps.js. Ten plik tylko je wyświetla.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sel = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : s);
  const ic = (name, cls = '') => `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${esc(name)}"/></svg>`;

  const APPS = Array.isArray(window.APPS) ? window.APPS : [];
  const byId = (id) => APPS.find((a) => a.id === id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- UI strings ---------------- */
  const UI = {
    pl: {
      title: 'SAT — aplikacje dla Windows',
      desc: 'Pobierz Xylos, Downloader Studio, Replay i AutoClicker na Windows ze strony SAT.',
      skip: 'Przejdź do treści',
      library: 'Biblioteka',
      allApps: 'Wszystkie aplikacje',
      coffee: 'Kup mi kawę',
      coffeeShort: 'Kawa',
      coffeeSub: 'Wesprzyj nowe wersje',
      appsLabel: 'Aplikacje',
      appsNav: 'Aplikacje',
      search: 'Szukaj',
      homeSub: 'Lekkie aplikacje na Windows 10 i 11.',
      homeActs: 'Kliknij słowo, a zrobi to, co jego aplikacja.',
      homeTry: 'Wypróbuj je w przeglądarce',
      updates: 'Ostatnie aktualizacje',
      android: 'Na Androida',
      androidMore: 'Zajrzyj i zagraj w minigrę',
      osAndroid: 'Ta aplikacja działa na Windows. Gry i aplikacje na Androida są dopiero w planach.',
      showApp: 'Pokaż {app}',
      noResults: 'Brak aplikacji pasujących do wyszukiwania.',
      noResultsFor: 'Nic nie pasuje do „{q}”.',
      noResultsHint: 'Spróbuj innej nazwy albo wyczyść wyszukiwanie.',
      results: 'Wyniki wyszukiwania',
      featuredAria: 'Podgląd aplikacji',
      prev: 'Poprzednia',
      next: 'Następna',
      newBadge: 'Nowa wersja',
      newApp: 'Nowość',
      earlyAccess: 'Wczesny dostęp',
      earlyBeta: 'Wczesna beta',
      download: 'Pobierz',
      downloadApp: 'Pobierz {app}',
      releases: 'Zobacz wydanie',
      releasesApp: 'Zobacz wydanie {app} na GitHubie',
      installer: 'Instalator',
      details: 'Szczegóły',
      back: 'Biblioteka',
      breadcrumbs: 'Ścieżka nawigacji',
      version: 'Wersja',
      size: 'Rozmiar',
      released: 'Wydano',
      system: 'System',
      about: 'Opis',
      features: 'Funkcje',
      others: 'Inne aplikacje',
      releaseNotes: 'Informacje o wydaniu',
      whatsNew: 'Co nowego w wersji {v}',
      notesMore: 'Pełne informacje o wydaniu',
      older: 'Wcześniejsze wersje',
      olderLoading: 'Wczytuję…',
      olderError: 'Nie udało się wczytać wcześniejszych wersji. Zamknij i otwórz tę listę, żeby spróbować ponownie.',
      notFound: 'Nie znaleziono aplikacji.',
      notFoundHint: 'Ta aplikacja nie istnieje albo została przeniesiona.',
      disclaimer: 'SAT to niezależny projekt. Nie jest powiązany z firmami Google, Microsoft, Valve, Epic Games ani GOG i nie jest przez nie wspierany. Android i YouTube są znakami towarowymi Google LLC. Pozostałe znaki należą do ich właścicieli.',
      privacy: 'Prywatność',
      privacyIntro: 'SAT to katalog aplikacji prowadzony przez Aropatx. Strona nie ma kont użytkowników, reklam ani narzędzi analitycznych.',
      privacyHosting: 'Hosting i informacje o wydaniach',
      privacyHostingText: 'GitHub Pages zapisuje adres IP odwiedzających w celach bezpieczeństwa. Przeglądarka łączy się też z GitHubem, żeby pobrać informacje o aktualnych wydaniach. Przycisk pobierania prowadzi do instalatora w GitHub Releases. Szczegóły dotyczące danych przetwarzanych przez GitHub i Twoich praw opisuje jego polityka prywatności.',
      privacyGithubLink: 'Polityka prywatności GitHuba',
      privacySettings: 'Język strony',
      privacySettingsText: 'Strona domyślnie używa języka przeglądarki. Wybranie PL lub EN zapisuje ten wybór w adresie strony.',
      privacyReplay: 'Powtórka ruchów kursora',
      privacyReplayText: 'Słowo „Nagrywaj” na stronie głównej odtwarza ostatnie 10 sekund ruchów kursora lub palca na tej stronie. Te dane są tylko w pamięci otwartej karty. Nie są zapisywane ani nigdzie wysyłane.',
      privacySupport: 'Wsparcie przez Buy Me a Coffee',
      privacySupportText: 'Przycisk „Kup mi kawę” otwiera zewnętrzny serwis Buy Me a Coffee. Przy wpłacie serwis może udostępnić twórcy nazwę, adres e-mail, wiadomość oraz kwotę i datę wpłaty.',
      privacySupportLink: 'Polityka prywatności Buy Me a Coffee',
      privacyContact: 'Kontakt',
      privacyContactText: 'W sprawach danych przetwarzanych przez GitHub skorzystaj z jego formularza dotyczącego prywatności.',
      privacyGithubContactLink: 'Formularz GitHub Privacy',
      close: 'Zamknij',
      mdTitle: 'Pobieranie {app}',
      mdSub: 'Instalator dla Windows 10 i 11',
      md1: 'Znajdź plik <code>{file}</code> w folderze Pobrane.',
      md2: 'Sprawdź, czy plik pochodzi z wydania SAT na GitHubie. Jeśli pojawi się ostrzeżenie SmartScreen, zweryfikuj nazwę pliku i jego źródło przed uruchomieniem.',
      md3: 'Otwórz zweryfikowany plik i postępuj zgodnie z instrukcjami instalatora.',
      mdRetryTxt: 'Pobieranie nie rozpoczęło się?',
      mdRetry: 'Pobierz ponownie',
      copied: 'Link skopiowany',
      copyFailed: 'Nie udało się skopiować. Skopiuj adres z paska przeglądarki.',
      copy: 'Kopiuj link',
      os: 'Korzystasz z systemu {os}. Skopiuj link, aby otworzyć go na komputerze z Windows.',
    },
    en: {
      title: 'SAT — apps for Windows',
      desc: 'Download Xylos, Downloader Studio, Replay and AutoClicker for Windows from SAT.',
      skip: 'Skip to content',
      library: 'Library',
      allApps: 'All apps',
      coffee: 'Buy me a coffee',
      coffeeShort: 'Coffee',
      coffeeSub: 'Support new releases',
      appsLabel: 'Apps',
      appsNav: 'Apps',
      search: 'Search',
      homeSub: 'Lightweight apps for Windows 10 and 11.',
      homeActs: 'Click a word and it does what its app does.',
      homeTry: 'Try them in your browser',
      updates: 'Latest updates',
      android: 'For Android',
      androidMore: 'Take a look and play a mini game',
      osAndroid: 'This app runs on Windows. Games and apps for Android are still being planned.',
      showApp: 'Show {app}',
      noResults: 'No apps match your search.',
      noResultsFor: 'Nothing matches “{q}”.',
      noResultsHint: 'Try another name or clear the search.',
      results: 'Search results',
      featuredAria: 'App preview',
      prev: 'Previous',
      next: 'Next',
      newBadge: 'New version',
      newApp: 'New',
      earlyAccess: 'Early access',
      earlyBeta: 'Early beta',
      download: 'Download',
      downloadApp: 'Download {app}',
      releases: 'View release',
      releasesApp: 'View {app} release on GitHub',
      installer: 'Installer',
      details: 'Details',
      back: 'Library',
      breadcrumbs: 'Breadcrumb',
      version: 'Version',
      size: 'Size',
      released: 'Released',
      system: 'System',
      about: 'About',
      features: 'Features',
      others: 'More apps',
      releaseNotes: 'Release notes',
      whatsNew: "What's new in {v}",
      notesMore: 'Full release notes',
      older: 'Earlier versions',
      olderLoading: 'Loading…',
      olderError: 'Earlier versions could not be loaded. Close and reopen this list to try again.',
      notFound: 'App not found.',
      notFoundHint: "This app doesn't exist or has moved.",
      disclaimer: 'SAT is an independent project. It is not affiliated with or endorsed by Google, Microsoft, Valve, Epic Games or GOG. Android and YouTube are trademarks of Google LLC. Other trademarks belong to their respective owners.',
      privacy: 'Privacy',
      privacyIntro: 'SAT is an app catalog maintained by Aropatx. The site has no user accounts, ads, or analytics tools.',
      privacyHosting: 'Hosting and release information',
      privacyHostingText: 'GitHub Pages logs visitors’ IP addresses for security purposes. Your browser also requests current release information from GitHub. Download buttons lead to installers published on GitHub Releases. See GitHub’s privacy statement for how GitHub handles data and how to exercise your rights.',
      privacyGithubLink: 'GitHub Privacy Statement',
      privacySettings: 'Site language',
      privacySettingsText: 'The site starts in your browser’s preferred language. Choosing PL or EN keeps the selection in the page address.',
      privacyReplay: 'Cursor replay',
      privacyReplayText: 'The word “Record” on the home page plays back the last 10 seconds of your cursor or finger movement on this site. This data stays in the memory of the open tab. It is not saved or sent anywhere.',
      privacySupport: 'Support through Buy Me a Coffee',
      privacySupportText: 'The “Buy me a coffee” link opens the external Buy Me a Coffee website. For a contribution, the service may share your name, email address, message, and the amount and date of the contribution with the creator.',
      privacySupportLink: 'Buy Me a Coffee Privacy Policy',
      privacyContact: 'Contact',
      privacyContactText: 'For questions about data handled by GitHub, use its privacy contact form.',
      privacyGithubContactLink: 'GitHub privacy contact form',
      close: 'Close',
      mdTitle: 'Downloading {app}',
      mdSub: 'Installer for Windows 10 and 11',
      md1: 'Find <code>{file}</code> in your Downloads folder.',
      md2: 'Check that the file came from a SAT release on GitHub. If SmartScreen displays a warning, verify the filename and its source before running it.',
      md3: 'Open the verified file and follow the installer instructions.',
      mdRetryTxt: "Download didn't start?",
      mdRetry: 'Download again',
      copied: 'Link copied',
      copyFailed: 'Could not copy. Copy the address from your browser’s address bar.',
      copy: 'Copy link',
      os: "You're on {os}. Copy this link to open it on a Windows PC.",
    },
  };

  let lang = 'pl';
  const t = (k) => UI[lang][k];
  const tx = (obj) => (obj && typeof obj === 'object') ? (obj[lang] || obj.pl || obj.en || '') : (obj || '');
  // Tekst aplikacji z miejscem na wersję: {v} -> aktualna wersja (bez "v"). Wersja odświeża się po pobraniu wydania.
  const vnum = (app) => ((rel[app.id] && rel[app.id].v) || app.fallbackVersion || '');
  const vplain = (app, obj) => tx(obj).split('{v}').join(vnum(app));
  const vhtml = (app, obj) => esc(tx(obj)).split('{v}').join(`<span data-vnum="${esc(app.id)}">${esc(vnum(app))}</span>`);

  function detectLang() {
    const selected = new URLSearchParams(location.search).get('lang');
    if (selected === 'pl' || selected === 'en') return selected;
    const list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (const l of list) {
      const code = String(l || '').toLowerCase().slice(0, 2);
      if (code === 'pl') return 'pl';
      if (code === 'en') return 'en';
    }
    return 'en';
  }

  function applyStaticText() {
    document.documentElement.lang = lang;
    $$('[data-ui]').forEach((el) => { el.textContent = t(el.dataset.ui); });
    $$('[data-ui-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.uiAria)));
    $$('[data-ui-placeholder]').forEach((el) => el.setAttribute('placeholder', t(el.dataset.uiPlaceholder)));
    const md = $('meta[name="description"]');
    if (md) md.setAttribute('content', t('desc'));
    $$('.lang__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $('.lang').dataset.active = lang;
  }

  function setLang(next) {
    if (next === lang) return;
    const url = new URL(location.href);
    url.searchParams.set('lang', next);
    history.replaceState(history.state, '', url);
    lang = next;
    applyStaticText();
    render();
  }
  $$('.lang__btn').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------------- Release data (GitHub API) ---------------- */
  const rel = {};
  const relState = {};
  // Rozwiązujemy parę tag + plik. Nigdy nie zgadujemy nazwy pliku w /latest/download.
  const repoUrl = (app) => `https://github.com/${app.repo}`;
  function releaseTag(app, data) {
    const prefix = `${repoUrl(app)}/releases/tag/`;
    const url = data && typeof data.url === 'string' ? data.url : '';
    if (!url.toLowerCase().startsWith(prefix.toLowerCase())) return null;
    const raw = url.slice(prefix.length);
    if (!raw || /[?#]/.test(raw)) return null;
    try {
      const tag = decodeURIComponent(raw);
      return tag && !/[\\\x00-\x20\x7f]/.test(tag) && !tag.split('/').some((p) => !p || p === '.' || p === '..') ? tag : null;
    } catch (e) { return null; }
  }
  const expectedAsset = (app, v) => {
    const template = String(app.asset || '');
    return template.includes('{v}') && !v ? '' : template.split('{v}').join(v || '');
  };
  function downloadTarget(app, data = rel[app.id]) {
    const tag = releaseTag(app, data);
    const base = repoUrl(app) + '/releases';
    const page = tag ? `${base}/tag/${encodeURIComponent(tag)}` : `${base}/latest`;
    const expected = tag && cleanVersion(tag) === data?.v ? expectedAsset(app, data.v) : '';
    const file = data && typeof data.file === 'string' ? data.file : '';
    return tag && expected && expected.toLowerCase() === file.toLowerCase()
      ? { href: `${base}/download/${encodeURIComponent(tag)}/${encodeURIComponent(file)}`, file }
      : { href: page, file: null };
  }
  const downloadUrl = (app) => downloadTarget(app).href;
  const downloadLabel = (app) => t(downloadTarget(app).file ? 'download' : 'releases');
  const downloadAria = (app) => t(downloadTarget(app).file ? 'downloadApp' : 'releasesApp').replace('{app}', app.name);
  function decorateDownload(el, app) {
    const target = downloadTarget(app);
    const direct = Boolean(target.file);
    el.href = target.href;
    el.dataset.directDownload = String(direct);
    el.title = downloadAria(app);
    if (el.classList.contains('tile__dl')) el.setAttribute('aria-label', downloadAria(app));
    const label = el.querySelector('[data-dl-label]');
    if (label) label.textContent = downloadLabel(app);
    const icon = el.querySelector('.ic-dl use');
    if (icon) icon.setAttribute('href', direct ? '#i-download' : '#i-external');
    const installer = el.querySelector('[data-dl-installer]');
    const release = el.querySelector('[data-dl-release]');
    if (installer) installer.hidden = !direct;
    if (release) release.hidden = direct;
  }
  const fmtSize = (b) => new Intl.NumberFormat(lang === 'pl' ? 'pl-PL' : 'en-US', { maximumFractionDigits: 1 }).format(b / 1048576) + ' MB';
  const fmtDate = (iso) => {
    try { return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)); } catch (e) { return '—'; }
  };
  const version = (app) => 'v' + ((rel[app.id] && rel[app.id].v) || app.fallbackVersion || '—');
  const FRESH_DAYS = 21;
  const isFresh = (app) => {
    const d = rel[app.id];
    if (!d || !d.date) return false;
    const age = Date.now() - new Date(d.date).getTime();
    return age >= 0 && age < FRESH_DAYS * 864e5;
  };

  /* Informacje o wydaniu z GitHuba: bezpieczny, uproszczony Markdown. */
  function mdInline(str) {
    let h = esc(str);
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>');
    h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, txt, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${txt}</a>`);
    return h;
  }
  // Gdy opis ma sekcje „## Polski” i „## English”, pokaż tylko tę w języku strony.
  function pickLang(src) {
    const text = String(src || '').replace(/^\uFEFF/, '');
    const re = /^#{1,6}\s*(polski|polish|po polsku|english|angielski|in english)\s*$/gim;
    const marks = [];
    let m;
    while ((m = re.exec(text))) marks.push({ at: m.index, end: re.lastIndex, pl: /pol/i.test(m[1]) });
    if (marks.length < 2) return text;
    const want = lang === 'pl';
    const i = marks.findIndex((x) => x.pl === want);
    if (i < 0) return text;
    return text.slice(0, marks[0].at) + text.slice(marks[i].end, i + 1 < marks.length ? marks[i + 1].at : undefined);
  }
  // Linijki o instalacji z opisu wydania („pobierz plik poniżej”) nie mają sensu obok przycisku pobierania.
  const INSTALL_LINE = /^(\[(Pobierz|Download) [^\]]*\]\([^)]*-Setup\.exe\)|\*\*(Instalacja|Installation):\*\*.*|[-*] (Kliknij \*\*Zaktualizuj|Select \*\*Update|Aby zaktualizować aplikację).*)$/i;
  function mdLite(src) {
    const lines = pickLang(src).replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
    let out = '', list = null, para = [];
    const flushP = () => { if (para.length) { out += `<p>${mdInline(para.join(' '))}</p>`; para = []; } };
    const flushL = () => { if (list) { out += `</${list}>`; list = null; } };
    let n = 0;
    for (const raw of lines) {
      if (n > 60) break;
      const line = raw.trim();
      let m;
      if (!line) { flushP(); flushL(); continue; }
      if (INSTALL_LINE.test(line)) continue;
      n++;
      if ((m = line.match(/^#{1,6}\s+(.*)$/))) { flushP(); flushL(); out += `<h4>${mdInline(m[1].replace(/#+$/, ''))}</h4>`; continue; }
      if ((m = line.match(/^[-*+]\s+(.*)$/)) || (m = line.match(/^\d+[.)]\s+(.*)$/))) {
        flushP();
        const kind = /^\d/.test(line) ? 'ol' : 'ul';
        if (list !== kind) { flushL(); out += `<${kind}>`; list = kind; }
        out += `<li>${mdInline(m[1].replace(/^\[[ xX]\]\s*/, ''))}</li>`;
        continue;
      }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line) || /^!\[/.test(line) || /^<\/?[a-z]/i.test(line)) continue;
      flushL();
      para.push(line.replace(/^>\s?/, ''));
    }
    flushP(); flushL();
    return out;
  }

  function fillMeta() {
    $$('[data-updates]').forEach((el) => {
      const rows = updatesRows();
      const ol = el.querySelector('.upds');
      if (ol.dataset.src !== rows) { ol.dataset.src = rows; ol.innerHTML = rows; }
      el.hidden = !rows;
    });
    for (const app of APPS) {
      const d = rel[app.id] || {};
      const pending = relState[app.id] === 'loading';
      const id = sel(app.id);
      $$(`[data-ver="${id}"]`).forEach((el) => { el.textContent = version(app); });
      $$(`[data-vnum="${id}"]`).forEach((el) => { el.textContent = vnum(app); });
      // Rozmiar instalatora w cyfrach: jedna to 0,1 MB.
      $$(`[data-bits="${id}"]`).forEach((el) => {
        const n = d.size ? Math.max(1, Math.round(d.size / 104857.6)) : 0;
        if (el.textContent.length !== n) el.textContent = Array.from({ length: n }, (_, i) => (Math.abs(Math.sin(i * 12.9898 + n) * 43758.5453) % 1 > 0.5 ? 1 : 0)).join('');
      });
      $$(`[data-size="${id}"]`).forEach((el) => {
        el.classList.toggle('sk', pending && !d.size);
        el.textContent = d.size ? fmtSize(d.size) : (pending ? '' : '—');
      });
      $$(`[data-date="${id}"]`).forEach((el) => {
        el.classList.toggle('sk', pending && !d.date);
        el.textContent = d.date ? fmtDate(d.date) : (pending ? '' : '—');
        if (d.date) el.setAttribute('datetime', d.date);
      });
      $$(`[data-new="${id}"]`).forEach((el) => { el.hidden = !isFresh(app); });
      $$(`[data-source="${id}"]`).forEach((el) => { el.href = sourceUrl(app); });
      $$(`[data-notes="${id}"]`).forEach((el) => { if (d.url) el.href = d.url; });
      $$(`[data-whatsnew="${id}"]`).forEach((el) => {
        const html = d.notes ? mdLite(d.notes) : '';
        el.hidden = !html;
        if (!html) return;
        el.querySelector('.whatsnew__title').textContent = t('whatsNew').replace('{v}', version(app));
        const body = el.querySelector('.whatsnew__body');
        if (body.dataset.src !== d.notes) { body.dataset.src = d.notes; body.innerHTML = html; }
        const more = el.querySelector('.whatsnew__more');
        if (d.url) more.href = d.url;
      });
      if (app.repo) $$(`[data-download="${id}"]`).forEach((el) => decorateDownload(el, app));
    }
  }

  // Wcześniejsze wersje: history.json wczytuje się dopiero po otwarciu listy.
  let historyPromise = null;
  const loadHistory = () => historyPromise || (historyPromise = fetch('/history.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch((e) => { historyPromise = null; throw e; }));
  document.addEventListener('toggle', async (e) => {
    const box = e.target;
    if (!box.matches || !box.matches('details[data-older]') || !box.open || box.dataset.ready) return;
    const id = box.dataset.older, list = box.querySelector('.older__list');
    list.innerHTML = `<p>${esc(t('olderLoading'))}</p>`;
    try {
      const all = (await loadHistory()).apps[id] || [];
      const now = vnum(byId(id));
      list.innerHTML = all.filter((r) => r.v !== now).map((r) => `<article><header><h3>${esc(r.v)}</h3><time datetime="${esc(r.date)}">${esc(fmtDate(r.date))}</time></header><div class="notes">${mdLite(r.notes)}</div></article>`).join('');
      box.dataset.ready = '1';
    } catch (err) {
      list.innerHTML = `<p>${esc(t('olderError'))}</p>`;
    }
  }, true);

  // Wersja z tagu: "v2.5.2", "2.5.2", "Replay-v2.5.2" -> "2.5.2".
  const cleanVersion = (tag) => {
    const str = String(tag || '').trim();
    const m = str.match(/\d+(?:\.\d+)+[0-9A-Za-z.+-]*/);
    return m ? m[0] : (str.replace(/^v/i, '') || null);
  };

  // Kopia z tej samej domeny jest szybka; GitHub API potwierdza najnowsze wydanie równolegle.
  const SNAPSHOT_URLS = [
    '/releases.json',
    'https://raw.githubusercontent.com/Aropatx/aropatx.github.io/main/releases.json',
  ];
  let snapshotPromise = null;
  const loadSnapshot = () => snapshotPromise || (snapshotPromise = (async () => {
    for (const url of SNAPSHOT_URLS) {
      try {
        const res = await fetch(url, { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer' });
        if (!res.ok) continue;
        const j = await res.json();
        if (j && j.apps) return j.apps;
      } catch (e) { /* następne źródło */ }
    }
    return {};
  })());

  // Tylko oczekiwany instalator, z rozwiniętą wersją. Przy zmianie nazwy prowadź do strony wydania.
  const pickAsset = (assets, name) => {
    const list = Array.isArray(assets) ? assets : [];
    return name && (list.find((a) => a && a.name === name)
      || list.find((a) => typeof a?.name === 'string' && a.name.toLowerCase() === name.toLowerCase())) || null;
  };
  async function seedSnapshot() {
    const snapshot = await loadSnapshot();
    for (const app of APPS) {
      const data = snapshot[app.id];
      if (!rel[app.id] && data && releaseTag(app, data)) rel[app.id] = data;
    }
    fillMeta();
  }

  async function loadRelease(app) {
    if (!app.repo) { relState[app.id] = 'fail'; return; }
    let data;
    try {
      const res = await fetch(`https://api.github.com/repos/${app.repo}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-cache',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json();
      const v = cleanVersion(j.tag_name);
      const asset = pickAsset(j.assets, expectedAsset(app, v));
      data = {
        v,
        date: j.published_at || j.created_at || null,
        size: asset ? asset.size : null,
        file: asset ? asset.name : null,
        url: j.html_url || null,
        notes: typeof j.body === 'string' ? j.body.slice(0, 6000) : null,
      };
      // Brakujące pola uzupełnij z kopii, jeśli dotyczy tej samej wersji.
      if (!data.size || !data.date) {
        const s = (await loadSnapshot())[app.id];
        if (s && releaseTag(app, s) && releaseTag(app, s) === releaseTag(app, data)) {
          if (data.file && data.file === s.file) data.size = data.size || s.size || null;
          data.date = data.date || s.date || null;
          data.notes = data.notes || s.notes || null;
        }
      }
    } catch (e) {
      const snapshot = await loadSnapshot();
      data = releaseTag(app, snapshot[app.id]) ? snapshot[app.id] : null;
    }

    if (!data || !releaseTag(app, data)) {
      relState[app.id] = 'fail';
      fillMeta();
      return;
    }
    rel[app.id] = data;
    relState[app.id] = 'ok';
    fillMeta();
  }

  /* ---------------- OS ---------------- */
  const userOs = (() => {
    const ua = navigator.userAgent || '';
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    if (/Windows/i.test(ua) || /Win/i.test(platform)) return null;
    if (/Android/i.test(ua)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
    if (/Mac/i.test(platform) || /Mac OS X/i.test(ua)) return 'macOS';
    if (/CrOS/i.test(ua)) return 'ChromeOS';
    if (/Linux/i.test(ua) || /Linux/i.test(platform)) return 'Linux';
    return null;
  })();

  /* ---------------- Rendering helpers ---------------- */
  const view = $('#view');
  const sideList = $('#sideList');
  const search = $('#search');
  let query = '';

  const accent = (app) => `--a1:${esc(app.colors && app.colors[0] || '#6e6bf5')};--a2:${esc(app.colors && app.colors[1] || '#4a3fd0')}`;
  const vtName = (app) => 'icon-' + String(app.id).toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  const matches = (app) => {
    if (!query) return true;
    const hay = [app.name, vplain(app, app.tagline), vplain(app, app.description)].join(' ').toLowerCase();
    return hay.includes(query);
  };
  const highlight = (text) => {
    const s = String(text || '');
    if (!query) return esc(s);
    const i = s.toLowerCase().indexOf(query);
    if (i < 0) return esc(s);
    return esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + query.length)) + '</mark>' + esc(s.slice(i + query.length));
  };
  // Adresy: /  ·  /<id>/  ·  /android/  ·  /privacy/ . Pliki pod tymi adresami tworzy .github/scripts/build-pages.mjs.
  const pathOf = (id) => (id ? `/${encodeURIComponent(id)}/` : '/');
  const iconUrl = (app) => (/^(https?:|\/|data:)/.test(app.icon || '') ? app.icon : '/' + (app.icon || ''));
  const route = () => {
    const p = location.pathname.replace(/^\/+|\/+$/g, '').replace(/(^|\/)index\.html$/, '');
    try { return decodeURIComponent(p); } catch (e) { return p; }
  };
  const rings = (n = 3) => `<div class="rings" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`;
  const dlIcon = () => `<span class="btn__ic">${ic('download', 'ic-dl')}${ic('check', 'ic-ok')}</span>`;
  const newBadge = (app) => app.isNew ? `<span class="badge badge--new">${esc(t('newApp'))}</span>` : `<span class="badge badge--new" data-new="${esc(app.id)}"${isFresh(app) ? '' : ' hidden'}>${esc(t('newBadge'))}</span>`;
  const earlyBadge = (app) => ['earlyAccess', 'earlyBeta'].filter((k) => app[k]).map((k) => `<span class="badge badge--early">${esc(t(k))}</span>`).join('');
  const artwork = (app, transitionName = 'none') => `
    <div class="app-art" aria-hidden="true">
      ${rings(2)}
      <span class="app-art__frame">
        <img src="${esc(iconUrl(app))}" alt="" width="180" height="180" style="view-transition-name:${transitionName}">
      </span>
    </div>`;

  /* ---------------- Sidebar ---------------- */
  function renderSidebar(activeId) {
    const list = APPS.filter(matches);
    sideList.innerHTML = list.map((app) => `
      <a class="side-item${app.id === activeId ? ' is-active' : ''}" href="${esc(pathOf(app.id))}" style="${accent(app)}"${app.id === activeId ? ' aria-current="page"' : ''}>
        <img src="${esc(iconUrl(app))}" alt="" width="34" height="34">
        <span><b>${highlight(app.name)}</b><small data-ver="${esc(app.id)}">${esc(version(app))}</small></span>
      </a>`).join('') || `<p class="side-empty">${esc(t('noResults'))}</p>`;
    // Na telefonie lista przewija się w bok: otwarta aplikacja ma być widoczna.
    const active = $('.side-item.is-active', sideList);
    sideList.scrollLeft = active ? sideList.scrollLeft + active.getBoundingClientRect().left - sideList.getBoundingClientRect().left - 40 : 0;
    const home = $('#sideHome');
    home.classList.toggle('is-active', !activeId);
    if (!activeId) home.setAttribute('aria-current', 'page'); else home.removeAttribute('aria-current');
  }

  /* ---------------- Home ---------------- */
  let spotIdx = 0;

  function spotlight() {
    if (!APPS.length) return '';
    spotIdx = Math.min(spotIdx, APPS.length - 1);
    const slides = APPS.map((app, i) => `
      <article class="spot__slide${i === spotIdx ? ' is-active' : ''}" style="${accent(app)}" aria-roledescription="slide" aria-label="${esc(app.name)}"${i === spotIdx ? '' : ' inert aria-hidden="true"'}>
        <div class="spot__content">
          <div class="spot__meta">
            <span class="badge" data-ver="${esc(app.id)}">${esc(version(app))}</span>${newBadge(app)}${earlyBadge(app)}
          </div>
          <h2>${esc(app.name)}</h2>
          <p>${vhtml(app, app.tagline)}</p>
          <div class="spot__actions">
            <a class="btn btn--accent btn--lg" href="${esc(downloadUrl(app))}" data-download="${esc(app.id)}">${dlIcon()}<span data-dl-label>${esc(downloadLabel(app))}</span></a>
            <a class="btn btn--ghost btn--lg" href="${esc(pathOf(app.id))}">${esc(t('details'))}${ic('arrow', 'ic--sm ic-arrow')}</a>
          </div>
        </div>
        ${artwork(app)}
      </article>`).join('');
    return `<section class="spot" aria-roledescription="carousel" aria-label="${esc(t('featuredAria'))}">
      <div class="spot__track">${slides}</div>
    </section>`;
  }

  function spotGo(i) {
    const spot = $('.spot');
    if (!spot || !APPS.length) return;
    spotIdx = (i + APPS.length) % APPS.length;
    $$('.spot__slide', spot).forEach((s, k) => {
      const on = k === spotIdx;
      s.classList.toggle('is-active', on);
      s.inert = !on;
      if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    $$('.verb').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.spot) === spotIdx));
  }

  view.addEventListener('click', (e) => {
    if (e.target.closest('[data-try]')) {
      e.preventDefault();
      $('#try')?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
      return;
    }
    const th = e.target.closest('[data-spot]');
    if (th) spotGo(Number(th.dataset.spot));
  });
  // Swipe between featured slides on touch screens
  let swipe = null;
  view.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.target.closest('.spot')) return;
    swipe = { x: e.clientX, y: e.clientY };
  }, { passive: true });
  view.addEventListener('pointerup', (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) spotGo(spotIdx + (dx < 0 ? 1 : -1));
  }, { passive: true });
  view.addEventListener('pointercancel', () => { swipe = null; });

  function tile(app) {
    return `
      <article class="tile" style="${accent(app)}">
        <a class="tile__link" href="${esc(pathOf(app.id))}" aria-label="${esc(app.name)} — ${esc(t('details'))}"></a>
        <div class="tile__cover">
          ${SCENES[app.id] ? `<div class="scene scene--${esc(app.id)}" aria-hidden="true">${SCENES[app.id]()}</div>` : ''}
          <img class="tile__icon" src="${esc(iconUrl(app))}" alt="" width="54" height="54" style="view-transition-name:${vtName(app)}">
          <div class="tile__tags"><span class="badge" data-ver="${esc(app.id)}">${esc(version(app))}</span>${newBadge(app)}${earlyBadge(app)}</div>
        </div>
        <div class="tile__body">
          <h3>${highlight(app.name)}</h3>
          <p>${highlight(vplain(app, app.tagline))}</p>
        </div>
        <div class="tile__meta">
          <span class="tile__cta">${esc(t('details'))}${ic('arrow', 'ic--sm')}</span>
          <div class="tile__actions">
            <span class="tile__size" data-size="${esc(app.id)}"></span>
            <a class="tile__dl" href="${esc(downloadUrl(app))}" data-download="${esc(app.id)}" aria-label="${esc(downloadAria(app))}" title="${esc(downloadAria(app))}">${dlIcon()}</a>
          </div>
        </div>
      </article>`;
  }

  // Scena na kafelku: każda aplikacja pokazuje, czym się zajmuje. Ruch i wygląd są w scenes.css.
  const parts = (list, fn) => list.map(fn).join('');
  const SCENES = {
    xylos: () => parts([[34, 96, 280], [22, 88, 28], [40, 104, 210], [18, 92, 140], [28, 82, 320], [46, 100, 195], [20, 94, 48], [30, 86, 235], [24, 102, 12]], ([w, h, c]) => `<i style="--w:${w}px;--h:${h}px;--c:${c}"></i>`),
    'downloader-studio': () => parts([[100, 250], [64, 200], [28, 320]], ([p, c]) => `<i style="--p:${p / 100};--c:${c}"><b></b><span></span></i>`),
    replay: () => `${parts(Array.from({ length: 44 }, (_, i) => i), (i) => `<i style="--h:${Math.round(18 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 78)}%"${i > 25 ? ' class="is-kept"' : ''}></i>`)}<b></b>`,
    autoclicker: () => `<i></i><i></i><i></i><svg viewBox="0 0 16 23"><path d="M0 0v19l5-4.6 3.4 7.6 3.3-1.5L8.4 13H15z"/></svg>`,
  };

  // Scena na całą szerokość banera aplikacji. Położenie kursora (--at) steruje nią w stage.js.
  const STAGES = {
    xylos: () => parts(Array.from({ length: 58 }, (_, i) => i), (i) => `<i style="--w:${13 + (i * 23) % 31};--h:${66 + (i * 37) % 33}%;--c:${(i * 67 + 265) % 360}"></i>`),
    'downloader-studio': () => parts(Array.from({ length: 11 }, (_, i) => i), (i) => `<i style="--c:${(i * 47 + 236) % 360}"><b></b><span></span></i>`),
    replay: () => `${parts(Array.from({ length: 96 }, (_, i) => i), (i) => `<i style="--h:${Math.round(14 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31)) * 84)}%"></i>`)}<b></b>`,
    autoclicker: () => `${parts(Array.from({ length: 19 }, (_, i) => i), () => '<i></i>')}<svg viewBox="0 0 16 23"><path d="M0 0v19l5-4.6 3.4 7.6 3.3-1.5L8.4 13H15z"/></svg>`,
  };
  const stage = (app) => (STAGES[app.id] ? `<div class="stage stage--${esc(app.id)}" aria-hidden="true">${STAGES[app.id]()}</div>` : '');

  // Nagłówek z czasowników aplikacji („Graj. Pobieraj. Nagrywaj.”). Kliknięcie pokazuje aplikację w banerze.
  function headline() {
    const list = APPS.filter((a) => a.verb);
    if (query || !list.length) return `<h1>${esc(t('library'))}</h1>`;
    return `<h1 class="verbs">${list.map((a) => {
      const i = APPS.indexOf(a);
      return `<button type="button" class="verb${i === spotIdx ? ' is-on' : ''}" data-spot="${i}" style="${accent(a)}" title="${esc(t('showApp').replace('{app}', a.name))}">${esc(tx(a.verb))}.</button>`;
    }).join(' ')}</h1>`;
  }

  /* Ostatnie aktualizacje: najnowsze wydanie każdej aplikacji, od najświeższego. */
  const relDays = (iso) => {
    const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const n = Math.round((day(new Date(iso)) - day(new Date())) / 864e5);
    if (n > 0 || n < -30) return fmtDate(iso);
    const s = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(n, 'day');
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  // Pierwsza konkretna zmiana z opisu wydania, bez Markdownu i bez „Nazwa 1.2.3 — ”.
  function noteLead(app, notes) {
    for (const raw of pickLang(notes).replace(/\r/g, '').split('\n')) {
      const m = raw.trim().match(/^(?:#{1,6}|[-*+]|\d+[.)])\s+(.+)$/);
      if (!m || /^(polski|english)$/i.test(m[1].trim())) continue;
      let s = m[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`]|__/g, '').trim();
      const head = s.match(/^(.*?\d+(?:\.\d+)+)\s*(?:[—–:-]\s*(.*))?$/);
      if (head && head[1].toLowerCase().startsWith(app.name.toLowerCase())) s = head[2] || '';
      if (s) return s.charAt(0).toUpperCase() + s.slice(1);
    }
    return '';
  }
  function updatesRows() {
    return APPS.filter((a) => rel[a.id] && rel[a.id].date)
      .sort((a, b) => new Date(rel[b.id].date) - new Date(rel[a.id].date))
      .map((a) => {
        const d = rel[a.id];
        return `<li><a class="upd" href="${esc(pathOf(a.id))}" style="${accent(a)}">
          <time datetime="${esc(d.date)}">${esc(relDays(d.date))}</time>
          <img src="${esc(iconUrl(a))}" alt="" width="32" height="32">
          <span class="upd__txt"><b>${esc(a.name)} ${esc(vnum(a))}</b><span>${esc(noteLead(a, d.notes || ''))}</span></span>
          ${ic('chevron', 'ic--sm')}</a></li>`;
      }).join('');
  }
  const updates = () => `<section class="updates" data-updates hidden><h2 class="sec-title">${esc(t('updates'))}</h2><ol class="upds"></ol></section>`;


  function renderHome() {
    const list = APPS.filter(matches);
    const grid = list.length
      ? `<div class="tiles">${list.map(tile).join('')}</div>`
      : `<div class="empty" role="status">${ic('search')}<b>${esc(t('noResultsFor').replace('{q}', search.value.trim()))}</b><span>${esc(t('noResultsHint'))}</span></div>`;
    view.innerHTML = `
      <section class="home">
        <div class="hero">
          <header class="page-head home__head">
            ${headline()}
            <p>${esc(t('homeSub'))}${query ? '' : `${reduceMotion ? '' : ` ${esc(t('homeActs'))}`} <a href="#try" data-try>${esc(t('homeTry'))}</a>`}</p>
          </header>
          ${!query ? spotlight() : ''}
        </div>
        <section class="catalog" aria-labelledby="catalog-title">
          <h2 class="sec-title" id="catalog-title">${esc(query ? t('results') : t('allApps'))}</h2>
          ${grid}
        </section>
        ${!query ? updates() : ''}
      </section>`;
    document.title = t('title');
  }

  /* ---------------- Detail ---------------- */
  // Archiwum z kodem źródłowym dołączonych programów (wymóg GPL): adres z opisu wydania, a bez niego strona wydania.
  function sourceUrl(app) {
    const m = String((rel[app.id] && rel[app.id].notes) || '').match(/https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/releases\/download\/[^\s)]*source[^\s)]*/i);
    return m && m[1].toLowerCase() === app.repo.toLowerCase() ? m[0] : `${repoUrl(app)}/releases/latest`;
  }
  const externalLink = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  const distributionLinks = (app) => (app.distribution?.links || []).map(({ href, label, source }) => (source
    ? `<a href="${esc(sourceUrl(app))}" data-source="${esc(app.id)}" target="_blank" rel="noopener noreferrer">${esc(tx(label))}</a>`
    : externalLink(href, tx(label)))).join('');

  function renderDistribution(app) {
    if (!app.distribution) return '';
    return `
      <section class="sheet distribution">
        <h2 class="sheet__title">${vhtml(app, app.distribution.title)}</h2>
        <div>
          ${app.distribution.paragraphs.map((paragraph) => `<p>${vhtml(app, paragraph)}</p>`).join('')}
          <div class="reference-links">${distributionLinks(app)}</div>
        </div>
      </section>`;
  }

  function renderDetail(app) {
    const feats = (app.features || []).map((f) => `
      <div class="feat">
        ${ic(f.icon || 'check')}
        <div><h3>${vhtml(app, f.title)}</h3><p>${vhtml(app, f.text)}</p></div>
      </div>`).join('');
    const info = (app.info || []).map((r) => `<div><dt>${esc(tx(r.label))}</dt><dd>${vhtml(app, r.value)}</dd></div>`).join('');
    const others = APPS.filter((a) => a.id !== app.id);
    const osNote = userOs ? `
      <div class="os-note">${ic('monitor')}<p>${userOs === 'Android' ? `${esc(t('osAndroid'))} <a href="/android/">${esc(t('androidMore'))}</a>` : esc(t('os').replace('{os}', userOs))}</p>
      <button type="button" class="btn btn--sm btn--ghost" data-copy>${ic('copy')}${esc(t('copy'))}</button></div>` : '';

    view.innerHTML = `
      <article class="detail" data-app="${esc(app.id)}" style="${accent(app)}">
        <nav class="crumbs" aria-label="${esc(t('breadcrumbs'))}">
          <a href="/">${ic('back', 'ic--sm')}${esc(t('back'))}</a>${ic('chevron', 'ic--xs')}<span aria-current="page">${esc(app.name)}</span>
        </nav>
        <header class="banner">
          <div class="banner__content">
            <div class="banner__tags"><span class="badge" data-ver="${esc(app.id)}">${esc(version(app))}</span>${newBadge(app)}${earlyBadge(app)}</div>
            <h1>${esc(app.name)}</h1>
            <p>${vhtml(app, app.tagline)}</p>
            <div class="actionbar">
              <a class="btn btn--accent btn--xl" href="${esc(downloadUrl(app))}" data-download="${esc(app.id)}">
                ${dlIcon()}
                <span class="btn__label"><b data-dl-label>${esc(downloadLabel(app))}</b><small data-dl-installer${downloadTarget(app).file ? '' : ' hidden'}>${esc(t('installer'))} .exe · <span data-size="${esc(app.id)}"></span></small><small data-dl-release${downloadTarget(app).file ? ' hidden' : ''}>GitHub Releases</small></span>
              </a>
            </div>
          </div>
          ${artwork(app, vtName(app))}
          ${stage(app)}
        </header>

        <dl class="facts">
          <div><dt>${esc(t('version'))}</dt><dd><span data-ver="${esc(app.id)}">${esc(version(app))}</span>${app.repo ? `<a href="${esc(repoUrl(app))}/releases/latest" data-notes="${esc(app.id)}" target="_blank" rel="noopener noreferrer">${esc(t('releaseNotes'))}</a>` : ''}</dd></div>
          <div><dt>${esc(t('released'))}</dt><dd><time data-date="${esc(app.id)}"></time></dd></div>
          ${info}
        </dl>
        ${app.distribution && app.distribution.notice ? `<p class="dl-notice">${vhtml(app, app.distribution.notice)} ${distributionLinks(app)}</p>` : ''}
        ${osNote}

        <section class="sheet sheet--about">
          <h2 class="sheet__title">${esc(t('about'))}</h2>
          <p class="detail__desc">${vhtml(app, app.description)}</p>
        </section>
        ${feats ? `<section class="sheet"><h2 class="sheet__title">${esc(t('features'))}</h2><div class="feats">${feats}</div></section>` : ''}

        <section class="whatsnew" data-whatsnew="${esc(app.id)}" hidden>
          <div class="whatsnew__head">${ic('sparkle')}<h2 class="card-title whatsnew__title"></h2></div>
          <div class="whatsnew__body notes"></div>
          <a class="whatsnew__more" href="${esc(repoUrl(app))}/releases/latest" target="_blank" rel="noopener noreferrer">${esc(t('notesMore'))}${ic('external', 'ic--sm')}</a>
        </section>
        ${app.repo ? `<details class="older" data-older="${esc(app.id)}"><summary>${ic('chevron', 'ic--sm')}${esc(t('older'))}</summary><div class="older__list"></div></details>` : ''}

        ${renderDistribution(app)}

        ${others.length ? `
        <section class="more">
          <h2 class="sec-title">${esc(t('others'))}</h2>
          <div class="minis">
            ${others.map((o) => `
              <a class="mini" href="${esc(pathOf(o.id))}" style="${accent(o)}">
                <img src="${esc(iconUrl(o))}" alt="" width="48" height="48" style="view-transition-name:${vtName(o)}">
                <span class="mini__txt"><b>${esc(o.name)}</b><small>${vhtml(o, o.tagline)}</small></span>
                ${ic('arrow')}
              </a>`).join('')}
          </div>
        </section>` : ''}
      </article>`;
    document.title = `${app.name} — SAT`;
    stickyBar(app);
  }

  /* Pasek pobierania przyklejony u góry, gdy główny przycisk wyjedzie z ekranu. */
  let stickyObs = null;
  function stickyBar(app) {
    stickyObs && stickyObs.disconnect();
    document.getElementById('stickyDl')?.remove();
    const anchor = view.querySelector('.actionbar');
    if (!anchor || !('IntersectionObserver' in window)) return;
    const bar = document.createElement('div');
    bar.id = 'stickyDl'; bar.className = 'sticky-dl'; bar.style.cssText = accent(app); bar.hidden = true;
    bar.innerHTML = `<img src="${esc(iconUrl(app))}" alt="" width="28" height="28"><b>${esc(app.name)}</b>
      <span class="sticky-dl__v" data-ver="${esc(app.id)}">${esc(version(app))}</span>
      <a class="btn btn--accent btn--sm" href="${esc(downloadUrl(app))}" data-download="${esc(app.id)}">${dlIcon()}<span data-dl-label>${esc(downloadLabel(app))}</span></a>`;
    document.body.append(bar);
    stickyObs = new IntersectionObserver(([e]) => { bar.hidden = e.isIntersecting || e.boundingClientRect.top > 0; }, { rootMargin: '-70px 0px 0px 0px' });
    stickyObs.observe(anchor);
  }

  function renderPrivacy() {
    view.innerHTML = `
      <article class="privacy">
        <nav class="crumbs" aria-label="${esc(t('breadcrumbs'))}"><a href="/">${ic('back', 'ic--sm')}${esc(t('back'))}</a></nav>
        <header class="page-head privacy__head"><h1>${esc(t('privacy'))}</h1><p>${esc(t('privacyIntro'))}</p></header>
        <section class="distribution">
          <h2 class="card-title">${esc(t('privacyHosting'))}</h2>
          <p>${esc(t('privacyHostingText'))}</p>
          <div class="reference-links">${externalLink('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', t('privacyGithubLink'))}</div>
        </section>
        <section class="distribution">
          <h2 class="card-title">${esc(t('privacySettings'))}</h2>
          <p>${esc(t('privacySettingsText'))}</p>
        </section>
        ${reduceMotion ? '' : `<section class="distribution">
          <h2 class="card-title">${esc(t('privacyReplay'))}</h2>
          <p>${esc(t('privacyReplayText'))}</p>
        </section>`}
        <section class="distribution">
          <h2 class="card-title">${esc(t('privacySupport'))}</h2>
          <p>${esc(t('privacySupportText'))}</p>
          <div class="reference-links">${externalLink('https://buymeacoffee.com/privacy-policy', t('privacySupportLink'))}</div>
        </section>
        <section class="distribution">
          <h2 class="card-title">${esc(t('privacyContact'))}</h2>
          <p>${esc(t('privacyContactText'))}</p>
          <div class="reference-links">
            ${externalLink('https://support.github.com/contact/privacy', t('privacyGithubContactLink'))}
          </div>
        </section>
      </article>`;
    document.title = `${t('privacy')} — SAT`;
  }

  function renderNotFound() {
    view.innerHTML = `
      <section class="home">
        <nav class="crumbs"><a href="/">${ic('back', 'ic--sm')}${esc(t('back'))}</a></nav>
        <div class="empty">${ic('info')}<b>${esc(t('notFound'))}</b><span>${esc(t('notFoundHint'))}</span></div>
      </section>`;
    document.title = t('title');
  }

  function render() {
    const id = route();
    const app = id ? byId(id) : null;
    window.SAT_ANDROID.stop();
    renderSidebar(id || null);
    if (!app) { stickyObs && stickyObs.disconnect(); document.getElementById('stickyDl')?.remove(); }
    if (!id) renderHome();
    else if (id === 'privacy') renderPrivacy();
    else if (id === 'android') document.title = window.SAT_ANDROID.render(view, { lang, ic });
    else if (app) renderDetail(app);
    else renderNotFound();
    $('#navLibrary').classList.toggle('is-active', !id);
    const andr = $('#androidLink');
    if (id === 'android') andr.setAttribute('aria-current', 'page'); else andr.removeAttribute('aria-current');
    $('#privacyLink')?.setAttribute('aria-current', id === 'privacy' ? 'page' : 'false');
    fillMeta();
  }

  /* ---------------- Routing with view transitions ---------------- */
  function navigate(y = 0) {
    const update = () => {
      render();
      window.scrollTo({ top: y, behavior: 'instant' });
      view.focus({ preventScroll: true });
    };
    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(update);
    } else {
      update();
      view.classList.remove('is-entering'); void view.offsetWidth; view.classList.add('is-entering');
    }
  }
  // Stare adresy (#/xylos) prowadzą do nowych (/xylos/).
  function adoptHash() {
    if (!/^#\//.test(location.hash)) return false;
    let id = location.hash.slice(2).split('?')[0].replace(/\/+$/, '');
    try { id = decodeURIComponent(id); } catch (e) { /* zostaw jak jest */ }
    history.replaceState(history.state, '', pathOf(id) + location.search);
    return true;
  }
  function go(id) {
    if (id === route()) { window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' }); return; }
    history.replaceState({ y: window.scrollY }, '');
    history.pushState(null, '', pathOf(id) + location.search);
    navigate();
  }
  function downloadApp(id) {
    const app = byId(id);
    if (!app) return;
    // Polecenie Ctrl+K działa z każdej zakładki, także przed wczytaniem danych.
    const visible = $$(
      `[data-download="${sel(id)}"]`
    ).find((a) => a.getClientRects().length && !a.closest('[inert], [hidden]'));
    if (visible) { visible.click(); return; }
    const a = document.createElement('a');
    a.dataset.download = id;
    a.hidden = true;
    decorateDownload(a, app);
    document.body.append(a);
    a.click();
    a.remove();
  }
  window.SAT = { go, iconUrl, pathOf, fillMeta, downloadApp, downloadTarget: (id) => {
    const app = byId(id);
    return app ? downloadTarget(app) : null;
  }, spotStep: (n) => spotGo(spotIdx + n) };
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('popstate', (e) => { adoptHash(); navigate((e.state && e.state.y) || 0); });
  window.addEventListener('hashchange', () => { if (adoptHash()) navigate(); });
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.origin !== location.origin || a.hash) return;
    const id = decodeURIComponent(a.pathname.replace(/^\/+|\/+$/g, ''));
    if (id && id !== 'privacy' && id !== 'android' && !byId(id)) return;
    e.preventDefault();
    go(id);
  });
  $('.skip').addEventListener('click', (event) => {
    event.preventDefault();
    view.focus({ preventScroll: true });
    view.scrollIntoView({ block: 'start' });
  });

  /* ---------------- Search ---------------- */
  search.addEventListener('input', () => {
    query = search.value.trim().toLowerCase();
    const id = route();
    renderSidebar(id || null);
    if (!id) renderHome();
    fillMeta();
  });
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = APPS.find(matches);
      if (first) { go(first.id); search.blur(); }
    } else if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      search.dispatchEvent(new Event('input'));
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || (document.activeElement && document.activeElement.isContentEditable)) return;
    if ($('#dlModal').open) return;
    e.preventDefault();
    search.focus();
    search.select();
  });

  /* ---------------- Spotlight on cards ---------------- */
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('.tile');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------------- Tile motion ---------------- */
  if (canHover && !reduceMotion) {
    const MAX = 3; // degrees
    view.addEventListener('pointermove', (e) => {
      const tl = e.target.closest && e.target.closest('.tile');
      if (!tl) return;
      const r = tl.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tl.classList.add('is-tilting');
      tl.style.setProperty('--ry', `${(px * MAX * 2).toFixed(2)}deg`);
      tl.style.setProperty('--rx', `${(-py * MAX * 2).toFixed(2)}deg`);
    }, { passive: true });
    view.addEventListener('pointerout', (e) => {
      const tl = e.target.closest && e.target.closest('.tile');
      if (!tl || tl.contains(e.relatedTarget)) return;
      tl.classList.remove('is-tilting');
      tl.style.setProperty('--rx', '0deg');
      tl.style.setProperty('--ry', '0deg');
    });
  }

  /* ---------------- Snack / copy ---------------- */
  function snack(msg, icon = 'check') {
    const s = $('#snack');
    s.innerHTML = ic(icon, 'ic--sm') + esc(msg);
    s.classList.add('is-on');
    clearTimeout(snack._t);
    snack._t = setTimeout(() => s.classList.remove('is-on'), 2200);
  }
  document.addEventListener('click', async (e) => {
    const c = e.target.closest('[data-copy]');
    if (!c) return;
    try { await navigator.clipboard.writeText(location.href); snack(t('copied')); } catch (err) { snack(t('copyFailed'), 'info'); }
  });

  /* ---------------- Download modal ---------------- */
  const modal = $('#dlModal');
  function sparks() {
    const box = $('#mdSparks');
    if (!box || reduceMotion) return;
    box.innerHTML = '';
    const N = 18;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + Math.random() * 0.3;
      const d = 60 + Math.random() * 70;
      const s = document.createElement('i');
      s.className = 'spark';
      s.style.setProperty('--dx', `${(Math.cos(a) * d).toFixed(1)}px`);
      s.style.setProperty('--dy', `${(Math.sin(a) * d).toFixed(1)}px`);
      s.style.animationDelay = `${(0.15 + Math.random() * 0.15).toFixed(2)}s`;
      box.appendChild(s);
    }
    setTimeout(() => { box.innerHTML = ''; }, 1500);
  }
  function openModal(app, target) {
    if (!target.file || !modal || typeof modal.showModal !== 'function') return;
    modal.style.setProperty('--a1', app.colors[0]);
    modal.style.setProperty('--a2', app.colors[1]);
    $('#mdIcon').src = iconUrl(app);
    $('#mdTitle').textContent = t('mdTitle').replace('{app}', app.name);
    $('#mdSub').textContent = t('mdSub');
    $('#mdSteps').innerHTML = ['md1', 'md2', 'md3'].map((k) => `<li>${t(k).replace('{file}', esc(target.file))}</li>`).join('');
    const resource = $('#mdResource');
    if (resource) {
      const links = distributionLinks(app);
      resource.innerHTML = links;
      resource.hidden = !links;
    }
    $('#mdRetryTxt').textContent = t('mdRetryTxt');
    const retry = $('#mdRetry');
    retry.textContent = t('mdRetry');
    retry.href = target.href;
    if (!modal.open) { modal.showModal(); sparks(); }
  }
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-download]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const app = byId(a.dataset.download);
    if (!app) return;
    const target = downloadTarget(app);
    if (!target.file || a.href !== target.href) return;
    a.classList.add('is-done');
    clearTimeout(a._t);
    a._t = setTimeout(() => a.classList.remove('is-done'), 2800);
    setTimeout(() => openModal(app, target), 380);
  });

  /* ---------------- Init ---------------- */
  $('#year').textContent = String(new Date().getFullYear());
  APPS.forEach((a) => { relState[a.id] = a.repo ? 'loading' : 'fail'; });
  lang = detectLang();
  adoptHash();
  applyStaticText();
  render();
  seedSnapshot();
  APPS.forEach(loadRelease);
})();
