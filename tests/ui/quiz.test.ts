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
import { attemptKey, clearProgressMemory, currentAttemptId, loadAttempt, type QuizAttempt } from '../../src/ui/quiz-state'

const HASH = '#/toets'

let root: HTMLElement

/** De poging van dit tabblad en haar opgave (de seed staat niet meer in de URL). */
const attempt = (): QuizAttempt => loadAttempt(currentAttemptId()!)!
const exercise = (): SubnetExercise => generateQuiz(attempt().seed)[0]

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
  it('#/toets toont het startscherm; de URL blijft #/toets, zonder seed of versie', () => {
    render('#/toets')
    expect(root.querySelector('h1')!.textContent).toBe('Toets subnetten')
    expect(root.querySelector('.lead')!.textContent).toContain('1 opgave ')
    expect(root.querySelector('.lead')!.textContent).toContain('Expert')
    expect(location.hash).toBe('#/toets')
  })

  it('de seed staat nergens op het startscherm of de opgave', () => {
    render()
    const seed = String(attempt().seed)
    expect(root.innerHTML).not.toContain(seed)
    start()
    expect(location.hash).toBe('#/toets')
    expect(root.innerHTML).not.toContain(seed)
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

  it('de tabbladnota: een nieuw tabblad geeft een andere toets', () => {
    render()
    expect(root.querySelector('.quiz-start')!.textContent).toContain('Een nieuw tabblad of venster geeft een andere toets')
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
    expect(legends).toEqual(['Subnet 1', `Subnet ${exercise().askIndices[1] + 1}`])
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
    fillCorrect(exercise())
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
    fillCorrect(exercise())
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

  it('naam (veilig getoond), datum, IP-adres en nakijklink met de seed van de poging', () => {
    const meta = root.querySelector('.quiz-meta')!
    expect(meta.querySelector('b')).toBeNull()
    expect(meta.textContent).toContain('An <b>Peeters</b>')
    expect(meta.textContent).toContain('81.82.83.84')
    expect(meta.textContent).toContain(new Date().toLocaleDateString('nl-BE', { dateStyle: 'short' } as Intl.DateTimeFormatOptions))
    expect(meta.textContent).toContain('Nakijklink')
    expect(meta.querySelector('a')!.getAttribute('href')).toContain(`#/toets?seed=${attempt().seed}&v=3.3`)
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
    expect(text).toContain(`Nakijklink: `)
    expect(text).toContain(`#/toets?seed=${attempt().seed}&v=3.3`)
    expect(text).toMatch(/Gestart: \d\d:\d\d/)
    expect(text).toMatch(/Ingediend: \d\d:\d\d/)
    expect(text).toMatch(/Duur: \d+ min \d+ s/)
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

  it('Nieuwe toets: startscherm met de naam ingevuld, andere seed, URL #/toets; de vorige poging blijft ingediend', () => {
    const previous = attempt()
    click('[data-action="new-quiz"]')
    expect(root.querySelector('.quiz-start')).not.toBeNull()
    expect(root.querySelector('.lead')!.textContent).toContain('1 opgave ')
    expect(input('quiz-name').value).toBe('An <b>Peeters</b>')
    expect(location.hash).toBe('#/toets')
    start()
    expect(attempt().id).not.toBe(previous.id)
    expect(attempt().seed).not.toBe(previous.seed)
    expect(location.hash).toBe('#/toets')
    expect(loadAttempt(previous.id)).toEqual(previous)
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
  let ex: SubnetExercise
  let plan: SubnetExercise['plan']
  let other: number
  const sheet = () => root.querySelector<HTMLElement>('.quiz-sheet')!
  const octetsOf = (field: string) => [...sheet().querySelectorAll<HTMLInputElement>(`input[data-field="q1-${field}"]`)].map((i) => i.value)
  /** Markering naast een waardeblok (het element na .prefix-input of .octets). */
  const markOf = (el: Element) => el.closest('.prefix-input, .octets')!.nextElementSibling!.textContent

  beforeEach(() => {
    render()
    start()
    ex = exercise()
    plan = ex.plan
    other = ex.askIndices[1]
    // Gemengd: geleende bits fout, masker met één fout vakje, broadcast van het tweede subnet leeg, de rest juist.
    fillCorrect(ex)
    type(input('q1-borrowed'), String(plan.borrowedBits + 1))
    type(root.querySelector<HTMLInputElement>('input[data-field="q1-newmask"][data-index="0"]')!, '0')
    for (let k = 0; k < 4; k++) type(root.querySelector<HTMLInputElement>(`input[data-field="q1-s${other}-broadcast"][data-index="${k}"]`)!, '')
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
  })

  it('bevat de opgave en de kop', () => {
    expect(sheet().querySelector('h2')!.textContent).toBe('Ingevulde opgave')
    expect(sheet().querySelector('.assignment')!.textContent).toContain(formatIp(ex.network))
    expect(sheet().querySelector('.assignment')!.textContent).toContain(String(ex.requested))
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

describe('toets: tijd op het resultaat', () => {
  afterEach(() => vi.useRealTimers())

  it('start, ingediend en duur; na herladen dezelfde tijden', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 10, 10, 2, 10))
    render()
    start()
    vi.setSystemTime(new Date(2026, 11, 10, 10, 16, 15))
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
    const check = () => {
      expect(root.querySelector('.quiz-started')!.textContent).toBe('10:02')
      expect(root.querySelector('.quiz-submitted')!.textContent).toBe('10:16')
      expect(root.querySelector('.quiz-duration')!.textContent).toBe('14 min 5 s')
    }
    check()
    vi.setSystemTime(new Date(2026, 11, 10, 11, 0, 0))
    render()
    check()
  })

  it('een korte toets: 0 min 40 s', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 10, 9, 0, 0))
    render()
    start()
    vi.setSystemTime(new Date(2026, 11, 10, 9, 0, 40))
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
    expect(root.querySelector('.quiz-duration')!.textContent).toBe('0 min 40 s')
  })
})

describe('toets: één poging over tabbladen heen', () => {
  /** Een ander tabblad dat dezelfde opslag (localStorage) wijzigt, laat dit tabblad een storage-event zien. */
  const otherTabChanges = (change: (a: QuizAttempt) => void) => {
    const a = attempt()
    change(a)
    localStorage.setItem(attemptKey(a.id), JSON.stringify(a))
    window.dispatchEvent(new StorageEvent('storage', { key: attemptKey(a.id) }))
  }

  beforeEach(() => {
    render()
    start()
  })

  it('gedupliceerd tabblad (zelfde sessionStorage): dezelfde toets met dezelfde antwoorden', () => {
    type(input('q1-borrowed'), '4')
    const first = attempt()
    render() // het duplicaat bouwt de pagina op met dezelfde poging-id
    expect(attempt().id).toBe(first.id)
    expect(input('q1-borrowed').value).toBe('4')
  })

  it('ingediend in een ander tabblad: dit tabblad toont het resultaat met de antwoorden van dat moment', () => {
    type(input('q1-borrowed'), '4')
    otherTabChanges((a) => {
      a.submitted = true
      a.submittedAt = new Date().toISOString()
    })
    expect(root.querySelector('.quiz-result')).not.toBeNull()
    expect(root.querySelector('.quiz-task')).toBeNull()
    expect(attempt().answers['q1-borrowed']).toBe('4')
  })

  it('bevestigen in een verouderd tabblad overschrijft niets en toont het bestaande resultaat', () => {
    type(input('q1-borrowed'), '4')
    click('button[type="submit"]', task())
    // Intussen leeg ingediend in het duplicaat (zonder storage-event, bv. een trage browser).
    const a = attempt()
    a.answers = {}
    a.submitted = true
    a.submittedAt = '2026-12-10T10:00:00.000Z'
    localStorage.setItem(attemptKey(a.id), JSON.stringify(a))
    click('[data-action="confirm"]')
    expect(root.querySelector('.quiz-result')).not.toBeNull()
    expect(attempt().answers).toEqual({})
    expect(attempt().submittedAt).toBe('2026-12-10T10:00:00.000Z')
  })

  it('verder typen in een verouderd tabblad bewaart niets en toont het bestaande resultaat', () => {
    const a = attempt()
    a.submitted = true
    a.submittedAt = '2026-12-10T10:00:00.000Z'
    localStorage.setItem(attemptKey(a.id), JSON.stringify(a))
    type(input('q1-hosts'), '62')
    expect(root.querySelector('.quiz-result')).not.toBeNull()
    expect(attempt().answers).toEqual({})
  })

  it('een nieuw tabblad (eigen sessionStorage) start een andere toets; de eerste blijft ongewijzigd', () => {
    type(input('q1-borrowed'), '4')
    const first = attempt()
    sessionStorage.clear()
    clearProgressMemory()
    render()
    expect(root.querySelector('.quiz-start')).not.toBeNull()
    expect(attempt().id).not.toBe(first.id)
    expect(attempt().seed).not.toBe(first.seed)
    expect(loadAttempt(first.id)).toEqual(first)
  })
})

describe('toets: nakijkmodus', () => {
  const [reviewed] = generateQuiz(12345)

  it('een link met seed toont de opgave en de uitwerking, zonder invulvelden of naamveld', () => {
    render('#/toets?seed=12345&v=3.3')
    expect(root.querySelector('.quiz-review-notice')!.textContent).toContain('Je kunt er geen toets mee afleggen')
    expect(root.querySelectorAll('.notice')).toHaveLength(1)
    expect(root.querySelector('.assignment')!.textContent).toContain(formatIp(reviewed.network))
    expect(root.querySelectorAll('input')).toHaveLength(0)
    expect(root.querySelector('.quiz-start, .quiz-task, .quiz-result, button[type="submit"]')).toBeNull()
    expect(root.querySelector('.steps')).not.toBeNull()
    expect(root.querySelector('.subnet-table')).not.toBeNull()
    expect(root.querySelector('.overview')).toBeNull()
    expect(root.textContent).not.toContain('jij:')
    const asked = [...root.querySelectorAll('.subnet-table tbody tr.asked th')].map((th) => th.textContent)
    expect(asked).toEqual(reviewed.askIndices.map((i) => String(i + 1)))
    expect(currentAttemptId()).toBeNull()
  })

  it('zelfde opgave als het ingediende resultaat', () => {
    render()
    start()
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
    const href = root.querySelector<HTMLAnchorElement>('.quiz-meta a')!.getAttribute('href')!
    const ex = exercise()
    render(href.slice(href.indexOf('#')))
    expect(root.querySelector('.assignment')!.textContent).toContain(formatIp(ex.network))
    expect(root.querySelector('.assignment')!.textContent).toContain(String(ex.requested))
  })

  it('een link van een oudere versie toont ook de melding over de versie, zonder aantal', () => {
    render('#/toets?seed=12345&aantal=5&v=3')
    expect(root.querySelectorAll('.notice')).toHaveLength(2)
    expect(location.hash).toBe('#/toets?seed=12345&v=3.3')
  })

  it('"Een toets afleggen" na een ingediende toets geeft een nieuwe toets', () => {
    render()
    start()
    click('button[type="submit"]', task())
    click('[data-action="confirm"]')
    const done = attempt()
    render('#/toets?seed=12345&v=3.3')
    const link = root.querySelector<HTMLAnchorElement>('[data-action="take-quiz"]')!
    expect(link.getAttribute('href')).toBe('#/toets')
    link.click()
    render('#/toets')
    expect(root.querySelector('.quiz-start')).not.toBeNull()
    expect(attempt().id).not.toBe(done.id)
  })

  it('menulink Toets navigeert vanuit de nakijkmodus', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
    document.body.innerHTML = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script'))
    location.hash = '#/toets?seed=12345&v=3.3'
    startRouter(document.querySelector<HTMLElement>('#app')!, { '/toets': quizPage }, () => {})
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    document.querySelector('.site-header nav a[href="#/toets"]')!.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('Engelse nakijkmodus', () => {
    setLang('en')
    render('#/toets?seed=12345&v=3.3')
    expect(root.querySelector('.quiz-review-notice')!.textContent).toContain('You cannot take a quiz with it')
    expect(root.querySelector('[data-action="take-quiz"]')!.textContent).toBe('Take a quiz')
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
