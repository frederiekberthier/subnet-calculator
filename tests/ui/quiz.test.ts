// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { quizPage, resetIpLookup } from '../../src/exercises/quiz'
import { setLang } from '../../src/i18n'
import { generateQuiz } from '../../src/lib/quiz'
import { formatIp, prefixToMask, subnetAt, toOctets } from '../../src/lib/ipv4'
import type { SubnetExercise } from '../../src/lib/generators'
import { homePage } from '../../src/pages/home'
import { startRouter } from '../../src/router'
import { clearProgressMemory } from '../../src/ui/quiz-state'

const SEED = 42
const HASH = `#/toets?seed=${SEED}`
const [exercise] = generateQuiz(SEED)

let root: HTMLElement

/** De pagina opnieuw opbouwen, zoals na herladen (de opslag van het tabblad blijft). */
function render(hash = HASH): HTMLElement {
  location.hash = hash
  document.body.innerHTML = '<main id="app"></main>'
  root = document.querySelector<HTMLElement>('#app')!
  quizPage(root)
  return root
}

const task = () => root.querySelector<HTMLElement>('.quiz-task')!
const input = (id: string) => root.querySelector<HTMLInputElement>(`#${id}`)!
const type = (el: HTMLInputElement, value: string) => {
  el.value = value
  el.dispatchEvent(new Event('input', { bubbles: true }))
}
const click = (selector: string, scope: ParentNode = root) => scope.querySelector<HTMLButtonElement>(selector)!.click()
const dialog = () => root.querySelector<HTMLDialogElement>('dialog')!

function start(name = 'An Peeters') {
  type(input('quiz-name'), name)
  root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
}

/** Vul de opgave volledig juist in. */
function fillCorrect(ex: SubnetExercise) {
  const p = 'q1-'
  const { plan } = ex
  type(input(`${p}borrowed`), String(plan.borrowedBits))
  type(input(`${p}newprefix`), String(plan.newPrefix))
  type(input(`${p}subnets`), String(plan.subnetCount))
  type(input(`${p}hosts`), String(plan.hostsPerSubnet))
  const address = (field: string, value: number) =>
    toOctets(value).forEach((o, k) => type(root.querySelector<HTMLInputElement>(`input[data-field="${p}${field}"][data-index="${k}"]`)!, String(o)))
  address('newmask', prefixToMask(plan.newPrefix))
  for (const index of ex.askIndices) {
    const info = subnetAt(plan, index)
    address(`s${index}-network`, info.network)
    address(`s${index}-firstHost`, info.firstHost)
    address(`s${index}-lastHost`, info.lastHost)
    address(`s${index}-broadcast`, info.broadcast)
  }
}

/** De toetsopgave: 5 berekeningsvelden + 4 adressen voor elk van de 2 subnetten. */
const FIELDS = 13

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
  clearProgressMemory()
  resetIpLookup()
  history.replaceState(null, '', '/')
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, text: async () => '81.82.83.84' }) as Response))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  setLang('nl')
})

