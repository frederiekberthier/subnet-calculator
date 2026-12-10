# Spec Delta

## ADDED Requirements

### Requirement: Verborgen toetsseed

Bij "Start toets" SHALL het systeem zelf een nieuwe, willekeurige seed kiezen. Die seed bepaalt de opgave en de gevraagde subnetten. Tijdens de toets SHALL de seed niet in de URL staan (de adresbalk blijft `#/toets`) en SHALL hij nergens op het scherm getoond worden. Pas na het indienen SHALL hij zichtbaar worden in de nakijklink.

#### Scenario: Toets openen zonder seed

- **WHEN** de student `#/toets` opent
- **THEN** verschijnt het startscherm en blijft de URL `#/toets`, zonder `seed` of `v`

#### Scenario: Seed tijdens de toets

- **WHEN** de student de toets start en de opgave invult
- **THEN** bevat de URL geen `seed` en staat de seed nergens op de pagina

#### Scenario: Twee tabbladen geven twee verschillende toetsen

- **WHEN** de student `#/toets` opent in twee nieuwe tabbladen en in beide een toets start
- **THEN** krijgt elk tabblad een andere seed en dus (op zeldzaam toeval na) een andere opgave

#### Scenario: Seed na het indienen

- **WHEN** de student de toets indient
- **THEN** toont de resultaatpagina de nakijklink met de seed van deze toets

### Requirement: Nakijkmodus

Een link met `seed` (`#/toets?seed=…&v=…`) SHALL geen toets starten, maar de opgave van die seed tonen met de volledige uitwerking (stappen, binaire uitwerking, tabel met alle subnetten) en een duidelijke melding dat dit geen toets is. De nakijkmodus SHALL geen invulvelden, geen naamveld en geen knop om een toets te starten of in te dienen hebben. Dezelfde `seed` en `v` SHALL voor iedereen dezelfde opgave en gevraagde subnetten tonen.

#### Scenario: Nakijklink openen

- **WHEN** iemand `#/toets?seed=12345&v=3.3` opent
- **THEN** toont de pagina de melding dat dit de uitwerking van een toets is en dat je er geen toets mee kan afleggen, gevolgd door de opgave en de uitwerking, zonder invulvelden

#### Scenario: Zelfde opgave als de ingediende toets

- **WHEN** de docent de nakijklink van een afgedrukt resultaat opent
- **THEN** ziet de docent dezelfde opgave en dezelfde gevraagde subnetten als op het afgedrukte blad

#### Scenario: Toetslink van een vroegere versie van de site

- **WHEN** iemand een toetslink opent die gemaakt werd voor deze wijziging (bv. `#/toets?seed=12345&v=3.3` van een oudere afdruk)
- **THEN** opent de nakijkmodus met dezelfde opgave als toen, en start er geen toets

#### Scenario: Link van een oudere versie

- **WHEN** de link een `v` bevat die verschilt van de huidige versie van de toets (bv. `v=3.2` of `aantal=5&v=3`)
- **THEN** toont de nakijkmodus de melding dat de opgave kan verschillen van wat gedeeld werd, en staat er geen `aantal` meer in de URL

#### Scenario: Naar een echte toets

- **WHEN** iemand in de nakijkmodus een toets wil afleggen
- **THEN** is er enkel een link naar `#/toets`, die het startscherm van een nieuwe toets met een andere seed opent

#### Scenario: Engelse nakijkmodus

- **WHEN** iemand de nakijklink opent met `?lang=en`
- **THEN** staan de melding en de uitwerking in het Engels

### Requirement: Eén poging over tabbladen heen

Een gestarte toets SHALL maar één keer ingediend kunnen worden, ook als hetzelfde tabblad gedupliceerd werd. Zodra de toets in één tabblad ingediend is, SHALL elk ander tabblad met dezelfde toets de resultaatpagina tonen. Zo'n tabblad SHALL geen antwoorden meer opslaan en de toets niet opnieuw kunnen indienen.

#### Scenario: Gedupliceerd tabblad

