// Toets (#/toets): een reeks subnetopgaves op niveau Expert, zonder feedback tot de toets ingediend is.
// De pagina wordt altijd volledig opgebouwd uit de voortgang (quiz-state), zodat herladen en een taalwissel
// (router.rerender) hetzelfde scherm geven: startscherm, opgaves of resultaat.
import { getLang, t } from '../i18n'
import { fetchClientIp } from '../lib/client-ip'
import { GENERATOR_VERSION, type SubnetExercise } from '../lib/generators'
import { escapeHtml } from '../lib/html'
import { generateQuiz, percentage, scoreOf, type Score } from '../lib/quiz'
import { randomSeed } from '../lib/random'
import type { Page } from '../router'
import { outdatedNoticeHtml } from '../ui/exercise'
import type { Answer } from '../ui/overview'
import { loadProgress, readQuizState, saveProgress, type QuizProgress, type QuizState } from '../ui/quiz-state'
import { evaluateSubnetTask, firstSubnetInput, subnetAssignmentHtml, subnetFieldsHtml, subnetSolutionHtml, wireSubnetTask } from './subnet-task'

export const QUIZ_PATH = '/toets'

/** Voorvoegsel voor de id's van opgave i (q1-, q2-, ...), zodat alle opgaves samen op de pagina kunnen staan. */
const idPrefix = (i: number) => `q${i + 1}-`

/** Sleutel per invoervak, zoals in de router: id, of veldnaam + index voor adresvakjes. */
const answerKey = (input: HTMLInputElement) => (input.dataset.field ? `${input.dataset.field}:${input.dataset.index}` : input.id)

