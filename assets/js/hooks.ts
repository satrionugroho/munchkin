import TradingViewHook from './hooks/trading_view'
import ChoicesHook from './hooks/choices'
import ModalOpenerHook from './hooks/modal'
import numeral from 'numeral'
import { GeneralHook } from './interface'


const CounterFormatter = {
  mounted(this: GeneralHook) {
    const num = this.el.innerText
    const val = parseInt(num)
    this.el.innerText = numeral(val).format('0a')
  }
}

const TogglerHook = {
  mounted(this: GeneralHook) {
    this.el.addEventListener('change', () => {
      const t = document.querySelector(this.el.dataset.target as string)
      const c = this.el.dataset.class || 'block'

      if (!t) return

      const target = this.el as HTMLInputElement

      if (target.value && target.value != '') {
        t.classList.add(c)
        t.classList.remove('hidden')
      } else {
        t.classList.remove(c)
        t.classList.add('hidden')
      }
    })
  }
}

export { TradingViewHook, CounterFormatter, ChoicesHook, ModalOpenerHook, TogglerHook }