- **WHEN** de student het tabblad van een lopende toets dupliceert
- **THEN** toont het nieuwe tabblad dezelfde toets met dezelfde antwoorden

#### Scenario: Ingediend in een ander tabblad

- **WHEN** de student de toets in een gedupliceerd tabblad indient terwijl het oorspronkelijke tabblad nog open staat
- **THEN** toont het oorspronkelijke tabblad de resultaatpagina met de antwoorden van het moment van indienen, en kunnen er geen antwoorden meer gewijzigd of ingediend worden

#### Scenario: Indienen in een verouderd tabblad

- **WHEN** de student in een tabblad op "Toets indienen" bevestigt nadat dezelfde toets in een ander tabblad al ingediend werd
- **THEN** wordt er niets overschreven en toont het tabblad de bestaande resultaatpagina

#### Scenario: Opslag niet beschikbaar

- **WHEN** de browser geen blijvende opslag toelaat (bv. opslag geblokkeerd)
- **THEN** kan de student de toets toch afleggen en indienen zolang de pagina open blijft

### Requirement: Tijd op het resultaat

De resultaatpagina SHALL het tijdstip van starten, het tijdstip van indienen en de duur van de toets tonen. De duur SHALL gelden van "Start toets" tot de bevestiging van het indienen, in minuten en seconden.

#### Scenario: Tijdsgegevens op het resultaat

- **WHEN** de student om 10:02:10 start en om 10:16:15 indient
- **THEN** toont de resultaatpagina start 10:02, ingediend 10:16 en duur 14 min 5 s

#### Scenario: Korte toets

- **WHEN** de student 40 seconden na het starten indient
- **THEN** toont de resultaatpagina de duur 0 min 40 s

#### Scenario: Herladen na indienen

- **WHEN** de student na het indienen de pagina herlaadt
- **THEN** blijven start, tijdstip van indienen en duur dezelfde

## MODIFIED Requirements

### Requirement: Twee subnetten per opgave

In elke toetsopgave SHALL de student precies 2 subnetten uitschrijven: altijd subnet 1 en daarnaast één ander subnet, willekeurig gekozen uit subnet 2 tot en met het laatste subnet. De keuze SHALL bepaald worden door de toetsseed, zodat dezelfde seed (ook in de nakijkmodus) dezelfde subnetten vraagt.

#### Scenario: Subnet 1 en een willekeurig ander subnet

- **WHEN** een opgave 16 subnetten oplevert
- **THEN** vraagt de opgave subnet 1 en één subnet tussen subnet 2 en subnet 16

#### Scenario: Slechts 2 subnetten

- **WHEN** een opgave 2 subnetten oplevert
- **THEN** vraagt de opgave subnet 1 en subnet 2

#### Scenario: Niet altijd hetzelfde tweede subnet

- **WHEN** de student meerdere toetsen met een verschillende seed maakt
- **THEN** is het tweede gevraagde subnet niet altijd hetzelfde (niet steeds subnet 2 of het laatste subnet)

#### Scenario: Velden per opgave

- **WHEN** de student een toetsopgave bekijkt
- **THEN** heeft de opgave 13 velden: 5 berekeningsvelden en 4 adressen voor elk van de 2 subnetten

### Requirement: Resultaat afdrukken

De resultaatpagina SHALL een knop Afdrukken hebben. De afdruk SHALL naam, datum, IP-adres, tijdstip van starten en indienen, duur, nakijklink, totaalscore en het ingevulde blad bevatten (zie "Ingevuld blad op de afdruk"), zonder menu, voettekst, knoppen en zonder de uitklapbare uitwerking.

#### Scenario: Afdrukken als PDF

- **WHEN** de student op Afdrukken klikt
- **THEN** opent het afdrukvenster van de browser met een afdruk zonder menu, voettekst en knoppen

#### Scenario: Tijd en nakijklink op de afdruk

- **WHEN** de student het resultaat afdrukt
- **THEN** staan het tijdstip van starten en indienen, de duur en de nakijklink op de afdruk

#### Scenario: Geen uitwerking op de afdruk

