# Design

## Context

Zie proposal.md voor het waarom. Het resultaatscherm (`resultScreen` in `src/exercises/quiz.ts`) heeft geen invulvelden meer. De antwoorden staan in `progress.answers` (sleutel = id, of `veldnaam:index` voor adresvakjes), en `answersOf` bouwt al een losse form met `subnetFieldsHtml(ex, idPrefix(0))` om ze te controleren. In `@media print` worden `.actions`, `.quiz-work` en `.quiz-work-hint` verborgen.

Bij Controleer markeert `markField` een veld met de klassen `is-ok` / `is-wrong` / `is-empty`. Die geven een gekleurde rand en een ✓/✗-icoon als achtergrondafbeelding. Browsers drukken achtergronden standaard niet af en kleur valt weg in zwart-wit. De markering op het blad moet daarom ook in tekst staan.

## Goals / Non-Goals

**Goals:**
- Een afdrukblok met de opgave en de velden in de layout van het toetsscherm, gevuld met de antwoorden van de student, met per veld ✓ of ✗ en bij ✗ het juiste antwoord.
- Zelfde controleregels als de score: het blok gebruikt dezelfde `evaluateSubnetTask`.
- Het hele resultaat op één A4.

**Non-Goals:**
- De oefening Subnetten (`#/subnetten`) of het toetsscherm zelf veranderen.
- Het blok op het scherm tonen of de kopieertekst uitbreiden.
- De markering bij Controleer in de oefeningen veranderen.

## Decisions

**1. Het blad is opgebouwd uit dezelfde HTML als het toetsscherm.**
In het resultaatscherm komt een `<section class="quiz-sheet">` met een kop, `subnetAssignmentHtml(ex)` en een `panel exercise` met `subnetFieldsHtml(ex, idPrefix(0))`. De vakjes krijgen de bewaarde waarden en worden `readonly` met `tabindex="-1"`. Daarna markeert `evaluateSubnetTask(form, ex, idPrefix(0), true)` de vakjes met dezelfde klassen als bij Controleer.
- *Alternatief: een aparte afdruklayout (bv. een tabel).* Afgewezen: de gebruiker wil de layout van het toetsscherm, en hergebruik garandeert dezelfde labels en volgorde.
- *Alternatief: de waarden als tekst in plaats van invoervakken.* Afgewezen: met vakjes lijkt het blad op wat de student zag, en de bestaande CSS voor vakjes, punten en "/" werkt meteen.

De id's botsen niet: op het resultaatscherm staan geen andere invulvelden, en de losse form van `answersOf` hangt niet in de pagina.

**2. Markering in tekst als derde kolom.**
`evaluateSubnetTask` geeft de antwoorden terug in dezelfde volgorde als de velden in de DOM: geleende bits, nieuw masker, nieuwe prefix, aantal subnetten, hosts, en per subnet de 4 adressen. Na elk waardeblok (`.prefix-input` of `.octets`) komt een `<span class="sheet-mark">`: "✓" bij juist, "✗ juist: <antwoord>" bij fout of leeg. Het juiste antwoord komt uit `Answer.correct`, hetzelfde als in het overzicht van de uitwerking. Op het blad krijgen de rasters (`.qa`) een derde kolom voor de markering.
- *Alternatief: `markField` uitbreiden met een tekstlabel.* Afgewezen: dat raakt de oefeningen. De markering op het blad hoort alleen bij de afdruk.

**3. Alleen zichtbaar bij het afdrukken.**
`.quiz-sheet` staat buiten `@media print` op `display: none`, in `@media print` op `display: block`. Zo verandert er niets aan het scherm en blijft het blok uit de toegankelijkheidsboom. `print-color-adjust: exact` op de vakjes houdt de kleurranden waar de printer kleur heeft. De tekstmarkering werkt hoe dan ook.

**4. Eén A4.**
In `@media print` staan de subnetkaarten onder elkaar in plaats van naast elkaar, zodat de derde kolom ("✗ juist: 255.255.255.255") past. Marges, lettergrootte en vakjes worden voor de afdruk wat compacter. De controle gebeurt met een PDF van de pagina in de browser: het aantal bladzijden moet 1 zijn, in het Nederlands en het Engels, en met alle velden fout ingevuld (langste markeringen).

**5. Teksten.**
Nieuwe sleutels in NL en EN: `quiz.sheet` ("Ingevulde opgave" / "Completed exercise") als kop van het blok, en `quiz.correctAnswer(v)` ("juist: v" / "correct: v").

## Risks / Trade-offs

- [Een bestaande test verwacht geen enkel `input` op het resultaatscherm] → De test vraagt voortaan dat er geen bewerkbare invoervakken zijn: alle vakjes staan in `.quiz-sheet` en zijn `readonly`.
- [Lange markeringen of grote lettertypes duwen de afdruk naar 2 bladen] → De PDF-controle gebeurt met alle velden fout ingevuld, het langste geval. Lukt 1 blad niet, dan wordt de opmaak voor de afdruk compacter (bv. kleinere vakjes). De spec verandert daarvoor niet.
- [Browsers verschillen in afdrukmarges] → Gecontroleerd met de standaardmarges van Chromium/Edge. Firefox kan iets anders uitvallen.
