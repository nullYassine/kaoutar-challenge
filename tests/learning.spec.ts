import { expect, test } from '@playwright/test';

test('all days and modules are directly accessible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', {name: /^Tag \d\d/})).toHaveCount(30);
  for (let day = 1; day <= 30; day++) {
    await page.goto('/#/tag/' + day);
    const links = page.locator('a.module');
    await expect(links).toHaveCount(7);
    const modules = await links.evaluateAll(items => items.map(item => ({
      href: item.getAttribute('href')!,
      title: item.querySelector('strong')!.textContent!,
    })));
    for (const module of modules) {
      await page.goto('/' + module.href);
      await expect(page.getByRole('heading', {name: module.title, exact: true})).toBeVisible();
      await expect(page.locator('.lesson-content').getByRole('heading').first()).toBeVisible();
      await expect(page.getByText('Vollständige Inhalte folgen.')).toHaveCount(0);
    }
  }
  await page.goto('/#/tag/31/modul/999');
  await expect(page.getByRole('heading', {name: 'Seite nicht gefunden'})).toBeVisible();
});

test('answers persist after refresh and show feedback', async ({ page }) => {
  await page.goto('/#/tag/1/modul/0');
  await page.getByText('Auf Arabisch').first().click();
  await expect(page.locator('[lang=ar]').first()).toBeVisible();
  await page.getByRole('button', {name: 'Weiter zu Übungen'}).click();
  const answer = page.getByRole('textbox').first();
  await answer.fill('Morgens lerne ich Deutsch.');
  await page.getByRole('button', {name: 'Antwort prüfen'}).first().click();
  await expect(page.getByText('✓ Richtig', {exact: false})).toBeVisible();
  await page.reload();
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  await expect(answer).toHaveValue('Morgens lerne ich Deutsch.');
});

test('flashcard XP survives a restart and cannot be earned twice', async ({ page }) => {
  await page.goto('/#/tag/1/modul/1');
  await page.getByRole('button', {name: 'Flashcards', exact: true}).click();
  await page.getByRole('button', {name: 'Gewusst', exact: true}).click();
  for (let card = 1; card < 15; card++) {
    await page.getByRole('button', {name: 'Nicht gewusst', exact: true}).click();
  }
  await expect(page.getByText('Lernrunde beendet.', {exact: false})).toBeVisible();
  await page.getByRole('button', {name: 'Neu starten'}).click();
  await page.getByRole('button', {name: 'Gewusst', exact: true}).click();
  await expect(page.getByText('10 XP', {exact: false})).toBeVisible();
});

test('module completion and score are separate across reloads', async ({ page }) => {
  await page.goto('/#/tag/1/modul/4');
  await page.getByRole('button', {name: 'Ergebnis', exact: true}).click();
  await page.getByRole('spinbutton').fill('3');
  await page.getByRole('button', {name: 'Punkte speichern'}).click();
  await page.getByRole('checkbox', {name: 'Modul abgeschlossen'}).check();
  await page.goto('/#/tag/1/ergebnis');
  await expect(page.getByText('Schreiben · 3 / 15 · ✓ Abgeschlossen')).toBeVisible();
});

test('home fits mobile, tablet and desktop widths', async ({ page }) => {
  await page.goto('/');
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({width, height: 800});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('timer and writing draft survive refresh', async ({ page }) => {
  await page.goto('/#/tag/1/modul/4');
  await page.getByRole('button', {name: 'Start', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Pause', exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  const draft = page.getByRole('textbox').last();
  await draft.fill('Liebe Julia, ich lerne jeden Morgen Deutsch.');
  await page.reload();
  await expect(page.getByRole('button', {name: 'Pause', exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Pause', exact: true}).click();
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  await expect(draft).toHaveValue('Liebe Julia, ich lerne jeden Morgen Deutsch.');
  await expect(page.getByText('7 Wörter', {exact: false})).toBeVisible();
});

test('a JSON backup can restore saved quiz answers', async ({ page }) => {
  await page.goto('/#/lerndaten');
  page.on('dialog', dialog => dialog.accept());
  const file = {name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({
    version: 1, records: [{key: '1:grammar0', value: 'Morgens lerne ich Deutsch.'}],
  }))};
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.getByRole('status')).toHaveText('Lernstand wiederhergestellt.');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Sicherung herunterladen'}).click();
  expect((await downloaded).suggestedFilename()).toBe('kaoutar-lernstand.json');
  await page.goto('/#/tag/1/modul/0');
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  await expect(page.getByRole('textbox').first()).toHaveValue('Morgens lerne ich Deutsch.');
});

test('day two has its own grammar practice and flashcards', async ({ page }) => {
  await page.goto('/#/tag/2/modul/0');
  await expect(page.getByRole('heading', {name: /Regel 01.*Personalpronomen/})).toBeVisible();
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  await page.getByRole('textbox').first().fill('Sie');
  await page.getByRole('button', {name: 'Antwort prüfen'}).first().click();
  await expect(page.getByText('✓ Richtig', {exact: false})).toBeVisible();
  await page.goto('/#/tag/2/modul/1');
  await page.getByRole('button', {name: 'Flashcards', exact: true}).click();
  await expect(page.getByRole('button', {name: /die Eltern/})).toBeVisible();
  await page.getByRole('button', {name: 'Gewusst', exact: true}).click();
  await expect(page.getByRole('button', {name: /die Geschwister/})).toBeVisible();
});

test('the final days have distinct speaking and writing assessments', async ({ page }) => {
  await page.goto('/#/tag/29/modul/5');
  await expect(page.getByText(/^A2-Sprechaufgabe/)).toBeVisible();
  await page.goto('/#/tag/30/modul/4');
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  await expect(page.getByRole('textbox', {name: /^B1-Check/})).toBeVisible();
  await expect(page.getByText(/Ziel: 90–120/)).toBeVisible();
});

test('the JSON course renders day-specific reading and listening content', async ({ page }) => {
  await page.goto('/#/tag/2/modul/2');
  await expect(page.getByRole('heading', {name: 'Ein Familienporträt'})).toBeVisible();
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  await expect(page.locator('.lesson-content textarea')).toHaveCount(7);
  await page.goto('/#/tag/2/modul/3');
  await page.getByText('Transkript anzeigen', {exact: true}).click();
  await expect(page.getByText(/Diesen Sonntag bin ich bei Oma/)).toBeVisible();
  await page.goto('/#/tag/2/modul/5');
  await page.getByRole('button', {name: 'Übungen', exact: true}).click();
  await expect(page.getByText('Vertiefungsfrage', {exact: true})).toHaveCount(12);
});
