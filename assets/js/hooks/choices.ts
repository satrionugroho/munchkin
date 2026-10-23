import Choices, { ClassNames } from "choices.js"
import { GeneralHook } from "../interface"

function defineURL(url: string, ref: string) {
  if (url && url !== '') {
    const u = new URL(`${document.location.origin}${url}`)
    if (ref && ref !== '') {
      const v = document.querySelector(`[name=${ref}][checked]`) as HTMLInputElement
      if (v) u.searchParams.append(ref, v.value)
    }

    return u
  }
  return undefined
}

const { defaults } = Choices

let choice: Choices

function initializeChoice(el: HTMLElement) {
  const defaultClasses = defaults.allOptions.classNames

  const nt = el.dataset.noResult || 'No results found'
  const nc = el.dataset.noChoice || 'No choices to choose from'
  const pc = el.dataset.placeholder
  const classNames: ClassNames = {
    ...defaultClasses,
    containerInner: ['!bg-base-100', 'choices__inner', '!border-neutral'],
    listDropdown: ['choices__list--dropdown', '!bg-base-100', '!border-neutral'],
    input: ['choices__input', '!bg-base-100', '!border-neutral'],
    selectedState: ['is-selected', '!bg-base-200']
  }

  const u = defineURL(el.dataset.url as string, el.dataset.ref as string)
  const c = new Choices(el, {
    noResultsText: nt,
    noChoicesText: nc,
    searchPlaceholderValue: pc,
    classNames,
  })

  c.passedElement.element.addEventListener('search', async evt => {
    const event = (evt as CustomEvent)
    if (event.detail.value.length > 2 && u) {
      try {
        u.searchParams.append('q', event.detail.value)
        const resp = await fetch(u.toString())
        const json = await resp.json()

        if (json.status == 200) {
          c.clearStore()
          c.setValue(json.data)
        } else {
          c.clearStore()
        }
      } catch (err) {
        console.log({ err })
      }
    }
  })

  return c
}

const ChoicesHook = {
  mounted(this: GeneralHook) {
    choice = initializeChoice(this.el)
  },
  updated(this: GeneralHook) {
    choice = initializeChoice(this.el as HTMLElement)
    choice.init()
  }
}

export default ChoicesHook
