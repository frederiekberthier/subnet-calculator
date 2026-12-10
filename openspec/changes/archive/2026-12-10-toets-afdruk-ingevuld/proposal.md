# Proposal

## Why

Op het afgedrukte resultaat van de toets staan nu alleen naam, datum, IP-adres, toetslink en totaalscore. Een docent die het blad krijgt, ziet niet welke opgave de student had, wat hij invulde en waar het fout liep. Daardoor kan hij de score niet nakijken of bespreken.

## What Changes

- De afdruk van de resultaatpagina bevat onder de gegevens en de totaalscore ook de **opgave** (netwerk, subnetmasker, gevraagd aantal netwerken) en **alle ingevulde velden van de student**, in dezelfde layout als het toetsscherm: Berekening en de kaarten per subnet, met de waarden in vakjes.
- Elk veld krijgt op de afdruk een **markering**: ✓ als het juist is, ✗ als het fout of leeg is. Bij een fout of leeg veld staat het **juiste antwoord** ernaast ("juist: 10.109.7.255"). De markering bestaat uit tekst, zodat ze ook in zwart-wit leesbaar is, niet alleen uit kleur.
- Een leeg veld staat leeg op het blad, met ✗ en het juiste antwoord.
- Het ingevulde blad is alleen voor de afdruk. Op het scherm blijft de resultaatpagina zoals ze is: score en uitklapbare uitwerking.
- De volledige uitwerking (stappen, binaire uitwerking, tabel met alle subnetten) blijft weg uit de afdruk.
- Doel: het hele resultaat past op één A4 in staande richting.
- "Kopieer resultaat" verandert niet.

## Capabilities

### New Capabilities

(geen)

### Modified Capabilities

- `toetsmodus`: de regel "Resultaat afdrukken" vraagt nu ook de opgave, de ingevulde antwoorden in de layout van het toetsscherm, een markering per veld en het juiste antwoord bij fouten of lege velden.

## Impact

- `src/exercises/quiz.ts`: resultaatscherm krijgt een blok dat alleen bij het afdrukken zichtbaar is.
- `src/exercises/subnet-task.ts`: hergebruik van de opgave en de velden (`subnetAssignmentHtml`, `subnetFieldsHtml`, `evaluateSubnetTask`), mogelijk met een kleine uitbreiding om de markering en het juiste antwoord per veld te tonen.
- `src/style.css`: afdrukopmaak (`@media print`) voor het ingevulde blad.
- `src/i18n/nl.ts`, `src/i18n/en.ts`: kop van het blok en het woord "juist" / "correct".
- `tests/ui/quiz.test.ts`, `tests/ui/i18n.test.ts`; README (sectie Toets, Afdrukken).
- Deze change bouwt voort op de branch `toets-een-opgave` (toets met 1 opgave), die nog niet in `main` zit.