describe('toets: startscherm', () => {
  it('#/toets toont het startscherm en zet seed en versie in de URL, zonder aantal', () => {
    render('#/toets')
    expect(root.querySelector('h1')!.textContent).toBe('Toets subnetten')
    expect(root.querySelector('.lead')!.textContent).toContain('1 opgave ')
    expect(root.querySelector('.lead')!.textContent).toContain('Expert')
    const q = new URLSearchParams(location.hash.split('?')[1])
    expect(q.get('seed')).toMatch(/^\d+$/)
    expect(q.has('aantal')).toBe(false)
    expect(q.get('v')).toBe('3.3')
  })

  it('Start toets is pas bruikbaar met een naam', () => {
    render()
    const button = root.querySelector<HTMLButtonElement>('button[type="submit"]')!
    expect(button.disabled).toBe(true)
    type(input('quiz-name'), '   ')
    expect(button.disabled).toBe(true)
    type(input('quiz-name'), 'An')
    expect(button.disabled).toBe(false)
  })

  it('toont datum en het IP-adres van ip.php', async () => {
    render()
    expect(root.querySelector('.quiz-meta')!.textContent).toContain(new Date().toLocaleDateString('nl-BE'))
    await vi.waitFor(() => expect(root.querySelector('.quiz-ip')!.textContent).toBe('81.82.83.84'))
  })

  it('starten lukt ook als het IP-adres onbekend is', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))))
    render()
    await vi.waitFor(() => expect(root.querySelector('.quiz-ip')!.textContent).toBe('onbekend'))
    start()
    expect(task().querySelector('h2')!.textContent).toBe('Opgave')
  })

  it('oudere versie in de link wordt gemeld', () => {
    render(`${HASH}&v=1`)
    expect(root.querySelector('.notice')).not.toBeNull()
  })

  it('een link van versie 1 van de toets (aantal=5, v=3) toont de melding en 1 opgave', () => {
    render('#/toets?seed=12345&aantal=5&v=3')
    expect(root.querySelector('.notice')).not.toBeNull()
    expect(root.querySelector('.lead')!.textContent).toContain('1 opgave ')
    expect(location.hash).toBe('#/toets?seed=12345&v=3.3')
  })

  it('een link van versie 2 van de toets (3 opgaves, v=3.2) toont de melding', () => {
    render('#/toets?seed=12345&v=3.2')
    expect(root.querySelector('.notice')).not.toBeNull()
    expect(location.hash).toBe('#/toets?seed=12345&v=3.3')
  })
})

describe('toets: opgave', () => {
  beforeEach(() => {
    render()
    start()
  })

  it('één opgave met kop "Opgave", zonder Vorige, Volgende of voortgang', () => {
    expect(root.querySelectorAll('.quiz-task')).toHaveLength(1)
    expect(task().querySelector('h2')!.textContent).toBe('Opgave')
    expect(root.querySelector('[data-action="previous"], [data-action="submit-quiz"]')).toBeNull()
    expect(root.textContent).not.toMatch(/Vorige|Volgende|van 1/)
    const buttons = [...task().querySelectorAll('button')].map((b) => b.textContent)
    expect(buttons).toEqual(['Toets indienen'])
  })

  it('zelfde velden als de oefening Subnetten', () => {
    const legends = [...task().querySelectorAll('.subnet-card legend')].map((l) => l.textContent)
    expect(legends).toEqual(['Subnet 1', `Subnet ${exercise.askIndices[1] + 1}`])
    for (const id of ['q1-borrowed', 'q1-newprefix', 'q1-subnets', 'q1-hosts']) expect(input(id)).not.toBeNull()
  })

  it('geen Controleer, Toon oplossing, Nieuwe oefening of niveaukeuze', () => {
    const text = root.textContent!
    expect(text).not.toContain('Controleer')
    expect(text).not.toContain('Toon oplossing')
    expect(text).not.toContain('Nieuwe oefening')
    expect(root.querySelector('select')).toBeNull()
    expect(root.querySelector('.solution, .feedback-area')).toBeNull()
  })

  it('Enter in het laatste veld controleert niet, maar vraagt om bevestiging om in te dienen', () => {
    type(input('q1-borrowed'), '99')
    task().querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    expect(root.querySelector('.is-ok, .is-wrong, .is-empty, [aria-invalid]')).toBeNull()
    expect(root.textContent).not.toMatch(/[✓✗]/)
    expect(dialog().open).toBe(true)
  })

  it('herladen behoudt de antwoorden', () => {
    type(input('q1-hosts'), '62')
    type(root.querySelector<HTMLInputElement>('input[data-field="q1-newmask"][data-index="0"]')!, '255')
    render()
    expect(task().querySelector('h2')!.textContent).toBe('Opgave')
    expect(input('q1-hosts').value).toBe('62')
    expect(root.querySelector<HTMLInputElement>('input[data-field="q1-newmask"][data-index="0"]')!.value).toBe('255')
  })

  it('taalwissel (router.rerender) behoudt de antwoorden', () => {
    const router = startRouter(root, { '/toets': quizPage }, () => {})
    type(input('q1-subnets'), '16')
    setLang('en')
    router.rerender()
    expect(task().querySelector('h2')!.textContent).toBe('Exercise')
    expect(input('q1-subnets').value).toBe('16')
  })
})

