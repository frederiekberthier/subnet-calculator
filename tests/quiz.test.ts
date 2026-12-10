// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { generateSubnet } from '../src/lib/generators'
import { generateQuiz, percentage, QUIZ_COUNT, quizSeeds, quizVersion, scoreOf } from '../src/lib/quiz'
import { createRng } from '../src/lib/random'
import {
  ATTEMPT_PREFIX,
  attemptKey,
  clearCurrentAttemptId,
  clearProgressMemory,
  currentAttemptId,
  ensureAttempt,
  loadAttempt,
  newAttempt,
  purgeOldAttempts,
  readQuizState,
  saveAttempt,
} from '../src/ui/quiz-state'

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

  it('zonder seed: toetsmodus, de URL blijft #/toets zonder seed of versie', () => {
    location.hash = '#/toets'
    expect(readQuizState('/toets')).toEqual({ mode: 'quiz', path: '/toets' })
    expect(quizVersion()).toBe('3.3')
    expect(location.hash).toBe('#/toets')
  })

  it('een ongeldige seed wordt uit de URL gehaald: toetsmodus', () => {
    location.hash = '#/toets?seed=abc&v=3.3&aantal=5'
    expect(readQuizState('/toets').mode).toBe('quiz')
    expect(location.hash).toBe('#/toets')
  })

  it('met seed: nakijkmodus, zonder melding bij de huidige versie', () => {
    location.hash = '#/toets?seed=12345&v=3.3'
    expect(readQuizState('/toets')).toEqual({ mode: 'review', path: '/toets', seed: 12345, outdated: false })
    expect(location.hash).toBe('#/toets?seed=12345&v=3.3')
  })

  it('met seed zonder versie: de versie wordt aangevuld', () => {
    location.hash = '#/toets?seed=3'
    expect(readQuizState('/toets')).toMatchObject({ mode: 'review', seed: 3, outdated: false })
    expect(query().get('v')).toBe('3.3')
  })

  it('een aantal in de link wordt genegeerd en verwijderd', () => {
    location.hash = '#/toets?seed=3&aantal=10&v=3.3'
    expect(readQuizState('/toets')).toMatchObject({ mode: 'review', outdated: false })
    expect(query().has('aantal')).toBe(false)
    expect(query().get('seed')).toBe('3')
  })

  it('een link van versie 1 van de toets (v=3) wordt gemeld', () => {
    location.hash = '#/toets?seed=12345&aantal=5&v=3'
    expect(readQuizState('/toets')).toMatchObject({ mode: 'review', outdated: true })
    expect(location.hash).toBe('#/toets?seed=12345&v=3.3')
  })

  it('een link van versie 2 van de toets (3 opgaves, v=3.2) wordt gemeld', () => {
    location.hash = '#/toets?seed=12345&v=3.2'
    expect(readQuizState('/toets')).toMatchObject({ mode: 'review', outdated: true })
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

describe('toets: pogingen', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    clearProgressMemory()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('een nieuwe poging heeft een eigen id en seed en is nog niet gestart', () => {
    const a = newAttempt()
    const b = newAttempt()
    expect(a.id).not.toBe(b.id)
    expect(a.seed).not.toBe(b.seed)
    expect(a).toMatchObject({ version: '3.3', name: '', ip: null, started: false, submitted: false, startedAt: '', submittedAt: '', answers: {} })
  })

  it('opslaan in localStorage en teruglezen', () => {
    const p = { ...newAttempt(), name: 'An', ip: '1.2.3.4', started: true, answers: { 'q1-borrowed': '3' } }
    saveAttempt(p)
    expect(localStorage.getItem(attemptKey(p.id))).not.toBeNull()
    clearProgressMemory()
    expect(loadAttempt(p.id)).toEqual(p)
    expect(loadAttempt('bestaat-niet')).toBeNull()
  })

  it('ensureAttempt: één poging per tabblad; een nieuw tabblad krijgt een andere poging en seed', () => {
    const first = ensureAttempt()
    expect(currentAttemptId()).toBe(first.id)
    expect(ensureAttempt()).toEqual(first)
    // Nieuw tabblad: andere sessionStorage, zelfde localStorage.
    sessionStorage.clear()
    clearProgressMemory()
    const second = ensureAttempt()
    expect(second.id).not.toBe(first.id)
    expect(second.seed).not.toBe(first.seed)
    expect(loadAttempt(first.id)).toEqual(first)
  })

  it('clearCurrentAttemptId: het tabblad begint een nieuwe poging', () => {
    const first = ensureAttempt()
    clearCurrentAttemptId()
    expect(currentAttemptId()).toBeNull()
    expect(ensureAttempt().id).not.toBe(first.id)
  })

  it('pogingen ouder dan 24 uur en toetsen van vóór deze versie worden gewist', () => {
    const now = Date.parse('2026-12-10T12:00:00Z')
    const old = { ...newAttempt(new Date(now - 25 * 3600_000)), name: 'Oud' }
    const recent = { ...newAttempt(new Date(now - 3600_000)), name: 'Recent' }
    saveAttempt(old)
    saveAttempt(recent)
    localStorage.setItem(`${ATTEMPT_PREFIX}kapot`, '{')
    localStorage.setItem('subnetting.taal', 'en')
    sessionStorage.setItem('subnetting.toets.5.v3.3', '{}')
    sessionStorage.setItem('subnetting.niveau', '2')
    purgeOldAttempts(now)
    expect(localStorage.getItem(attemptKey(old.id))).toBeNull()
    expect(localStorage.getItem(`${ATTEMPT_PREFIX}kapot`)).toBeNull()
    expect(loadAttempt(old.id)).toBeNull()
    expect(loadAttempt(recent.id)?.name).toBe('Recent')
    expect(localStorage.getItem('subnetting.taal')).toBe('en')
    expect(sessionStorage.getItem('subnetting.toets.5.v3.3')).toBeNull()
    expect(sessionStorage.getItem('subnetting.niveau')).toBe('2')
  })

  it('werkt zonder opslag zolang de pagina open is', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('geblokkeerd')
    })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('geblokkeerd')
    })
    const a = ensureAttempt()
    saveAttempt({ ...a, name: 'Bo', started: true })
    expect(ensureAttempt()).toMatchObject({ id: a.id, name: 'Bo', started: true })
  })
})
