# Indeksowanie i odczyt przez AI

## Wdrożone w projekcie

- `@astrojs/sitemap` generuje mapę sześciu publicznych stron podczas buildu.
- `robots.txt` wskazuje mapę i reguły robotów. Przyjęta polityka: wyszukiwanie
  i odpowiedzi AI dozwolone, trenowanie modeli wyłączone. Zmiana polityki:
  `src/pages/robots.txt.ts`. Content Signals to rozszerzenie, nie uniwersalnie
  obsługiwany standard ani techniczna blokada dostępu.
- Każda strona ma canonical, link do mapy i alternatywnej treści Markdown.
  Barba aktualizuje canonical oraz adres Markdown przy przejściu między stronami.
- `/content/*.md` powstają z wyrenderowanej treści `main`, bez formularzy i skryptów.
  Nie zawierają danych wpisywanych przez użytkowników. Generowane przy buildzie,
  nie w `astro dev`. Są statycznymi alternatywami, nie negocjacją HTTP.
- `llms.txt` podaje publiczne strony, ich Markdown i kontakt.

## Krytyczne ograniczenie obecnego adresu

Strona działa w `https://przemekmiros.github.io/declatering/`.
Roboty szukają reguł wyłącznie w `https://przemekmiros.github.io/robots.txt`.
Plik wygenerowany w `dist/robots.txt` i wdrożony przez to repozytorium jest
dostępny w `/declatering/robots.txt`, co samo w sobie nie aktywuje reguł.

Aby reguły obowiązywały, należy scalić wygenerowaną zawartość z plikiem
`robots.txt` w repozytorium strony użytkownika `PrzemekMiros.github.io`
(zależnie od jego generatora w katalogu publicznym lub głównym).
Nie zastępować reguł innych projektów na tej samej domenie.
Alternatywa: własna domena z tą stroną w katalogu głównym, zmiana `site`
i `base` w Astro oraz konfiguracja DNS/Pages.

Mapę można także zgłosić bezpośrednio w Google Search Console:
`https://przemekmiros.github.io/declatering/sitemap-index.xml`.

## Pozycje audytu, których nie deklarujemy jako naprawionych

| Test | Stan / wymaganie |
| --- | --- |
| Link response headers | Linki HTML są dostępne, ale nie są nagłówkami HTTP Link. Własne nagłówki wymagają warstwy serwera/CDN poza konfiguracją plików GitHub Pages. |
| Markdown Negotiation | Osobne pliki Markdown gotowe. Obsługa `Accept: text/markdown` na adresach stron wymaga serwera/CDN oraz odpowiedniego `Vary: Accept`. |
| DNS-AID | Wymaga własnej domeny, dostępu do DNS i rzeczywistych usług do ogłoszenia. Nie kontrolujemy DNS `github.io`. |
| Search for Agents | Brak backendu wyszukiwania. `llms.txt` i sitemap nie są API wyszukiwania. |
| API Catalog, OAuth/OIDC, Protected Resource, Auth.md | Brak publicznego API, serwera autoryzacji oraz rejestracji agentów. Nie dotyczy obecnego serwisu. |
| MCP, A2A, Agent Skills, ARD, Poppy | Brak takich usług/agenta. Nie publikujemy kart wskazujących na nieistniejące endpointy. |
| WebMCP | Nie wdrożono narzędzi przeglądarkowych dla agentów. Formularz pozostaje standardowym formularzem kontaktowym. |

Testy lokalne i pliki w repozytorium nie potwierdzają wdrożenia ani wyniku
zewnętrznego audytu. Po publikacji sprawdzić odpowiedzi HTTP i ponowić audyt
na właściwym adresie strony.
