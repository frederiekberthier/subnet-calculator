# Design

## Context

- Statische Vite/TypeScript-site zonder framework en zonder server; elke pagina is een `Page`-functie die `root.innerHTML` opbouwt en daarna events koppelt (`src/router.ts`, hash-routing).
- `src/exercises/subnet.ts` bevat in één functie: opgave genereren (`generateSubnet(rng, level)`), het formulier (HTML), de evaluatie (`evaluate(mark)` → `Answer[]` via `fieldAnswer`/`addressAnswer` uit `src/ui/overview.ts`) en de oplossing (`renderSolution`). De toets moet exact dezelfde velden, controle en oplossing gebruiken.
- `readState` in `src/ui/exercise.ts` regelt `seed`, `niveau` en `v` in de URL en onthoudt het niveau in `sessionStorage`; `GENERATOR_VERSION` = 3.
- `router.rerender()` (taalwissel) bewaart enkel invoervelden van het huidige scherm en speelt Controleer/Toon oplossing opnieuw af; voor een toets met meerdere schermen volstaat dat niet.
- Per opgave zijn er 13 tot 21 velden (5 berekeningsvelden + 4 adressen per uitgeschreven subnet, 2 tot 4 subnetten). Een adres telt als één `Answer` (`summarize`).

Zie proposal.md voor het waarom en specs/toetsmodus/spec.md voor de vereisten.

## Goals / Non-Goals

**Goals:**
- Eén bron voor formulier, evaluatie en oplossing van een subnetopgave, gedeeld door oefening en toets.
- Toetsstatus die herladen en taalwissel overleeft zonder server.
- Oefening 3 blijft byte-voor-byte dezelfde opgaves per seed geven.

**Non-Goals:**
- Geen generieke toetsmotor voor alle oefeningen (later uitbreidbaar, maar niet nu ontworpen).
- Geen fraudebestendigheid: de opgaves en antwoorden zijn afleidbaar uit de seed in de link.
- Geen tijdslimiet en geen opslag buiten het tabblad.

## Decisions

### 1. Subnetopgave uitlichten naar een herbruikbare module
Nieuw bestand `src/exercises/subnet-task.ts` met:
- `subnetAssignmentHtml(ex)` – het opgaveblok, en `subnetFieldsHtml(ex, idPrefix)` – de invulvelden (zonder werkbalk en zonder knoppen), met id's voorafgegaan door `idPrefix` zodat meerdere opgaves naast elkaar in de DOM kunnen staan;
- `wireSubnetTask(form, idPrefix)` – invoerfilters, octetvakjes en veldnavigatie;
- `evaluateSubnetTask(form, ex, idPrefix, mark)` → `Answer[]`;
- `subnetSolutionHtml(ex, answers)` – de volledige uitwerking.

`subnet.ts` wordt een dunne pagina die deze functies combineert met werkbalk, Controleer en Toon oplossing.
*Alternatief*: de toets roept `subnetPage` aan in een verborgen container. Verworpen: knoppen en werkbalk zouden verborgen moeten worden en `readState` zou de URL van de toets overschrijven.

### 2. Seeds per opgave afgeleid van de toetsseed
`createRng(toetsseed)` levert met `rng.int(1, 0xffffffff)` achtereenvolgens één seed per opgave; elke opgave wordt gemaakt met `generateSubnet(createRng(opgaveSeed), 3)`. Zo is opgave k onafhankelijk van `aantal` (de eerste 5 opgaves van een toets met `aantal=10` zijn dezelfde als die van `aantal=5`) en kan elke opgave apart gereproduceerd worden.
Dubbele opgaves (zelfde seed) zijn verwaarloosbaar; geen extra controle.
*Alternatief*: één rng doorlopend gebruiken voor alle opgaves. Verworpen: de uitwerking van één opgave is dan niet los te delen.

### 3. Eigen `readQuizState` i.p.v. `readState`
De toets leest `seed`, `aantal` en `v` zelf (`aantal` 1–10, standaard 5) en schrijft ze met `history.replaceState` terug, net als `readState`. Het niveau wordt **niet** uit of naar `sessionStorage` gelezen/geschreven, zodat de toets de niveaukeuze van de oefeningen niet beïnvloedt. De melding voor een oudere `v` hergebruikt `outdatedNoticeHtml`.

### 4. Toetsstatus in `sessionStorage`, sleutel per toets
Sleutel `subnetting.toets.<seed>.<aantal>.v<versie>` met JSON:  
`{ name, date, ipaddress, started, current, submitted, answers: Record<veldsleutel, string> }`.  
Antwoorden worden bij elke `input`-wijziging bewaard (veldsleutel = id van het invoervak, inclusief opgaveprefix). De pagina rendert altijd volledig uit deze status, dus herladen en `router.rerender()` (taalwissel) geven vanzelf hetzelfde scherm. Toegang via try/catch zoals `remember`/`remembered`; zonder opslag werkt de toets, maar overleeft hij herladen niet.
*Alternatief*: `localStorage`. Verworpen: een toets hoort bij één sessie/tabblad; op een gedeelde pc blijven anders antwoorden achter.

