# Subnetting oefenen

Oefenplatform voor **IPv4 en IPv6** voor de studenten van het **Graduaat Internet of Things** (Howest), in het Nederlands en het Engels: binair rekenen, adresanalyse en subnetting in IPv4, en het inkorten van IPv6-adressen.
Studenten krijgen onbeperkt nieuwe opgaves, meteen feedback per veld en een uitgewerkte oplossing.

Online: <https://www.graduaatiot.be/subnetting/>

<p align="center">
  <img width="800" alt="Startpagina van Subnetting oefenen met de vier oefeningen" src="https://github.com/user-attachments/assets/df7181da-2772-4f14-bb80-c98448d1c1c0" />
</p>

## Oefeningen

<!-- HTML-tabel i.p.v. markdown: enkel zo kan GitHub de cellen bovenaan uitlijnen (valign="top").
     GitHub verwijdert style="..." en vspace; witruimte rond de afbeeldingen daarom met <br>. -->
<table>
  <tr>
    <th align="left" valign="top">#</th>
    <th align="left" valign="top">Oefening</th>
    <th align="left" valign="top">Adres (route)</th>
    <th align="left" valign="top">Wat de student doet</th>
  </tr>
  <tr>
    <td valign="top">1</td>
    <td valign="top"><b>Omrekenen</b> (binair ↔ decimaal)</td>
    <td valign="top"><code>#/omrekenen</code></td>
    <td valign="top">IPv4-adres en subnetmasker omzetten in beide richtingen, plus de prefix.</td>
  </tr>
  <tr>
    <td colspan="4" align="center">
      <br>
      <img width="760" alt="Oefening Omrekenen: IPv4-adres en subnetmasker binair invullen" src="https://github.com/user-attachments/assets/716bf0c5-b401-4382-be8c-91533938573f" />
      <br><br>
    </td>
  </tr>
  <tr>
    <td valign="top">2</td>
    <td valign="top"><b>Adresanalyse</b></td>
    <td valign="top"><code>#/analyse</code></td>
    <td valign="top">netwerkadres, eerste/laatste bruikbare adres, broadcast, aantal bruikbare hostadressen, klasse, publiek/privaat en het masker in de andere notatie.</td>
  </tr>
  <tr>
    <td colspan="4" align="center">
      <br>
      <img width="760" alt="Oefening Adresanalyse: netwerkadres, bruikbare adressen, broadcast, klasse en publiek/privaat" src="https://github.com/user-attachments/assets/9a5d15bb-efae-469a-8d1a-edbc1cbfcfc4" />
      <br><br>
    </td>
  </tr>
  <tr>
    <td valign="top">3</td>
    <td valign="top"><b>Subnetten</b></td>
    <td valign="top"><code>#/subnetten</code></td>
    <td valign="top">een IPv4-netwerk splitsen in minstens N even grote subnetten: geleende bits, nieuw masker, aantal subnetten, hosts per subnet en 4 subnetten volledig uitschrijven.</td>
  </tr>
  <tr>
    <td colspan="4" align="center">
      <br>
      <img width="760" alt="Oefening Subnetten: berekening en uitgeschreven subnetten" src="https://github.com/user-attachments/assets/699483c3-8713-4555-895d-dce0be79d808" />
      <br><br>
    </td>
  </tr>
  <tr>
    <td valign="top">4</td>
    <td valign="top"><b>IPv6 inkorten</b></td>
    <td valign="top"><code>#/ipv6</code></td>
    <td valign="top">een volledig uitgeschreven IPv6-adres zo ver mogelijk inkorten: voorloopnullen schrappen en één rij lege groepen weglaten met <code>::</code> (zero compression).</td>
  </tr>
  <tr>
    <td colspan="4" align="center">
      <br>
      <img width="760" alt="Oefening IPv6 inkorten: volledig adres en ingekort adres" src="https://github.com/user-attachments/assets/5ef67ccb-4bdc-451a-80c7-035badf4c00f" />
      <br><br>
    </td>
  </tr>
  <tr>
    <td valign="top">✓</td>
    <td valign="top"><b>Toets</b> (subnetten)</td>
    <td valign="top"><code>#/toets</code></td>
    <td valign="top">1 opgave Subnetten op niveau Expert (subnet 1 en één willekeurig ander subnet) zonder hulp; pas na het indienen volgen de score en de uitwerking. Zie <a href="#toets">Toets</a>.</td>
  </tr>
