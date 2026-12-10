# Design

## Context

Zie proposal.md voor het waarom. Het aantal opgaves zit in `QUIZ_COUNT` (`src/lib/quiz.ts`). Het toetsscherm in `src/exercises/quiz.ts` toont daarnaast per opgave een `<section>` met voortgang ("Opgave k van n") en knoppen Vorige/Volgende, plus een aparte knop "Toets indienen" bovenaan zolang je niet op de laatste opgave staat. De voortgang onthoudt `current` (huidige opgave) in de sessionStorage-sleutel `subnetting.toets.<seed>.v<versie>`. Het resultaatscherm toont een tabel "Score per opgave" en zet per opgave een regel in de kopieertekst.

## Goals / Non-Goals

**Goals:**
- De toets heeft 1 opgave en het scherm bevat geen navigatie meer die bij meerdere opgaves hoort.
- Een oudere toetslink (`v=3.2`, `v=3`) wordt herkend.

**Non-Goals:**
- Het aantal opgaves instelbaar maken (bv. via de link). `aantal` blijft genegeerd.
- Iets veranderen aan de opgave zelf: 2 subnetten, de velden, de scoring en de oefening Subnetten blijven gelijk.

## Decisions

**1. `QUIZ_COUNT = 1`, `QUIZ_VERSION = 3` (link `v=3.3`).**
De opgaveseeds blijven afgeleid van de toetsseed op dezelfde manier (`quizSeeds`). Met dezelfde seed is de enige opgave dus gelijk aan de eerste opgave van de vorige versie. Dat is geen probleem: de versie in de link verandert, dus een oude link toont toch de melding. Bewaarde antwoorden van `v3.2` horen bij een andere sleutel en worden niet geladen.

**2. Gegevensmodel blijft een lijst, het scherm wordt voor één opgave geschreven.**
`generateQuiz` blijft een array teruggeven en de invoervakken houden hun prefix per opgave (`idPrefix(0)`). Scoring, uitwerking en bewaarde antwoorden werken dan ongewijzigd. Uit het toetsscherm verdwijnen de navigatiecode (`go`, Vorige/Volgende, de extra indienknop bovenaan) en het veld `current` in `QuizProgress`. Het formulier dient bij Enter of bij de knop meteen in, met de bevestiging.
- *Alternatief: de navigatie laten staan en verbergen als n = 1.* Afgewezen: dan blijft er code achter die niet getest wordt en nooit draait. Als er later toch meerdere opgaves terugkomen, staat de huidige versie in Git.
- *Alternatief: `generateQuiz` één opgave laten teruggeven in plaats van een lijst.* Afgewezen: dat raakt scoring, resultaat en tests zonder dat het iets oplevert.

**3. Resultaat zonder score per opgave.**
De tabel "Score per opgave" en de regels per opgave in de kopieertekst verdwijnen, want ze zouden gelijk zijn aan de totaalscore. De totaalscore blijft, net als de uitklapbare uitwerking (met de score naast de titel). De titel wordt "Uitwerking" (EN: "Solution") in plaats van "Uitwerking van opgave k".

**4. Teksten.**
- De koptekst boven de opgave wordt "Opgave" (EN: "Exercise"). Die blijft staan als kop, want de sectie gebruikt hem als toegankelijke naam.
- Ondertitel en startpaginakaart zeggen "één opgave" in plaats van "een reeks opgaves".
- `lead(n)` werkt al met enkelvoud ("1 opgave").
- Ongebruikte sleutels verdwijnen in NL en EN: `progress`, `previous`, `next`, `perExercise`, `exercise`, `colExercise`, `colScore`. Zo blijven beide talen dezelfde sleutels hebben.

## Risks / Trade-offs

- [Docenten hebben een toetslink met `v=3.2` gedeeld] → De pagina toont de bestaande melding over een oudere versie. De README vermeldt de nieuwe versie.
- [CSS voor `.quiz-scores` / `.quiz-nav` wordt ongebruikt] → Die regels verwijderen in dezelfde stap. Een zoekopdracht op de klassennamen bevestigt dat ze nergens meer voorkomen.