### 4b. IP-adres via een eigen PHP-script
De browser kent het eigen IP-adres niet, dus de site vraagt het op bij de eigen server: `public/ip.php` (Vite kopieert `public/` ongewijzigd naar `dist/`, dus het gaat mee met de gewone FTP-upload) geeft `$_SERVER['REMOTE_ADDR']` terug als platte tekst met `Cache-Control: no-store`. Het startscherm roept `fetch('./ip.php')` aan (relatief pad, werkt in elke map) met een time-out van enkele seconden. Het antwoord wordt enkel aanvaard als het een geldig IPv4- of IPv6-adres is; anders (o.a. `npm run dev`, waar Vite de PHP-broncode als tekst teruggeeft, of een server zonder PHP) wordt het "onbekend". Het IP-adres en de datum/tijd worden vastgelegd bij "Start toets" en bewaard in de toetsstatus; de knop Start wacht enkel op de naam, niet op het IP-adres.
Het getoonde adres is het **publieke** adres zoals de server het ziet: achter NAT (campusnetwerk, thuisrouter) delen veel studenten hetzelfde adres. Het is een indicatie, geen identificatie.
*Alternatieven*: externe dienst (bv. api.ipify.org) – verworpen wegens het doorsturen van persoonsgegevens naar een derde partij; student vult het zelf in – verworpen, te vervalsen; WebRTC – geeft in moderne browsers geen lokaal adres meer (mDNS).

### 5. Alle opgaves in de DOM, één zichtbaar
Alle opgaves worden gerenderd, elk in een `<section hidden>` behalve de huidige, met per opgave een eigen `<form>` (zodat de bestaande veldnavigatie per formulier werkt: Enter in het laatste veld = de submitknop Volgende / Toets indienen). Zo werkt evaluatie over alle opgaves zonder herrenderen, en blijven ingevulde waarden staan bij Vorige/Volgende. Enter in het laatste veld van een opgave gaat naar Volgende (niet indienen); het formulier-`submit` wordt onderschept zodat er nooit gecontroleerd wordt tijdens de toets. De router-`rerender` bewaart via de id's ook verborgen velden; de status in `sessionStorage` is daarbij leidend.

### 6. Indienen met een eigen bevestigingsdialoog
Bevestiging via een eigen `<dialog>`-element met het aantal lege velden (telt `Answer`s met status `empty`). `<dialog>` is toegankelijk (focus-trap, Esc) en te testen in happy-dom; `window.confirm` is niet vertaalbaar qua knoppen en blokkeert tests.

### 7. Resultaatpagina
- Score: `answers.filter(ok).length / answers.length` per opgave en totaal; percentage met `Math.round`.
- Per opgave een `<details>` met `subnetSolutionHtml` (overzicht met "jij: …", stappen, binaire uitwerking, tabel).
- **Afdrukken**: `window.print()` + `@media print` in `style.css` die header, footer, knoppen en ingeklapte uitwerkingen verbergt en een kop met naam, datum, IP-adres en toetslink toont.
- **Kopiëren**: `navigator.clipboard.writeText(tekst)`; bij een fout of ontbrekende API een `<textarea readonly>` met de tekst, geselecteerd. Datum via `toLocaleString` in de actieve taal.
- **Nieuwe toets**: navigeert naar `#/toets?aantal=<aantal>` met een nieuwe random seed (startscherm).

### 8. Menu en teksten
Menu-item "Toets" (NL) / "Quiz" (EN) in `index.html` (`data-i18n="menu.quiz"`), een brede vijfde kaart onder de vier oefeningen op de startpagina, nieuwe sectie `quiz` in `nl.ts`/`en.ts`. De codebestanden heten `quiz` (`src/exercises/quiz.ts`, `src/lib/quiz.ts`, `src/ui/quiz-state.ts`) in plaats van `test`, om verwarring met testbestanden te vermijden; de route blijft `#/toets`. Engelse termen: "Quiz", "Start quiz", "Submit quiz", "New quiz", "Copy result", "Print". De i18n-test bewaakt dat er geen Nederlands in de Engelse versie staat. Op gsm moet het menu met vijf items nog passen (controleren bij 370 px).

## Risks / Trade-offs

- [Refactor van `subnet.ts` breekt oefening 3] → bestaande tests in `tests/ui/subnet.test.ts` blijven ongewijzigd groen; extra test dat dezelfde seed dezelfde velden/oplossing geeft; generator-snapshots ongewijzigd.
- [Student opent de toetslink in een nieuw tabblad en verliest antwoorden] → bewuste keuze (sessionStorage); vermelden op het startscherm.
- [Antwoorden zijn af te leiden uit de seed / student opent oefening 3 met dezelfde seed] → de toetsseed is niet de opgaveseed (afgeleid), en de toets is formatief; vermeld in README.
- [Vijf menu-items passen niet op smalle schermen] → kortere label ("Toets") en de bestaande mediaqueries nakijken; zo nodig het item enkel op de startpagina tonen op de kleinste breedte.
- [De webserver draait geen PHP of `ip.php` wordt geblokkeerd] → toets werkt verder met "onbekend"; vóór de uitrol nagaan dat `https://www.graduaatiot.be/subnetting/ip.php` een IP-adres teruggeeft.
- [IP-adres is een persoonsgegeven (GDPR)] → het blijft in de browser van de student (sessionStorage, afdruk/kopie) en wordt door het script niet gelogd of bewaard; vermelden in README.
- [Klembord-API niet beschikbaar buiten https of in oudere browsers] → fallback met tekstvak.
- [Toets met 10 Expert-opgaves is lang op gsm] → één opgave per scherm en voortgangsindicator.

## Migration Plan

Geen datamigratie. Nieuw bestand `ip.php` komt automatisch mee in `dist/`. Uitrol zoals gewoonlijk: `npm test`, `npm run build`, inhoud van `dist/` naar `/subnetting/` op de FTP-server. Terugdraaien = vorige build terugzetten. `GENERATOR_VERSION` blijft 3, dus bestaande deellinks van oefeningen blijven geldig.
