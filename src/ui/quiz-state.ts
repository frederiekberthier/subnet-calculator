// Toets: instellingen in de URL en de voortgang van de student (per browsertab).
import { GENERATOR_VERSION } from '../lib/generators'
import { parseCount } from '../lib/quiz'
import { parseSeed, randomSeed } from '../lib/random'

export interface QuizState {
  path: string
  seed: number
  count: number
  /** De link werd gemaakt met een andere generatorversie: de opgaves kunnen verschillen van wat gedeeld werd. */
  outdated: boolean
}

/**
 * Leest seed, aantal en versie uit de hash (#/toets?seed=..&aantal=..&v=..) en zet ontbrekende of
 * ongeldige waarden terug in de URL, zodat een gedeelde link overal dezelfde toets geeft.
 * Anders dan readState wordt er geen niveau gelezen of onthouden: de toets is altijd Expert.
 */
export function readQuizState(path: string): QuizState {
  const before = location.hash.split('?')[1] ?? ''
  const params = new URLSearchParams(before)
  let seed = parseSeed(params.get('seed'))
  if (seed === null) {
    seed = randomSeed()
    params.set('seed', String(seed))
  }
  const count = parseCount(params.get('aantal'))
  params.set('aantal', String(count))
  const version = params.get('v')
  const outdated = version !== null && version !== String(GENERATOR_VERSION)
  params.set('v', String(GENERATOR_VERSION))
  if (params.toString() !== before) {
    // replaceState triggert geen hashchange, dus geen dubbele render.
    history.replaceState(null, '', `#${path}?${params}`)
  }
  return { path, seed, count, outdated }
}

export interface QuizProgress {
  name: string
  /** Datum en tijd van de start (ISO). */
  date: string
  /** IP-adres zoals de server het zag, of null als het onbekend is. */
  ip: string | null
  started: boolean
  /** Index (vanaf 0) van de opgave op het scherm. */
  current: number
  submitted: boolean
  /** Ingevulde waarden per invoervak (sleutel: id, of veldnaam:index voor adresvakjes). */
  answers: Record<string, string>
}

export const emptyProgress = (): QuizProgress => ({ name: '', date: '', ip: null, started: false, current: 0, submitted: false, answers: {} })

/** Eén toets = één sleutel: een andere seed, een ander aantal of een andere versie geeft een lege toets. */
export function progressKey(state: QuizState): string {
  return `subnetting.toets.${state.seed}.${state.count}.v${GENERATOR_VERSION}`
}

// Ook zonder sessionStorage (privévenster, opslag geblokkeerd) blijft de toets werken zolang de pagina open is.
const memory = new Map<string, QuizProgress>()

export function loadProgress(state: QuizState): QuizProgress {
  const key = progressKey(state)
  try {
    const raw = sessionStorage.getItem(key)
    if (raw) return { ...emptyProgress(), ...JSON.parse(raw) }
  } catch {
    // ongeldige of geblokkeerde opslag: dan het geheugen
  }
  const cached = memory.get(key)
  return cached ? structuredClone(cached) : emptyProgress()
}

export function saveProgress(state: QuizState, progress: QuizProgress): void {
  const key = progressKey(state)
  memory.set(key, structuredClone(progress))
  try {
    sessionStorage.setItem(key, JSON.stringify(progress))
  } catch {
    // niet erg: het geheugen houdt de toets bij tot de pagina herladen wordt
  }
}

/** Enkel voor tests: het geheugen leegmaken (zoals bij het sluiten van de tab). */
export function clearProgressMemory(): void {
  memory.clear()
}
