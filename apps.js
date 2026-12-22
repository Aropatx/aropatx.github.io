/* =========================================================
   LISTA APLIKACJI — tu dodajesz kolejne aplikacje
   ---------------------------------------------------------
   Aby dodać nową aplikację:
   1. Wrzuć ikonę (PNG lub WebP, najlepiej 384×384) do folderu icons/.
   2. Skopiuj jeden z obiektów poniżej, wklej na końcu listy i zmień pola.
   3. Gotowe — aplikacja pojawi się w bibliotece i dostanie własną stronę
      pod adresem  /<id>/  (np. /replay/). Plik tej strony tworzy sam GitHub Actions.

   Pola:
   - isNew         true = plakietka „Nowa aplikacja” (usuń, gdy przestanie być nowością)
   - earlyAccess   true = plakietka „Wczesny dostęp”
   - id            unikalny identyfikator w adresie (małe litery, myślniki)
   - name          nazwa aplikacji
   - icon          plik ikony
   - colors        dwa kolory akcentu [główny, drugi] — banner, przycisk, poświata
   - repo          repozytorium GitHub "właściciel/nazwa" (wersja, rozmiar i data
                   wydania są pobierane automatycznie z najnowszego wydania)
   - asset         nazwa pliku instalatora w wydaniu ({v} = aktualna wersja)
   - fallbackVersion  wersja pokazywana, gdy GitHub nie odpowie
   - verb          czasownik do nagłówka strony głównej („Graj”), opcjonalny
   - tagline       krótki opis (kafelek i banner)
   - description   pełny opis (strona aplikacji)
   - distribution  opcjonalna informacja przy instalatorze i odnośniki do dokumentacji.
                   notice = krótka nota pod przyciskiem pobierania. Link z source: true prowadzi
                   do kodu źródłowego z opisu wydania (wymóg licencji GPL, zostaw go)
   - features      lista funkcji: icon = id ikony z index.html (np. "film", "music")
   - info          dodatkowe informacje w panelu bocznym
   Teksty podajesz w dwóch językach: { pl: '...', en: '...' }.
   W każdym tekście (opis, funkcje, informacje) możesz wpisać {v} — strona podstawi
   tam aktualną wersję z najnowszego wydania i będzie ją aktualizować sama.
   ========================================================= */