describe('toets: indienen', () => {
  beforeEach(() => {
    render()
    start()
  })

  it('bevestiging meldt het aantal lege velden; annuleren laat de antwoorden staan', () => {
    type(input('q1-borrowed'), '3')
    click('button[type="submit"]', task())
    expect(dialog().open).toBe(true)
    expect(dialog().textContent).toContain(`Er zijn nog ${FIELDS - 1} velden leeg.`)
    click('[data-action="cancel"]', dialog())
    expect(dialog().open).toBe(false)
    expect(input('q1-borrowed').value).toBe('3')
  })

  it('alles ingevuld: de bevestiging meldt dat alle velden ingevuld zijn', () => {
    fillCorrect(exercise)
    click('button[type="submit"]', task())
    expect(dialog().textContent).toContain('Alle velden zijn ingevuld.')
  })

  it('na bevestigen: resultaat, geen invulvelden meer, ook na herladen', () => {
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
    expect(root.querySelector('.quiz-result')).not.toBeNull()
    // Enkel de alleen-lezen vakjes van het afdrukblad: niets meer aan te passen.
    const inputs = [...root.querySelectorAll<HTMLInputElement>('input')]
    expect(inputs.every((i) => i.readOnly && i.closest('.quiz-sheet'))).toBe(true)
    render()
    expect(root.querySelector('.quiz-result')).not.toBeNull()
  })
})

