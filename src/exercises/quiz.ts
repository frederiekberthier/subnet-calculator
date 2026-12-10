// Toets (#/toets): één subnetopgave op niveau Expert, zonder feedback tot de toets ingediend is.
// De pagina wordt altijd volledig opgebouwd uit de poging van dit tabblad (quiz-state), zodat herladen en een
// taalwissel (router.rerender) hetzelfde scherm geven: startscherm, opgave of resultaat.
// De seed van de toets staat niet in de URL; een link met seed (#/toets?seed=..) opent de nakijkmodus.
import { getLang, t } from '../i18n'
import { fetchClientIp } from '../lib/client-ip'
import type { SubnetExercise } from '../lib/generators'
import { escapeHtml } from '../lib/html'
import { durationParts, generateQuiz, percentage, QUIZ_COUNT, quizVersion, scoreOf, type Score } from '../lib/quiz'
import type { Page } from '../router'
import { outdatedNoticeHtml } from '../ui/exercise'
import type { Answer } from '../ui/overview'
import {
  attemptKey,
  clearCurrentAttemptId,
  currentAttemptId,
  ensureAttempt,
  loadAttempt,
  newAttempt,
  purgeOldAttempts,
  readQuizState,
  saveAttempt,
  setCurrentAttemptId,
  type QuizAttempt,
  type QuizState,
} from '../ui/quiz-state'
import { evaluateSubnetTask, subnetAssignmentHtml, subnetFieldsHtml, subnetSolutionHtml, wireSubnetTask } from './subnet-task'

export const QUIZ_PATH = '/toets'

/** Voorvoegsel voor de id's van opgave i (q1-, ...). */
const idPrefix = (i: number) => `q${i + 1}-`

/** Sleutel per invoervak, zoals in de router: id, of veldnaam + index voor adresvakjes. */
const answerKey = (input: HTMLInputElement) => (input.dataset.field ? `${input.dataset.field}:${input.dataset.index}` : input.id)

/**
 * Poging lezen, aanpassen en meteen bewaren (nooit een oude kopie overschrijven). Is ze intussen ingediend
 * (bv. in een gedupliceerd tabblad), dan wordt er niets meer bewaard en is het resultaat null.
 * Enkel het IP-adres mag na het indienen nog aangevuld worden (evenIfSubmitted).
 */
function updateAttempt(id: string, change: (p: QuizAttempt) => void, evenIfSubmitted = false): QuizAttempt | null {
  const attempt = loadAttempt(id)
  if (!attempt || (attempt.submitted && !evenIfSubmitted)) return null
  change(attempt)
  saveAttempt(attempt)
  return attempt
}

/** Welk scherm staat er nu? Voor de synchronisatie tussen tabbladen. */
function shownScreen(root: HTMLElement): 'start' | 'task' | 'result' | null {
  if (root.querySelector('.quiz-result')) return 'result'
  if (root.querySelector('.quiz-task')) return 'task'
  if (root.querySelector('.quiz-start')) return 'start'
  return null
}

const screenOf = (attempt: QuizAttempt) => (attempt.submitted ? 'result' : attempt.started ? 'task' : 'start')

// Een ander tabblad met dezelfde poging (gedupliceerd tabblad) startte of diende de toets in: dit tabblad volgt.
// Eén listener voor de hele pagina; de root wordt bij elke toetspagina bijgewerkt.
let syncRoot: HTMLElement | null = null
let syncing = false

