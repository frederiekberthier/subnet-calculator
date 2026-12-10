// Eén subnetopgave (oefening 3): opgave, invulvelden, controle en uitwerking.
// Gedeeld door de oefening Subnetten en de toets, zodat beide exact dezelfde velden en regels gebruiken.
// idPrefix maakt de id's en veldnamen uniek als er meerdere opgaves op één pagina staan (toets).
import { t } from '../i18n'
import { checkInteger, checkPrefix } from '../lib/check'
import type { SubnetExercise } from '../lib/generators'
import { formatIp, interestingOctet, magicNumber, prefixToMask, subnetAt, toOctets, type NetworkInfo } from '../lib/ipv4'
import { andTableHtml } from '../ui/andtable'
import { formatCount as fmt } from '../ui/exercise'
import { wireFormNavigation } from '../ui/navigation'
import { octetInputsHtml, wireOctetInputs } from '../ui/octets'
import { addressAnswer, fieldAnswer, overviewHtml, type Answer } from '../ui/overview'

/**
 * Naam van een subnet zoals de student ze ziet. Intern tellen we vanaf 0 (subnet i begint op
 * netwerk + i × blokgrootte), maar in de opleiding heet het eerste subnet "subnet 1".
 */
const subnetName = (index: number) => t().subnetting.name(index + 1)

/** De vier adressen die per gevraagd subnet ingevuld worden (labels uit het woordenboek). */
const SUBNET_FIELDS: ReadonlyArray<[key: keyof NetworkInfo, label: () => string]> = [
  ['network', () => t().common.networkAddress],
  ['firstHost', () => t().common.firstUsable],
  ['lastHost', () => t().common.lastUsable],
  ['broadcast', () => t().common.broadcast],
]

/** Id's van de getalvakken (zonder idPrefix). */
const NUMBER_IDS = ['borrowed', 'newprefix', 'subnets', 'hosts']

/** De opgave: netwerk, masker en gevraagd aantal subnetten. */
export function subnetAssignmentHtml(ex: SubnetExercise): string {
  const m = t()
  return `
    <div class="panel assignment">
      <div><span class="assignment-label">${m.common.network}</span><span class="assignment-value mono">${formatIp(ex.network)}</span></div>
      <div><span class="assignment-label">${m.common.subnetMask}</span><span class="assignment-value mono">${
        ex.maskNotation === 'dotted' ? formatIp(prefixToMask(ex.prefix)) : `/${ex.prefix}`
      }</span></div>
      <div><span class="assignment-label">${m.subnetting.requested}</span><span class="assignment-value">${m.subnetting.atLeast(ex.requested)}</span></div>
    </div>`
}

/** De invulvelden (berekening + uitgeschreven subnetten), zonder knoppen. */
export function subnetFieldsHtml(ex: SubnetExercise, idPrefix = ''): string {
  const s = t().subnetting
  // max: grootst mogelijke waarde, zodat het vak doorspringt zodra er geen cijfer meer bij kan (zie isComplete).
  const numberRow = (id: string, label: string, prefix = '', max?: number) => `
    <label class="qa-label" for="${idPrefix}${id}">${label}</label>
    <div class="prefix-input">${prefix ? `<span>${prefix}</span>` : ''}<input id="${idPrefix}${id}" class="num-input mono" inputmode="numeric" ${max ? `data-max="${max}"` : ''} autocomplete="off"></div>`

  return `
      <h2 class="form-heading">${s.calculation}</h2>
      <div class="qa qa-2">
        ${numberRow('borrowed', s.borrowedBits, '', 22)}
        <div class="qa-label">${s.newMask}</div>
        ${octetInputsHtml(`${idPrefix}newmask`, 'dec', s.newMask)}
        ${numberRow('newprefix', s.newPrefix, '/', 32)}
        ${numberRow('subnets', s.subnetCount)}
        ${numberRow('hosts', s.hostsPerSubnet)}
      </div>

      <h2 class="form-heading">${s.writeOut}</h2>
      <div class="subnet-cards">
        ${ex.askIndices
          .map(
            (index) => `
          <fieldset class="subnet-card">
            <legend>${subnetName(index)}</legend>
            <div class="qa qa-2">
              ${SUBNET_FIELDS.map(([key, label]) => `<div class="qa-label">${label()}</div>${octetInputsHtml(`${idPrefix}s${index}-${key}`, 'dec', `${subnetName(index)}, ${label()}`)}`).join('')}
            </div>
          </fieldset>`,
          )
          .join('')}
      </div>`
}

/** Invoerfilters, adresvakjes en navigatie tussen de velden van één formulier. */
export function wireSubnetTask(form: HTMLFormElement, idPrefix = ''): void {
  wireOctetInputs(form)
  for (const id of NUMBER_IDS) {
    const el = form.querySelector<HTMLInputElement>(`#${idPrefix}${id}`)!
    el.addEventListener('input', () => {
      el.value = el.value.replace(/\D/g, '')
    })
  }
  wireFormNavigation(form)
}

