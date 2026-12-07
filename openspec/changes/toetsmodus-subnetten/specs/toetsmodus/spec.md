# Spec Delta

## Purpose

Laat een student een toets afleggen met een reeks subnetopgaves op expertniveau, zonder tussentijdse hulp, en geeft op het einde een score per veld, de uitwerking en een resultaat dat afgedrukt of gekopieerd kan worden om in te dienen.

## ADDED Requirements

### Requirement: Toetspagina bereikbaar

Het systeem SHALL een toetspagina aanbieden op de route `#/toets`, bereikbaar via een menu-item en een kaart op de startpagina.

#### Scenario: Toets openen via het menu

- **WHEN** de student in het menu op "Toets" (EN: "Quiz") klikt
- **THEN** opent de toetspagina op `#/toets` met het startscherm

#### Scenario: Toets openen via de startpagina

- **WHEN** de student op de startpagina de kaart van de toets kiest
- **THEN** opent de toetspagina op `#/toets`

### Requirement: Inhoud van de toets

Een toets SHALL uitsluitend bestaan uit opgaves van oefening 3 (Subnetten) op niveau Expert, met dezelfde velden en dezelfde didactische regels als de oefening Subnetten. Standaard bevat een toets 5 opgaves.

#### Scenario: Standaardtoets

- **WHEN** de student een toets start via een link zonder `aantal`
- **THEN** bevat de toets 5 subnetopgaves, allemaal op niveau Expert

#### Scenario: Zelfde velden als de oefening

- **WHEN** de student een toetsopgave bekijkt
- **THEN** vraagt de opgave geleende bits, nieuw masker, nieuwe prefix, aantal subnetten, hosts per subnet en de uitgeschreven subnetten, net als oefening 3

### Requirement: Toetslink bepaalt de toets

De toetslink SHALL de parameters `seed`, `aantal` en `v` bevatten. Dezelfde `seed`, `aantal` en `v` SHALL voor iedereen exact dezelfde opgaves in dezelfde volgorde geven. `aantal` SHALL tussen 1 en 10 liggen; een ontbrekende of ongeldige waarde wordt 5.

#### Scenario: Gedeelde toetslink

- **WHEN** twee studenten dezelfde toetslink openen
- **THEN** krijgen ze exact dezelfde opgaves in dezelfde volgorde

#### Scenario: Link zonder seed

- **WHEN** de student `#/toets` opent zonder `seed`
- **THEN** kiest het systeem een willekeurige seed en zet het `seed`, `aantal` en `v` in de URL

#### Scenario: Ongeldig aantal

- **WHEN** de link `aantal=50` of `aantal=abc` bevat
- **THEN** bevat de toets 5 opgaves en staat `aantal=5` in de URL

#### Scenario: Link van een oudere versie

- **WHEN** de toetslink een `v` bevat die verschilt van de huidige generatorversie
- **THEN** toont de pagina de melding dat de opgaves kunnen verschillen van wat gedeeld werd

### Requirement: Startscherm

Voor de toets begint SHALL het systeem een startscherm tonen met uitleg (aantal opgaves, niveau Expert, feedback pas op het einde), een verplicht naamveld van de student, weergave van de datum en het IP-adres van de computerclient en een knop om de toets te starten.

#### Scenario: Toets starten

- **WHEN** de student op het startscherm een naam invult en op "Start toets" klikt
- **THEN** verschijnt opgave 1 en wordt de naam, datum en IP-adres onthouden voor het resultaat

#### Scenario: IP-adres onbekend

- **WHEN** het IP-adres niet opgevraagd kan worden (geen verbinding, server zonder PHP, lokale ontwikkelserver)
- **THEN** toont het startscherm "IP-adres: onbekend", kan de toets toch starten en vermeldt het resultaat "onbekend"

#### Scenario: Starten zonder naam IS NIET MOGELIJK

- **WHEN** de student geen naam invult
- **THEN** is de knop "Start toets" niet bruikbaar

### Requirement: Geen feedback tijdens de toets

Tijdens de toets SHALL het systeem geen enkele aanwijzing over juist of fout geven: geen knop Controleer, geen knop Toon oplossing, geen markering van velden, geen knop Nieuwe oefening en geen niveaukeuze.

#### Scenario: Opgave invullen

- **WHEN** de student een toetsopgave invult en op Enter drukt in het laatste veld
- **THEN** wordt de opgave niet gecontroleerd en verschijnt er geen ✓, ✗ of tip

### Requirement: Navigeren tussen opgaves

Tijdens de toets SHALL het systeem één opgave per keer tonen met de voortgang ("Opgave 2 van 5") en knoppen Vorige en Volgende. Antwoorden SHALL behouden blijven bij het wisselen tussen opgaves.

#### Scenario: Terug naar een vorige opgave

- **WHEN** de student in opgave 2 iets invult, naar opgave 3 gaat en daarna op Vorige klikt
- **THEN** staat opgave 2 er opnieuw met de ingevulde antwoorden

#### Scenario: Grenzen van de navigatie

- **WHEN** de student op opgave 1 staat
- **THEN** is er geen actieve knop Vorige, en op de laatste opgave staat in plaats van Volgende de knop "Toets indienen"

### Requirement: Toets indienen

De student SHALL de toets kunnen indienen vanaf elke opgave. Het systeem SHALL om bevestiging vragen en daarbij melden hoeveel velden nog leeg zijn. Na het indienen SHALL de antwoorden niet meer aan te passen zijn.

#### Scenario: Indienen met lege velden