function syncWithOtherTabs(root: HTMLElement): void {
  syncRoot = root
  if (syncing) return
  syncing = true
  window.addEventListener('storage', (e) => {
    const id = currentAttemptId()
    if (!syncRoot?.isConnected || !id || e.key !== attemptKey(id)) return
    if (location.hash.replace(/^#/, '').split('?')[0] !== QUIZ_PATH) return
    const attempt = loadAttempt(id)
    if (attempt && shownScreen(syncRoot) !== screenOf(attempt)) quizPage(syncRoot)
  })
}

// Het IP-adres wordt één keer per paginabezoek opgevraagd, niet bij elke taalwissel opnieuw.
let ipLookup: Promise<string | null> | null = null
/** undefined = nog bezig, null = onbekend. */
let ipResult: string | null | undefined

function lookupIp(): Promise<string | null> {
  if (!ipLookup) {
    ipLookup = fetchClientIp().then((ip) => (ipResult = ip))
  }
  return ipLookup
}

/** Enkel voor tests: het opgevraagde IP-adres vergeten. */
export function resetIpLookup(): void {
  ipLookup = null
  ipResult = undefined
}

const locale = () => (getLang() === 'nl' ? 'nl-BE' : 'en-GB')

/** Nakijklink van een toets, zonder taal: wie hem opent, krijgt dezelfde opgave met de uitwerking in zijn eigen taal. */
export function quizLink(attempt: Pick<QuizAttempt, 'seed' | 'version'>): string {
  const url = new URL(location.href)
  url.searchParams.delete('lang')
  url.hash = `#${QUIZ_PATH}?seed=${attempt.seed}&v=${attempt.version}`
  return url.toString()
}

/** Melding als de poging met een andere versie van de toets gemaakt werd (de opgave kan dan verschillen). */
const attemptNotice = (attempt: QuizAttempt) => outdatedNoticeHtml({ outdated: attempt.version !== quizVersion() })

export const quizPage: Page = (root) => {
  const state = readQuizState(QUIZ_PATH)
  if (state.mode === 'review') {
    reviewScreen(root, state)
    return
  }
  purgeOldAttempts()
  syncWithOtherTabs(root)
  const attempt = ensureAttempt()
  const exercises = generateQuiz(attempt.seed)
  if (attempt.submitted) resultScreen(root, exercises, attempt)
  else if (attempt.started) quizScreen(root, exercises, attempt)
  else startScreen(root, attempt)
}

/** Een nieuwe toets in dit tabblad (de naam blijft ingevuld); de vorige poging blijft ongewijzigd bewaard. */
function startNewAttempt(name: string): void {
  const next = { ...newAttempt(), name }
  saveAttempt(next)
  setCurrentAttemptId(next.id)
}

// ---------------------------------------------------------------------------
// Nakijkmodus

function reviewScreen(root: HTMLElement, state: Extract<QuizState, { mode: 'review' }>): void {
  const q = t().quiz
  const [ex] = generateQuiz(state.seed)
  // De menulink "Toets" moet hier wel navigeren (naar een echte toets), ook al is het pad hetzelfde.
  root.dataset.navLeave = ''
  root.innerHTML = `
    <h1>${q.title}</h1>
    <p class="subtitle">${q.reviewSubtitle}</p>
    <p class="notice quiz-review-notice" role="status">${q.reviewNotice}</p>
    ${outdatedNoticeHtml(state)}
    <section class="panel quiz-review">
      ${subnetAssignmentHtml(ex)}
      ${subnetSolutionHtml(ex)}
    </section>
    <div class="actions">
      <a class="btn btn-primary" href="#${QUIZ_PATH}" data-action="take-quiz">${q.reviewStart}</a>
    </div>`

  // Vanuit de nakijkmodus naar een toets: is de toets van dit tabblad al ingediend, dan een nieuwe.
  root.querySelector('[data-action="take-quiz"]')!.addEventListener('click', () => {
    const id = currentAttemptId()
    if (id && loadAttempt(id)?.submitted) clearCurrentAttemptId()
  })
}

// ---------------------------------------------------------------------------
// Startscherm

function startScreen(root: HTMLElement, attempt: QuizAttempt): void {
  const q = t().quiz
  const ipText = () => (ipResult === undefined ? q.ipLoading : (ipResult ?? q.ipUnknown))
  root.innerHTML = `
    <h1>${q.title}</h1>
    <p class="subtitle">${q.subtitle}</p>
    <p class="lead">${q.lead(QUIZ_COUNT)}</p>

    <form class="panel quiz-start" novalidate>
      <label class="quiz-name-label" for="quiz-name">${q.name}</label>
      <input id="quiz-name" class="quiz-name" autocomplete="name" maxlength="80" required aria-describedby="quiz-name-hint" value="${escapeHtml(attempt.name)}">
      <p id="quiz-name-hint" class="muted small">${q.nameHint}</p>
      <dl class="quiz-meta">
        <div><dt>${q.date}</dt><dd>${new Date().toLocaleDateString(locale())}</dd></div>
        <div><dt>${q.ip}</dt><dd class="quiz-ip mono">${ipText()}</dd></div>
      </dl>
      <p class="muted small">${q.tabNote}</p>
      <div class="actions">
        <button type="submit" class="btn btn-primary" ${attempt.name.trim() ? '' : 'disabled'}>${q.start}</button>
      </div>
    </form>`

  const form = root.querySelector('form')!
  const name = root.querySelector<HTMLInputElement>('#quiz-name')!
  const start = form.querySelector<HTMLButtonElement>('button[type="submit"]')!
  const ipField = root.querySelector<HTMLElement>('.quiz-ip')!

  // De naam wordt meteen bewaard: na een taalwissel of herladen staat hij er nog.
  name.addEventListener('input', () => {
    if (!updateAttempt(attempt.id, (p) => (p.name = name.value))) return quizPage(root)
    start.disabled = name.value.trim() === ''
  })
  void lookupIp().then(() => {
    if (ipField.isConnected) ipField.textContent = ipText()
  })

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (name.value.trim() === '') {
      name.focus()
      return
    }
    // Starten wacht niet op het IP-adres; komt het later nog binnen, dan wordt het alsnog bewaard.
    // Al gestart in een gedupliceerd tabblad: dan blijft de starttijd van dat tabblad.
    updateAttempt(attempt.id, (p) => {
      if (p.started) return
      p.name = name.value.trim()
      p.startedAt = new Date().toISOString()
      p.ip = ipResult ?? null
      p.started = true
    })
    if (ipResult === undefined) {
      void lookupIp().then((ip) => {
        if (ip) updateAttempt(attempt.id, (p) => (p.ip ??= ip), true)
      })
    }
    quizPage(root)
    const heading = root.querySelector<HTMLElement>('.quiz-task h2')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    window.scrollTo(0, 0)
  })
}

