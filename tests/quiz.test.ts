// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GENERATOR_VERSION } from '../src/lib/generators'
import { DEFAULT_COUNT, generateQuiz, parseCount, percentage, quizSeeds, scoreOf } from '../src/lib/quiz'
import { clearProgressMemory, emptyProgress, loadProgress, progressKey, readQuizState, saveProgress } from '../src/ui/quiz-state'

const query = () => new URLSearchParams(location.hash.split('?')[1])

describe('toets: opgaves', () => {
  it('dezelfde seed geeft dezelfde opgaves in dezelfde volgorde', () => {
    expect(generateQuiz(42, 5)).toEqual(generateQuiz(42, 5))
    expect(generateQuiz(42, 5)).not.toEqual(generateQuiz(43, 5))
  })

  it('opgave k hangt niet af van het aantal', () => {
    expect(generateQuiz(7, 10).slice(0, 5)).toEqual(generateQuiz(7, 5))
  })

  it('de opgaveseeds verschillen van de toetsseed en van elkaar', () => {
    const seeds = quizSeeds(42, 10)
    expect(seeds).not.toContain(42)
    expect(new Set(seeds).size).toBe(10)
  })

  it('alle opgaves zijn op niveau Expert (prefixen tot /26, tot 64 subnetten)', () => {
    // Expert is het enige niveau met klasse A/B-startnetwerken met een niet-standaardprefix; minstens één in 10 toetsen.
    const all = Array.from({ length: 10 }, (_, i) => generateQuiz(i + 1, 10)).flat()
    expect(all.every((ex) => ex.prefix <= 26 && ex.requested <= 64)).toBe(true)
    expect(all.some((ex) => ![8, 16, 24].includes(ex.prefix))).toBe(true)
  })

  it('aantal: 1 tot 10, anders 5', () => {
    expect(parseCount('1')).toBe(1)
    expect(parseCount('10')).toBe(10)
    for (const bad of [null, '', '0', '11', '50', 'abc', '3.5', '-2']) expect(parseCount(bad)).toBe(DEFAULT_COUNT)
  })

  it('score per veld en afgerond percentage', () => {
    const ok = { status: 'ok' } as const
    const wrong = { status: 'wrong' } as const
    const empty = { status: 'empty' } as const
    expect(scoreOf([ok, ok, wrong, empty])).toEqual({ correct: 2, total: 4 })
    expect(percentage({ correct: 87, total: 101 })).toBe(86)
    expect(percentage({ correct: 0, total: 0 })).toBe(0)
  })
})

describe('toets: instellingen in de URL', () => {
  beforeEach(() => {
    sessionStorage.clear()
    location.hash = ''
  })

  it('zonder parameters: seed, aantal 5 en versie in de URL', () => {
    location.hash = '#/toets'
    const state = readQuizState('/toets')
    expect(state.count).toBe(5)
    expect(query().get('seed')).toBe(String(state.seed))
    expect(query().get('aantal')).toBe('5')
    expect(query().get('v')).toBe(String(GENERATOR_VERSION))
    expect(state.outdated).toBe(false)
  })

  it('ongeldig aantal wordt 5 in de URL', () => {
    location.hash = '#/toets?seed=3&aantal=50'
    expect(readQuizState('/toets').count).toBe(5)
    expect(query().get('aantal')).toBe('5')
  })

  it('oudere versie in de link wordt gemeld', () => {
    location.hash = '#/toets?seed=3&aantal=4&v=1'
    expect(readQuizState('/toets').outdated).toBe(true)
  })

  it('het niveau van de oefeningen wordt niet aangeraakt', () => {
    sessionStorage.setItem('subnetting.niveau', '1')
    location.hash = '#/toets?seed=3'
    readQuizState('/toets')
    expect(sessionStorage.getItem('subnetting.niveau')).toBe('1')
    expect(query().has('niveau')).toBe(false)
  })
})

describe('toets: voortgang per tabblad', () => {
  const state = { path: '/toets', seed: 5, count: 3, outdated: false }

  beforeEach(() => {
    sessionStorage.clear()
    clearProgressMemory()
  })
  afterEach(() => vi.restoreAllMocks())

  it('opslaan en teruglezen', () => {
    const p = { ...emptyProgress(), name: 'An', ip: '1.2.3.4', started: true, current: 2, answers: { 'q1-borrowed': '3' } }
    saveProgress(state, p)
    expect(sessionStorage.getItem(progressKey(state))).not.toBeNull()
    clearProgressMemory()
    expect(loadProgress(state)).toEqual(p)
  })

  it('een andere seed of een ander aantal geeft een lege toets', () => {
    saveProgress(state, { ...emptyProgress(), started: true })
    expect(loadProgress({ ...state, seed: 6 })).toEqual(emptyProgress())
    expect(loadProgress({ ...state, count: 4 })).toEqual(emptyProgress())
  })

  it('werkt zonder opslag zolang de pagina open is', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('geblokkeerd')
    })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('geblokkeerd')
    })
    saveProgress(state, { ...emptyProgress(), name: 'Bo', started: true })
    expect(loadProgress(state).name).toBe('Bo')
  })
})
