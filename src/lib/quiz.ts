// Toets: een reeks subnetopgaves op niveau Expert, volledig bepaald door de toetsseed.
import type { FieldResult } from './check'
import { generateSubnet, type Level, type SubnetExercise } from './generators'
import { createRng } from './random'

export const QUIZ_LEVEL: Level = 3
export const DEFAULT_COUNT = 5
export const MAX_COUNT = 10

/** Aantal opgaves uit de link: 1 tot 10, anders de standaard (5). */
export function parseCount(text: string | null | undefined): number {
  if (!text || !/^\d{1,2}$/.test(text.trim())) return DEFAULT_COUNT
  const n = Number(text.trim())
  return n >= 1 && n <= MAX_COUNT ? n : DEFAULT_COUNT
}

/**
 * Seed per opgave, afgeleid van de toetsseed. Opgave k hangt niet af van het aantal: de eerste 5 opgaves
 * van een toets met 10 opgaves zijn dezelfde als die van een toets met 5. De opgaveseed is bewust niet
 * de toetsseed zelf, zodat de toetslink niet rechtstreeks de opgave van de oefening Subnetten geeft.
 */
export function quizSeeds(seed: number, count: number): number[] {
  const rng = createRng(seed)
  return Array.from({ length: count }, () => rng.int(1, 0xffffffff))
}

export function generateQuiz(seed: number, count: number): SubnetExercise[] {
  return quizSeeds(seed, count).map((s) => generateSubnet(createRng(s), QUIZ_LEVEL))
}

export interface Score {
  correct: number
  total: number
}

/** Score per veld: elk juist antwoord telt voor één punt. */
export function scoreOf(results: FieldResult[]): Score {
  return { correct: results.filter((r) => r.status === 'ok').length, total: results.length }
}

export function percentage({ correct, total }: Score): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100)
}
