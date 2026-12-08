// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { quizPage, resetIpLookup } from '../../src/exercises/quiz'
import { setLang } from '../../src/i18n'
import { generateQuiz } from '../../src/lib/quiz'
import { prefixToMask, subnetAt, toOctets } from '../../src/lib/ipv4'
import type { SubnetExercise } from '../../src/lib/generators'
import { homePage } from '../../src/pages/home'
import { startRouter } from '../../src/router'
import { clearProgressMemory } from '../../src/ui/quiz-state'

const SEED = 42
const COUNT = 3
const HASH = `#/toets?seed=${SEED}`
const exercises = generateQuiz(SEED)

let root: HTMLElement

/** De pagina opnieuw opbouwen, zoals na herladen (de opslag van het tabblad blijft). */
function render(hash = HASH): HTMLElement {
  location.hash = hash
  document.body.innerHTML = '<main id="app"></main>'
  root = document.querySelector<HTMLElement>('#app')!
  quizPage(root)
  return root
}

const visible = () => root.querySelector<HTMLElement>('.quiz-task:not([hidden])')!
const input = (id: string) => root.querySelector<HTMLInputElement>(`#${id}`)!
const type = (el: HTMLInputElement, value: string) => {
  el.value = value
  el.dispatchEvent(new Event('input', { bubbles: true }))
}
const click = (selector: string, scope: ParentNode = root) => scope.querySelector<HTMLButtonElement>(selector)!.click()

function start(name = 'An Peeters') {
  type(input('quiz-name'), name)
  root.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
}

/** Vul opgave i (vanaf 0) volledig juist in. */
function fillCorrect(i: number, ex: SubnetExercise) {
  const p = `q${i + 1}-`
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

/** Elke toetsopgave: 5 berekeningsvelden + 4 adressen voor elk van de 2 subnetten. */
const FIELDS = 13
const fieldCount = (_ex: SubnetExercise) => FIELDS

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
    expect(root.querySelector('.lead')!.textContent).toContain('3 opgaves')
    expect(root.querySelector('.lead')!.textContent).toContain('Expert')
    const q = new URLSearchParams(location.hash.split('?')[1])
    expect(q.get('seed')).toMatch(/^\d+$/)
    expect(q.has('aantal')).toBe(false)
    expect(q.get('v')).toBe('3.2')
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
    expect(visible().querySelector('h2')!.textContent).toBe('Opgave 1 van 3')
  })

  it('oudere versie in de link wordt gemeld', () => {
    render(`${HASH}&v=1`)
    expect(root.querySelector('.notice')).not.toBeNull()
  })

  it('een link van versie 1 van de toets (aantal=5, v=3) toont de melding en 3 opgaves', () => {
    render('#/toets?seed=12345&aantal=5&v=3')
    expect(root.querySelector('.notice')).not.toBeNull()
    expect(root.querySelector('.lead')!.textContent).toContain('3 opgaves')
    expect(location.hash).toBe('#/toets?seed=12345&v=3.2')
  })
})

