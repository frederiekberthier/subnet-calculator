// Toets: de URL (toets of nakijkmodus) en de pogingen van de student.
//
// De seed van een toets staat bewust NIET in de URL: anders kon een student dezelfde toets in een tweede tabblad
// leeg indienen, de uitwerking lezen en ze overnemen in het eerste tabblad, of thuis een zelfgekozen seed oefenen.
// Een poging staat in localStorage (gedeeld door alle tabbladen); het tabblad onthoudt in sessionStorage enkel
// welke poging van hem is. Een gedupliceerd tabblad krijgt die id mee en deelt dus dezelfde poging: zodra ze in
// één tabblad ingediend is, is ze overal ingediend.
import { quizVersion } from '../lib/quiz'
import { parseSeed, randomSeed } from '../lib/random'

/** Toetsmodus (#/toets) of nakijkmodus (#/toets?seed=..&v=..). */
export type QuizState =
  | { mode: 'quiz'; path: string }
  | {
      mode: 'review'
      path: string
      seed: number
      /** De link werd gemaakt met een andere versie (generators of toets): de opgave kan verschillen van wat gedeeld werd. */
      outdated: boolean
    }

/**
 * Leest de hash. Met een geldige seed is het de nakijkmodus: `aantal` (versie 1) wordt verwijderd en `v` aangevuld,
 * zodat de link overal dezelfde opgave toont. Zonder (geldige) seed is het een toets: dan blijft de URL `#/toets`,
 * zonder seed, versie of aantal.
 */
export function readQuizState(path: string): QuizState {
  const before = location.hash.split('?')[1] ?? ''
  const params = new URLSearchParams(before)
  const seed = parseSeed(params.get('seed'))
  params.delete('aantal')
  if (seed === null) {
    params.delete('seed')
    params.delete('v')
    replaceQuery(path, before, params)
    return { mode: 'quiz', path }
  }
  const version = params.get('v')
  const outdated = version !== null && version !== quizVersion()
  params.set('v', quizVersion())
  replaceQuery(path, before, params)
  return { mode: 'review', path, seed, outdated }
}

function replaceQuery(path: string, before: string, params: URLSearchParams): void {
  const after = params.toString()
  // replaceState triggert geen hashchange, dus geen dubbele render.
  if (after !== before) history.replaceState(null, '', after ? `#${path}?${after}` : `#${path}`)
}

export interface QuizAttempt {
  id: string
  /** Toetsseed: bepaalt de opgave en de gevraagde subnetten. Nooit in de URL tijdens de toets. */
  seed: number
  /** quizVersion() bij het aanmaken. */
  version: string
  name: string
  /** IP-adres zoals de server het zag, of null als het onbekend is. */
  ip: string | null
  /** Aanmaakmoment (ISO), voor het opruimen na 24 uur. */
  createdAt: string
  /** "Start toets" (ISO), of '' als de toets nog niet gestart is. */
  startedAt: string
  /** Bevestiging van het indienen (ISO), of ''. */
  submittedAt: string
  started: boolean
  submitted: boolean
  /** Ingevulde waarden per invoervak (sleutel: id, of veldnaam:index voor adresvakjes). */
  answers: Record<string, string>
}

export const ATTEMPT_PREFIX = 'subnetting.toets.poging.'
const CURRENT_KEY = 'subnetting.toets.huidig'
/** Pogingen ouder dan dit worden gewist: naam en IP-adres blijven niet staan op een gedeelde pc. */
export const MAX_AGE_MS = 24 * 60 * 60 * 1000

export const attemptKey = (id: string) => `${ATTEMPT_PREFIX}${id}`

function randomId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  } catch {
    // bv. geen beveiligde context: dan Math.random
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
}

/** Een nieuwe, nog niet gestarte poging met een eigen, willekeurige seed. */
export function newAttempt(now = new Date()): QuizAttempt {
  return {
    id: randomId(),
    seed: randomSeed(),
    version: quizVersion(),
    name: '',
    ip: null,
    createdAt: now.toISOString(),
    startedAt: '',
    submittedAt: '',
    started: false,
    submitted: false,
    answers: {},
  }
}