// ---------------------------------------------------------------------------
// Opgave

function quizScreen(root: HTMLElement, exercises: SubnetExercise[], attempt: QuizAttempt): void {
  const q = t().quiz
  // De toets heeft één opgave; het gegevensmodel blijft een lijst (idPrefix(0), scoring en resultaat).
  const ex = exercises[0]
  root.innerHTML = `
    <h1>${q.title}</h1>
    <p class="subtitle">${escapeHtml(attempt.name)}</p>
    ${attemptNotice(attempt)}
    <section class="quiz-task" aria-labelledby="quiz-task">
      <h2 id="quiz-task" class="quiz-progress">${q.task}</h2>
      ${subnetAssignmentHtml(ex)}
      <form class="panel exercise" novalidate>
        ${subnetFieldsHtml(ex, idPrefix(0))}
        <div class="actions">
          <button type="submit" class="btn btn-primary">${q.submit}</button>
        </div>
      </form>
    </section>

    <dialog class="quiz-confirm" aria-labelledby="quiz-confirm-title" aria-describedby="quiz-confirm-empty">
      <h2 id="quiz-confirm-title">${q.confirmTitle}</h2>
      <p id="quiz-confirm-empty" class="quiz-confirm-empty"></p>
      <p>${q.confirmFinal}</p>
      <div class="actions">
        <button type="button" class="btn" data-action="cancel">${q.cancel}</button>
        <button type="button" class="btn btn-primary" data-action="confirm">${q.confirm}</button>
      </div>
    </dialog>`

  const form = root.querySelector<HTMLFormElement>('.quiz-task form')!
  const inputs = () => [...form.querySelectorAll<HTMLInputElement>('input')]
  const dialog = root.querySelector<HTMLDialogElement>('dialog')!

  for (const input of inputs()) {
    const value = attempt.answers[answerKey(input)]
    if (value !== undefined) input.value = value
  }

  // Alle antwoorden bewaren na elke wijziging (ook na plakken van een adres, dat meerdere vakjes vult).
  // Is de toets intussen in een ander tabblad ingediend, dan wordt er niets meer bewaard en volgt het resultaat.
  let closed = false
  const showResult = () => {
    closed = true
    if (dialog.open) dialog.close()
    quizPage(root)
  }
  const snapshot = (): boolean => {
    if (closed) return false
    const saved = updateAttempt(attempt.id, (p) => {
      for (const input of inputs()) {
        if (input.value === '') delete p.answers[answerKey(input)]
        else p.answers[answerKey(input)] = input.value
      }
    })
    if (!saved) showResult()
    return saved !== null
  }
  form.addEventListener('input', snapshot)
  form.addEventListener('paste', snapshot)
  form.addEventListener('focusout', snapshot)

  wireSubnetTask(form, idPrefix(0))
  // Enter in het laatste veld of de knop "Toets indienen": nooit controleren, enkel om bevestiging vragen.
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (!snapshot()) return
    const empty = evaluateSubnetTask(form, ex, idPrefix(0), false).filter((a) => a.result.status === 'empty').length
    dialog.querySelector('.quiz-confirm-empty')!.textContent = q.confirmEmpty(empty)
    dialog.showModal()
    dialog.querySelector<HTMLButtonElement>('[data-action="cancel"]')!.focus()
  })

  dialog.querySelector('[data-action="cancel"]')!.addEventListener('click', () => dialog.close())
  dialog.querySelector('[data-action="confirm"]')!.addEventListener('click', () => {
    // Al ingediend in een ander tabblad: niets overschrijven, enkel het bestaande resultaat tonen.
    if (snapshot()) {
      updateAttempt(attempt.id, (p) => {
        p.submitted = true
        p.submittedAt = new Date().toISOString()
      })
    }
    closed = true
    dialog.close()
    quizPage(root)
    const h1 = root.querySelector<HTMLElement>('h1')!
    h1.tabIndex = -1
    h1.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  })
}

