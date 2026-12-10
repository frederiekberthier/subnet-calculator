// Nederlandse teksten. Het Engelse woordenboek (en.ts) moet exact dezelfde structuur hebben;
// TypeScript controleert dat via het type Messages.

export const nl = {
  site: {
    title: 'Subnetting oefenen',
    description:
      'Oefen IPv4-subnetting en IPv6: omrekenen binair ↔ decimaal, adresanalyse, subnetten en IPv6-adressen inkorten, met directe feedback en uitgewerkte oplossingen. Graduaat Internet of Things, Howest.',
    skip: 'Naar inhoud',
    brandLabel: 'Subnetting oefenen, startpagina',
    brandSub: 'Graduaat IoT',
    langLabel: 'Taal',
  },
  nav: {
    convert: 'Omrekenen',
    analysis: 'Adresanalyse',
    subnetting: 'Subnetten',
    ipv6: 'IPv6 inkorten',
    quiz: 'Toets',
  },
  /** Korte namen voor het menu bovenaan (op gsm staan de drie naast elkaar). */
  menu: {
    convert: 'Omrekenen',
    analysis: 'Adresanalyse',
    subnetting: 'Subnetten',
    ipv6: 'IPv6',
    quiz: 'Toets',
  },
  footer: {
    title: 'Graduaat Internet of Things',
    sub: 'Howest Hogeschool West-Vlaanderen - Campus Kortrijk',
    more: 'Meer info over de opleiding',
    moreUrl: 'https://www.howest.be/nl/opleidingen/graduaat/internet-of-things',
    copyright: 'Howest - Hogeschool West-Vlaanderen',
  },
  home: {
    eyebrow: 'Graduaat Internet of Things',
    lead: 'Onbeperkt oefenen op IPv4- en IPv6-adressen en subnetten, met meteen feedback en een uitgewerkte oplossing.',
    start: 'Start oefening',
    startQuiz: 'Start toets',
    cards: {
      convert: 'Zet een IPv4-adres en subnetmasker om van decimaal naar binair en omgekeerd.',
      analysis: 'Bepaal netwerkadres, eerste en laatste host, broadcast, klasse en publiek/privaat.',
      subnetting: 'Splits een netwerk in een gevraagd aantal kleinere subnetten.',
      ipv6: 'Kort een volledig IPv6-adres in: schrap de voorloopnullen en laat één rij groepen met enkel nullen weg (::).',
      quiz: 'Toets jezelf: één opgave Subnetten op niveau Expert, zonder hulp. Pas op het einde zie je je score en de uitwerking.',
    },
  },
  notFound: {
    title: 'Pagina niet gevonden',
    back: 'Terug naar de startpagina',
  },
  common: {
    level: 'Niveau',
    levels: { 1: 'Basis', 2: 'Gevorderd', 3: 'Expert' } as Record<1 | 2 | 3, string>,
    newExercise: 'Nieuwe oefening',
    check: 'Controleer',
    showSolution: 'Toon oplossing',
    solution: 'Oplossing',
    overview: 'Overzicht',
    steps: 'Stappen',
    binaryWork: 'Binaire uitwerking',
    ipAddress: 'IP-adres',
    subnetMask: 'Subnetmasker',
    prefix: 'Prefix',
    network: 'Netwerk',
    networkAddress: 'Netwerkadres',
    firstUsable: 'Eerste bruikbare adres',
    lastUsable: 'Laatste bruikbare adres',
    broadcast: 'Broadcastadres',
    usableHosts: 'Aantal bruikbare hostadressen',
    outdated:
      'Deze link werd met een oudere versie van de site gemaakt. De opgave kan daardoor verschillen van de opgave die gedeeld werd.',
  },
  feedback: {
    allCorrect: '✓ Alles juist, goed gedaan!',
    summary: (correct: number, total: number) => `${correct} van ${total} velden juist.`,
    notAllFilled: ' Nog niet alle velden zijn ingevuld.',
    legend: '✓ juist · ✗ fout · gestreepte rand = nog niet ingevuld',
    correct: '✓ juist',
    you: 'jij:',
    notFilled: 'niet ingevuld',
  },
  hints: {
    byteRange: 'Een byte is een getal van 0 tot 255.',
    binaryOnly: 'Gebruik enkel 0 en 1.',
    eightBits: 'Schrijf elke byte met precies 8 bits (vul aan met nullen vooraan).',
    prefixRange: 'Een prefix is een getal van 0 tot 32, bv. /24.',
    integer: 'Geef een geheel getal.',
    ipv6Format: 'Schrijf een IPv6-adres als groepen van hoogstens 4 hexadecimale cijfers (0–9, A–F), gescheiden door een dubbelpunt.',
    ipv6Once: 'Zero compression (::) mag maar één keer: anders weet je niet hoeveel lege groepen elke :: voorstelt.',
    ipv6LeadingZeros: 'Schrap in elke groep de voorloopnullen (bv. 0DB8 → DB8, 0370 → 370, 0000 → 0).',
    ipv6UseDoubleColon: 'Laat een rij aaneengesloten groepen met enkel nullen weg en vervang ze door ::.',
    ipv6PartialRun: 'Laat met :: de volledige rij lege groepen weg: er staat nog een groep met enkel nullen naast de ::.',
  },
  bits: {
    table: 'Binaire uitwerking',
    colAddress: 'Adres',
    colBinary: 'Binair',
    colDecimal: 'Decimaal',
    byte: 'Byte',
    networkBits: (n: number) => `${n} netwerkbits`,
    subnetBits: (n: number) => `${n} subnetbits`,
    hostBits: (n: number) => `${n} hostbits`,
  },
  convert: {
    title: '1. Omrekenen',
    subtitle: 'binair ↔ decimaal',
    leadToBinary: 'Zet het IP-adres en het subnetmasker om naar binair: 8 bits per byte.',
    leadToDecimal: 'Zet het IP-adres en het subnetmasker om naar decimaal: een getal van 0 tot 255 per byte.',
    leadPrefix: 'Geef ook de prefix van het subnetmasker.',
    direction: 'Richting',
    directions: { willekeurig: 'Willekeurig', dec2bin: 'Decimaal → binair', bin2dec: 'Binair → decimaal' } as Record<
      'willekeurig' | 'dec2bin' | 'bin2dec',
      string
    >,
    prefixHint: 'aantal 1-bits in het masker',
    prefixExplained: (p: number) =>
      `Het subnetmasker bevat <strong>${p}</strong> enen op rij, dus de prefix is <strong>/${p}</strong>.`,
  },
  analysis: {
    title: '2. Adresanalyse',
    subtitle: 'netwerk, bruikbare adressen en broadcast',
    lead: 'Bepaal voor dit IP-adres het netwerkadres, het eerste en laatste bruikbare adres, het broadcastadres en het aantal bruikbare hostadressen. Geef ook de klasse, of het adres publiek of privaat is, en het subnetmasker in de andere notatie.',
    class: 'Klasse',
    scope: 'Publiek of privaat',
    public: 'Publiek',
    private: 'Privaat',
    stepMask: (p: number, mask: string) => `<strong>Masker:</strong> /${p} betekent ${p} enen op rij: ${mask}.`,
    stepNetwork: (hostBits: number, net: string) =>
      `<strong>Netwerkadres</strong> = IP-adres AND subnetmasker: de netwerkbits blijven, alle ${hostBits} hostbits worden 0 → <span class="mono">${net}</span>.`,
    stepBroadcast: (bc: string) =>
      `<strong>Broadcastadres:</strong> dezelfde netwerkbits, alle hostbits op 1 → <span class="mono">${bc}</span>.`,
    stepFirstLast: (first: string, last: string) =>
      `<strong>Eerste bruikbare adres</strong> = netwerkadres + 1 → <span class="mono">${first}</span>.<br><strong>Laatste bruikbare adres</strong> = broadcastadres − 1 → <span class="mono">${last}</span>.`,
    stepHosts: (hostBits: number, total: string, usable: string) =>
      `<strong>Aantal bruikbare hostadressen</strong> = 2<sup>${hostBits}</sup> − 2 = ${total} − 2 = <strong>${usable}</strong> (netwerk- en broadcastadres zijn niet bruikbaar).`,
    stepClass: (first: number, from: number, to: number, cls: string) =>
      `<strong>Klasse:</strong> de eerste byte is ${first}, die ligt tussen ${from} en ${to} → klasse <strong>${cls}</strong>.`,
    stepPrivate: '<strong>Privaat:</strong> het adres ligt in een privébereik (RFC 1918).',
    stepPublic: '<strong>Publiek:</strong> het adres ligt niet in een van de privébereiken, dus het is publiek.',
    privateRanges: 'Privébereiken: 10.0.0.0/8, 172.16.0.0/12 en 192.168.0.0/16.',
  },
  subnetting: {
    title: '3. Subnetten',
    subtitle: 'een netwerk opsplitsen in kleinere netwerken',
    lead: 'Verdeel het netwerk in minstens het gevraagde aantal even grote subnetten. Bereken hoeveel bits je leent, het nieuwe subnetmasker en hoeveel subnetten en bruikbare hostadressen je krijgt. Schrijf daarna de gevraagde subnetten volledig uit. De subnetten zijn genummerd vanaf <strong>subnet 1</strong>.',
    requested: 'Gevraagd',
    atLeast: (n: number) => `minstens ${n} netwerken`,
    calculation: 'Berekening',
    borrowedBits: 'Aantal geleende bits',
    newMask: 'Nieuw subnetmasker',
    newPrefix: 'Nieuwe prefix',
    subnetCount: 'Aantal subnetten',
    hostsPerSubnet: 'Bruikbare hostadressen per subnet',
    writeOut: 'Subnetten uitschrijven',
    name: (n: number) => `Subnet ${n}`,
    oldMaskRow: 'Oud masker',
    newMaskRow: 'Nieuw masker',
    subnetsRule: 'subnetten',
    allSubnets: 'Alle subnetten',
    allSubnetsRegion: 'Alle subnetten (scrollbaar)',
    showAll: (n: number) => `Toon alle ${n} subnetten`,
    askedMarked: 'De gevraagde subnetten zijn gemarkeerd.',
    col: { subnet: 'Subnet', network: 'Netwerkadres', first: 'Eerste bruikbare', last: 'Laatste bruikbare', broadcast: 'Broadcast' },
    byteNames: ['1e', '2e', '3e', '4e'],
    stepBorrowed: (requested: number, n: number) =>
      `<strong>Geleende bits:</strong> zoek het kleinste aantal bits n waarvoor 2<sup>n</sup> ≥ ${requested}. ${
        n > 1 ? `2<sup>${n - 1}</sup> = ${2 ** (n - 1)} is te weinig, ` : ''
      }2<sup>${n}</sup> = ${2 ** n} is genoeg → <strong>${n} bit${n === 1 ? '' : 's'}</strong>.`,
    stepPrefix: (oldP: number, n: number, newP: number, mask: string) =>
      `<strong>Nieuwe prefix</strong> = /${oldP} + ${n} = <strong>/${newP}</strong> → nieuw subnetmasker <span class="mono">${mask}</span>.`,
    stepCount: (n: number, count: string, last: number) =>
      `<strong>Aantal subnetten</strong> = 2<sup>${n}</sup> = <strong>${count}</strong> (subnet 1 tot en met subnet ${last}).`,
    stepHosts: (hostBits: number, total: string, usable: string) =>
      `<strong>Bruikbare hostadressen per subnet:</strong> er blijven ${hostBits} hostbits over → 2<sup>${hostBits}</sup> − 2 = ${total} − 2 = <strong>${usable}</strong>.`,
    stepBlock: (byteName: string, maskByte: number, magic: number) =>
      `<strong>Blokgrootte:</strong> in de ${byteName} byte is het nieuwe masker ${maskByte}, dus 256 − ${maskByte} = <strong>${magic}</strong>. Elk volgend subnet begint ${magic} hoger in de ${byteName} byte.`,
    stepPerSubnet:
      '<strong>Per subnet:</strong> eerste bruikbare = netwerkadres + 1, broadcast = volgend netwerkadres − 1, laatste bruikbare = broadcast − 1.',
  },
  quiz: {
    title: 'Toets subnetten',
    subtitle: 'één opgave Subnetten op niveau Expert',
    lead: (n: number) =>
      `Deze toets bestaat uit <strong>${n} ${n === 1 ? 'opgave' : 'opgaves'}</strong> Subnetten op niveau <strong>Expert</strong>. Tijdens de toets krijg je geen feedback: je score en de uitwerking zie je pas nadat je de toets hebt ingediend.`,
    tabNote: 'Je antwoorden blijven bewaard als je de pagina herlaadt, maar enkel in dit tabblad. Open de toets dus niet opnieuw in een ander tabblad of venster.',
    name: 'Naam',
    nameHint: 'Vul je naam in om de toets te starten.',
    date: 'Datum',
    ip: 'IP-adres',
    ipUnknown: 'onbekend',
    ipLoading: 'wordt opgevraagd …',
    start: 'Start toets',
    task: 'Opgave',
    submit: 'Toets indienen',
    confirmTitle: 'Toets indienen?',
    confirmEmpty: (n: number) => (n === 0 ? 'Alle velden zijn ingevuld.' : n === 1 ? 'Er is nog 1 veld leeg.' : `Er zijn nog ${n} velden leeg.`),
    confirmFinal: 'Na het indienen kun je je antwoorden niet meer aanpassen.',
    cancel: 'Verder werken',
    confirm: 'Indienen',
    result: 'Resultaat',
    total: 'Totaalscore',
    score: (correct: number, total: number, pct: number) => `${correct}/${total} (${pct} %)`,
    link: 'Toetslink',
    work: 'Uitwerking',
    workHint: 'Klap de uitwerking open voor de volledige oplossing, met jouw antwoorden naast de juiste.',
    print: 'Afdrukken',
    copy: 'Kopieer resultaat',
    copied: 'Het resultaat staat op het klembord.',
    copyFailed: 'Kopiëren lukte niet. Selecteer de tekst hieronder en kopieer ze zelf.',
    copyLabel: 'Resultaat als tekst',
    newQuiz: 'Nieuwe toets',
  },
  ipv6: {
    title: '4. IPv6 inkorten',
    subtitle: 'voorloopnullen schrappen en lege groepen weglaten',
    lead: 'Kort het IPv6-adres zo ver mogelijk in. Schrap in elke groep de voorloopnullen en laat één rij aaneengesloten groepen met enkel nullen weg: vervang ze door een dubbele dubbelpunt <strong>::</strong>. Die zero compression mag maar één keer.',
    given: 'IPv6-adres',
    answer: 'Ingekort adres',
    colBlock: 'Groep',
    rule1Title: 'Regel 1 – voorloopnullen schrappen',
    rule1Intro:
      'Nullen bij het <strong>begin</strong> van een groep (hextet) mogen geschrapt worden: ze veranderen de waarde niet (0370 = 370). Nullen achteraan of in het midden blijven staan (FF00, 0A0B → A0B). Van een groep met enkel nullen blijft één 0 over (0000 → 0).',
    removed: (n: number) => (n === 0 ? 'geen' : `−${n} ${n === 1 ? 'nul' : 'nullen'}`),
    changed: (list: string) => `Aangepaste groepen: ${list}.`,
    unchanged: (list: string) => `Geen voorloopnullen, dus ongewijzigd: ${list}.`,
    result1: (text: string) => `Na regel 1: <span class="mono">${text}</span>`,
    rule2Title: 'Regel 2 – lege groepen weglaten (zero compression)',
    rule2Intro:
      'Zoek in het adres van regel 1 de rijen aaneengesloten groepen met enkel nullen. Eén rij mag je weglaten en vervangen door een dubbele dubbelpunt <strong>::</strong> (de langste rij geeft het kortste adres).',
    rule2Chosen: (length: number, from: number, text: string) =>
      `De langste rij is ${length} ${length === 1 ? 'groep' : 'groepen'} vanaf groep ${from} → <span class="mono">${text}</span>`,
    leadingZeros: 'voorloopnullen',
    zeroRun: 'rij groepen met enkel nullen',
    alternatives: (list: string) =>
      `Ook juist: ${list}. Je mag kiezen welke rij lege groepen je weglaat, maar zero compression mag maar één keer.`,
    once: 'Waarom maar één keer? Met twee keer :: weet je niet meer hoeveel lege groepen elke :: voorstelt: FD00::B13A:831::6789 is fout, FD00::B13A:831:0:6789 is juist.',
  },
}

/** Structuur van een woordenboek: elke taal moet exact deze teksten aanleveren. */
export type Messages = typeof nl
