# toetsmodus Specification

## Purpose

Laat een student een toets afleggen met één subnetopgave op expertniveau, zonder tussentijdse hulp, en geeft op het einde een score per veld, de uitwerking en een resultaat dat afgedrukt of gekopieerd kan worden om in te dienen.

## Requirements

### Requirement: Toetspagina bereikbaar

Het systeem SHALL een toetspagina aanbieden op de route `#/toets`, bereikbaar via een menu-item en een kaart op de startpagina.

#### Scenario: Toets openen via het menu

- **WHEN** de student in het menu op "Toets" (EN: "Quiz") klikt
- **THEN** opent de toetspagina op `#/toets` met het startscherm

#### Scenario: Toets openen via de startpagina

- **WHEN** de student op de startpagina de kaart van de toets kiest
- **THEN** opent de toetspagina op `#/toets`

### Requirement: Samenstelling van de toets

Een toets SHALL altijd uit precies 1 opgave van oefening 3 (Subnetten) op niveau Expert bestaan, met dezelfde velden en dezelfde didactische regels als de oefening Subnetten, behalve het aantal uit te schrijven subnetten (zie "Twee subnetten per opgave").

#### Scenario: Altijd 1 opgave

- **WHEN** de student een toets start
- **THEN** bevat de toets 1 subnetopgave op niveau Expert

#### Scenario: Zelfde velden als de oefening

- **WHEN** de student de toetsopgave bekijkt
- **THEN** vraagt de opgave geleende bits, nieuw masker, nieuwe prefix, aantal subnetten, hosts per subnet en de uitgeschreven subnetten, net als oefening 3

### Requirement: Twee subnetten per opgave

In elke toetsopgave SHALL de student precies 2 subnetten uitschrijven: altijd subnet 1 en daarnaast één ander subnet, willekeurig gekozen uit subnet 2 tot en met het laatste subnet. De keuze SHALL bepaald worden door de toetsseed, zodat dezelfde toetslink dezelfde subnetten vraagt.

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

### Requirement: Toetslink bepaalt de toets

De toetslink SHALL de parameters `seed` en `v` bevatten. Dezelfde `seed` en `v` SHALL voor iedereen exact dezelfde opgave en gevraagde subnetten geven. Een parameter `aantal` in de link SHALL genegeerd en uit de URL verwijderd worden. `v` SHALL ook wijzigen wanneer de samenstelling van de toets wijzigt, zodat een oudere toetslink herkend wordt.

#### Scenario: Gedeelde toetslink

- **WHEN** twee studenten dezelfde toetslink openen
- **THEN** krijgen ze exact dezelfde opgave met dezelfde gevraagde subnetten

#### Scenario: Link zonder seed

- **WHEN** de student `#/toets` opent zonder `seed`
- **THEN** kiest het systeem een willekeurige seed en zet het `seed` en `v` in de URL

#### Scenario: Link met aantal

- **WHEN** de link `aantal=5` of `aantal=10` bevat
- **THEN** bevat de toets 1 opgave en staat er geen `aantal` meer in de URL

#### Scenario: Link van een oudere versie

- **WHEN** de toetslink een `v` bevat die verschilt van de huidige versie van de toets (bv. een link met 3 opgaves met `v=3.2`, of een link van de eerste versie met `v=3`)
- **THEN** toont de pagina de melding dat de opgaves kunnen verschillen van wat gedeeld werd

### Requirement: Startscherm

Voor de toets begint SHALL het systeem een startscherm tonen met uitleg (1 opgave, niveau Expert, feedback pas op het einde), een verplicht naamveld van de student, weergave van de datum en het IP-adres van de computerclient en een knop om de toets te starten.

#### Scenario: Toets starten

- **WHEN** de student op het startscherm een naam invult en op "Start toets" klikt
- **THEN** verschijnt de opgave en wordt de naam, datum en IP-adres onthouden voor het resultaat

#### Scenario: IP-adres onbekend

- **WHEN** het IP-adres niet opgevraagd kan worden (geen verbinding, server zonder PHP, lokale ontwikkelserver)
- **THEN** toont het startscherm "IP-adres: onbekend", kan de toets toch starten en vermeldt het resultaat "onbekend"

#### Scenario: IPv4- of IPv6-adres

- **WHEN** de computer van de student de server via IPv4 bereikt
- **THEN** toont het startscherm het IPv4-adres; bereikt hij de server via IPv6 (de site heeft een IPv4- en een IPv6-adres), dan toont het startscherm dat IPv6-adres

#### Scenario: Starten zonder naam IS NIET MOGELIJK

- **WHEN** de student geen naam invult
- **THEN** is de knop "Start toets" niet bruikbaar

### Requirement: Geen feedback tijdens de toets

Tijdens de toets SHALL het systeem geen enkele aanwijzing over juist of fout geven: geen knop Controleer, geen knop Toon oplossing, geen markering van velden, geen knop Nieuwe oefening en geen niveaukeuze.

