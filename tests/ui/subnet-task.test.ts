// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { evaluateSubnetTask, subnetFieldsHtml } from '../../src/exercises/subnet-task'
import { generateSubnet } from '../../src/lib/generators'
import { formatIp, prefixToMask, toOctets } from '../../src/lib/ipv4'
import { createRng } from '../../src/lib/random'

// Twee opgaves naast elkaar in één formulier, zoals in de toets.
const a = generateSubnet(createRng(1), 3)
const b = generateSubnet(createRng(2), 3)

let form: HTMLFormElement

beforeEach(() => {
  document.body.innerHTML = `<form>${subnetFieldsHtml(a, 'q1-')}${subnetFieldsHtml(b, 'q2-')}</form>`
  form = document.querySelector('form')!
})

describe('subnetopgave herbruikbaar (idPrefix)', () => {
  it('geen botsende id\'s of veldnamen tussen twee opgaves', () => {
    const ids = [...form.querySelectorAll('[id]')].map((el) => el.id)
    expect(new Set(ids).size).toBe(ids.length)
    const fields = new Set([...form.querySelectorAll<HTMLInputElement>('input.octet')].map((el) => el.dataset.field!))
    expect([...fields].every((f) => f.startsWith('q1-') || f.startsWith('q2-'))).toBe(true)
  })

  it('elke opgave telt 5 berekeningsvelden + 4 adressen per uitgeschreven subnet', () => {
    expect(evaluateSubnetTask(form, a, 'q1-', false)).toHaveLength(5 + 4 * a.askIndices.length)
    expect(evaluateSubnetTask(form, b, 'q2-', false)).toHaveLength(5 + 4 * b.askIndices.length)
  })

  it('de opgaves worden los van elkaar geëvalueerd', () => {
    form.querySelector<HTMLInputElement>('#q1-borrowed')!.value = String(a.plan.borrowedBits)
    toOctets(prefixToMask(a.plan.newPrefix)).forEach((o, i) => {
      form.querySelector<HTMLInputElement>(`input[data-field="q1-newmask"][data-index="${i}"]`)!.value = String(o)
    })
    const first = evaluateSubnetTask(form, a, 'q1-', false)
    expect(first[0].result.status).toBe('ok')
    expect(first[1].result.status).toBe('ok')
    expect(first[1].correct).toBe(formatIp(prefixToMask(a.plan.newPrefix)))
    expect(evaluateSubnetTask(form, b, 'q2-', false).every((x) => x.result.status === 'empty')).toBe(true)
  })

  it('een adres met één fout vakje telt als één fout antwoord', () => {
    const octets = toOctets(prefixToMask(a.plan.newPrefix))
    octets.forEach((o, i) => {
      form.querySelector<HTMLInputElement>(`input[data-field="q1-newmask"][data-index="${i}"]`)!.value = String(i === 3 ? (o + 1) % 256 : o)
    })
    expect(evaluateSubnetTask(form, a, 'q1-', false)[1].result.status).toBe('wrong')
  })
})