describe('toets: opgaves', () => {
  beforeEach(() => {
    render()
    start()
  })

  it('één opgave zichtbaar, met voortgang', () => {
    expect(root.querySelectorAll('.quiz-task')).toHaveLength(COUNT)
    expect(root.querySelectorAll('.quiz-task:not([hidden])')).toHaveLength(1)
    expect(visible().querySelector('h2')!.textContent).toBe('Opgave 1 van 3')
  })

  it('zelfde velden als de oefening Subnetten', () => {
    const legends = [...visible().querySelectorAll('.subnet-card legend')].map((l) => l.textContent)
    expect(legends).toEqual(['Subnet 1', `Subnet ${exercises[0].askIndices[1] + 1}`])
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

  it('Enter / Volgende controleert niet: geen markering, enkel naar de volgende opgave', () => {
    type(input('q1-borrowed'), '99')
    visible().querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    expect(root.querySelector('.is-ok, .is-wrong, .is-empty, [aria-invalid]')).toBeNull()
    expect(root.textContent).not.toMatch(/[✓✗]/)
    expect(visible().querySelector('h2')!.textContent).toBe('Opgave 2 van 3')
  })

  it('Vorige op opgave 1 is uitgeschakeld; op de laatste opgave staat Toets indienen i.p.v. Volgende', () => {
    expect(visible().querySelector<HTMLButtonElement>('[data-action="previous"]')!.disabled).toBe(true)
    click('button[type="submit"]', visible())
    click('button[type="submit"]', visible())
    expect(visible().querySelector('h2')!.textContent).toBe('Opgave 3 van 3')
    expect(visible().querySelector('button[type="submit"]')!.textContent).toBe('Toets indienen')
    expect(visible().querySelector('[data-action="submit-quiz"]')).toBeNull()
  })

  it('antwoorden blijven behouden bij Vorige / Volgende', () => {
    click('button[type="submit"]', visible())
    type(input('q2-borrowed'), '5')
    click('button[type="submit"]', visible())
    click('[data-action="previous"]', visible())
    expect(visible().querySelector('h2')!.textContent).toBe('Opgave 2 van 3')
    expect(input('q2-borrowed').value).toBe('5')
  })

  it('herladen op opgave 3 behoudt opgave en antwoorden', () => {
    type(input('q1-hosts'), '62')
    click('button[type="submit"]', visible())
    click('button[type="submit"]', visible())
    type(root.querySelector<HTMLInputElement>('input[data-field="q3-newmask"][data-index="0"]')!, '255')
    render()
    expect(visible().querySelector('h2')!.textContent).toBe('Opgave 3 van 3')
    expect(input('q1-hosts').value).toBe('62')
    expect(root.querySelector<HTMLInputElement>('input[data-field="q3-newmask"][data-index="0"]')!.value).toBe('255')
  })

  it('taalwissel (router.rerender) behoudt opgave en antwoorden', () => {
    const router = startRouter(root, { '/toets': quizPage }, () => {})
    click('button[type="submit"]', visible())
    type(input('q2-subnets'), '16')
    setLang('en')
    router.rerender()
    expect(visible().querySelector('h2')!.textContent).toBe('Exercise 2 of 3')
    expect(input('q2-subnets').value).toBe('16')
  })
})

describe('toets: indienen', () => {
  beforeEach(() => {
    render()
    start()
  })

  it('bevestiging meldt het aantal lege velden; annuleren blijft op dezelfde opgave', () => {
    fillCorrect(0, exercises[0])
    type(input('q2-borrowed'), '3')
    click('button[type="submit"]', visible())
    click('[data-action="submit-quiz"]', visible())
    const dialog = root.querySelector<HTMLDialogElement>('dialog')!
    expect(dialog.open).toBe(true)
    const empty = fieldCount(exercises[1]) - 1 + fieldCount(exercises[2])
    expect(dialog.textContent).toContain(`Er zijn nog ${empty} velden leeg.`)
    click('[data-action="cancel"]', dialog)
    expect(dialog.open).toBe(false)
    expect(visible().querySelector('h2')!.textContent).toBe('Opgave 2 van 3')
    expect(input('q2-borrowed').value).toBe('3')
  })

  it('na bevestigen: resultaat, geen invulvelden meer, ook na herladen', () => {
    click('[data-action="submit-quiz"]', visible())
    click('[data-action="confirm"]')
    expect(root.querySelector('.quiz-result')).not.toBeNull()
    expect(root.querySelector('input')).toBeNull()
    render()
    expect(root.querySelector('.quiz-result')).not.toBeNull()
  })
})

describe('toets: resultaat', () => {
  beforeEach(async () => {
    render()
    await vi.waitFor(() => expect(root.querySelector('.quiz-ip')!.textContent).toBe('81.82.83.84'))
    start('An <b>Peeters</b>')
    // Opgave 1 volledig juist, maar één vakje van het nieuwe masker fout; opgave 2 enkel de geleende bits; opgave 3 leeg.
    fillCorrect(0, exercises[0])
    type(root.querySelector<HTMLInputElement>('input[data-field="q1-newmask"][data-index="0"]')!, '0')
    type(input('q2-borrowed'), String(exercises[1].plan.borrowedBits))
    click('[data-action="submit-quiz"]', visible())
    click('[data-action="confirm"]')
  })

  const total = () => exercises.reduce((sum, ex) => sum + fieldCount(ex), 0)

  it('score per veld: een adres met één fout vakje telt als één fout veld', () => {
    const rows = [...root.querySelectorAll('.quiz-scores tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent).join(' '))
    const n0 = fieldCount(exercises[0])
    expect(rows[0]).toBe(`Opgave 1 ${n0 - 1}/${n0} (${Math.round(((n0 - 1) / n0) * 100)} %)`)
    expect(rows[1]).toContain(`1/${fieldCount(exercises[1])}`)
    expect(rows[2]).toContain(`0/${fieldCount(exercises[2])}`)
    const correct = n0 - 1 + 1
    expect(root.querySelector('.quiz-total strong')!.textContent).toBe(`${correct}/${total()} (${Math.round((correct / total()) * 100)} %)`)
  })

  it('naam (veilig getoond), datum, IP-adres en toetslink', () => {
    const meta = root.querySelector('.quiz-meta')!
    expect(meta.querySelector('b')).toBeNull()
    expect(meta.textContent).toContain('An <b>Peeters</b>')
    expect(meta.textContent).toContain('81.82.83.84')
    expect(meta.textContent).toContain(new Date().toLocaleDateString('nl-BE', { dateStyle: 'short' } as Intl.DateTimeFormatOptions))
    expect(meta.querySelector('a')!.getAttribute('href')).toContain(`#/toets?seed=${SEED}&v=3.2`)
  })

  it('uitwerking per opgave met "jij: …" naast een fout antwoord', () => {
    const works = root.querySelectorAll('details.quiz-work')
    expect(works).toHaveLength(COUNT)
    expect(works[0].querySelector('summary')!.textContent).toContain('Uitwerking van opgave 1')
    expect(works[0].textContent).toContain('jij:')
    expect(works[0].querySelector('.steps')).not.toBeNull()
    expect(works[0].querySelector('.subnet-table')).not.toBeNull()
  })

  it('kopiëren: tekst met naam, datum, IP, link en scores op het klembord', async () => {
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    click('[data-action="copy"]')
    await vi.waitFor(() => expect(root.querySelector('.quiz-copy-status')!.textContent).toBe('Het resultaat staat op het klembord.'))
    const text = (writeText.mock.calls[0] as unknown as [string])[0]
    expect(text).toContain('Naam: An <b>Peeters</b>')
    expect(text).toContain('IP-adres: 81.82.83.84')
    expect(text).toContain(`#/toets?seed=${SEED}&v=3.2`)
    expect(text).toContain('Totaalscore:')
    expect(text).toContain('Opgave 3: 0/')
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

  it('Nieuwe toets: andere seed, geen aantal, startscherm met 3 opgaves', () => {
    click('[data-action="new-quiz"]')
    quizPage(root)
    const q = new URLSearchParams(location.hash.split('?')[1])
    expect(q.get('seed')).not.toBe(String(SEED))
    expect(q.has('aantal')).toBe(false)
    expect(root.querySelector('.lead')!.textContent).toContain('3 opgaves')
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
