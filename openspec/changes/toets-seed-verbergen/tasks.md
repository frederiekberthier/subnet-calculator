# Tasks

## 1. Pogingen en opslag (`src/ui/quiz-state.ts`)

- [x] 1.1 `QuizProgress` vervangen door `QuizAttempt` (`id`, `seed`, `version`, `name`, `ip`, `startedAt`, `submittedAt`, `started`, `submitted`, `answers`). `loadAttempt`/`saveAttempt` toevoegen: het record staat in `localStorage` onder `subnetting.toets.poging.<id>`, met terugval op de bestaande `Map` in het geheugen. `currentAttemptId`/`setCurrentAttemptId`/`clearCurrentAttemptId` toevoegen voor `sessionStorage` `subnetting.toets.huidig`. `newAttempt()` toevoegen: nieuwe id (`crypto.randomUUID` met terugval op `Math.random`) en `randomSeed()`. Verifiëren met unit-tests in `tests/ui/quiz.test.ts`: een nieuwe poging heeft een andere seed en id, opslaan en lezen werkt, en met geblokkeerde `localStorage` blijft de poging in het geheugen.
- [x] 1.2 `purgeOldAttempts(now)` toevoegen: wist pogingen ouder dan 24 uur en de oude sleutels `subnetting.toets.<seed>.v*` in `sessionStorage`. Verifiëren met een test met een vaste tijd (`vi.setSystemTime`): een poging van 25 uur oud verdwijnt, een van 1 uur oud blijft.
- [x] 1.3 `readQuizState` herschrijven naar `{ mode: 'quiz' } | { mode: 'review', seed, outdated }`. Met een geldige `seed` volgt de nakijkmodus: `aantal` weg, `v` aangevuld. Zonder seed blijft de URL `#/toets`, zonder `seed` of `v`. Een ongeldige seed wordt uit de URL gehaald (startscherm). Verifiëren met tests: `#/toets` blijft `#/toets`; `#/toets?seed=12345&v=3.3` → review zonder melding; `v=3.2` en `aantal=5&v=3` → review met melding, zonder `aantal`.

## 2. Toetsverloop met verborgen seed (`src/exercises/quiz.ts`)

- [x] 2.1 `quizPage` in toetsmodus: `purgeOldAttempts`, dan de poging van dit tabblad lezen of er een nieuwe aanmaken (design, beslissing 2), en daarna startscherm, opgave of resultaat tonen op basis van die poging. `updateProgress` werkt op de poging en schrijft niets als het record intussen `submitted` is (dan volgt het resultaat). "Start toets" zet `startedAt`; de bevestiging zet `submittedAt`. Bestaande tests in `tests/ui/quiz.test.ts` aanpassen: de URL bevat geen `seed` meer, en herladen en een taalwissel behouden de antwoorden. Verifiëren met `npx vitest run tests/ui/quiz.test.ts`.
- [x] 2.2 Synchronisatie tussen tabbladen: één `storage`-listener die op `#/toets` het resultaat toont zodra de eigen poging `submitted` wordt, en een controle vlak voor het indienen. Verifiëren met tests: twee "tabbladen" met dezelfde poging-id (zelfde `localStorage`, een `StorageEvent` sturen). Na indienen in het ene toont het andere het resultaat; bevestigen in het verouderde tabblad overschrijft de antwoorden niet. Een tabblad zonder poging-id (nieuw tabblad) krijgt een andere seed.
- [x] 2.3 "Nieuwe toets": poging-id van het tabblad wissen, `location.hash = '#/toets'`, en als de hash al `#/toets` was, de pagina zelf opnieuw tonen. De naam mag vooraf ingevuld blijven. Verifiëren met een test: na "Nieuwe toets" en starten is de seed anders, de URL is `#/toets` en de vorige poging staat nog als ingediend in de opslag.

## 3. Nakijkmodus

