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
   - earlyBeta     true = plakietka „Wczesna beta”
   - id            unikalny identyfikator w adresie (małe litery, myślniki)
   - name          nazwa aplikacji
   - icon          plik ikony
   - colors        dwa kolory akcentu [główny, drugi] — banner, przycisk, poświata
   - repo          repozytorium GitHub "właściciel/nazwa" (wersja, rozmiar i data
                   wydania są pobierane automatycznie z najnowszego wydania)
   - asset         nazwa pliku instalatora w wydaniu ({v} = aktualna wersja)
   - fallbackVersion  wersja pokazywana, gdy GitHub nie odpowie
   - verb          czasownik do nagłówka strony głównej („Graj”), opcjonalny; pokaz po kliknięciu jest w acts.js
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
    fallbackVersion: '2.10.0',
    tagline: {
      pl: 'Gry z wielu launcherów i folderów w jednej bibliotece.',
      en: 'Games from multiple launchers and folders, in one library.',
    },
    description: {
      pl: 'Launcher łączący gry ze Steam, Epic Games, GOG, Xbox, EA, Ubisoft Connect, Battle.net, Rockstar, Riot, Amazon Games i Roblox. Gry Xbox nie wymagają już GOG Galaxy. Możesz także przeszukać własny folder z grami. Xylos pokazuje czas gry, osiągnięcia, statystyki i aktywność znajomych. Funkcja „W co zagrać razem” pozwala znaleźć wspólną grę i zaprosić znajomych na czacie. Tryb TV obsługuje pada, a po instalacji Xylos aktualizuje się sam.',
      en: 'A launcher that brings together games from Steam, Epic Games, GOG, Xbox, EA, Ubisoft Connect, Battle.net, Rockstar, Riot, Amazon Games and Roblox. Xbox detection no longer requires GOG Galaxy. Scan your own game folders too. Xylos shows playtime, achievements, statistics and friends’ activity. “What can we play together?” finds shared games and sends chat invitations. TV mode supports gamepads, and Xylos updates itself after installation.',
    },
    features: [
      { icon: 'grid', title: { pl: 'Jedna biblioteka', en: 'One library' }, text: { pl: 'Gry z jedenastu launcherów oraz własnych folderów w jednym miejscu.', en: 'Games from eleven launchers and custom folders in one place.' } },
      { icon: 'star', title: { pl: 'Statystyki i osiągnięcia', en: 'Stats and achievements' }, text: { pl: 'Czas gry, osiągnięcia i kalendarz aktywności.', en: 'Playtime, achievements and an activity calendar.' } },
      { icon: 'sparkle', title: { pl: 'Co dziś gramy?', en: 'What are we playing?' }, text: { pl: 'Losowanie gry z twojej biblioteki.', en: 'Pick a random game from your library.' } },
      { icon: 'user', title: { pl: 'Znajomi', en: 'Friends' }, text: { pl: 'Sprawdź aktywność, znajdź wspólne gry, wylosuj tytuł i zaproś znajomych na czacie.', en: 'See friends’ activity, discover shared games, pick one and send a chat invite.' } },
      { icon: 'monitor', title: { pl: 'Tryb TV', en: 'TV mode' }, text: { pl: 'Pełny ekran, duże okładki i sterowanie padem (Ctrl+B lub Start).', en: 'Fullscreen, large covers and gamepad control (Ctrl+B or Start).' } },
      { icon: 'notes', title: { pl: 'Kolekcje i oceny', en: 'Collections and ratings' }, text: { pl: 'Kolekcje, oceny, notatki i statusy gier.', en: 'Collections, ratings, notes and game statuses.' } },
      { icon: 'folder', title: { pl: 'Gry jak książki', en: 'Games as books' }, text: { pl: 'W stylu Półka każda gra to książka. Im więcej godzin, tym grubsza.', en: 'In the Shelf style every game is a book. The more hours you play, the thicker it gets.' } },
      { icon: 'cpu', title: { pl: 'Licznik FPS', en: 'FPS counter' }, text: { pl: 'Włączasz go w nakładce (Shift+Tab), a liczba klatek zostaje w rogu ekranu podczas gry.', en: 'Turn it on in the overlay (Shift+Tab) and the frame rate stays in the corner while you play.' } },
      { icon: 'bell', title: { pl: 'Planer grania', en: 'Play planner' }, text: { pl: 'Zaplanuj tydzień, a Xylos przypomni o graniu.', en: 'Plan your week and Xylos reminds you when it is time to play.' } },
      { icon: 'refresh', title: { pl: 'Aktualizuje się sam', en: 'Updates itself' }, text: { pl: 'Po instalacji nowe wersje pobierają się same.', en: 'Once installed, new versions download on their own.' } },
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
    fallbackVersion: '6.7.1',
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
      { icon: 'list', title: { pl: 'Kolejka pobierania', en: 'Download queue' }, text: { pl: 'Wiele linków naraz, wstrzymywanie i zmiana kolejności. Po zakończeniu komputer może się uśpić lub wyłączyć.', en: 'Multiple links at once, pausing and reordering. The PC can sleep or shut down when everything is done.' } },
      { icon: 'playlist', title: { pl: 'Playlisty', en: 'Playlists' }, text: { pl: 'Wybór pojedynczych filmów z playlisty.', en: 'Select individual videos from a playlist.' } },
      { icon: 'search', title: { pl: 'Szukanie po tytule', en: 'Search by title' }, text: { pl: 'Wpisz tytuł i wybierz właściwy film z listy wyników.', en: 'Type a title and pick the right video from the results.' } },
      { icon: 'folder', title: { pl: 'Biblioteka plików', en: 'File library' }, text: { pl: 'Filtry, ulubione, sortowanie i szukanie po tytule lub nazwie pliku.', en: 'Filters, favorites, sorting, and search by title or file name.' } },
      { icon: 'replay', title: { pl: 'Odtwarzacz z tekstem', en: 'Player with lyrics' }, text: { pl: 'Muzyka gra w aplikacji, a tekst z pliku .lrc przesuwa się razem z piosenką. Losowa kolejność gra każdy utwór raz.', en: 'Music plays inside the app, and lyrics from an .lrc file scroll along with the song. Shuffle plays every song once.' } },
      { icon: 'star', title: { pl: 'Statystyki i odznaki', en: 'Stats and badges' }, text: { pl: 'Wykres ostatnich 14 dni i 10 odznak. Dane zostają na komputerze.', en: 'A chart of the last 14 days and 10 badges. The data stays on your PC.' } },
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
    fallbackVersion: '3.4.0',
    tagline: {
      pl: 'Nagrywanie ekranu z buforem powtórek i zapisem klipów.',
      en: 'Screen recording with a replay buffer and clip saving.',
    },
    description: {
      pl: 'Aplikacja do nagrywania ekranu, która w tle zapisuje ostatnie chwile rozgrywki do bufora. Klawisz F8 zapisuje klip, a F10 robi zrzut ekranu. Nagrywa dźwięk systemowy i mikrofon, a zapisane klipy można przeglądać, przycinać, łączyć i eksportować w bibliotece. Może też nagrywać bez limitu długości.',
      en: 'A screen recording application that keeps the last moments of gameplay in a background buffer. F8 saves a clip and F10 takes a screenshot. Records system audio and microphone, and saved clips can be browsed, trimmed, joined and exported in the library. It can also record with no length limit.',
    },
    distribution: {
      title: { pl: 'Zanim zaczniesz', en: 'Before you start' },
      paragraphs: [
        {
          pl: 'Instalator nie ma podpisu cyfrowego, więc Windows może pokazać ostrzeżenie SmartScreen.',
          en: 'The installer is not digitally signed, so Windows may show a SmartScreen warning.',
        },
      ],
    },
    features: [
      { icon: 'replay', title: { pl: 'Bufor powtórek', en: 'Replay buffer' }, text: { pl: 'Ciągłe nagrywanie ostatnich chwil w tle.', en: 'Continuous background recording of the last moments.' } },
      { icon: 'keyboard', title: { pl: 'Skróty klawiszowe', en: 'Keyboard shortcuts' }, text: { pl: 'F8 zapisuje klip, F10 robi zrzut ekranu. Skróty można zmienić.', en: 'F8 saves a clip, F10 takes a screenshot. Shortcuts can be changed.' } },
      { icon: 'mic', title: { pl: 'Dźwięk i mikrofon', en: 'Audio and microphone' }, text: { pl: 'Dźwięk systemowy i mikrofon z wyborem urządzeń.', en: 'System audio and microphone with device selection.' } },
      { icon: 'scissors', title: { pl: 'Biblioteka nagrań', en: 'Recording library' }, text: { pl: 'Przycinanie klipów oraz filtry według gry, daty i ulubionych.', en: 'Trim clips and filter them by game, date and favorites.' } },
      { icon: 'film', title: { pl: 'Nagrywanie bez limitu', en: 'Recording with no limit' }, text: { pl: 'Ctrl+F9 nagrywa dowolnie długo. Skrót zapisu klipu zaznacza w nagraniu ważny moment.', en: 'Ctrl+F9 records for as long as you want. The save clip shortcut marks an important moment in the recording.' } },
      { icon: 'tag', title: { pl: 'Szybki klip', en: 'Quick clip' }, text: { pl: 'Ctrl+F8 zapisuje ostatnie 15 sekund. Długość możesz zmienić.', en: 'Ctrl+F8 saves the last 15 seconds. You can change the length.' } },
      { icon: 'star', title: { pl: 'Statystyki i odznaki', en: 'Stats and badges' }, text: { pl: 'Wykres ostatnich 14 dni, najczęściej nagrywane gry i 10 odznak. Dane zostają na komputerze.', en: 'A chart of the last 14 days, your most recorded games and 10 badges. The data stays on your PC.' } },
      { icon: 'phone', title: { pl: 'Eksport i łączenie', en: 'Export and joining' }, text: { pl: 'Pion 9:16, kwadrat, wybrany rozmiar pliku, zmiana tempa i kilka klipów w jednym filmie.', en: 'Vertical 9:16, square, a chosen file size, speed changes and several clips in one video.' } },
    ],
    info: [
      { label: { pl: 'System', en: 'System' }, value: { pl: 'Windows 10 (1809+) lub 11, 64-bit', en: 'Windows 10 (1809+) or 11, 64-bit' } },
      { label: { pl: 'Język', en: 'Language' }, value: { pl: 'Polski, angielski', en: 'Polish, English' } },
    ],
  },

  {
    id: 'autoclicker',
    isNew: true,
    earlyBeta: true,
    name: 'AutoClicker',
    verb: { pl: 'Klikaj', en: 'Click' },
    icon: 'icons/autoclicker.webp',
    colors: ['#2f6fed', '#1b3fa8'],
    repo: 'Aropatx/autoclicker',
    asset: 'AutoClicker-Setup.exe',
    fallbackVersion: '2.2.1',
    tagline: {
      pl: 'Automatyczne klikanie i nagrywanie makr pod jednym klawiszem.',
      en: 'Automatic clicking and macro recording at the press of a key.',
    },
    description: {
      pl: 'Prosty autoclicker dla Windows. Ustawiasz przycisk myszy, szybkość i miejsce, a potem naciskasz F6. Nagrywa też makra z kliknięciami, przeciąganiem, kółkiem i klawiszami, a każdy krok można później zmienić. Osobne profile przechowują ustawienia i makro do każdego zadania. Instalacja nie wymaga uprawnień administratora.',
      en: 'A simple autoclicker for Windows. Set the mouse button, speed and position, then press F6. It also records macros with clicks, drags, scrolling and keys, and you can edit every step afterwards. Separate profiles keep the settings and macro for each task. Installing it does not require administrator rights.',
    },
    distribution: {
      notice: { pl: 'Wczesna beta. Mogą pojawiać się błędy.', en: 'Early beta. You may run into bugs.' },
      title: { pl: 'Zanim zaczniesz', en: 'Before you start' },
      paragraphs: [
        {
          pl: 'AutoClicker jest we wczesnej becie. Mogą pojawiać się błędy, a funkcje mogą się zmieniać.',
          en: 'AutoClicker is in early beta. You may run into bugs, and features may change.',
        },
        {
          pl: 'Niektóre gry i serwisy zabraniają autoclickerów i mogą za nie zablokować konto. Sprawdź regulamin, zanim użyjesz programu.',
          en: 'Some games and services forbid autoclickers and may ban accounts that use them. Check the rules before you use the app.',
        },
        {
          pl: 'Instalator nie ma podpisu cyfrowego, więc Windows może pokazać ostrzeżenie SmartScreen.',
          en: 'The installer is not digitally signed, so Windows may show a SmartScreen warning.',
        },
      ],
    },
    features: [
      { icon: 'power', title: { pl: 'Start pod F6', en: 'Start with F6' }, text: { pl: 'F6 włącza i wyłącza klikanie, F8 to pauza, a F9 awaryjny stop. Skróty można zmienić.', en: 'F6 starts and stops clicking, F8 pauses and F9 is the emergency stop. Shortcuts can be changed.' } },
      { icon: 'gear', title: { pl: 'Klikanie po twojemu', en: 'Clicking your way' }, text: { pl: 'Lewy, prawy lub środkowy przycisk, pojedynczy albo podwójny klik, przy kursorze lub w stałym miejscu.', en: 'Left, right or middle button, single or double click, at the cursor or in a fixed spot.' } },
      { icon: 'replay', title: { pl: 'Nagrywanie makr', en: 'Macro recording' }, text: { pl: 'Kliknięcia, przeciąganie, kółko, klawisze i kombinacje typu Ctrl+C.', en: 'Clicks, drags, scrolling, keys and combinations such as Ctrl+C.' } },
      { icon: 'user', title: { pl: 'Profile', en: 'Profiles' }, text: { pl: 'Osobne ustawienia i makro do każdej gry lub zadania.', en: 'Separate settings and a macro for each game or task.' } },
      { icon: 'bell', title: { pl: 'Praca w tle', en: 'Runs in the background' }, text: { pl: 'Chowa się do ikony przy zegarze, a skróty działają dalej.', en: 'Hides in the system tray while the shortcuts keep working.' } },
      { icon: 'shield', title: { pl: 'Szybkie zatrzymanie', en: 'Quick stop' }, text: { pl: 'Przesunięcie kursora w lewy górny róg ekranu zatrzymuje klikanie.', en: 'Moving the cursor to the top left corner of the screen stops the clicking.' } },
    ],
    info: [
      { label: { pl: 'Etap', en: 'Stage' }, value: { pl: 'Wczesna beta', en: 'Early beta' } },
      { label: { pl: 'System', en: 'System' }, value: { pl: 'Windows 10 lub 11', en: 'Windows 10 or 11' } },
      { label: { pl: 'Język', en: 'Language' }, value: { pl: 'Polski', en: 'Polish' } },
      { label: { pl: 'Aktualizacje', en: 'Updates' }, value: { pl: 'Automatyczne, można wyłączyć', en: 'Automatic, can be turned off' } },
    ],
  },
];