</table>

### Niveaus
Elke oefening heeft drie niveaus: **Basis**, **Gevorderd** en **Expert**.

| Oefening | Basis | Gevorderd | Expert |
|---|---|---|---|
| Omrekenen, adresanalyse | standaardprefix van de klasse | /24 – /30 | elke toegelaten prefix |
| Subnetten | start van een /24, tot 8 netwerken | start van een /16 of /24, tot 32 | elke toegelaten prefix tot /26, tot 64 |
| IPv6 inkorten | prefix `2001:0db8`, één rij van 2–4 lege groepen | twee rijen lege groepen, meer groepen met voorloopnullen, ook prefixen `2a02` en `fdxx` | lastige gevallen: lege groepen vooraan (`::…`) of achteraan (`…::`), even lange rijen, enkel losse lege groepen, opgave soms in hoofdletters |

## Bediening
- **Automatisch doorspringen**: de focus gaat naar het volgende veld zodra er geen cijfer meer bij kan (byte: `0`, `26` of meer, of 3 cijfers; prefix: `0`, `4`–`9` of 2 cijfers). Dat kijkt nooit naar het juiste antwoord, dus het verklapt niets. Een punt, komma of spatie springt ook door; een volledig adres plakken vult alle vakjes.
- **Enter** (of "Volgende" op een gsm-klavier) gaat naar het volgende veld; als alles ingevuld is, controleert Enter de oefening.
- Na een klik op een keuzeknop (klasse, publiek/privaat) gaat de focus naar het volgende veld; met de pijltjestoetsen blijft hij in de groep.
- **Controleer** toont per veld ✓ of ✗ (fout: rode rand, leeg: gestreepte rand) en een tip bij een fout formaat. **Toon oplossing** geeft de volledige uitwerking, met "jij: …" naast elk fout antwoord.

## Toets
Op `#/toets` legt een student een toets af: altijd **1 opgave Subnetten** (oefening 3), op niveau **Expert**, met dezelfde velden en controleregels als de oefening.

- **2 subnetten**: anders dan in de oefening (4 subnetten) schrijft de student in de toets maar 2 subnetten uit: altijd **subnet 1** en één **willekeurig ander** subnet (subnet 2 tot het laatste). Welk subnet dat is, ligt vast in de seed van de toets, net als de opgave. De toets heeft zo 13 velden.

