# Proposal

## Why

De toetsopgave hangt volledig af van de `seed` in de URL, en elke link met een seed start een nieuwe, lege toets. Daardoor is de toets eenvoudig te omzeilen:

1. **Tweede tabblad**: de student opent dezelfde toetslink in een tweede tabblad (of venster, of dupliceert het tabblad), dient die toets leeg in, leest de uitwerking en vult ze over in het eerste tabblad. Dat tabblad geeft dan een "eerlijk" resultaat van 13/13 met een geldige toetslink, datum en IP-adres.
2. **Zelfgekozen seed**: de student oefent thuis een eigen link (bv. `#/toets?seed=1`) tot de antwoorden gekend zijn en gebruikt die link later voor de toets.
3. **Gedeelde link**: bij één link voor de hele klas kan een student die al indiende, de antwoorden doorgeven.

Dat de site statisch is en niet fraudebestendig (README, "Geen examen"), blijft waar. Maar deze trucs vragen geen enkele technische kennis en geven een resultaat dat er niet van te onderscheiden is. De drempel moet minstens zo hoog liggen dat omzeilen ontwikkelaarstools vraagt.

## What Changes

- **Verborgen seed per poging**: "Start toets" kiest altijd zelf een nieuwe, willekeurige seed. Die staat niet in de URL: tijdens de toets blijft de adresbalk `#/toets`. De seed wordt pas zichtbaar op de resultaatpagina, als nakijklink.
- **Nakijkmodus**: een link met `seed` (`#/toets?seed=…&v=…`) start geen toets meer. Hij toont de opgave en de uitwerking (stappen, binaire uitwerking, tabel met alle subnetten), met de melding dat dit geen toets is. Zo kan de docent een ingediend resultaat controleren of klassikaal bespreken. Ook toetslinks op vroegere afdrukken openen zo.
- **Eén poging, ook over tabbladen heen**: een poging wordt bewaard in `localStorage`, en het tabblad onthoudt welke poging van hem is. Een gedupliceerd tabblad deelt dus dezelfde poging. Is die in één tabblad ingediend, dan toont elk ander tabblad het resultaat en kan het geen antwoorden meer opslaan of opnieuw indienen. Een nieuw tabblad zonder poging start een **andere** toets.
- **Tijd op het resultaat**: resultaatpagina, afdruk en gekopieerde tekst vermelden het tijdstip van starten, het tijdstip van indienen en de duur (bv. "duur: 14 min"). Een toets die in een halve minuut volledig juist is, valt zo op.
- **Opruimen**: pogingen ouder dan 24 uur worden uit `localStorage` gewist, zodat naam en IP-adres niet blijven staan op gedeelde pc's.
- Teksten (NL/EN) en README bijwerken: startscherm (nieuwe tabbladnota), nakijkmodus, en de sectie Toets / Toetslink / Geen examen met de resterende beperkingen.
- **BREAKING**: "Iedereen dezelfde toets via één link" vervalt. Een link met `seed` geeft geen toets meer, enkel de nakijkmodus. `QUIZ_VERSION` blijft gelijk, omdat dezelfde seed nog altijd dezelfde opgave geeft.

## Capabilities

### New Capabilities

(geen)

### Modified Capabilities

- `toetsmodus`: de toetslink bepaalt niet langer de toets. Starten kiest een verborgen seed, en een link met seed opent de nakijkmodus. Een poging wordt over tabbladen heen bewaakt en kan maar één keer ingediend worden. Het resultaat (scherm, afdruk, kopie) vermeldt start, indienen en duur. "Nieuwe toets" en de bewaarregels worden hierop aangepast.

## Impact

- `src/ui/quiz-state.ts`: URL-lezing (toets of nakijkmodus), poging-id per tabblad (`sessionStorage`), pogingen in `localStorage` met opruiming en terugval op geheugen.
- `src/exercises/quiz.ts`: startscherm zonder seed in de URL, nakijkscherm, synchronisatie tussen tabbladen (`storage`-event), tijdsgegevens op resultaat, afdruk en kopie, en "Nieuwe toets".
- `src/exercises/subnet-task.ts`: `subnetSolutionHtml` ook zonder antwoorden van een student (zonder overzicht "jij: …").
- `src/i18n/nl.ts`, `src/i18n/en.ts`: nieuwe teksten (nakijkmodus, starttijd, indientijd, duur, tabbladnota, toets al ingediend in een ander tabblad).
- `src/style.css`: nakijkscherm en tijdsgegevens op de afdruk (moet op één A4 blijven passen).
- `tests/ui/quiz.test.ts`, `tests/quiz.test.ts`, `tests/ui/i18n.test.ts`.
- `README.md`: Toets, Toetslink en Geen examen.
- Niet veranderd: oefening Subnetten, generatoren en opgave per seed, `ip.php`. Er komt geen server-side opslag.