// ---------------------------------------------------------------------------
// Resultaat

/** Antwoorden van een opgave controleren vanuit de bewaarde waarden (de invulvelden staan niet meer op het scherm). */
function answersOf(ex: SubnetExercise, i: number, attempt: QuizAttempt): Answer[] {
  const form = document.createElement('form')
  form.innerHTML = subnetFieldsHtml(ex, idPrefix(i))
  form.querySelectorAll<HTMLInputElement>('input').forEach((input) => (input.value = attempt.answers[answerKey(input)] ?? ''))
  return evaluateSubnetTask(form, ex, idPrefix(i), false)
}

/**
 * Ingevuld blad voor de afdruk: de velden van het toetsscherm met de antwoorden van de student (alleen-lezen),
 * gemarkeerd zoals bij Controleer, plus per veld een markering in tekst (✓, of ✗ met het juiste antwoord),
 * omdat kleur en achtergrondiconen bij het afdrukken (zwart-wit) wegvallen.
 */
function fillSheet(sheet: HTMLElement, ex: SubnetExercise, i: number, attempt: QuizAttempt): void {
  const q = t().quiz
  const form = sheet.querySelector('form')!
  form.querySelectorAll<HTMLInputElement>('input').forEach((input) => {
    input.value = attempt.answers[answerKey(input)] ?? ''
    input.readOnly = true
    input.tabIndex = -1
  })
  const answers = evaluateSubnetTask(form, ex, idPrefix(i), true)
  // De waardeblokken staan in dezelfde volgorde als de antwoorden: geleende bits, masker, prefix, ..., per subnet 4 adressen.
  const values = form.querySelectorAll('.prefix-input, .octets')
  answers.forEach((answer, k) => {
    const mark = document.createElement('span')
    const ok = answer.result.status === 'ok'
    mark.className = `sheet-mark ${ok ? 'sheet-ok' : 'sheet-wrong'}`
    mark.textContent = ok ? '✓' : `✗ ${q.correctAnswer(answer.correct)}`
    values[k].after(mark)
  })
}

