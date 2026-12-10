# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