- **WHEN** de student de resultaatpagina afdrukt
- **THEN** staan de stappen, de binaire uitwerking en de tabel met alle subnetten niet op de afdruk

#### Scenario: Eén blad

- **WHEN** de student het resultaat afdrukt op A4 in staande richting met de standaardmarges van de browser
- **THEN** past de volledige afdruk op één blad

### Requirement: Resultaat kopiëren

De resultaatpagina SHALL een knop hebben die een tekstversie van het resultaat naar het klembord kopieert met naam, datum, IP-adres, tijdstip van starten en indienen, duur, nakijklink en totaalscore, en SHALL bevestigen dat het gekopieerd is.

#### Scenario: Resultaat kopiëren

- **WHEN** de student op "Kopieer resultaat" klikt
- **THEN** staat de tekstversie van het resultaat op het klembord, met start, indienen, duur en nakijklink, zonder regels per opgave, en verschijnt de melding dat het gekopieerd is

#### Scenario: Klembord niet beschikbaar

- **WHEN** de browser het kopiëren weigert
- **THEN** toont het systeem de tekstversie in een selecteerbaar tekstvak zodat de student ze zelf kan kopiëren

### Requirement: Toets bewaren binnen het tabblad

Naam, datum, IP-adres, antwoorden, tijdstippen en ingediende status SHALL bewaard blijven voor het tabblad waarin de toets gestart werd (en tabbladen die daarvan gedupliceerd zijn), zodat herladen of een taalwissel de toets niet wist. Een nieuw tabblad of venster SHALL een nieuwe toets met een andere seed geven. Bewaarde toetsen SHALL na 24 uur uit de browser gewist worden.

#### Scenario: Pagina herladen tijdens de toets

- **WHEN** de student tijdens de toets de pagina herlaadt
- **THEN** staat dezelfde toets er weer met alle eerder ingevulde antwoorden

#### Scenario: Taalwissel

- **WHEN** de student tijdens de toets of op de resultaatpagina naar EN wisselt
- **THEN** verschijnt dezelfde toets in het Engels met dezelfde antwoorden en score

#### Scenario: Herladen na indienen

- **WHEN** de student na het indienen de pagina herlaadt
- **THEN** verschijnt opnieuw de resultaatpagina, niet een lege toets

#### Scenario: Nieuw tabblad

- **WHEN** de student tijdens een toets `#/toets` opent in een nieuw tabblad
- **THEN** toont dat tabblad het startscherm van een nieuwe toets, en blijft de toets in het eerste tabblad ongewijzigd

#### Scenario: Oude toetsen gewist

- **WHEN** een toets meer dan 24 uur geleden gestart werd
- **THEN** staan naam, IP-adres en antwoorden van die toets niet meer in de opslag van de browser

### Requirement: Nieuwe toets

Op de resultaatpagina SHALL een knop "Nieuwe toets" het startscherm van een nieuwe toets openen. Bij het starten SHALL die toets een nieuwe, verborgen seed krijgen. De ingediende toets SHALL daarbij niet gewijzigd worden.

#### Scenario: Nieuwe toets starten

- **WHEN** de student op "Nieuwe toets" klikt en daarna een toets start
- **THEN** krijgt de student een toets met een andere seed, opnieuw met 1 opgave, en blijft de URL `#/toets`

## REMOVED Requirements

### Requirement: Toetslink bepaalt de toets

**Reason**: Een link met seed startte telkens een nieuwe, lege toets met een vooraf gekende opgave. Zo kon een student dezelfde toets in een tweede tabblad leeg indienen en de uitwerking overnemen, of thuis een zelfgekozen seed oefenen.

**Migration**: "Start toets" kiest altijd een verborgen seed (zie "Verborgen toetsseed"). Een link met `seed` en `v` opent de nakijkmodus (zie "Nakijkmodus"), ook voor links op vroegere afdrukken. Een docent die de klas één opgave wil laten bespreken, deelt de nakijklink. Iedereen dezelfde toets laten afleggen via één link kan niet meer.
