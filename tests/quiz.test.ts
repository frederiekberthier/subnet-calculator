// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { generateSubnet } from '../src/lib/generators'
import { generateQuiz, percentage, QUIZ_COUNT, quizSeeds, quizVersion, scoreOf } from '../src/lib/quiz'
import { createRng } from '../src/lib/random'
import { clearProgressMemory, emptyProgress, loadProgress, progressKey, readQuizState, saveProgress } from '../src/ui/quiz-state'

const query = () => new URLSearchParams(location.hash.split('?')[1])
const manyQuizzes = (n: number) => Array.from({ length: n }, (_, i) => generateQuiz(i + 1)).flat()

describe('toets: opgaves', () => {
  it('altijd 1 opgave', () => {
    expect(QUIZ_COUNT).toBe(1)
    for (const seed of [1, 42, 999_999]) expect(generateQuiz(seed)).toHaveLength(1)
  })

  it('dezelfde seed geeft dezelfde opgave en subnetten', () => {
    expect(generateQuiz(42)).toEqual(generateQuiz(42))
    expect(generateQuiz(42)).not.toEqual(generateQuiz(43))
  })

  it('de opgaveseeds verschillen van de toetsseed en van elkaar', () => {
    const seeds = quizSeeds(42, 10)
    expect(seeds).not.toContain(42)
    expect(new Set(seeds).size).toBe(10)
  })

  it('alle opgaves zijn op niveau Expert (prefixen tot /26, tot 64 subnetten)', () => {
    // Expert is het enige niveau met klasse A/B-startnetwerken met een niet-standaardprefix.
    const all = manyQuizzes(30)
    expect(all.every((ex) => ex.prefix <= 26 && ex.requested <= 64)).toBe(true)
    expect(all.some((ex) => ![8, 16, 24].includes(ex.prefix))).toBe(true)
  })

  it('de opgave zelf is die van de oefening Subnetten op Expert met dezelfde seed (enkel de gevraagde subnetten verschillen)', () => {
    const [first] = generateQuiz(42)
    const { askIndices: _, ...exercise } = generateSubnet(createRng(quizSeeds(42)[0]), 3)
    expect({ ...first, askIndices: undefined }).toEqual({ ...exercise, askIndices: undefined })
  })

  it('per opgave precies 2 subnetten: subnet 1 en een ander binnen subnet 2 .. het laatste', () => {
    for (const ex of manyQuizzes(200)) {
      expect(ex.askIndices).toHaveLength(2)
      expect(ex.askIndices[0]).toBe(0)
      expect(ex.askIndices[1]).toBeGreaterThanOrEqual(1)
      expect(ex.askIndices[1]).toBeLessThanOrEqual(ex.plan.subnetCount - 1)
    }
  })

  it('bij 2 subnetten: altijd subnet 1 en subnet 2', () => {
    const two = manyQuizzes(300).filter((ex) => ex.plan.subnetCount === 2)
    expect(two.length).toBeGreaterThan(0)
    for (const ex of two) expect(ex.askIndices).toEqual([0, 1])
  })

  it('het tweede subnet is niet altijd hetzelfde (niet enkel subnet 2 of het laatste)', () => {
    const many = manyQuizzes(200).filter((ex) => ex.plan.subnetCount >= 8)
    const second = new Set(many.map((ex) => ex.askIndices[1]))
    expect(second.size).toBeGreaterThan(5)
    expect(many.some((ex) => ex.askIndices[1] !== 1 && ex.askIndices[1] !== ex.plan.subnetCount - 1)).toBe(true)
  })

  it('score per veld en afgerond percentage', () => {
    const ok = { status: 'ok' } as const
    const wrong = { status: 'wrong' } as const
    const empty = { status: 'empty' } as const
    expect(scoreOf([ok, ok, wrong, empty])).toEqual({ correct: 2, total: 4 })
    expect(percentage({ correct: 33, total: 39 })).toBe(85)
    expect(percentage({ correct: 0, total: 0 })).toBe(0)
  })
})

describe('toets: instellingen in de URL', () => {
  beforeEach(() => {
    sessionStorage.clear()
    location.hash = ''
  })

  it('zonder parameters: seed en toetsversie 3.3 in de URL, geen aantal', () => {
    location.hash = '#/toets'
    const state = readQuizState('/toets')
    expect(quizVersion()).toBe('3.3')
    expect(query().get('seed')).toBe(String(state.seed))
    expect(query().get('v')).toBe('3.3')
    expect(query().has('aantal')).toBe(false)
    expect(state.outdated).toBe(false)
  })

  it('een aantal in de link wordt genegeerd en verwijderd', () => {
    location.hash = '#/toets?seed=3&aantal=10&v=3.3'
    expect(readQuizState('/toets').outdated).toBe(false)
    expect(query().has('aantal')).toBe(false)
    expect(query().get('seed')).toBe('3')
  })

  it('een link van versie 1 van de toets (v=3) wordt gemeld', () => {
    location.hash = '#/toets?seed=12345&aantal=5&v=3'
    expect(readQuizState('/toets').outdated).toBe(true)
    expect(query().get('v')).toBe('3.3')
  })

  it('een link van versie 2 van de toets (3 opgaves, v=3.2) wordt gemeld', () => {
    location.hash = '#/toets?seed=12345&v=3.2'
    expect(readQuizState('/toets').outdated).toBe(true)
    expect(query().get('v')).toBe('3.3')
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
  const state = { path: '/toets', seed: 5, outdated: false }

  beforeEach(() => {
    sessionStorage.clear()
    clearProgressMemory()
  })
  afterEach(() => vi.restoreAllMocks())

  it('opslaan en teruglezen', () => {
    const p = { ...emptyProgress(), name: 'An', ip: '1.2.3.4', started: true, answers: { 'q1-borrowed': '3' } }
    saveProgress(state, p)
    expect(sessionStorage.getItem(progressKey(state))).not.toBeNull()
    clearProgressMemory()
    expect(loadProgress(state)).toEqual(p)
  })

  it('een andere seed geeft een lege toets; de sleutel bevat de toetsversie', () => {
    saveProgress(state, { ...emptyProgress(), started: true })
    expect(loadProgress({ ...state, seed: 6 })).toEqual(emptyProgress())
    expect(progressKey(state)).toBe('subnetting.toets.5.v3.3')
  })

  it('bewaarde antwoorden van oudere versies van de toets worden niet geladen', () => {
    sessionStorage.setItem('subnetting.toets.5.5.v3', JSON.stringify({ ...emptyProgress(), started: true }))
    sessionStorage.setItem('subnetting.toets.5.v3.2', JSON.stringify({ ...emptyProgress(), started: true }))
    expect(loadProgress(state)).toEqual(emptyProgress())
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
