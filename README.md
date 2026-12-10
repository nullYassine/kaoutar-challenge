# Kaoutar Challenge — Learning Studio

Eine 30-Tage-Lernwebsite für Deutsch von A1++ bis A2 mit Blick auf B1. Alle Tage sind frei zugänglich. Der Inhaltsstand steht in [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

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

GitHub Actions prüft, baut und veröffentlicht Änderungen auf `main`. Die Website ist unter https://nullyassine.github.io/kaoutar-challenge/ erreichbar.
