# Tasks

## 1. Ingevuld blad in het resultaatscherm

- [x] 1.1 In `src/i18n/nl.ts` en `src/i18n/en.ts` de sleutels `quiz.sheet` ("Ingevulde opgave" / "Completed exercise") en `quiz.correctAnswer(v)` ("juist: v" / "correct: v") toevoegen. Verifiëren met `npx tsc --noEmit`.
- [x] 1.2 In `src/exercises/quiz.ts` (`resultScreen`) een `<section class="quiz-sheet">` toevoegen met de kop, `subnetAssignmentHtml(ex)` en `subnetFieldsHtml(ex, idPrefix(0))`. De vakjes vullen met `progress.answers` en `readonly` met `tabindex="-1"` maken, en ze markeren met `evaluateSubnetTask(..., true)`. Na elk waardeblok een `.sheet-mark` zetten: "✓", of "✗ juist: …" uit `Answer.correct`. Verifiëren met de tests uit 1.3.
- [x] 1.3 In `tests/ui/quiz.test.ts` tests toevoegen voor het blad: de opgave staat erin, de ingevulde waarden staan in de vakjes (ook een leeg adres), een juist veld krijgt "✓" zonder juist antwoord, een fout veld (masker met één fout vakje) krijgt "✗ juist: <masker>", een leeg veld krijgt "✗ juist: …", het aantal markeringen is 13, en alle vakjes zijn `readonly`. De test "na bevestigen: geen invulvelden meer" aanpassen: geen bewerkbare invoervakken. Verifiëren met `npx vitest run tests/ui/quiz.test.ts`.

## 2. Afdrukopmaak

- [x] 2.1 In `src/style.css` `.quiz-sheet` op het scherm verbergen. In `@media print` het blad tonen, `.qa` op het blad een derde kolom geven voor `.sheet-mark`, de subnetkaarten onder elkaar zetten, de opmaak compacter maken en `print-color-adjust: exact` op de gemarkeerde vakjes zetten. Verifiëren met een test die controleert dat `.quiz-sheet` buiten `@media print` verborgen is en erin getoond wordt (zelfde aanpak als de bestaande test op de afdrukopmaak).
- [x] 2.2 In de browser (Edge, `npm run dev`) een PDF van de resultaatpagina maken in afdrukmodus. Eén keer met een gemengde toets (juist, fout en leeg), één keer met alles fout ingevuld, telkens in NL en EN. Controleren dat de PDF 1 bladzijde telt en dat het blad de opgave, de waarden en de markeringen leesbaar toont. Op het scherm mag het blad niet zichtbaar zijn (screenshot).

## 3. Teksten en documentatie

- [x] 3.1 `tests/ui/i18n.test.ts`: de Engelse resultaatpagina, met het blad, bevat geen Nederlandse woorden (zoals "juist"). Verifiëren met `npx vitest run tests/ui/i18n.test.ts`.
- [x] 3.2 `README.md`, sectie Toets: bij **Afdrukken** vermelden dat de afdruk ook de opgave en de ingevulde velden bevat, met ✓/✗ en het juiste antwoord bij fouten, op één A4, en zonder uitwerking. Verifiëren door de sectie na te lezen tegen de spec.

## 4. Integratie

- [x] 4.1 `npm test` en `npm run build` slagen zonder fouten.
- [x] 4.2 `openspec validate toets-afdruk-ingevuld --strict` slaagt.

## Workflow follow-up

- Na review de change archiveren (`/openspec-archive-change`).
