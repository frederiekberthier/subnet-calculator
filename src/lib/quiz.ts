// Toets: een reeks subnetopgaves op niveau Expert, volledig bepaald door de toetsseed.
import type { FieldResult } from './check'
import { GENERATOR_VERSION, generateSubnet, type Level, type SubnetExercise } from './generators'
import { createRng } from './random'

export const QUIZ_LEVEL: Level = 3
/** Een toets heeft altijd 1 opgave. */
export const QUIZ_COUNT = 1
/**
 * Samenstelling van de toets. Omhoog als die wijzigt (versie 1: 5 opgaves met 4 subnetten; versie 2: 3 opgaves
 * met 2 subnetten; versie 3: 1 opgave met 2 subnetten), zodat een oudere toetslink een melding toont in plaats van stilzwijgend andere opgaves.
 */
export const QUIZ_VERSION = 3

/** Versie in de toetslink (v=...): generatorversie en toetsversie, bv. "3.3". */
export function quizVersion(): string {
  return `${GENERATOR_VERSION}.${QUIZ_VERSION}`
}

/**
 * Seed per opgave, afgeleid van de toetsseed. De opgaveseed is bewust niet de toetsseed zelf, zodat de
 * toetslink niet rechtstreeks de opgave van de oefening Subnetten geeft.
 */
export function quizSeeds(seed: number, count = QUIZ_COUNT): number[] {
  const rng = createRng(seed)
  return Array.from({ length: count }, () => rng.int(1, 0xffffffff))
}

/**
 * De opgaves van een toets. Anders dan in de oefening Subnetten schrijft de student per opgave maar 2 subnetten
 * uit: altijd subnet 1 en één willekeurig ander (subnet 2 tot het laatste), gekozen met dezelfde rng zodat de
 * toetslink ook de gevraagde subnetten vastlegt. Op Expert zijn er altijd minstens 2 subnetten.
 */
export function generateQuiz(seed: number): SubnetExercise[] {
  return quizSeeds(seed).map((s) => {
    const rng = createRng(s)
    const ex = generateSubnet(rng, QUIZ_LEVEL)
    return { ...ex, askIndices: [0, rng.int(1, ex.plan.subnetCount - 1)] }
  })
}

export interface Score {
  correct: number
  total: number
}

/** Score per veld: elk juist antwoord telt voor één punt. */
export function scoreOf(results: FieldResult[]): Score {
  return { correct: results.filter((r) => r.status === 'ok').length, total: results.length }
}

/** Duur van start tot indienen in minuten en seconden (naar beneden afgerond op seconden), of null als een tijdstip ontbreekt. */
export function durationParts(startIso: string, endIso: string): { min: number; sec: number } | null {
  const ms = Date.parse(endIso) - Date.parse(startIso)
  if (Number.isNaN(ms)) return null
  const total = Math.max(0, Math.floor(ms / 1000))
  return { min: Math.floor(total / 60), sec: total % 60 }
}

export function percentage({ correct, total }: Score): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100)
}
