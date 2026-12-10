# Development status

## JSON course integration

The app uses the 30 daily records from the V16.0 content export in `src/data/course/`. The home and day navigation read the generated index. The module route loads each daily record on demand and uses its lessons, exercises, solutions and point values. Timer, result and flashcard storage keys stay compatible with earlier releases. Existing drafts keep their previous keys where the prompts and answer format match.

## 30-day course release

- All 30 days and 210 module routes have lesson content. Days 02–30 have two grammar topics, 15 German–Arabic vocabulary items, five expressions, two bilingual reading texts, a listening exercise, a writing task, a speaking activity and a daily review.
- The published prototype layout is used across days. Each module offers saved practice and a result page. Completion and scores are kept locally. Open answers have sample responses or correction prompts.
- Days 07, 14 and 21 are review days. Day 29 is an original A2 simulation. Day 30 is an original B1 readiness check and a learning reflection. These assessments use the app's self-assessment flow.
- The original Tag 01 listening lesson includes its playlist video and a separate transcript-based practice clip. Days 02–30 use authored listening passages with browser speech synthesis and a transcript. Episode-specific playlist materials remain pending.
- Days 02–30 are more concise than Tag 01, with shorter reading passages and vocabulary entries that focus on the German term and Arabic meaning. The full V16.0 depth, external listening verification and automatic weighted or adaptive scoring remain pending.

## Verification

The production workflow runs TypeScript, Vitest and Chromium tests before deploying to GitHub Pages. The browser suite covers content on all day and module routes, saved answers, flashcards, review routes and the final assessments.