// Ook zonder opslag (privévenster, opslag geblokkeerd) blijft de toets werken zolang de pagina open is,
// maar dan zonder bescherming tussen tabbladen.
const memory = new Map<string, QuizAttempt>()
let memoryCurrent: string | null = null

export function loadAttempt(id: string): QuizAttempt | null {
  try {
    const raw = localStorage.getItem(attemptKey(id))
    if (raw) {
      const attempt = JSON.parse(raw) as QuizAttempt
      if (attempt && attempt.id === id && typeof attempt.seed === 'number') return attempt
    }
  } catch {
    // ongeldige of geblokkeerde opslag: dan het geheugen
  }
  const cached = memory.get(id)
  return cached ? structuredClone(cached) : null
}

export function saveAttempt(attempt: QuizAttempt): void {
  memory.set(attempt.id, structuredClone(attempt))
  try {
    localStorage.setItem(attemptKey(attempt.id), JSON.stringify(attempt))
  } catch {
    // niet erg: het geheugen houdt de toets bij tot de pagina herladen wordt
  }
}

/** Id van de poging van dit tabblad, of null. */
export function currentAttemptId(): string | null {
  try {
    const id = sessionStorage.getItem(CURRENT_KEY)
    if (id) return id
  } catch {
    // geblokkeerd: dan het geheugen
  }
  return memoryCurrent
}

export function setCurrentAttemptId(id: string): void {
  memoryCurrent = id
  try {
    sessionStorage.setItem(CURRENT_KEY, id)
  } catch {
    // het geheugen volstaat zolang de pagina open is
  }
}

export function clearCurrentAttemptId(): void {
  memoryCurrent = null
  try {
    sessionStorage.removeItem(CURRENT_KEY)
  } catch {
    // niets te wissen
  }
}

/** De poging van dit tabblad; is er geen (nieuw tabblad of gewist), dan een nieuwe poging met een nieuwe seed. */
export function ensureAttempt(): QuizAttempt {
  const id = currentAttemptId()
  const existing = id ? loadAttempt(id) : null
  if (existing) return existing
  const attempt = newAttempt()
  saveAttempt(attempt)
  setCurrentAttemptId(attempt.id)
  return attempt
}

/**
 * Wist pogingen ouder dan 24 uur (naar het aanmaakmoment), en de toetsen van vóór deze versie
 * (`subnetting.toets.<seed>.v…` in sessionStorage).
 */
export function purgeOldAttempts(now = Date.now()): void {
  const tooOld = (attempt: Pick<QuizAttempt, 'createdAt'> | null) => {
    const created = Date.parse(attempt?.createdAt ?? '')
    return Number.isNaN(created) || now - created > MAX_AGE_MS
  }
  for (const [id, attempt] of memory) if (tooOld(attempt)) memory.delete(id)
  try {
    const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((k): k is string => !!k?.startsWith(ATTEMPT_PREFIX))
    for (const key of keys) {
      let attempt: QuizAttempt | null = null
      try {
        attempt = JSON.parse(localStorage.getItem(key) ?? 'null')
      } catch {
        // ongeldig: wissen
      }
      if (tooOld(attempt)) localStorage.removeItem(key)
    }
  } catch {
    // geen opslag: niets te wissen
  }
  try {
    const old = Array.from({ length: sessionStorage.length }, (_, i) => sessionStorage.key(i)).filter((k): k is string => !!k && /^subnetting\.toets\.\d+\.v/.test(k))
    for (const key of old) sessionStorage.removeItem(key)
  } catch {
    // geen opslag: niets te wissen
  }
}

/** Enkel voor tests: het geheugen leegmaken (zoals bij het sluiten van de pagina). */
export function clearProgressMemory(): void {
  memory.clear()
  memoryCurrent = null
}