function resultScreen(root: HTMLElement, exercises: SubnetExercise[], attempt: QuizAttempt): void {
  const q = t().quiz
  const answers = exercises.map((ex, i) => answersOf(ex, i, attempt))
  const scores = answers.map((a) => scoreOf(a.map((x) => x.result)))
  const total: Score = scores.reduce((sum, s) => ({ correct: sum.correct + s.correct, total: sum.total + s.total }), { correct: 0, total: 0 })
  const fmtScore = (s: Score) => q.score(s.correct, s.total, percentage(s))
  const date = attempt.startedAt ? new Date(attempt.startedAt).toLocaleDateString(locale(), { dateStyle: 'short' } as Intl.DateTimeFormatOptions) : ''
  const time = (iso: string) => (iso ? new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : '')
  const startedAt = time(attempt.startedAt)
  const submittedAt = time(attempt.submittedAt)
  const parts = durationParts(attempt.startedAt, attempt.submittedAt)
  const duration = parts ? q.durationValue(parts.min, parts.sec) : ''
  const ip = attempt.ip ?? q.ipUnknown
  const link = quizLink(attempt)

  root.innerHTML = `
    <h1>${q.title}</h1>
    <p class="subtitle">${q.result}</p>
    ${attemptNotice(attempt)}

    <section class="panel quiz-result">
      <dl class="quiz-meta">
        <div><dt>${q.name}</dt><dd>${escapeHtml(attempt.name)}</dd></div>
        <div><dt>${q.date}</dt><dd>${date}</dd></div>
        <div><dt>${q.startedAt}</dt><dd class="quiz-started">${startedAt}</dd></div>
        <div><dt>${q.submittedAt}</dt><dd class="quiz-submitted">${submittedAt}</dd></div>
        <div><dt>${q.duration}</dt><dd class="quiz-duration">${duration}</dd></div>
        <div><dt>${q.ip}</dt><dd class="mono">${escapeHtml(ip)}</dd></div>
        <div class="quiz-meta-link"><dt>${q.link}</dt><dd><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></dd></div>
      </dl>

      <p class="quiz-total"><span>${q.total}</span> <strong>${fmtScore(total)}</strong></p>

      <div class="actions quiz-actions">
        <button type="button" class="btn btn-primary" data-action="print">${q.print}</button>
        <button type="button" class="btn" data-action="copy">${q.copy}</button>
        <button type="button" class="btn" data-action="new-quiz">${q.newQuiz}</button>
      </div>
      <p class="quiz-copy-status" role="status"></p>
      <div class="quiz-copy-fallback" hidden>
        <label for="quiz-copy-text">${q.copyLabel}</label>
        <textarea id="quiz-copy-text" class="mono" readonly rows="6"></textarea>
      </div>
    </section>

    ${exercises
      .map(
        (ex, i) => `
    <section class="quiz-sheet" data-task="${i}" aria-hidden="true">
      <h2>${q.sheet}</h2>
      ${subnetAssignmentHtml(ex)}
      <form class="panel exercise">${subnetFieldsHtml(ex, idPrefix(i))}</form>
    </section>`,
      )
      .join('')}

    <p class="muted quiz-work-hint">${q.workHint}</p>
    ${exercises
      .map(
        (ex, i) => `
    <details class="panel quiz-work">
      <summary><span>${q.work}</span> <span class="quiz-work-score">${fmtScore(scores[i])}</span></summary>
      ${subnetAssignmentHtml(ex)}
      ${subnetSolutionHtml(ex, answers[i])}
    </details>`,
      )
      .join('')}`

  root.querySelectorAll<HTMLElement>('.quiz-sheet').forEach((sheet) => fillSheet(sheet, exercises[Number(sheet.dataset.task)], Number(sheet.dataset.task), attempt))

  const text = [
    `${q.title} – ${q.result}`,
    `${q.name}: ${attempt.name}`,
    `${q.date}: ${date}`,
    `${q.startedAt}: ${startedAt}`,
    `${q.submittedAt}: ${submittedAt}`,
    `${q.duration}: ${duration}`,
    `${q.ip}: ${ip}`,
    `${q.link}: ${link}`,
    `${q.total}: ${fmtScore(total)}`,
  ].join('\n')

  const status = root.querySelector<HTMLElement>('.quiz-copy-status')!
  const fallback = root.querySelector<HTMLElement>('.quiz-copy-fallback')!
  const textarea = root.querySelector<HTMLTextAreaElement>('#quiz-copy-text')!

  root.querySelector('[data-action="print"]')!.addEventListener('click', () => window.print())
  root.querySelector('[data-action="copy"]')!.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard) throw new Error('geen klembord')
      await navigator.clipboard.writeText(text)
      status.textContent = q.copied
      fallback.hidden = true
    } catch {
      // Bv. geen https of geen toestemming: de student kopieert zelf.
      status.textContent = q.copyFailed
      textarea.value = text
      fallback.hidden = false
      textarea.focus()
      textarea.select()
    }
  })
  root.querySelector('[data-action="new-quiz"]')!.addEventListener('click', () => {
    startNewAttempt(attempt.name)
    if (location.hash !== `#${QUIZ_PATH}`) {
      location.hash = `#${QUIZ_PATH}`
      return
    }
    // Zelfde hash: geen hashchange, dus zelf het startscherm tonen.
    quizPage(root)
    const h1 = root.querySelector<HTMLElement>('h1')!
    h1.tabIndex = -1
    h1.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  })
}