/** Voortgang lezen, aanpassen en meteen bewaren (nooit een oude kopie overschrijven). */
function updateProgress(state: QuizState, change: (p: QuizProgress) => void): QuizProgress {
  const progress = loadProgress(state)
  change(progress)
  saveProgress(state, progress)
  return progress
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

/** Link naar deze toets, zonder taal: wie hem opent, krijgt dezelfde opgaves in zijn eigen taal. */
export function quizLink(state: QuizState): string {
  const url = new URL(location.href)
  url.searchParams.delete('lang')
  url.hash = `#${state.path}?seed=${state.seed}&aantal=${state.count}&v=${GENERATOR_VERSION}`
  return url.toString()
}

export const quizPage: Page = (root) => {
  const state = readQuizState(QUIZ_PATH)
  const exercises = generateQuiz(state.seed, state.count)
  const progress = loadProgress(state)
  if (progress.submitted) resultScreen(root, state, exercises, progress)
  else if (progress.started) quizScreen(root, state, exercises, progress)
  else startScreen(root, state, progress)
}

// ---------------------------------------------------------------------------
// Startscherm

function startScreen(root: HTMLElement, state: QuizState, progress: QuizProgress): void {
  const q = t().quiz
  const ipText = () => (ipResult === undefined ? q.ipLoading : (ipResult ?? q.ipUnknown))
  root.innerHTML = `
    <h1>${q.title}</h1>
    <p class="subtitle">${q.subtitle}</p>
    <p class="lead">${q.lead(state.count)}</p>
    ${outdatedNoticeHtml(state)}

    <form class="panel quiz-start" novalidate>
      <label class="quiz-name-label" for="quiz-name">${q.name}</label>
      <input id="quiz-name" class="quiz-name" autocomplete="name" maxlength="80" required aria-describedby="quiz-name-hint" value="${escapeHtml(progress.name)}">
      <p id="quiz-name-hint" class="muted small">${q.nameHint}</p>
      <dl class="quiz-meta">
        <div><dt>${q.date}</dt><dd>${new Date().toLocaleDateString(locale())}</dd></div>
        <div><dt>${q.ip}</dt><dd class="quiz-ip mono">${ipText()}</dd></div>
      </dl>
      <p class="muted small">${q.tabNote}</p>
      <div class="actions">
        <button type="submit" class="btn btn-primary" ${progress.name.trim() ? '' : 'disabled'}>${q.start}</button>
      </div>
    </form>`

  const form = root.querySelector('form')!
  const name = root.querySelector<HTMLInputElement>('#quiz-name')!
  const start = form.querySelector<HTMLButtonElement>('button[type="submit"]')!
  const ipField = root.querySelector<HTMLElement>('.quiz-ip')!

  // De naam wordt meteen bewaard: na een taalwissel of herladen staat hij er nog.
  name.addEventListener('input', () => {
    updateProgress(state, (p) => (p.name = name.value))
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
    updateProgress(state, (p) => {
      p.name = name.value.trim()
      p.date = new Date().toISOString()
      p.ip = ipResult ?? null
      p.started = true
      p.current = 0
    })
    if (ipResult === undefined) {
      void lookupIp().then((ip) => {
        if (ip) updateProgress(state, (p) => (p.ip ??= ip))
      })
    }
    quizPage(root)
    const heading = root.querySelector<HTMLElement>('.quiz-task:not([hidden]) h2')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
    window.scrollTo(0, 0)
  })
}

// ---------------------------------------------------------------------------
// Opgaves

function quizScreen(root: HTMLElement, state: QuizState, exercises: SubnetExercise[], progress: QuizProgress): void {
  const q = t().quiz
  const n = exercises.length
  const current = Math.min(Math.max(progress.current, 0), n - 1)
  root.innerHTML = `
    <h1>${q.title}</h1>
    <p class="subtitle">${escapeHtml(progress.name)}</p>
    ${outdatedNoticeHtml(state)}
    ${exercises
      .map(
        (ex, i) => `
    <section class="quiz-task" data-task="${i}" aria-labelledby="quiz-task-${i}" ${i === current ? '' : 'hidden'}>
      <div class="quiz-bar">
        <h2 id="quiz-task-${i}" class="quiz-progress">${q.progress(i + 1, n)}</h2>
        ${i < n - 1 ? `<button type="button" class="btn" data-action="submit-quiz">${q.submit}</button>` : ''}
      </div>
      ${subnetAssignmentHtml(ex)}
      <form class="panel exercise" novalidate>
        ${subnetFieldsHtml(ex, idPrefix(i))}
        <div class="actions quiz-nav">
          <button type="button" class="btn" data-action="previous" ${i === 0 ? 'disabled' : ''}>${q.previous}</button>
          <button type="submit" class="btn btn-primary">${i === n - 1 ? q.submit : q.next}</button>
        </div>
      </form>
    </section>`,
      )
      .join('')}

    <dialog class="quiz-confirm" aria-labelledby="quiz-confirm-title" aria-describedby="quiz-confirm-empty">
      <h2 id="quiz-confirm-title">${q.confirmTitle}</h2>
      <p id="quiz-confirm-empty" class="quiz-confirm-empty"></p>
      <p>${q.confirmFinal}</p>
      <div class="actions">
        <button type="button" class="btn" data-action="cancel">${q.cancel}</button>
        <button type="button" class="btn btn-primary" data-action="confirm">${q.confirm}</button>
      </div>
    </dialog>`

  const sections = [...root.querySelectorAll<HTMLElement>('.quiz-task')]
  const forms = sections.map((s) => s.querySelector('form')!)
  const inputs = () => forms.flatMap((f) => [...f.querySelectorAll<HTMLInputElement>('input')])
  const dialog = root.querySelector<HTMLDialogElement>('dialog')!

  for (const input of inputs()) {
    const value = progress.answers[answerKey(input)]
    if (value !== undefined) input.value = value
  }

  // Alle antwoorden bewaren na elke wijziging (ook na plakken van een adres, dat meerdere vakjes vult).
  const snapshot = () =>
    updateProgress(state, (p) => {
      for (const input of inputs()) {
        if (input.value === '') delete p.answers[answerKey(input)]
        else p.answers[answerKey(input)] = input.value
      }
    })
  for (const form of forms) {
    form.addEventListener('input', snapshot)
    form.addEventListener('paste', snapshot)
    form.addEventListener('focusout', snapshot)
  }

  const go = (i: number) => {
    snapshot()
    updateProgress(state, (p) => (p.current = i))
    sections.forEach((s, k) => (s.hidden = k !== i))
    firstSubnetInput(forms[i], idPrefix(i)).focus({ preventScroll: true })
    sections[i].scrollIntoView({ block: 'start' })
  }

  const openConfirm = () => {
    snapshot()
    const empty = exercises
      .flatMap((ex, i) => evaluateSubnetTask(forms[i], ex, idPrefix(i), false))
      .filter((a) => a.result.status === 'empty').length
    dialog.querySelector('.quiz-confirm-empty')!.textContent = q.confirmEmpty(empty)
    dialog.showModal()
    dialog.querySelector<HTMLButtonElement>('[data-action="cancel"]')!.focus()
  }

  forms.forEach((form, i) => {
    wireSubnetTask(form, idPrefix(i))
    // Enter in het laatste veld of de knop Volgende: nooit controleren, enkel verder (of indienen op de laatste opgave).
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      if (i < n - 1) go(i + 1)
      else openConfirm()
    })
    form.querySelector('[data-action="previous"]')!.addEventListener('click', () => go(i - 1))
  })
  root.querySelectorAll('[data-action="submit-quiz"]').forEach((b) => b.addEventListener('click', openConfirm))

  dialog.querySelector('[data-action="cancel"]')!.addEventListener('click', () => dialog.close())
  dialog.querySelector('[data-action="confirm"]')!.addEventListener('click', () => {
    snapshot()
    updateProgress(state, (p) => (p.submitted = true))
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
function answersOf(ex: SubnetExercise, i: number, progress: QuizProgress): Answer[] {
  const form = document.createElement('form')
  form.innerHTML = subnetFieldsHtml(ex, idPrefix(i))
  form.querySelectorAll<HTMLInputElement>('input').forEach((input) => (input.value = progress.answers[answerKey(input)] ?? ''))
  return evaluateSubnetTask(form, ex, idPrefix(i), false)
}

function resultScreen(root: HTMLElement, state: QuizState, exercises: SubnetExercise[], progress: QuizProgress): void {
  const q = t().quiz
  const answers = exercises.map((ex, i) => answersOf(ex, i, progress))
  const scores = answers.map((a) => scoreOf(a.map((x) => x.result)))
  const total: Score = scores.reduce((sum, s) => ({ correct: sum.correct + s.correct, total: sum.total + s.total }), { correct: 0, total: 0 })
  const fmtScore = (s: Score) => q.score(s.correct, s.total, percentage(s))
  const date = progress.date ? new Date(progress.date).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' }) : ''
  const ip = progress.ip ?? q.ipUnknown
  const link = quizLink(state)

  root.innerHTML = `
    <h1>${q.title}</h1>
    <p class="subtitle">${q.result}</p>
    ${outdatedNoticeHtml(state)}

    <section class="panel quiz-result">
      <dl class="quiz-meta">
        <div><dt>${q.name}</dt><dd>${escapeHtml(progress.name)}</dd></div>
        <div><dt>${q.date}</dt><dd>${date}</dd></div>
        <div><dt>${q.ip}</dt><dd class="mono">${escapeHtml(ip)}</dd></div>
        <div class="quiz-meta-link"><dt>${q.link}</dt><dd><a href="${escapeHtml(link)}">${escapeHtml(link)}</a></dd></div>
      </dl>

      <p class="quiz-total"><span>${q.total}</span> <strong>${fmtScore(total)}</strong></p>

      <table class="quiz-scores">
        <caption>${q.perExercise}</caption>
        <thead><tr><th scope="col">${q.colExercise}</th><th scope="col">${q.colScore}</th></tr></thead>
        <tbody>
          ${scores.map((s, i) => `<tr><th scope="row">${q.exercise(i + 1)}</th><td>${fmtScore(s)}</td></tr>`).join('')}
        </tbody>
      </table>

      <div class="actions quiz-actions">
        <button type="button" class="btn btn-primary" data-action="print">${q.print}</button>
        <button type="button" class="btn" data-action="copy">${q.copy}</button>
        <button type="button" class="btn" data-action="new-quiz">${q.newQuiz}</button>
      </div>
      <p class="quiz-copy-status" role="status"></p>
      <div class="quiz-copy-fallback" hidden>
        <label for="quiz-copy-text">${q.copyLabel}</label>
        <textarea id="quiz-copy-text" class="mono" readonly rows="${6 + scores.length}"></textarea>
      </div>
    </section>

    <p class="muted quiz-work-hint">${q.workHint}</p>
    ${exercises
      .map(
        (ex, i) => `
    <details class="panel quiz-work">
      <summary><span>${q.work(i + 1)}</span> <span class="quiz-work-score">${fmtScore(scores[i])}</span></summary>
      ${subnetAssignmentHtml(ex)}
      ${subnetSolutionHtml(ex, answers[i])}
    </details>`,
      )
      .join('')}`

  const text = [
    `${q.title} – ${q.result}`,
    `${q.name}: ${progress.name}`,
    `${q.date}: ${date}`,
    `${q.ip}: ${ip}`,
    `${q.link}: ${link}`,
    `${q.total}: ${fmtScore(total)}`,
    ...scores.map((s, i) => `${q.exercise(i + 1)}: ${fmtScore(s)}`),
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
    location.hash = `#${QUIZ_PATH}?seed=${randomSeed()}&aantal=${state.count}`
  })
}