#### Scenario: Opgave invullen

- **WHEN** de student een toetsopgave invult en op Enter drukt in het laatste veld
- **THEN** wordt de opgave niet gecontroleerd en verschijnt er geen ✓, ✗ of tip

### Requirement: Toets indienen

Tijdens de toets SHALL het systeem de opgave tonen met onder de opgave de knop "Toets indienen", zonder knoppen Vorige of Volgende en zonder voortgang ("Opgave 1 van 1"). Het systeem SHALL om bevestiging vragen en daarbij melden hoeveel velden nog leeg zijn. Na het indienen SHALL de antwoorden niet meer aan te passen zijn.

#### Scenario: Toetsscherm

- **WHEN** de student de toets start
- **THEN** ziet de student de opgave met de knop "Toets indienen" en geen knoppen Vorige of Volgende

#### Scenario: Indienen met Enter

- **WHEN** de student in het laatste veld op Enter drukt
- **THEN** vraagt het systeem om bevestiging om de toets in te dienen, zonder de opgave te controleren

#### Scenario: Indienen met lege velden

- **WHEN** de student op "Toets indienen" klikt terwijl er nog 3 velden leeg zijn
- **THEN** vraagt het systeem om bevestiging met de melding dat er nog 3 velden leeg zijn

#### Scenario: Indienen annuleren

- **WHEN** de student de bevestiging annuleert
- **THEN** blijft de toets open met alle antwoorden

#### Scenario: Na het indienen

- **WHEN** de student de toets bevestigt
- **THEN** verschijnt de resultaatpagina en kan de student geen antwoorden meer wijzigen

### Requirement: Scoring per veld

De score SHALL per veld berekend worden met dezelfde controleregels als oefening 3: elk juist ingevuld veld telt voor één punt, een leeg of fout veld voor nul. Een veld is één regel in het overzicht van oefening 3; een adres of masker in 4 vakjes telt als één veld. Het resultaat SHALL de totaalscore tonen (behaald/maximum en afgerond percentage), zonder aparte score per opgave.

#### Scenario: Gedeeltelijk juiste opgave

- **WHEN** de student in de opgave met 13 velden er 11 juist invult
- **THEN** telt de opgave voor 11/13 in de score

#### Scenario: Totaalscore

- **WHEN** de student 11 van de 13 velden juist heeft
- **THEN** toont het resultaat 11/13 en 85 %

#### Scenario: Geen score per opgave

- **WHEN** de student de resultaatpagina bekijkt
- **THEN** staat er geen tabel "Score per opgave", enkel de totaalscore

#### Scenario: Adres met één fout vakje

- **WHEN** de student bij het nieuwe masker 3 van de 4 vakjes juist invult
- **THEN** telt het nieuwe masker als één fout veld (0 punten)

### Requirement: Uitwerking na het indienen

Op de resultaatpagina SHALL het systeem de volledige uitwerking van de opgave kunnen tonen zoals bij oefening 3, met het overzicht waarin naast elk fout of leeg antwoord "jij: …" staat.

#### Scenario: Uitwerking van een opgave bekijken

- **WHEN** de student op de resultaatpagina de uitwerking openklapt
- **THEN** ziet de student het overzicht met de eigen antwoorden, de stappen, de binaire uitwerking en de tabel met alle subnetten

### Requirement: Resultaat afdrukken

De resultaatpagina SHALL een knop Afdrukken hebben. De afdruk SHALL naam, datum, IP-adres, toetslink, totaalscore en het ingevulde blad bevatten (zie "Ingevuld blad op de afdruk"), zonder menu, voettekst, knoppen en zonder de uitklapbare uitwerking.

#### Scenario: Afdrukken als PDF

- **WHEN** de student op Afdrukken klikt
- **THEN** opent het afdrukvenster van de browser met een afdruk zonder menu, voettekst en knoppen

#### Scenario: Geen uitwerking op de afdruk

- **WHEN** de student de resultaatpagina afdrukt
- **THEN** staan de stappen, de binaire uitwerking en de tabel met alle subnetten niet op de afdruk

#### Scenario: Eén blad

- **WHEN** de student het resultaat afdrukt op A4 in staande richting met de standaardmarges van de browser
- **THEN** past de volledige afdruk op één blad

### Requirement: Ingevuld blad op de afdruk

De afdruk SHALL de opgave (netwerk, subnetmasker, gevraagd aantal netwerken) en elk veld van de toetsopgave tonen in de layout van het toetsscherm, met de waarde die de student invulde. Elk veld SHALL een markering in tekst krijgen, ✓ (juist) of ✗ (fout of leeg), zodat ze ook in zwart-wit leesbaar is. Bij een fout of leeg veld SHALL het juiste antwoord ernaast staan. Op het scherm SHALL dit blad niet zichtbaar zijn.