- [x] 3.1 `subnetSolutionHtml(ex, answers?)` in `src/exercises/subnet-task.ts`: zonder `answers` vervallen de kop "Overzicht" en het overzicht. Verifiëren met `npx vitest run tests/ui/subnet-task.test.ts tests/ui/subnet.test.ts` (oefening Subnetten ongewijzigd) en een nieuwe test zonder antwoorden (geen `.overview`).
- [x] 3.2 Nakijkscherm in `src/exercises/quiz.ts`: titel, melding (`role="status"`), melding over een oudere versie, de opgave, de uitwerking zonder antwoorden en een link "Een toets afleggen" naar `#/toets`. Geen invulvelden, geen naamveld, geen startknop. De root krijgt `data-nav-leave`. Verifiëren met tests: `#/toets?seed=12345&v=3.3` toont de opgave van `generateQuiz(12345)` (zelfde netwerk en gevraagde subnetten) en 0 `input`-elementen; met `?lang=en` is de melding Engelstalig.
- [x] 3.3 Router (`src/router.ts`): `render` verwijdert `data-nav-leave` voor elke pagina; de klikbeveiliging op het menu blokkeert niet als de root `data-nav-leave` heeft. Verifiëren met `tests/ui/router.test.ts`: een klik op "Toets" in de nakijkmodus gaat naar het startscherm, en een klik op "Subnetten" in `#/subnetten?seed=…` laat de opgave staan (issue #5).

## 4. Tijd en nakijklink op het resultaat

- [x] 4.1 Resultaatpagina, afdruk en kopieertekst: start, ingediend, duur (`{m} min {s} s`) en de nakijklink (label "Nakijklink" / "Review link", met `seed` en `v`, zonder `lang`). De oude `date` vervalt ten voordele van `startedAt`. Verifiëren met tests met `vi.setSystemTime`: start 10:02:10, indienen 10:16:15 → "14 min 5 s" op het scherm en in de kopieertekst; de nakijklink bevat de seed van de poging; na herladen dezelfde tijden.
- [x] 4.2 Afdrukopmaak in `src/style.css` nakijken met de extra regels in `dl.quiz-meta`. Verifiëren in het afdrukvoorbeeld (`npm run dev`, A4 staand, standaardmarges): de afdruk past op één blad, met en zonder fouten.

## 5. Teksten en documentatie

- [x] 5.1 `src/i18n/nl.ts` en `src/i18n/en.ts`: nieuwe sleutels (nakijktitel, nakijkmelding, link "Een toets afleggen", start, ingediend, duur, "Nakijklink") en een nieuwe `tabNote`: elk nieuw tabblad start een andere toets, dus blijf in dit tabblad. Verifiëren met `npx vitest run tests/ui/i18n.test.ts` (zelfde sleutels, geen Nederlandse woorden in EN).
- [x] 5.2 `README.md` bijwerken. In de sectie Toets: verborgen seed, één poging over tabbladen heen, tijd op het resultaat en opruimen na 24 uur. De sectie Toetslink wordt Nakijklink: een link met seed opent de nakijkmodus, ook voor oude afdrukken, en iedereen dezelfde toets geven kan niet meer. Onder "Geen examen" de restrisico's: ontwikkelaarstools, privévenster of andere browser (andere opgave, meerdere pogingen mogelijk), en geen bescherming tussen tabbladen als opslag geblokkeerd is. Verifiëren door te zoeken naar "dezelfde link geeft iedereen": dat mag niet meer voorkomen.

## 6. Integratie

- [x] 6.1 `npm test` en `npm run build` slagen zonder fouten.
- [x] 6.2 Handmatig in de browser (`npm run dev`): (a) toets starten, de URL blijft `#/toets`; (b) het tabblad dupliceren, in het duplicaat indienen, en het origineel toont het resultaat; (c) een nieuw tabblad met `#/toets` geeft een andere opgave; (d) de nakijklink van het resultaat toont dezelfde opgave met de uitwerking en zonder invulvelden; (e) in NL en EN; (f) herladen en taalwissel tijdens en na de toets.
- [x] 6.3 `openspec validate toets-seed-verbergen --strict` slaagt.

## Workflow follow-up

- Na review en merge de change archiveren (`openspec archive toets-seed-verbergen`), zodat de spec `toetsmodus` bijgewerkt wordt.
