# Design

## Context

- De site is volledig statisch (FTP, hash-router). De enige server-side code is `public/ip.php`, en die bewaart niets.
- Nu leest `readQuizState` (`src/ui/quiz-state.ts`) de seed uit de hash, of kiest er een en zet die met `replaceState` in de URL. De voortgang staat in `sessionStorage` onder `subnetting.toets.<seed>.v<versie>`, met terugval op een `Map` in het geheugen. De seed is dus tegelijk de sleutel van de toets, en daarom geeft dezelfde link in een nieuw tabblad een lege toets met dezelfde opgave.
- `quizPage` (`src/exercises/quiz.ts`) kiest uit de voortgang tussen startscherm, opgave en resultaat. De router roept bij een taalwissel `rerender` aan, en die bouwt de pagina opnieuw op.
- Browsers kopiëren `sessionStorage` als je een tabblad dupliceert. Een tabblad dat via "Dupliceren" of via "Openen in nieuw tabblad" van een link ontstaat, kan dus dezelfde sessiegegevens krijgen.
- Motivatie: zie proposal.md, "Why". Gedrag: zie specs/toetsmodus/spec.md.

## Goals / Non-Goals

**Goals:**

- Omzeilen zonder ontwikkelaarstools onmogelijk maken (tweede tabblad, gedupliceerd tabblad, zelfgekozen seed).
- Docenten een betrouwbare manier geven om een afdruk na te kijken: de nakijklink en de duur.
- Bestaande toetslinks op afdrukken blijven bruikbaar.

**Non-Goals:**

- Bescherming tegen ontwikkelaarstools, aangepaste code of het namaken van een afdruk. Daarvoor zijn server-side opslag en server-side controle nodig (zie Alternatieven).
- Afkijken tussen studenten verhinderen (ander scherm, chat).
- Een overzicht voor de docent of centrale opslag van resultaten.

## Decisions

### 1. Poging-id per tabblad, poging in `localStorage`

Een poging (`QuizAttempt`) bevat: `id`, `seed`, `version`, `name`, `ip`, `startedAt`, `submittedAt`, `started`, `submitted` en `answers`. Pogingen staan in `localStorage` onder `subnetting.toets.poging.<id>`. Het tabblad onthoudt enkel zijn eigen poging-id in `sessionStorage` (`subnetting.toets.huidig`). De `id` is een willekeurige tekenreeks (`crypto.randomUUID`, met terugval op `Math.random`) en staat los van de seed.

- **Waarom**: een gedupliceerd tabblad kopieert de poging-id en wijst dus naar **hetzelfde** record. Dat record houdt `submitted` bij voor alle tabbladen samen, en zo werkt "Eén poging over tabbladen heen". Een nieuw tabblad heeft geen id en begint dus een nieuwe poging.
- **Alternatief**: alles in `sessionStorage`, zoals nu. Een gedupliceerd tabblad krijgt dan een kopie en geen gedeeld record: in het duplicaat leeg indienen laat het origineel ongemoeid. Dat is precies het lek.
- **Alternatief**: `BroadcastChannel` om te melden dat er ingediend is. Dat helpt niet als het andere tabblad pas later geopend of herladen wordt; een gedeeld record wel.

### 2. Seed kiezen bij de eerste weergave van het startscherm

Toont het tabblad het startscherm zonder poging-id, dan wordt meteen een poging aangemaakt met een nieuwe `randomSeed()`, en de naam wordt in dat record bewaard. Zo blijft de naam behouden bij herladen of een taalwissel, zoals nu. De URL blijft `#/toets`. Staat er geen `seed` in de URL, dan wordt er niets met `replaceState` geschreven, behalve het verwijderen van `aantal` of `v`.

- **Alternatief**: de seed pas kiezen bij "Start toets". Dan is er voor het starten een apart concept-record nodig voor de naam. Dat is meer code, terwijl de seed voor het starten nergens getoond wordt.

### 3. Routering: `seed` in de URL = nakijkmodus

`readQuizState` geeft een unie terug: `{ mode: 'quiz' }` of `{ mode: 'review', seed, outdated }`. Is `seed` geldig, dan volgt de nakijkmodus; `aantal` wordt verwijderd en `v` aangevuld zoals nu. Een ongeldige seed (bv. `seed=abc`) leidt naar het startscherm, en de parameter wordt uit de URL gehaald.

Het nakijkscherm toont: titel, de melding (`role="status"`), eventueel de melding over een oudere versie, `subnetAssignmentHtml(ex)` en `subnetSolutionHtml(ex)`, plus een link "Een toets afleggen" naar `#/toets`. `subnetSolutionHtml` krijgt `answers` als optionele parameter: zonder antwoorden vervallen de kop "Overzicht" en het overzicht met "jij: …". De oefening Subnetten en het resultaat geven altijd antwoorden mee en blijven dus gelijk.