#### Scenario: Opgave op de afdruk

- **WHEN** de student het resultaat afdrukt
- **THEN** staan het netwerk, het subnetmasker en het gevraagde aantal netwerken van de opgave op de afdruk

#### Scenario: Ingevulde waarden in de layout van het toetsscherm

- **WHEN** de student bij "Aantal geleende bits" 3 invulde en bij het netwerkadres van subnet 1 10.109.0.0
- **THEN** staat op de afdruk onder Berekening "Aantal geleende bits" met de waarde 3, en in de kaart van subnet 1 het netwerkadres 10.109.0.0 in 4 vakjes

#### Scenario: Juist veld

- **WHEN** een ingevuld veld juist is
- **THEN** staat er ✓ naast het veld en geen juist antwoord

#### Scenario: Fout veld

- **WHEN** de student bij "Aantal geleende bits" 3 invulde en het juiste antwoord 5 is
- **THEN** staat er naast het veld ✗ en "juist: 5"

#### Scenario: Leeg veld

- **WHEN** de student de broadcast van een subnet niet invulde
- **THEN** zijn de vakjes van dat veld leeg op de afdruk en staat er ✗ met het juiste broadcastadres

#### Scenario: Adres met één fout vakje

- **WHEN** de student bij het nieuwe masker 3 van de 4 vakjes juist invulde
- **THEN** staan de 4 ingevulde vakjes op de afdruk, met ✗ voor het hele masker en het juiste masker ernaast

#### Scenario: Niet zichtbaar op het scherm

- **WHEN** de student de resultaatpagina op het scherm bekijkt
- **THEN** ziet de student het ingevulde blad niet, enkel de gegevens, de totaalscore en de uitklapbare uitwerking

#### Scenario: Engelse afdruk

- **WHEN** de student de resultaatpagina in het Engels afdrukt
- **THEN** staan de labels van het ingevulde blad in het Engels en staat er "correct: …" in plaats van "juist: …"

### Requirement: Resultaat kopiëren

De resultaatpagina SHALL een knop hebben die een tekstversie van het resultaat naar het klembord kopieert met naam, datum, IP-adres, toetslink en totaalscore, en SHALL bevestigen dat het gekopieerd is.

#### Scenario: Resultaat kopiëren

- **WHEN** de student op "Kopieer resultaat" klikt
- **THEN** staat de tekstversie van het resultaat op het klembord, zonder regels per opgave, en verschijnt de melding dat het gekopieerd is

#### Scenario: Klembord niet beschikbaar

- **WHEN** de browser het kopiëren weigert
- **THEN** toont het systeem de tekstversie in een selecteerbaar tekstvak zodat de student ze zelf kan kopiëren

### Requirement: Toets bewaren binnen het tabblad

Naam, datum, IP-adres, antwoorden en ingediende status SHALL bewaard blijven in hetzelfde browsertabblad, zodat herladen of een taalwissel de toets niet wist. Een andere toetslink (andere `seed` of `v`) SHALL een eigen, lege toets geven.

#### Scenario: Pagina herladen tijdens de toets

- **WHEN** de student tijdens de toets de pagina herlaadt
- **THEN** staat de toets er weer met alle eerder ingevulde antwoorden

#### Scenario: Taalwissel

- **WHEN** de student tijdens de toets of op de resultaatpagina naar EN wisselt
- **THEN** verschijnt dezelfde toets in het Engels met dezelfde antwoorden en score

#### Scenario: Herladen na indienen

- **WHEN** de student na het indienen de pagina herlaadt
- **THEN** verschijnt opnieuw de resultaatpagina, niet een lege toets

### Requirement: Nieuwe toets

Op de resultaatpagina SHALL een knop "Nieuwe toets" een toets met een nieuwe willekeurige seed starten.

#### Scenario: Nieuwe toets starten

- **WHEN** de student op "Nieuwe toets" klikt
- **THEN** opent het startscherm van een toets met een andere seed, opnieuw met 1 opgave

### Requirement: Tweetalig

Alle teksten van de toets SHALL beschikbaar zijn in het Nederlands en het Engels, met dezelfde vaktermen als de rest van de site.

#### Scenario: Engelse toets

- **WHEN** de student de toets opent met `?lang=en`
- **THEN** staan alle teksten van startscherm, opgave en resultaat in het Engels zonder Nederlandse woorden

### Requirement: Oefening Subnetten ongewijzigd

De oefening Subnetten (`#/subnetten`) SHALL zich na deze wijziging gedragen zoals voorheen: zelfde opgaves per seed, zelfde velden, Controleer en Toon oplossing.

#### Scenario: Bestaande link

- **WHEN** iemand een bestaande link `#/subnetten?seed=42&niveau=3&v=3` opent
- **THEN** verschijnt dezelfde opgave als voor deze wijziging, met Controleer en Toon oplossing
