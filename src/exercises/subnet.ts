import { t } from '../i18n'
import { generateSubnet } from '../lib/generators'
import type { Page } from '../router'
import { clearMarks, focusAfterNew, levelSelectHtml, outdatedNoticeHtml, readState, showFeedback, showSolution, wireToolbar } from '../ui/exercise'
import { evaluateSubnetTask, firstSubnetInput, subnetAssignmentHtml, subnetFieldsHtml, subnetSolutionHtml, wireSubnetTask } from './subnet-task'

const PATH = '/subnetten'

export const subnetPage: Page = (root) => {
  const m = t()
  const s = m.subnetting
  const state = readState(PATH)
  const ex = generateSubnet(state.rng, state.level)

  root.innerHTML = `
    <h1>${s.title}</h1>
    <p class="subtitle">${s.subtitle}</p>
    <p class="lead">${s.lead}</p>

    <div class="toolbar">
      ${levelSelectHtml(state.level)}
      <button type="button" class="btn" data-action="new">${m.common.newExercise}</button>
    </div>
    ${outdatedNoticeHtml(state)}

    ${subnetAssignmentHtml(ex)}

    <form class="panel exercise" novalidate>
      ${subnetFieldsHtml(ex)}

      <div class="actions">
        <button type="submit" class="btn btn-primary">${m.common.check}</button>
        <button type="button" class="btn" data-action="solution">${m.common.showSolution}</button>
      </div>
      <div class="feedback-area" aria-live="polite"></div>
    </form>

    <section class="panel solution" hidden></section>`

  const form = root.querySelector('form')!
  const feedback = root.querySelector<HTMLElement>('.feedback-area')!
  const solution = root.querySelector<HTMLElement>('.solution')!
  wireToolbar(root, state)
  wireSubnetTask(form)
  focusAfterNew(firstSubnetInput(form))

  const evaluate = (mark: boolean) => evaluateSubnetTask(form, ex, '', mark)

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    clearMarks(form)
    showFeedback(feedback, form, evaluate(true).map((a) => a.result))
    // Een zichtbare oplossing mee bijwerken, anders toont ze nog de vorige antwoorden (issue #3).
    if (!solution.hidden) renderSolution()
  })

  const renderSolution = () => {
    solution.innerHTML = `
      <h2>${m.common.solution}</h2>
      ${subnetSolutionHtml(ex, evaluate(false))}`
  }

  root.querySelector('[data-action="solution"]')!.addEventListener('click', () => {
    renderSolution()
    showSolution(solution)
  })
}