- **WHEN** de student op "Toets indienen" klikt terwijl er nog 3 velden leeg zijn
- **THEN** vraagt het systeem om bevestiging met de melding dat er nog 3 velden leeg zijn

#### Scenario: Indienen annuleren

- **WHEN** de student de bevestiging annuleert
- **THEN** blijft de toets open op dezelfde opgave met alle antwoorden

#### Scenario: Na het indienen

- **WHEN** de student de toets bevestigt
- **THEN** verschijnt de resultaatpagina en kan de student geen antwoorden meer wijzigen

### Requirement: Scoring per veld

De score SHALL per veld berekend worden met dezelfde controleregels als oefening 3: elk juist ingevuld veld telt voor één punt, een leeg of fout veld voor nul. Een veld is één regel in het overzicht van oefening 3; een adres of masker in 4 vakjes telt als één veld. Het resultaat SHALL de totaalscore (behaald/maximum en afgerond percentage) en de score per opgave tonen.

#### Scenario: Gedeeltelijk juiste opgave

- **WHEN** de student in een opgave met 21 velden er 18 juist invult
- **THEN** telt die opgave voor 18/21 in de score

#### Scenario: Totaalscore

- **WHEN** de student over alle opgaves 87 van de 101 velden juist heeft
- **THEN** toont het resultaat 87/101 en 86 %

#### Scenario: Adres met één fout vakje

- **WHEN** de student bij het nieuwe masker 3 van de 4 vakjes juist invult
- **THEN** telt het nieuwe masker als één fout veld (0 punten)

### Requirement: Uitwerking na het indienen

Op de resultaatpagina SHALL het systeem per opgave de volledige uitwerking kunnen tonen zoals bij oefening 3, met het overzicht waarin naast elk fout of leeg antwoord "jij: …" staat.

#### Scenario: Uitwerking van een opgave bekijken

- **WHEN** de student op de resultaatpagina de uitwerking van opgave 2 openklapt
- **THEN** ziet de student het overzicht met de eigen antwoorden, de stappen, de binaire uitwerking en de tabel met alle subnetten

### Requirement: Resultaat afdrukken

De resultaatpagina SHALL een knop Afdrukken hebben. De afdruk SHALL naam, datum, IP-adres, toetslink, totaalscore en score per opgave bevatten, zonder menu, voettekst en knoppen.

#### Scenario: Afdrukken als PDF

- **WHEN** de student op Afdrukken klikt
- **THEN** opent het afdrukvenster van de browser met een afdruk zonder menu, voettekst en knoppen

### Requirement: Resultaat kopiëren

De resultaatpagina SHALL een knop hebben die een tekstversie van het resultaat naar het klembord kopieert met naam, datum, IP-adres, toetslink, totaalscore en score per opgave, en SHALL bevestigen dat het gekopieerd is.

#### Scenario: Resultaat kopiëren

- **WHEN** de student op "Kopieer resultaat" klikt
- **THEN** staat de tekstversie van het resultaat op het klembord en verschijnt de melding dat het gekopieerd is

#### Scenario: Klembord niet beschikbaar

- **WHEN** de browser het kopiëren weigert
- **THEN** toont het systeem de tekstversie in een selecteerbaar tekstvak zodat de student ze zelf kan kopiëren

### Requirement: Toets bewaren binnen het tabblad

Naam, datum, IP-adres, antwoorden, huidige opgave en ingediende status SHALL bewaard blijven in hetzelfde browsertabblad, zodat herladen of een taalwissel de toets niet wist. Een andere toetslink (andere `seed` of `aantal`) SHALL een eigen, lege toets geven.

#### Scenario: Pagina herladen tijdens de toets

- **WHEN** de student tijdens opgave 3 de pagina herlaadt
- **THEN** staat de toets weer op opgave 3 met alle eerder ingevulde antwoorden

#### Scenario: Taalwissel

- **WHEN** de student tijdens de toets of op de resultaatpagina naar EN wisselt
- **THEN** verschijnt dezelfde toets in het Engels met dezelfde antwoorden, opgave en score

#### Scenario: Herladen na indienen

- **WHEN** de student na het indienen de pagina herlaadt
- **THEN** verschijnt opnieuw de resultaatpagina, niet een lege toets

### Requirement: Nieuwe toets

Op de resultaatpagina SHALL een knop "Nieuwe toets" een toets met een nieuwe willekeurige seed en hetzelfde aantal starten.

#### Scenario: Nieuwe toets starten

- **WHEN** de student op "Nieuwe toets" klikt
- **THEN** opent het startscherm van een toets met een andere seed en hetzelfde aantal opgaves

### Requirement: Tweetalig

Alle teksten van de toets SHALL beschikbaar zijn in het Nederlands en het Engels, met dezelfde vaktermen als de rest van de site.

#### Scenario: Engelse toets

- **WHEN** de student de toets opent met `?lang=en`
- **THEN** staan alle teksten van startscherm, opgaves en resultaat in het Engels zonder Nederlandse woorden

### Requirement: Oefening Subnetten ongewijzigd

De oefening Subnetten (`#/subnetten`) SHALL zich na deze wijziging gedragen zoals voorheen: zelfde opgaves per seed, zelfde velden, Controleer en Toon oplossing.

#### Scenario: Bestaande link

- **WHEN** iemand een bestaande link `#/subnetten?seed=42&niveau=3&v=3` opent
- **THEN** verschijnt dezelfde opgave als voor deze wijziging, met Controleer en Toon oplossing