# Proposal

## Why

De site is nu een oefenplatform: na elke opgave kan de student meteen controleren en de oplossing bekijken. Om te meten of een student subnetten echt beheerst (zelftest of formatieve toets in de les), is er nood aan een toetsmodus waarin de student een reeks subnetopgaves op expertniveau zonder hulp maakt en pas op het einde een score en de uitwerking krijgt, met een resultaat dat afgedrukt of ingediend kan worden. Dit moet zowel in het Nederlands als het Engels mogelijk zijn. Hou rekening met eventuele uitbreiding of aanpassing van de opgaves waarbij dan niet alle subnetten aan bod zouden komen.

## What Changes

- Nieuwe pagina **Toets** (route `#/toets`) met een toets van **3 opgaves** van oefening 3 (Subnetten), altijd op niveau **Expert**.
- Per toetsopgave schrijft de student **2 subnetten** uit: altijd subnet 1 en één willekeurig ander subnet (bepaald door de seed). De oefening Subnetten zelf blijft 4 subnetten vragen.
- Startscherm met uitleg, een verplicht naamveld, weergave van datum en IP-adres van de computerclient en een knop om de toets te starten. De site is bereikbaar via IPv4 en IPv6; een student met IPv6 ziet dus zijn IPv6-adres. Eerst het IPv4-adres opvragen zou een extra hostnaam met enkel een IPv4-record vereisen; daar is bewust niet voor gekozen (geen DNS-wijziging).
- Tijdens de toets: één opgave per scherm, voortgang ("Opgave 2 van 5"), navigeren tussen opgaves met Vorige/Volgende; **geen** Controleer, geen Toon oplossing, geen Nieuwe oefening en geen niveaukeuze.
- Indienen met bevestiging (met waarschuwing als er nog lege velden zijn); daarna zijn de antwoorden niet meer aan te passen.
- Resultaatpagina: score **per veld** (bv. 37/45 en percentage), score per opgave, en per opgave de volledige uitwerking met "jij: …" naast foute antwoorden (zelfde oplossing als in oefening 3).
- Resultaat **afdrukbaar** (afdrukopmaak, ook als PDF) en **te kopiëren** als tekst (naam, datum, toetslink, score per opgave) om in te dienen. Zorg dat op het resultaat de naam van de student, de datum, het IP-adres en de andere items hierboven weergegeven te zien zijn in een passende layout.
- Toetslink met `seed` en `v` (geen `aantal` meer): dezelfde link geeft voor iedereen dezelfde toets, zodat de docent een toets klassikaal kan bespreken of iedereen dezelfde toets kan geven.
- Antwoorden blijven bewaard bij herladen of taalwissel binnen hetzelfde tabblad.
- Menu-item en kaart op de startpagina voor de toets; alle teksten in het Nederlands en het Engels.
- Interne herstructurering: het formulier, de controle en de oplossing van oefening 3 worden herbruikbaar gemaakt zodat oefening en toets exact dezelfde velden en regels gebruiken. Het gedrag van oefening 3 blijft ongewijzigd.

Momenteel niet in scope: andere oefeningen of niveaus in de toets, een tijdslimiet, resultaten bewaren of doorsturen naar een server, en beveiliging tegen fraude (de site blijft volledig statisch; de toets is formatief).

## Capabilities

### New Capabilities
- `toetsmodus`: een toets afnemen met een reeks subnetopgaves op expertniveau, zonder tussentijdse feedback, met scoring per veld, een resultaatoverzicht met uitwerking en een afdrukbaar/kopieerbaar resultaat.

### Modified Capabilities
<!-- Geen: er zijn nog geen specs in openspec/specs/; het gedrag van oefening 3 verandert niet. -->

## Impact

- **Nieuw**: `src/exercises/test.ts` (of vergelijkbaar) voor de toetspagina; tests in `tests/ui/`.
- **Aangepast**: `src/exercises/subnet.ts` (formulier, evaluatie en oplossing uitlichten naar een herbruikbare module), `src/main.ts` (route `/toets`), `index.html` (menu-item), `src/pages/home.ts` (kaart), `src/i18n/nl.ts` en `src/i18n/en.ts` (teksten), `src/style.css` (toetsweergave en afdrukopmaak), `README.md` (documentatie van de toets en de toetslink).
- **Ongewijzigd**: rekenkern (`src/lib/ipv4.ts`) en generators; `GENERATOR_VERSION` blijft 3, de snapshot-tests blijven gelden.
- Geen nieuwe dependencies; blijft een statische site op de FTP-server.
