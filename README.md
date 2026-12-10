# Kaoutar Challenge — Learning Studio

Eine 30-Tage-Lernwebsite für Deutsch von A1++ bis A2 mit Blick auf B1. Die Startseite und alle Tages- und Modulrouten sind verfügbar. Tag 01 enthält die bisherigen interaktiven Lektionen. Der Inhaltsstand steht in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

## Lokal starten

```sh
npm ci
npm run dev
```

## Tests

```sh
npm test
npm run build
npx playwright install chromium
npx playwright test
```

Lernfortschritt und Antworten bleiben im Browser. Über **Lerndaten** lässt sich der Stand als JSON sichern und wiederherstellen.

## GitHub Pages

Der Workflow prüft und baut die App auf `main` und veröffentlicht sie, sobald GitHub Pages für **GitHub Actions** konfiguriert ist. Die erwartete URL ist https://nullyassine.github.io/kaoutar-challenge/.
