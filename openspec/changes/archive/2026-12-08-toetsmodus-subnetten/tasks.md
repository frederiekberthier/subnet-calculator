# Tasks

## 1. Subnetopgave herbruikbaar maken (oefening 3 ongewijzigd)

- [x] 1.1 Maak `src/exercises/subnet-task.ts` met `subnetTaskHtml`, `wireSubnetTask`, `evaluateSubnetTask` en `subnetSolutionHtml` (id's met `idPrefix`), uitgelicht uit `src/exercises/subnet.ts`; verifieer met `npx tsc --noEmit`
- [x] 1.2 Herschrijf `subnetPage` als dunne pagina bovenop die functies (werkbalk, Controleer, Toon oplossing blijven); verifieer dat `tests/ui/subnet.test.ts` en de generator-snapshots ongewijzigd groen zijn met `npm test`
- [x] 1.3 Voeg een test toe dat twee opgaves met verschillende `idPrefix` naast elkaar in één formulier los geëvalueerd worden (juiste `Answer`-aantallen, geen botsende id's); verifieer met `npm test`

## 2. Toetsstatus en opgaves

- [x] 2.1 Implementeer `readQuizState` (`seed`, `aantal` 1–10 standaard 5, `v`, URL terugschrijven met `replaceState`, niveau niet in `sessionStorage`) en de afleiding van opgaveseeds uit de toetsseed; verifieer met unittests: zelfde seed → zelfde opgaves, `aantal=50`/`abc` → 5, eerste 5 opgaves van `aantal=10` = die van `aantal=5`, alle opgaves niveau 3
- [x] 2.2 Implementeer opslag van de toetsstatus (`name`, date, ipaddress, `started`, `current`, `submitted`, `answers`) in `sessionStorage` per sleutel `subnetting.toets.<seed>.<aantal>.v<versie>` met try/catch; verifieer met unittests: opslaan/teruglezen, andere seed = lege status, werkt zonder opslag

## 3. Toetspagina: startscherm en opgaves

- [x] 3.0 Maak `public/ip.php` (geeft `REMOTE_ADDR` als platte tekst, `Cache-Control: no-store`, niets loggen) en een functie `fetchClientIp()` (relatief `./ip.php`, time-out, antwoord enkel aanvaard als geldig IPv4/IPv6, anders "onbekend"); verifieer met unittests met gemockte `fetch` (geldig adres, PHP-broncode als antwoord, netwerkfout, time-out) en dat `npm run build` `dist/ip.php` bevat

- [x] 3.1 Voeg de sectie `quiz` toe aan `src/i18n/nl.ts` en `src/i18n/en.ts` (startscherm, voortgang, Vorige/Volgende, indienen, dialoog, resultaat, afdrukken, kopiëren, nieuwe toets); verifieer dat `tests/ui/i18n.test.ts` groen is
- [x] 3.2 Maak `src/exercises/quiz.ts` met het startscherm (uitleg, aantal, Expert, verplicht naamveld, datum en IP-adres, "Start toets" pas bruikbaar met een naam, oudere-versiemelding; naam, datum/tijd en IP vastleggen bij starten) en registreer route `/toets` in `src/main.ts`; verifieer met UI-tests dat `#/toets` het startscherm toont en `seed`/`aantal`/`v` in de URL zet, dat Start uitgeschakeld is zonder naam, en dat starten lukt met IP "onbekend"
- [x] 3.3 Toon na het starten alle opgaves in één formulier met één zichtbaar, voortgang "Opgave k van n", Vorige/Volgende en op de laatste opgave "Toets indienen"; geen Controleer, Toon oplossing, Nieuwe oefening, niveaukeuze of veldmarkering; Enter in het laatste veld = Volgende; verifieer met UI-tests voor navigatie, behoud van antwoorden en afwezigheid van feedback
- [x] 3.4 Bewaar antwoorden en huidige opgave bij elke wijziging en render uit de status; verifieer met UI-tests: herladen (pagina opnieuw renderen) op opgave 3 behoudt opgave en antwoorden, taalwissel via `router.rerender()` behoudt alles

## 4. Indienen en resultaat

- [x] 4.1 Implementeer de bevestigingsdialoog (`<dialog>`) met het aantal lege velden, annuleren en bevestigen; na bevestigen `submitted = true` en invoer niet meer wijzigbaar; verifieer met UI-tests (melding met aantal lege velden, annuleren blijft op dezelfde opgave)
- [x] 4.2 Bouw de resultaatpagina: totaalscore behaald/maximum + afgerond percentage, score per opgave, per opgave `<details>` met `subnetSolutionHtml` en "jij: …"; verifieer met UI-tests (gedeeltelijk juiste opgave telt per veld, adres met één fout vakje = 0 punten, herladen na indienen toont resultaat)
- [x] 4.3 Voeg "Kopieer resultaat" toe (klembord met naam, datum, IP-adres, toetslink, totaal- en opgavescores; melding "gekopieerd"; fallback tekstvak) en "Nieuwe toets" (nieuwe seed, zelfde aantal); verifieer met UI-tests met een gemockte `navigator.clipboard` (succes en weigering)
- [x] 4.4 Voeg "Afdrukken" (`window.print()`) en `@media print`-regels toe in `src/style.css` (header, footer, knoppen verbergen; kop met naam, datum, IP-adres, toetslink); verifieer met een UI-test dat de knop `print` aanroept en manueel via afdrukvoorbeeld in de browser

## 5. Toegang via menu en startpagina, documentatie

- [x] 5.1 Voeg het menu-item "Toets" (EN: "Quiz") toe in `index.html` (`data-i18n="menu.quiz"`) en een vijfde kaart in `src/pages/home.ts`; verifieer met UI-tests (actieve menu-item op `#/toets`, kaart linkt naar `#/toets`) en manueel dat het menu past op 370 px breedte
- [x] 5.2 Werk `README.md` bij: toets in de tabel met oefeningen, werking (geen feedback tijdens de toets, scoring per veld, afdrukken/kopiëren), toetslink (`seed`, `aantal`, `v`), bewaren per tabblad, `ip.php` (vereist PHP op de server; publiek adres, achter NAT gedeeld; wordt niet bewaard), uitrolstap om `ip.php` te controleren, en dat de toets formatief en niet fraudebestendig is; verifieer door de beschreven link `#/toets?seed=…&aantal=5&v=3` te openen in `npm run dev`

## 6. Integratie

- [x] 6.1 Volledige controle: `npm test` en `npm run build` slagen; manueel in `npm run dev` een toets doorlopen in NL en EN (starten, invullen, herladen, taal wisselen, indienen, uitwerking, kopiëren, afdrukvoorbeeld) en nagaan dat `#/subnetten?seed=42&niveau=3&v=3` dezelfde opgave als vroeger geeft; na uitrol nagaan dat `https://www.graduaatiot.be/subnetting/ip.php` een IP-adres teruggeeft

## 7. Aanpassing: 3 opgaves, 2 subnetten per opgave, toetsversie

- [x] 7.1 In `src/lib/quiz.ts`: vervang `DEFAULT_COUNT`/`MAX_COUNT`/`parseCount` door `QUIZ_COUNT = 3` en `QUIZ_VERSION = 2` met `quizVersion()` (= `"<GENERATOR_VERSION>.<QUIZ_VERSION>"`); laat `generateQuiz(seed)` per opgave na `generateSubnet` met dezelfde rng `askIndices = [0, rng.int(1, subnetCount - 1)]` zetten; verifieer met unittests in `tests/quiz.test.ts`: altijd 3 opgaves op Expert, elke opgave vraagt precies 2 subnetten met als eerste subnet 1 (index 0) en een tweede binnen 2..aantal, bij 2 subnetten altijd subnet 1 en 2, over veel seeds komen verschillende tweede subnetten voor (ook niet enkel 2 of het laatste), zelfde seed → zelfde opgaves en subnetten; generator-snapshots van oefening 3 ongewijzigd
- [x] 7.2 In `src/ui/quiz-state.ts`: `readQuizState` zonder `count` (een `aantal` in de link wordt verwijderd), `v` = toetsversie (`3.2`), `outdated` als `v` daarvan verschilt; sleutel `subnetting.toets.<seed>.v<toetsversie>`; verifieer met unittests: `#/toets` → `seed` en `v=3.2` in de URL zonder `aantal`, `aantal=10` wordt genegeerd en verwijderd, `v=3` (oude link) → `outdated`, andere seed of versie → lege voortgang
- [x] 7.3 In `src/exercises/quiz.ts`: gebruik `QUIZ_COUNT` (uitleg "3 opgaves"), toetslink `#/toets?seed=…&v=3.2`, "Nieuwe toets" → `#/toets?seed=<nieuw>`; verifieer met de UI-tests in `tests/ui/quiz.test.ts` aangepast aan 3 opgaves en 13 velden per opgave (o.a. dialoog met het juiste aantal lege velden, score 11/13-achtige rijen, toetslink zonder `aantal`, nieuwe toets zonder `aantal`) en de i18n-test groen met `npm test`
- [x] 7.4 Werk `README.md` bij: 3 opgaves, 2 subnetten per opgave (subnet 1 + willekeurig ander, bepaald door de seed), toetslink `seed` + `v=3.2` (geen `aantal`; oude links tonen een melding), voorbeeldscore op 39 velden, en bij IP-adres dat een student met IPv6 zijn IPv6-adres ziet (site heeft A- en AAAA-record; IPv4 eerst vraagt een extra IPv4-hostnaam, bewust niet gedaan); verifieer door de voorbeeldlink uit de README te openen in `npm run dev`
- [x] 7.5 Integratie: `npm test` en `npm run build` slagen; in de browser een toets doorlopen (3 opgaves, 2 subnetkaarten per opgave, resultaat, afdrukvoorbeeld) en nagaan dat een oude link `#/toets?seed=12345&aantal=5&v=3` de melding toont en dat `#/subnetten?seed=42&niveau=3&v=3` nog dezelfde opgave met 4 subnetten geeft