window.APPS = [
  {
    id: 'xylos',
    isNew: true,
    earlyAccess: true,
    name: 'Xylos',
    verb: { pl: 'Graj', en: 'Play' },
    icon: 'icons/xylos.webp',
    colors: ['#8b5cf6', '#5b3fd0'],
    repo: 'Aropatx/xylos',
    asset: 'Xylos_{v}_x64-setup.exe',
    fallbackVersion: '2.1.1',
    tagline: {
      pl: 'Wszystkie twoje gry ze Steam, Epic, GOG i Xbox w jednym miejscu.',
      en: 'All your Steam, Epic, GOG and Xbox games in one place.',
    },
    description: {
      pl: 'Launcher gier łączący biblioteki ze Steam, Epic Games, GOG Galaxy i Xbox (przez GOG Galaxy) w jednej bibliotece. Pokazuje czas gry, osiągnięcia, statystyki i kalendarz aktywności, a funkcja „Co dziś gramy?” losuje grę z biblioteki. Tryb TV z obsługą pada, ikona w zasobniku i powiadomienia o znajomych. Po instalacji Xylos aktualizuje się sam.',
      en: 'A game launcher that merges your Steam, Epic Games, GOG Galaxy and Xbox (via GOG Galaxy) libraries into one. It shows playtime, achievements, statistics and an activity calendar, and "What are we playing today?" picks a random game from your library. TV mode with gamepad support, a tray icon and friend notifications. Xylos updates itself after installation.',
    },
    features: [
      { icon: 'grid', title: { pl: 'Jedna biblioteka', en: 'One library' }, text: { pl: 'Gry ze Steam, Epic Games, GOG Galaxy i Xbox w jednym miejscu.', en: 'Games from Steam, Epic Games, GOG Galaxy and Xbox in one place.' } },
      { icon: 'star', title: { pl: 'Statystyki i osiągnięcia', en: 'Stats and achievements' }, text: { pl: 'Czas gry, osiągnięcia i kalendarz aktywności.', en: 'Playtime, achievements and an activity calendar.' } },
      { icon: 'sparkle', title: { pl: 'Co dziś gramy?', en: 'What are we playing?' }, text: { pl: 'Losowanie gry z twojej biblioteki.', en: 'Pick a random game from your library.' } },
      { icon: 'user', title: { pl: 'Znajomi', en: 'Friends' }, text: { pl: 'Kto jest online, w co gra, wspólne gry i powiadomienia.', en: 'Who is online, what they play, shared games and notifications.' } },
      { icon: 'monitor', title: { pl: 'Tryb TV', en: 'TV mode' }, text: { pl: 'Pełny ekran, duże okładki i sterowanie padem (Ctrl+B lub Start).', en: 'Fullscreen, large covers and gamepad control (Ctrl+B or Start).' } },
      { icon: 'notes', title: { pl: 'Kolekcje i oceny', en: 'Collections and ratings' }, text: { pl: 'Kolekcje, oceny, notatki i statusy gier.', en: 'Collections, ratings, notes and game statuses.' } },
    ],
    info: [
      { label: { pl: 'System', en: 'System' }, value: { pl: 'Windows, 64-bit', en: 'Windows, 64-bit' } },
      { label: { pl: 'Język', en: 'Language' }, value: { pl: 'Polski', en: 'Polish' } },
      { label: { pl: 'Aktualizacje', en: 'Updates' }, value: { pl: 'Automatyczne', en: 'Automatic' } },
    ],
  },

  {
    id: 'downloader-studio',
    name: 'Downloader Studio',
    verb: { pl: 'Pobieraj', en: 'Download' },
    icon: 'icons/downloader-studio.webp',
    colors: ['#6e6bf5', '#4a3fd0'],
    repo: 'Aropatx/DownloaderStudio-Installer',
    asset: 'DownloaderStudio-Setup.exe',
    fallbackVersion: '6.5.0',
    tagline: {
      pl: 'Pobieranie wideo i muzyki z obsługą kolejki i playlist.',
      en: 'Video and music downloads with queue and playlist support.',
    },
    description: {
      pl: 'Aplikacja do pobierania wideo i muzyki. Obsługuje formaty wideo MP4, MKV i WebM w rozdzielczości do 4K oraz formaty audio MP3, M4A, Opus, FLAC i WAV. Pozwala dodać wiele linków do kolejki, pobierać kilka plików jednocześnie i wybierać pojedyncze filmy z playlist.',
      en: 'An application for downloading video and music. Supports MP4, MKV and WebM video up to 4K and MP3, M4A, Opus, FLAC and WAV audio. Add multiple links to the queue, download several files at once and pick individual videos from playlists.',
    },
    distribution: {
      title: { pl: 'Pobieranie i dostęp do sesji', en: 'Downloading and browser sessions' },
      paragraphs: [
        {
          pl: 'Pobieraj materiały wyłącznie w zakresie dozwolonym przez prawo i warunki serwisu. Przed udostępnieniem pobranego materiału sprawdź, czy masz do tego prawo.',
          en: 'Download content only as permitted by law and the service terms. Check your rights before sharing downloaded material.',
        },
        {
          pl: 'Po uruchomieniu Downloader Studio pobiera brakujące narzędzia yt-dlp i FFmpeg. Jeśli wybierzesz zalogowaną przeglądarkę albo własny plik cookies, yt-dlp korzysta z wybranej sesji przy połączeniu z YouTube.',
          en: 'Downloader Studio downloads yt-dlp and FFmpeg after launch if they are missing. If you select a signed-in browser or a cookies file, yt-dlp uses that session when contacting YouTube.',
        },
      ],
      links: [
        { href: 'https://www.youtube.com/t/terms?gl=PL', label: { pl: 'Warunki YouTube', en: 'YouTube Terms of Service' } },
      ],
    },
    features: [
      { icon: 'film', title: { pl: 'Wideo do 4K', en: 'Video up to 4K' }, text: { pl: 'Formaty MP4, MKV i WebM z wyborem rozdzielczości.', en: 'MP4, MKV and WebM formats with resolution selection.' } },
      { icon: 'music', title: { pl: 'Formaty audio', en: 'Audio formats' }, text: { pl: 'MP3, M4A, Opus oraz bezstratne FLAC i WAV.', en: 'MP3, M4A, Opus and lossless FLAC and WAV.' } },
      { icon: 'list', title: { pl: 'Kolejka pobierania', en: 'Download queue' }, text: { pl: 'Wiele linków naraz i równoległe pobieranie plików.', en: 'Multiple links at once and parallel downloads.' } },
      { icon: 'playlist', title: { pl: 'Playlisty', en: 'Playlists' }, text: { pl: 'Wybór pojedynczych filmów z playlisty.', en: 'Select individual videos from a playlist.' } },
      { icon: 'search', title: { pl: 'Szukanie po tytule', en: 'Search by title' }, text: { pl: 'Wklej link albo wpisz tytuł filmu.', en: 'Paste a link or type a video title.' } },
      { icon: 'folder', title: { pl: 'Biblioteka plików', en: 'File library' }, text: { pl: 'Filtr audio i wideo, sortowanie i szukanie po tytule lub nazwie pliku.', en: 'Audio and video filters, sorting, and search by title or file name.' } },
    ],
    info: [
      { label: { pl: 'System', en: 'System' }, value: { pl: 'Windows 10 (1809+) lub 11, 64-bit', en: 'Windows 10 (1809+) or 11, 64-bit' } },
      { label: { pl: 'Język', en: 'Language' }, value: { pl: 'Polski, angielski', en: 'Polish, English' } },
    ],
  },

  {
    id: 'replay',
    name: 'Replay',
    verb: { pl: 'Nagrywaj', en: 'Record' },
    icon: 'icons/replay.webp',
    colors: ['#4aa3ff', '#8b5cf6'],
    repo: 'Aropatx/Replay',
    asset: 'Replay-Setup.exe',
    fallbackVersion: '2.9.0',
    tagline: {
      pl: 'Nagrywanie ekranu z buforem powtórek i zapisem klipów.',
      en: 'Screen recording with a replay buffer and clip saving.',
    },
    description: {
      pl: 'Aplikacja do nagrywania ekranu, która w tle zapisuje ostatnie chwile rozgrywki do bufora. Klawisz F8 zapisuje klip, a F10 robi zrzut ekranu. Nagrywa dźwięk systemowy i mikrofon, a zapisane klipy można przeglądać i przycinać w bibliotece.',
      en: 'A screen recording application that keeps the last moments of gameplay in a background buffer. F8 saves a clip and F10 takes a screenshot. Records system audio and microphone, and saved clips can be browsed and trimmed in the library.',
    },
    distribution: {
      notice: { pl: 'Instalator zawiera FFmpeg i ffprobe (GPLv3 lub nowsza).', en: 'The installer includes FFmpeg and ffprobe (GPLv3 or later).' },
      title: { pl: 'FFmpeg i ffprobe w Replay {v}', en: 'FFmpeg and ffprobe in Replay {v}' },
      paragraphs: [
        {
          pl: 'Replay {v} zawiera FFmpeg i ffprobe na licencji GPLv3 lub nowszej. Kompletny kod źródłowy dołączonej kompilacji możesz pobrać poniżej.',
          en: 'Replay {v} bundles FFmpeg and ffprobe under GPLv3 or later. The complete source code of the bundled build is available below.',
        },
      ],
      links: [
        { source: true, label: { pl: 'Kod źródłowy FFmpeg i ffprobe', en: 'FFmpeg and ffprobe source code' } },
        { href: 'https://www.gnu.org/licenses/gpl-3.0.html', label: { pl: 'Licencja GPLv3', en: 'GPLv3 license' } },
      ],
    },
    features: [
      { icon: 'replay', title: { pl: 'Bufor powtórek', en: 'Replay buffer' }, text: { pl: 'Ciągłe nagrywanie ostatnich chwil w tle.', en: 'Continuous background recording of the last moments.' } },
      { icon: 'keyboard', title: { pl: 'Skróty klawiszowe', en: 'Keyboard shortcuts' }, text: { pl: 'F8 zapisuje klip, F10 robi zrzut ekranu. Skróty można zmienić.', en: 'F8 saves a clip, F10 takes a screenshot. Shortcuts can be changed.' } },
      { icon: 'mic', title: { pl: 'Dźwięk i mikrofon', en: 'Audio and microphone' }, text: { pl: 'Dźwięk systemowy i mikrofon z wyborem urządzeń.', en: 'System audio and microphone with device selection.' } },
      { icon: 'scissors', title: { pl: 'Biblioteka nagrań', en: 'Recording library' }, text: { pl: 'Przycinanie klipów oraz filtry według gry, daty i ulubionych.', en: 'Trim clips and filter them by game, date and favorites.' } },
    ],
    info: [
      { label: { pl: 'System', en: 'System' }, value: { pl: 'Windows 10 (1809+) lub 11, 64-bit', en: 'Windows 10 (1809+) or 11, 64-bit' } },
      { label: { pl: 'Język', en: 'Language' }, value: { pl: 'Polski, angielski', en: 'Polish, English' } },
    ],
  },
];