describe('toets: resultaat', () => {
  beforeEach(async () => {
    render()
    await vi.waitFor(() => expect(root.querySelector('.quiz-ip')!.textContent).toBe('81.82.83.84'))
    start('An <b>Peeters</b>')
    // Volledig juist, maar één vakje van het nieuwe masker fout.
    fillCorrect(exercise)
    type(root.querySelector<HTMLInputElement>('input[data-field="q1-newmask"][data-index="0"]')!, '0')
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
  })

  it('score per veld: een adres met één fout vakje telt als één fout veld', () => {
    const correct = FIELDS - 1
    expect(root.querySelector('.quiz-total strong')!.textContent).toBe(`${correct}/${FIELDS} (${Math.round((correct / FIELDS) * 100)} %)`)
  })

  it('enkel de totaalscore, geen tabel met score per opgave', () => {
    expect(root.querySelector('.quiz-result table')).toBeNull()
    expect(root.textContent).not.toContain('Score per opgave')
  })

  it('naam (veilig getoond), datum, IP-adres en toetslink', () => {
    const meta = root.querySelector('.quiz-meta')!
    expect(meta.querySelector('b')).toBeNull()
    expect(meta.textContent).toContain('An <b>Peeters</b>')
    expect(meta.textContent).toContain('81.82.83.84')
    expect(meta.textContent).toContain(new Date().toLocaleDateString('nl-BE', { dateStyle: 'short' } as Intl.DateTimeFormatOptions))
    expect(meta.querySelector('a')!.getAttribute('href')).toContain(`#/toets?seed=${SEED}&v=3.3`)
  })

  it('één uitwerking met "jij: …" naast een fout antwoord', () => {
    const works = root.querySelectorAll('details.quiz-work')
    expect(works).toHaveLength(1)
    const summary = works[0].querySelector('summary')!.textContent!
    expect(summary).toContain('Uitwerking')
    expect(summary).not.toContain('opgave 1')
    expect(works[0].textContent).toContain('jij:')
    expect(works[0].querySelector('.steps')).not.toBeNull()
    expect(works[0].querySelector('.subnet-table')).not.toBeNull()
  })

  it('kopiëren: naam, datum, IP, link en totaalscore op het klembord, zonder regels per opgave', async () => {
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    click('[data-action="copy"]')
    await vi.waitFor(() => expect(root.querySelector('.quiz-copy-status')!.textContent).toBe('Het resultaat staat op het klembord.'))
    const text = (writeText.mock.calls[0] as unknown as [string])[0]
    expect(text).toContain('Naam: An <b>Peeters</b>')
    expect(text).toContain('IP-adres: 81.82.83.84')
    expect(text).toContain(`#/toets?seed=${SEED}&v=3.3`)
    expect(text).toContain(`Totaalscore: ${FIELDS - 1}/${FIELDS}`)
    expect(text).not.toMatch(/Opgave \d/)
    expect(root.querySelector<HTMLElement>('.quiz-copy-fallback')!.hidden).toBe(true)
  })

  it('kopiëren geweigerd: tekst in een selecteerbaar tekstvak', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn(async () => Promise.reject(new Error('nee'))) }, configurable: true })
    click('[data-action="copy"]')
    await vi.waitFor(() => expect(root.querySelector<HTMLElement>('.quiz-copy-fallback')!.hidden).toBe(false))
    expect(root.querySelector<HTMLTextAreaElement>('textarea')!.value).toContain('Totaalscore:')
    expect(root.querySelector('.quiz-copy-status')!.textContent).toContain('Kopiëren lukte niet')
  })

  it('Afdrukken opent het afdrukvenster', () => {
    const print = vi.fn()
    vi.stubGlobal('print', print)
    click('[data-action="print"]')
    expect(print).toHaveBeenCalled()
  })

  it('afdrukopmaak verbergt menu, voettekst en knoppen', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf8')
    const print = css.slice(css.indexOf('@media print'))
    for (const selector of ['.site-header', '.site-footer', '.actions']) expect(print).toContain(selector)
  })

  it('Nieuwe toets: andere seed, geen aantal, startscherm met 1 opgave', () => {
    click('[data-action="new-quiz"]')
    quizPage(root)
    const q = new URLSearchParams(location.hash.split('?')[1])
    expect(q.get('seed')).not.toBe(String(SEED))
    expect(q.has('aantal')).toBe(false)
    expect(root.querySelector('.lead')!.textContent).toContain('1 opgave ')
    expect(root.querySelector('.quiz-start')).not.toBeNull()
  })

  it('taalwissel op de resultaatpagina: zelfde score in het Engels', () => {
    const score = root.querySelector('.quiz-total strong')!.textContent
    setLang('en')
    render()
    expect(root.querySelector('.quiz-total span')!.textContent).toBe('Total score')
    expect(root.querySelector('.quiz-total strong')!.textContent).toBe(score)
  })
})

