# Tasks

## 1. Samenstelling van de toets

- [x] 1.1 In `src/lib/quiz.ts` `QUIZ_COUNT` op 1 en `QUIZ_VERSION` op 3 zetten en de commentaar over de versies aanvullen (versie 3: 1 opgave met 2 subnetten). Commentaar in `src/ui/quiz-state.ts` over "altijd 3 opgaves" aanpassen.
- [x] 1.2 `tests/quiz.test.ts` bijwerken: `QUIZ_COUNT` is 1, `generateQuiz` geeft 1 opgave, `quizVersion()` is `3.3`, een link met `v=3.2` en een link met `v=3` worden als verouderd gemeld. Verifiëren met `npx vitest run tests/quiz.test.ts`.

## 2. Toetsscherm met één opgave

- [x] 2.1 In `src/exercises/quiz.ts` de navigatie verwijderen: geen Vorige/Volgende, geen indienknop bovenaan, geen `go`. De koptekst wordt "Opgave". Enter of de knop "Toets indienen" opent meteen de bevestiging. `current` verdwijnt uit `QuizProgress` en `emptyProgress` (`src/ui/quiz-state.ts`) en uit de startcode.
- [x] 2.2 `.quiz-nav` en `.quiz-bar` in `src/style.css` aanpassen of verwijderen, zodat de knop "Toets indienen" netjes onder de opgave staat. Verifiëren met `npm run dev`: `#/toets` toont 1 opgave met enkel "Toets indienen".
- [x] 2.3 `tests/ui/quiz.test.ts` bijwerken. Navigatietests (Vorige/Volgende, "Opgave k van 3", herladen op opgave 3) vervallen. In de plaats komen tests voor: 1 zichtbare opgave met kop "Opgave", geen knoppen Vorige/Volgende, Enter in het laatste veld opent de bevestiging, herladen behoudt de antwoorden, en `v=3.2` en `aantal=5&v=3` tonen de melding en worden `v=3.3`. Verifiëren met `npx vitest run tests/ui/quiz.test.ts`.

## 3. Resultaat zonder score per opgave

- [x] 3.1 In het resultaatscherm de tabel "Score per opgave" en de regels per opgave in de kopieertekst verwijderen. De titel van de uitwerking wordt "Uitwerking" en de hoogte van het tekstvak voor kopiëren wordt aangepast. De ongebruikte `.quiz-scores`-regels in `src/style.css` verwijderen.
- [x] 3.2 In `tests/ui/quiz.test.ts` nagaan dat er geen `.quiz-scores` meer is, dat de kopieertekst de totaalscore bevat maar geen regel "Opgave 1", en dat er 1 uitwerking is. Verifiëren met `npx vitest run tests/ui/quiz.test.ts`.

## 4. Teksten en documentatie

- [x] 4.1 In `src/i18n/nl.ts` en `src/i18n/en.ts` de ondertitel en de startpaginakaart aanpassen naar "één opgave" / "one exercise", `work` en de koptekst omzetten naar een vaste tekst, en de ongebruikte sleutels verwijderen (`progress`, `previous`, `next`, `perExercise`, `exercise`, `colExercise`, `colScore`). Verifiëren met `npx vitest run tests/ui/i18n.test.ts` (geen Nederlandse woorden in EN, zelfde sleutels).
- [x] 4.2 `README.md` bijwerken: tabel met oefeningen ("1 opgave Subnetten …"), sectie Toets ("altijd 1 opgave"), toetslink `v=3.3`, en de vermelding dat links van eerdere versies (`v=3`, `v=3.2`) de melding tonen. Verifiëren met een zoekopdracht dat "3 opgaves" en "3.2" alleen nog in de uitleg over oudere versies voorkomen.

## 5. Integratie

- [x] 5.1 `npm test` en `npm run build` slagen zonder fouten.
- [x] 5.2 Handmatig in de browser (`npm run dev`) een toets volledig afleggen in NL en EN: starten, invullen, herladen, indienen, resultaat, afdrukvoorbeeld en kopiëren tonen geen score per opgave en geen navigatie.
- [x] 5.3 `openspec validate toets-een-opgave --strict` slaagt.

## Workflow follow-up

- Na review de change archiveren (`/openspec-archive-change`), zodat `openspec/specs/toetsmodus/spec.md` bijgewerkt wordt.
- Na het archiveren de `## Purpose` van `openspec/specs/toetsmodus/spec.md` met de hand aanpassen ("een reeks subnetopgaves" → "één subnetopgave"). Een delta kan de Purpose niet wijzigen.
- Daarna in de hoofdspec nagaan dat er geen verwijzingen naar meerdere opgaves meer staan (zoek op "opgaves", "opgave 2", "opgave 3", "van 5").
