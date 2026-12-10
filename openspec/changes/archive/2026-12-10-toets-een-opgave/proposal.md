# Proposal

## Why

De toets heeft nu altijd 3 opgaves Subnetten op niveau Expert. Dat is te veel voor de studenten. Eén opgave volstaat om te toetsen of een student het subnetten beheerst.

## What Changes

- Een toets heeft altijd precies **1 opgave** Subnetten op niveau Expert (in plaats van 3). Per opgave blijven er 2 subnetten gevraagd: subnet 1 en één willekeurig ander subnet.
- Tijdens de toets verdwijnt de navigatie tussen opgaves (Vorige/Volgende en de aparte knop "Toets indienen" bovenaan). Onder de opgave staat enkel de knop "Toets indienen".
- De voortgang "Opgave 1 van 1" verdwijnt. De koptekst van de opgave wordt gewoon "Opgave".
- Op de resultaatpagina, in de afdruk en in de gekopieerde tekst verdwijnt de tabel "Score per opgave": die zou gelijk zijn aan de totaalscore.
- De toetsversie in de link gaat omhoog (`v=3.2` → `v=3.3`). Een link van een oudere versie toont de melding dat de opgaves kunnen verschillen, en bewaarde antwoorden van die versie worden niet geladen.
- README: samenstelling van de toets en de toetslink bijwerken.
- **BREAKING** (enkel voor gedeelde toetslinks): een bestaande toetslink met `v=3.2` geeft niet meer dezelfde toets en toont de melding over een oudere versie.

## Capabilities

### New Capabilities

(geen)

### Modified Capabilities

- `toetsmodus`: de toets bevat 1 opgave in plaats van 3. De navigatie tussen opgaves vervalt en de score per opgave verdwijnt uit het resultaat. Ook de scenario's die van 3 opgaves uitgaan worden aangepast: indienen, scoring, uitwerking, afdrukken, kopiëren, bewaren en nieuwe toets.

## Impact

- `src/lib/quiz.ts`: `QUIZ_COUNT` en `QUIZ_VERSION`.
- `src/exercises/quiz.ts`: toetsscherm (navigatie, koptekst) en resultaatscherm (score per opgave, kopieertekst).
- `src/i18n/nl.ts`, `src/i18n/en.ts`: teksten van de toets (startscherm, koptekst van de opgave, beschrijving op de startpagina).
- `tests/quiz.test.ts`, `tests/ui/quiz.test.ts`, `tests/ui/i18n.test.ts`.
- `README.md`.
- De oefening Subnetten (`#/subnetten`) verandert niet.