describe('toets: ingevuld blad op de afdruk', () => {
  const { plan } = exercise
  const other = exercise.askIndices[1]
  const sheet = () => root.querySelector<HTMLElement>('.quiz-sheet')!
  const octetsOf = (field: string) => [...sheet().querySelectorAll<HTMLInputElement>(`input[data-field="q1-${field}"]`)].map((i) => i.value)
  /** Markering naast een waardeblok (het element na .prefix-input of .octets). */
  const markOf = (el: Element) => el.closest('.prefix-input, .octets')!.nextElementSibling!.textContent

  beforeEach(() => {
    render()
    start()
    // Gemengd: geleende bits fout, masker met één fout vakje, broadcast van het tweede subnet leeg, de rest juist.
    fillCorrect(exercise)
    type(input('q1-borrowed'), String(plan.borrowedBits + 1))
    type(root.querySelector<HTMLInputElement>('input[data-field="q1-newmask"][data-index="0"]')!, '0')
    for (let k = 0; k < 4; k++) type(root.querySelector<HTMLInputElement>(`input[data-field="q1-s${other}-broadcast"][data-index="${k}"]`)!, '')
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
  })

  it('bevat de opgave en de kop', () => {
    expect(sheet().querySelector('h2')!.textContent).toBe('Ingevulde opgave')
    expect(sheet().querySelector('.assignment')!.textContent).toContain(formatIp(exercise.network))
    expect(sheet().querySelector('.assignment')!.textContent).toContain(String(exercise.requested))
  })

  it('ingevulde waarden in de vakjes, alleen-lezen; een leeg adres blijft leeg', () => {
    expect(input('q1-borrowed').value).toBe(String(plan.borrowedBits + 1))
    expect(input('q1-hosts').value).toBe(String(plan.hostsPerSubnet))
    expect(octetsOf('s0-network')).toEqual(toOctets(subnetAt(plan, 0).network).map(String))
    expect(octetsOf(`s${other}-broadcast`)).toEqual(['', '', '', ''])
    expect([...sheet().querySelectorAll('input')].every((i) => (i as HTMLInputElement).readOnly)).toBe(true)
  })

  it('13 markeringen: ✓ zonder juist antwoord, ✗ met het juiste antwoord bij fout of leeg', () => {
    const marks = [...sheet().querySelectorAll('.sheet-mark')].map((m) => m.textContent)
    expect(marks).toHaveLength(FIELDS)
    expect(markOf(input('q1-borrowed'))).toBe(`✗ juist: ${plan.borrowedBits}`)
    expect(markOf(input('q1-hosts'))).toBe('✓')
    const mask = sheet().querySelector('input[data-field="q1-newmask"]')!
    expect(markOf(mask)).toBe(`✗ juist: ${formatIp(prefixToMask(plan.newPrefix))}`)
    const broadcast = sheet().querySelector(`input[data-field="q1-s${other}-broadcast"]`)!
    expect(markOf(broadcast)).toBe(`✗ juist: ${formatIp(subnetAt(plan, other).broadcast)}`)
    expect(marks.filter((m) => m === '✓')).toHaveLength(FIELDS - 3)
  })

  it('zelfde markering als de score: 10/13', () => {
    expect(root.querySelector('.quiz-total strong')!.textContent).toContain(`${FIELDS - 3}/${FIELDS}`)
  })

  it('Engels: "correct: …" in plaats van "juist: …"', () => {
    setLang('en')
    render()
    expect(sheet().querySelector('h2')!.textContent).toBe('Completed exercise')
    expect(markOf(input('q1-borrowed'))).toBe(`✗ correct: ${plan.borrowedBits}`)
  })

  it('afdrukopmaak: het blad is enkel zichtbaar bij het afdrukken', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf8')
    const print = css.indexOf('@media print')
    expect(css.slice(0, print)).toMatch(/\.quiz-sheet\s*\{[^}]*display:\s*none/)
    expect(css.slice(print)).toMatch(/\.quiz-sheet\s*\{[^}]*display:\s*block/)
  })
})

describe('toets: menu en startpagina', () => {
  it('menu-item Toets en actief op #/toets', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
    document.body.innerHTML = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script'))
    location.hash = '#/toets'
    startRouter(document.querySelector<HTMLElement>('#app')!, { '/toets': quizPage }, () => {})
    const link = document.querySelector<HTMLAnchorElement>('.site-header nav a[href="#/toets"]')!
    expect(link.textContent).toBe('Toets')
    expect(link.classList.contains('active')).toBe(true)
  })

  it('kaart op de startpagina linkt naar #/toets', () => {
    document.body.innerHTML = '<main id="app"></main>'
    root = document.querySelector<HTMLElement>('#app')!
    homePage(root)
    expect(root.querySelector('a.card-quiz')!.getAttribute('href')).toBe('#/toets')
  })
})