- **Verborgen seed**: elke toets krijgt een eigen, willekeurige seed die **niet in de URL** staat (de adresbalk blijft `#/toets`) en nergens getoond wordt tot de toets ingediend is. Zo kan een student niet dezelfde toets in een tweede tabblad leeg indienen om de uitwerking over te nemen, en niet thuis een zelfgekozen seed oefenen. Zie [Nakijklink](#nakijklink) en [Geen examen](#geen-examen).
- **Startscherm**: uitleg, een **verplichte naam**, de datum en het IP-adres (zie hieronder). "Start toets" werkt pas als er een naam ingevuld is.
- **Tijdens de toets**: de opgave met onder de velden de knop "Toets indienen". Er is **geen** Controleer, Toon oplossing, Nieuwe oefening of niveaukeuze, en geen enkel veld wordt gemarkeerd. Enter springt zoals in de oefeningen door de velden; in het laatste veld vraagt Enter om de toets in te dienen.
- **Indienen** ("Toets indienen"): een bevestiging meldt hoeveel velden nog leeg zijn; daarna zijn de antwoorden niet meer aan te passen.
- **Score per veld**: elk juist veld telt voor één punt, een leeg of fout veld voor nul. Een adres of masker in 4 vakjes telt als **één** veld (één fout vakje = het hele adres fout), net als in het overzicht van de oefening. Het resultaat toont de totaalscore (bv. 11/13, 85 %).
- **Resultaat**: naam, datum, het tijdstip van starten en van indienen, de **duur** (bv. "14 min 5 s"), het IP-adres, de nakijklink en de totaalscore, plus de volledige uitwerking (openklappen) met "jij: …" naast elk fout antwoord. Een toets die in een halve minuut volledig juist is, valt zo op.
  - **Afdrukken** (ook als PDF): de gegevens en de score, plus de **ingevulde opgave**: de opgave en alle velden zoals de student ze invulde, in de layout van het toetsscherm. Naast elk veld staat ✓, of ✗ met het juiste antwoord ("✗ juist: 255.255.248.0"), in tekst zodat het ook in zwart-wit leesbaar is. Het geheel past op één A4 en bevat geen menu, voettekst, knoppen of uitwerking. Dit blad is enkel zichtbaar bij het afdrukken, niet op het scherm.
  - **Kopieer resultaat**: dezelfde gegevens als tekst op het klembord, bv. om in te dienen op het leerplatform. Lukt kopiëren niet, dan verschijnt de tekst in een tekstvak om zelf te kopiëren.
  - **Nieuwe toets**: het startscherm van een andere toets (nieuwe, verborgen seed), met de naam al ingevuld. De ingediende toets blijft bewaard.
- **Bewaard per tabblad**: naam, antwoorden, tijden en het resultaat blijven bewaard bij herladen of een taalwissel. De toets zelf staat in `localStorage`; het tabblad onthoudt in `sessionStorage` welke toets van hem is. Een nieuw tabblad of venster begint dus een **andere** toets.
- **Eén poging, ook over tabbladen heen**: een gedupliceerd tabblad neemt die verwijzing mee en werkt dus met **dezelfde** toets. Is ze in één tabblad ingediend, dan tonen de andere tabbladen het resultaat en bewaren ze niets meer: leeg indienen in een kopie om de uitwerking te zien, verandert niets aan het origineel behalve dat ook dat ingediend is.
- **Opgeruimd na 24 uur**: toetsen ouder dan 24 uur worden uit `localStorage` gewist, zodat naam en IP-adres niet blijven staan op een gedeelde pc.

### Nakijklink
Op het resultaat staat de nakijklink, bv. `https://www.graduaatiot.be/subnetting/#/toets?seed=12345&v=3.3`. Een link met `seed` **start geen toets**: hij opent de **nakijkmodus**, met de opgave en de volledige uitwerking (stappen, binaire uitwerking, tabel met alle subnetten), zonder invulvelden, en met de melding dat je er geen toets mee kunt afleggen. Zo kan de docent een afdruk nakijken of een opgave klassikaal bespreken. Ook de toetslinks op afdrukken van vóór deze versie openen zo, met dezelfde opgave als toen. Iedereen dezelfde toets laten afleggen via één link kan niet meer.
- `seed` – bepaalt de opgave en de gevraagde subnetten: dezelfde link toont iedereen dezelfde uitwerking.
- `v` – versie van de toets: `<generatorversie>.<toetsversie>`, nu `3.3`. De generatorversie (`GENERATOR_VERSION` in `src/lib/generators.ts`) is dezelfde als bij [Opgave delen](#opgave-delen); de toetsversie (`QUIZ_VERSION` in `src/lib/quiz.ts`) gaat omhoog als de samenstelling van de toets verandert. Een link met een andere `v` toont een melding dat de opgaves kunnen verschillen.

Links van eerdere versies van de toets tonen in de nakijkmodus daarom die melding: de eerste versie (`…&aantal=5&v=3`, 5 opgaves met 4 subnetten) en de tweede (`…&v=3.2`, 3 opgaves met 2 subnetten). `aantal` wordt genegeerd en uit de link gehaald.

De opgaveseed wordt afgeleid van de toetsseed, dus `#/subnetten?seed=12345` geeft niet de toetsopgave.

### IP-adres (`ip.php`)
De browser kent zijn eigen IP-adres niet. Daarom vraagt de toets het op bij `ip.php` op de eigen server (`public/ip.php`, komt bij de build mee in `dist/`). Dat script geeft enkel het adres terug zoals de server het ziet en logt of bewaart niets.
- Vereist **PHP** op de webserver. Zonder PHP, zonder verbinding of bij `npm run dev` (Vite voert geen PHP uit) toont de toets "IP-adres: onbekend"; de toets werkt dan gewoon verder.
- Het is het **publieke** adres: achter NAT (campusnetwerk, thuisrouter) delen veel studenten hetzelfde adres. Het is een indicatie, geen identificatie.
- **IPv4 of IPv6**: `www.graduaatiot.be` heeft een IPv4- (A) en een IPv6-record (AAAA). Een student met IPv6 maakt de verbinding via IPv6 en ziet dus zijn **IPv6-adres**; een webpagina kan voor dezelfde hostnaam geen IPv4 afdwingen. Altijd eerst het IPv4-adres tonen kan enkel met een extra hostnaam die alleen een IPv4-record heeft (bv. `ipv4.graduaatiot.be`) en `ip.php` serveert; daar is bewust (nog) niet voor gekozen.
- Het adres blijft in de browser van de student (tabblad, afdruk, kopie) en wordt nergens anders naartoe gestuurd.

### Geen examen
De toets is **formatief** en niet fraudebestendig: de site is volledig statisch, alle antwoorden worden in de browser berekend (dus zijn ze af te leiden uit de code en de seed), en niets wordt centraal bewaard. Gebruik hem als zelftest of oefentoets, niet als examen.

De verborgen seed en de bescherming over tabbladen heen sluiten de eenvoudige trucs uit (tweede tabblad, gedupliceerd tabblad, zelfgekozen seed). Wat blijft:
- **Ontwikkelaarstools**: de seed staat in `localStorage`; wie hem daar uitleest, kan via de nakijklink de uitwerking openen.
- **Privévenster of andere browser**: dat geeft een **andere** opgave, dus de uitwerking helpt niet voor de lopende toets. Wel kan een student zo meerdere toetsen maken en de beste afdruk indienen. Laat de toets daarom klassikaal afleggen en meteen indienen; de tijden en de duur op de afdruk helpen bij het nakijken.
- **Opslag geblokkeerd** (bv. sommige privévensters): de toets werkt zolang de pagina open is, maar zonder bescherming tussen tabbladen.
- **Afkijken** bij een medestudent of een nagemaakte afdruk houdt de site niet tegen.

## Didactische regels
De regels zitten in de rekenkern en worden door tests bewaakt.

### IPv4 (oefening 1–3, `src/lib/ipv4.ts`)
- **Bruikbaar** = een adres dat aan een toestel gekoppeld kan worden. Daarom is **/30** de grootste prefix; /31 en /32 komen nooit voor.
- **Nooit supernetting**: de prefix is nooit korter dan de standaardprefix van de klasse (A /8, B /16, C /24) – zie `isSubnettingAllowed`.
- Bij n geleende bits zijn er **2ⁿ subnetten**, genummerd vanaf **subnet 1** (het eerste subnet, vroeger ook "subnet zero" genoemd, is bruikbaar).
- **Subnetten enkel op private adressen**: het startnetwerk van oefening 3 ligt altijd in 10.0.0.0/8 (klasse A), 172.16.0.0/12 (B) of 192.168.0.0/16 (C), en daardoor ook alle subnetten. Omrekenen en adresanalyse gebruiken zowel publieke als private adressen (bij adresanalyse moet de student dat net bepalen).
- Het gegeven IP-adres of startnetwerk ligt nooit in een speciaal bereik (0.x, 127.x, 169.254.x, 100.64.0.0/10, documentatiebereiken, klasse D/E).

### IPv6 (oefening 4, `src/lib/ipv6.ts`)
- **Aanpak in twee regels**, in deze volgorde (zoals in de les):
  1. **Voorloopnullen schrappen**: nullen bij het begin van een groep (hextet) vallen weg (`0db8` → `db8`, `0370` → `370`); nullen achteraan of in het midden blijven (`ff00`, `0a0b` → `a0b`); van een groep met enkel nullen blijft één `0` over (`0000` → `0`).
  2. **Lege groepen weglaten (zero compression)**: één rij aaneengesloten groepen met enkel nullen wordt vervangen door een dubbele dubbelpunt `::`. Dat mag **maar één keer** (`FD00::B13A:831::6789` is fout, `FD00::B13A:831:0:6789` is juist).
- **Wanneer is een antwoord juist?** Als het hetzelfde adres is, alle voorloopnullen geschrapt zijn en `::` precies één keer een **volledige** rij lege groepen weglaat.
  - Welke rij maakt niet uit (niet enkel de langste) en ook **één enkele lege groep** mag met `::` weggelaten worden. Dat is bewust losser dan de officiële aanbeveling (RFC 5952).
  - Een `::` die maar een deel van een rij weglaat (er blijft een `0` naast staan), telt als niet volledig ingekort.
  - Hoofd- en kleine letters zijn allebei goed.
- **Tips bij een fout**: voorloopnullen niet geschrapt, `::` twee keer, `::` niet gebruikt terwijl het kan, `::` op een deel van een rij, ongeldig formaat.
- **Oplossing**: één deel per regel. Regel 1 toont de 8 groepen met de voorloopnullen gemarkeerd en geteld, plus een opsomming van de aangepaste groepen; regel 2 toont de rijen lege groepen, de gekozen rij, de kortste vorm (langste rij, bij gelijke lengte de eerste) en de andere juiste schrijfwijzen. De oplossing volgt de schrijfwijze van de opgave (hoofdletters als de opgave in hoofdletters staat).
- **Opgaves**: altijd minstens één groep met voorloopnullen én minstens één lege groep (beide regels worden geoefend), nooit het volledige 0-adres. Prefixen: `2001:0db8` (documentatieprefix `2001:db8::/32`), `2a02` (Belgische providers, bv. Telenet), `fdxx` (unique local).

## Taalgebruik
De site gebruikt dezelfde woorden als de les. Wie teksten aanpast of een oefening toevoegt, houdt die termen aan:

| Onderwerp | Nederlands | English |
|---|---|---|
| IPv4: adres dat aan een toestel gekoppeld kan worden | **bruikbaar** adres, aantal bruikbare hostadressen | **host address** (first/last host address, number of host addresses) |
| IPv4: subnetnummering | subnet 1, 2, … | subnet 1, 2, … |
| IPv6: de 8 delen van het adres | **groep** (hextet) | **group** (hextet) |
| IPv6: regel 1 | voorloopnullen **schrappen** | **remove** leading zeros |
| IPv6: regel 2 | **lege groepen weglaten**, rij groepen met enkel nullen, **zero compression** | **omit all-zero groups**, run of all-zero groups, **zero compression** |
| IPv6: `::` | dubbele **dubbelpunt** | double colon |
| IPv6: de oefening | adres **inkorten**, ingekort adres | **shorten**, shortened address |

De IPv6-termen komen uit de lesdia's (dia 13–18 van de IPv6-presentatie). De Engelse IPv4-term "host address" is een keuze van de docent.

## Talen (Nederlands / English)
De site is volledig beschikbaar in het Nederlands en het Engels. Rechtsboven in het menu kies je **NL** of **EN**; de keuze wordt onthouden.

Een link in een bepaalde taal: voeg `?lang=en` (of `?lang=nl`) toe vóór de `#`, bv.
`https://www.graduaatiot.be/subnetting/?lang=en` of `https://www.graduaatiot.be/subnetting/?lang=en#/ipv6`.

Alle teksten staan in `src/i18n/nl.ts` en `src/i18n/en.ts`. Een nieuwe tekst moet in **beide** woordenboeken komen: TypeScript en de test `tests/ui/i18n.test.ts` falen anders (die controleert ook dat er nergens Nederlands in de Engelse versie staat).

## Opgave delen
Elke opgave heeft een eigen link, bv. `https://www.graduaatiot.be/subnetting/#/analyse?seed=42&niveau=3&v=3` of `…/#/ipv6?seed=7&niveau=2&v=3`:
- `seed` – bepaalt de opgave (dezelfde seed geeft dezelfde opgave)
- `niveau` – 1 = Basis, 2 = Gevorderd, 3 = Expert
- `richting` – enkel bij Omrekenen: `dec2bin` of `bin2dec`
- `v` – versie van de opgavegenerators (nu 3)
- `lang` – taal, vóór de `#` (zie hierboven)

Handig om een opgave klassikaal te bespreken: iedereen die de link opent, krijgt exact dezelfde oefening.

**Let op:** als de generators veranderen, verhoogt `GENERATOR_VERSION` (in `src/lib/generators.ts`) en kan dezelfde seed een andere opgave geven. Een link met een oudere `v` toont dan een melding. Deel dus bij voorkeur links na een update opnieuw. Wie de generators aanpast, ziet de snapshot-tests in `tests/generators.test.ts` falen (een voor oefening 1–3, een voor IPv6): verhoog dan de versie en werk de snapshots bij met `npx vitest -u`.

## Lokaal ontwikkelen
Vereist Node.js.

```bash
npm install
npm run dev      # ontwikkelserver
npm test         # alle tests (Vitest): rekenkern IPv4/IPv6, generators en UI (happy-dom)
npm run build    # productiebuild in dist/
```

## Online zetten (FTP)
1. `npm run build`
2. Verwijder op de server de oude map `/subnetting/assets/`.
3. Laad de **inhoud** van `dist/` op naar `/subnetting/` (dus `index.html`, `favicon.svg`, `ip.php` en de map `assets/`, niet de map `dist` zelf).
4. Controleer dat <https://www.graduaatiot.be/subnetting/ip.php> je IP-adres toont (en niet de PHP-code): anders vermeldt de toets "IP-adres: onbekend".

De build gebruikt relatieve paden (`base: './'` in `vite.config.ts`) en hash-routing (`#/omrekenen`, `#/ipv6`, …), dus de site werkt in elke map zonder serverinstellingen. De bestandsnamen in `assets/` veranderen bij elke build, zodat studenten nooit een oude versie uit hun cache krijgen.

## Structuur
- `src/lib/` – logica zonder schermweergave:
  - `ipv4.ts` – rekenkern IPv4 (adressen, maskers, netwerk/broadcast, klassen, subnetten)
  - `ipv6.ts` – rekenkern IPv6 (inlezen, voorloopnullen, lege groepen, `::`, controle van het ingekorte adres)
  - `generators.ts` – opgaves per oefening en niveau (met `GENERATOR_VERSION`)
  - `quiz.ts` – opgave en score van de toets; `client-ip.ts` – IP-adres opvragen bij `ip.php`
  - `check.ts` – controle van antwoorden en regel voor automatisch doorspringen; `random.ts` – random met seed; `html.ts` – escaping
- `src/exercises/` – de vier oefenpagina's: `binary.ts` (omrekenen), `analyze.ts` (adresanalyse), `subnet.ts` (subnetten), `ipv6.ts` (IPv6 inkorten), en de toets `quiz.ts`
  - `subnet-task.ts` – één subnetopgave (velden, controle, uitwerking), gedeeld door de oefening Subnetten en de toets
- `src/pages/home.ts` – startpagina en "pagina niet gevonden"; `src/router.ts` – hash-routing en paginatitels; `src/main.ts` – opstart en taalknoppen
- `src/ui/` – gedeelde onderdelen: nakijklink en pogingen van de toets (`quiz-state.ts`), invoervakjes (`octets.ts`), navigatie tussen velden (`navigation.ts`), feedback en instellingen (`exercise.ts`), overzicht met "jij: …" (`overview.ts`), keuzeknoppen (`choice.ts`), binaire weergaves (`bitstrip.ts`, `andtable.ts`)
- `src/i18n/` – teksten in het Nederlands en het Engels, en de taalkeuze
- `public/ip.php` – IP-adres voor de toets (zie [IP-adres](#ip-adres-ipphp))
- `tests/` – Vitest-tests per onderdeel; `tests/ui/` draait in happy-dom