- **Menu-item "Toets" in de nakijkmodus**: de router blokkeert een klik op het menu-item van de huidige pagina (issue #5) en vergelijkt daarvoor enkel het pad. In de nakijkmodus (`#/toets?seed=…`) zou "Toets" dus niets doen. Beslissing: de router blokkeert niet als de root het attribuut `data-nav-leave` heeft. Het nakijkscherm zet dat attribuut, en `render` verwijdert het voor elke pagina. De vergelijking op de volledige hash doen is geen optie: dan wist een klik op "Subnetten" in `#/subnetten?seed=…` weer de opgave (issue #5).

### 4. Synchronisatie tussen tabbladen

- Bij elke schrijfactie (`updateProgress`) wordt het record eerst opnieuw gelezen. Is het intussen `submitted`, dan wordt er niets geschreven en toont het tabblad het resultaat. Dat dekt "Indienen in een verouderd tabblad" en voorkomt dat een oud tabblad antwoorden overschrijft na het indienen.
- Een `storage`-listener (één keer geregistreerd, enkel actief op `#/toets`) toont het resultaat zodra het record van de eigen poging `submitted` wordt.
- Bij een gedupliceerd tabblad dat nog niet ingediend is, schrijven beide tabbladen naar hetzelfde record: het laatste snapshot wint. Dat is aanvaardbaar; het andere tabblad toont pas na herladen de nieuwe waarden. Live synchroniseren van de invulvelden is niet nodig.

### 5. Tijd

`startedAt` (ISO) wordt gezet bij "Start toets" (vervangt het bestaande `date`) en `submittedAt` bij de bevestiging. De duur is `submittedAt − startedAt`, afgerond naar beneden op seconden, en wordt getoond als `{m} min {s} s`. Tijdstippen in `toLocaleTimeString` met de bestaande locale (`nl-BE` / `en-GB`). Op het scherm en de afdruk komen die gegevens in de bestaande `dl.quiz-meta`; de afdruk moet op één A4 blijven passen.

### 6. Opruimen en terugval

Bij het laden van de toetspagina worden de records `subnetting.toets.poging.*` met een `startedAt` (of aanmaakmoment) ouder dan 24 uur gewist, en ook de oude sleutels `subnetting.toets.<seed>.v*` in `sessionStorage`. Lukt `localStorage` niet, dan gaat het record naar de bestaande `Map` in het geheugen. De toets werkt dan zolang de pagina open is, maar zonder bescherming tussen tabbladen; dat staat in de README.

### 7. Versie

`QUIZ_VERSION` blijft 3, omdat de opgave per seed niet verandert. Oude afdrukken met `v=3.3` openen daardoor de nakijkmodus zonder melding. In de poging wordt `version` bewaard. Komt er later een nieuwe versie, dan toont het resultaat van een oude poging de melding over een oudere versie (zelfde mechanisme als nu).

### Alternatieven voor de hele aanpak (niet gekozen)

- **Slot per browser met behoud van gedeelde links**: dit houdt het tweede tabblad tegen, maar niet een privévenster, een andere browser of een zelfgekozen seed.
- **Server via PHP** (seed uitgeven, start en indienen registreren, overzicht voor de docent): dit geeft echte controle, maar vraagt opslag van persoonsgegevens (GDPR), een schrijfbare map en meer onderhoud. De uitwerking blijft bovendien uit de code af te leiden zolang de opgave in de browser gemaakt wordt. Dit kan later bovenop deze wijziging komen.

## Risks / Trade-offs

- [Seed blijft leesbaar via ontwikkelaarstools (`localStorage`), en met de nakijklink krijg je dan de uitwerking] → Aanvaard. De README noemt dit als restrisico. De duur op de afdruk maakt een verdacht snelle toets zichtbaar.
- [Een privévenster of andere browser start gewoon een nieuwe toets] → Dat geeft een **andere** opgave, dus de uitwerking van de ene helpt niet voor de andere. Wel kan een student zo meerdere keren proberen en de beste afdruk indienen. Daartegen helpt alleen dat de docent de toets klassikaal laat afleggen en het indienen controleert. Dit staat in de README.
- [Gedeelde pc's: naam en IP-adres in `localStorage`] → Wissen na 24 uur. Het IP-adres is al beperkt tot wat `ip.php` teruggeeft.
- [Docenten die toch één opgave voor de hele klas willen] → Niet meer mogelijk als toets (BREAKING in proposal.md). De nakijklink blijft bruikbaar voor een klassikale bespreking.
- [Race tussen twee tabbladen die tegelijk indienen] → Beide lezen het record opnieuw voor ze schrijven. In het slechtste geval wint het laatste snapshot, met een even eerlijk resultaat. Er is geen tweede uitwerking die vooraf gezien kan worden.

## Migration Plan

- Uitrollen zoals elke versie (`npm run build`, `dist/` naar FTP). Een student die tijdens de uitrol in een toets zit, verliest bij herladen zijn oude `sessionStorage`-toets: de oude sleutel wordt niet meer gelezen. Daarom niet uitrollen tijdens een toetsmoment.
- Terugdraaien: de vorige `dist/` terugzetten. Pogingen in `localStorage` worden dan genegeerd en na 24 uur door niemand meer gewist; ze zijn onschadelijk.
