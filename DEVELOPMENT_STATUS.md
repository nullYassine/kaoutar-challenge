# Development status

## Checkpoint · 2026-12-10

Architecture V16.0 remains the course specification. The application runs with React, TypeScript, Vite, HashRouter and the existing Dexie database. Existing answer and module score keys are preserved.

### Implemented

- Home progress, day overviews, all 30 day routes and all 210 module routes.
- Accessible lesson navigation with a persistent timer, separately recorded completion and bounded self-assessment scores.
- Tag 01 grammar notes and objective practice, vocabulary and Redemittel, bilingual reading and comprehension, guided writing, a speaking prompt, and a review page with printable summary and error notes.
- Saved exercise drafts and objective answer attempt histories, resumable flashcards with one-time mastery XP, and validated JSON backup and transactional restore.
- Reproducible dependency install and Pages workflow. The target Pages URL returned HTTP 404 during this checkpoint.

### Content status

- **0 of 30 days meet the full definition of done.** Six Tag 01 modules have usable content and still require full V16 review. Tag 01 listening includes a real playlist episode with YouTube metadata allowing embed, but in-page playback, detailed listening tasks, timestamps and answer keys still require verification.
- Tags 02–30 contain curriculum headings and available routes. Their lesson content and the final assessments are pending.
- Pending shared features include automatic module scoring from weighted tasks, adaptive revision, consolidated error review, full typed JSON content validation, and complete educational and accessibility review.

### Verification

Production build and TypeScript validation passed. Vitest passed four unit tests. Seven Playwright tests passed in Chromium and cover the 30 day routes, the 210 module routes, invalid routes, Arabic reveal, objective feedback and reload, flashcard XP, module completion, responsive home layouts, timer and writing persistence, and JSON backup and restore.