/** Het eerste invoervak van een opgave (voor de focus). */
export function firstSubnetInput(form: HTMLElement, idPrefix = ''): HTMLInputElement {
  return form.querySelector<HTMLInputElement>(`#${idPrefix}borrowed`)!
}

/** Controleer alle velden van een opgave; markeer ze als mark = true. Een adres telt als één antwoord. */
export function evaluateSubnetTask(form: HTMLElement, ex: SubnetExercise, idPrefix: string, mark: boolean): Answer[] {
  const s = t().subnetting
  const { plan } = ex
  const input = (id: string) => form.querySelector<HTMLInputElement>(`#${idPrefix}${id}`)!
  const number = (id: string, label: string, expected: number) =>
    fieldAnswer(label, fmt(expected), input(id).value, checkInteger(input(id).value, expected), input(id), mark)
  const prefixValue = input('newprefix').value
  return [
    number('borrowed', s.borrowedBits, plan.borrowedBits),
    addressAnswer(form, `${idPrefix}newmask`, s.newMask, prefixToMask(plan.newPrefix), mark),
    fieldAnswer(s.newPrefix, `/${plan.newPrefix}`, prefixValue ? `/${prefixValue}` : '', checkPrefix(prefixValue, plan.newPrefix), input('newprefix'), mark),
    number('subnets', s.subnetCount, plan.subnetCount),
    number('hosts', s.hostsPerSubnet, plan.hostsPerSubnet),
    ...ex.askIndices.flatMap((index) => {
      const info = subnetAt(plan, index)
      return SUBNET_FIELDS.map(([key, label]) =>
        addressAnswer(form, `${idPrefix}s${index}-${key}`, `${subnetName(index)} – ${label().toLowerCase()}`, info[key], mark),
      )
    }),
  ]
}

/** Uitwerking: overzicht met "jij: …", stappen, binaire uitwerking en de tabel met alle subnetten (zonder titel). */
/** Uitwerking; zonder antwoorden (nakijkmodus van de toets) vervalt het overzicht met "jij: …". */
export function subnetSolutionHtml(ex: SubnetExercise, answers?: Answer[]): string {
  const m = t()
  const s = m.subnetting
  const { plan } = ex
  const oldMask = prefixToMask(ex.prefix)
  const newMask = prefixToMask(plan.newPrefix)
  const hostBits = 32 - plan.newPrefix
  const n = plan.borrowedBits
  const byte = interestingOctet(plan.newPrefix)
  const maskByte = toOctets(newMask)[byte]
  const magic = magicNumber(plan.newPrefix)
  const last = plan.subnetCount - 1
  const askedSet = new Set(ex.askIndices)
  const all = Array.from({ length: plan.subnetCount }, (_, i) => subnetAt(plan, i))
  const table = `
      <div class="table-scroll" tabindex="0" role="region" aria-label="${s.allSubnetsRegion}">
        <table class="subnet-table mono">
          <thead><tr><th>${s.col.subnet}</th><th>${s.col.network}</th><th>${s.col.first}</th><th>${s.col.last}</th><th>${s.col.broadcast}</th></tr></thead>
          <tbody>
            ${all
              .map(
                (sub, i) => `
              <tr class="${askedSet.has(i) ? 'asked' : ''}">
                <th scope="row">${i + 1}</th>
                <td>${formatIp(sub.network)}</td><td>${formatIp(sub.firstHost)}</td><td>${formatIp(sub.lastHost)}</td><td>${formatIp(sub.broadcast)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>`

  const overview = answers
    ? `
      <h3>${m.common.overview}</h3>
      ${overviewHtml(answers)}`
    : ''

  return `${overview}

      <h3>${m.common.steps}</h3>
      <ol class="steps">
        <li>${s.stepBorrowed(ex.requested, n)}</li>
        <li>${s.stepPrefix(ex.prefix, n, plan.newPrefix, formatIp(newMask))}</li>
        <li>${s.stepCount(n, fmt(plan.subnetCount), last + 1)}</li>
        <li>${s.stepHosts(hostBits, fmt(2 ** hostBits), fmt(plan.hostsPerSubnet))}</li>
        <li>${s.stepBlock(s.byteNames[byte], maskByte, magic)}</li>
        <li>${s.stepPerSubnet}</li>
      </ol>

      <h3>${m.common.binaryWork}</h3>
      ${andTableHtml(
        [
          { label: s.oldMaskRow, value: oldMask },
          { label: s.newMaskRow, value: newMask },
          // Precies de subnetten die de student moest uitschrijven (ook het willekeurig gekozen subnet).
          ...ex.askIndices.map((i, k) => ({ label: subnetName(i), value: all[i].network, ruleAbove: k === 0 ? s.subnetsRule : undefined })),
        ],
        plan.newPrefix,
        ex.prefix,
      )}

      <h3>${s.allSubnets}</h3>
      ${
        plan.subnetCount > 16
          ? `<details class="all-subnets"><summary>${s.showAll(plan.subnetCount)}</summary>${table}</details>`
          : table
      }
      <p class="muted small">${s.askedMarked}</p>`
}
