import type { Directive } from 'vue'

/**
 * 悬浮气泡指令 v-tip="文案"：
 * 按设计稿 Toast / Default（深色底 #18181A + 1px #5D5C61 描边、4px 圆角、12px 白字、12px 背景模糊）。
 * 气泡挂到 body 上并使用 fixed 定位，避免被滚动容器裁剪；默认显示在元素上方居中，空间不足时显示在下方。
 */
let tipElement: HTMLDivElement | null = null
let activeTarget: HTMLElement | null = null

const handlers = new WeakMap<HTMLElement, { enter: () => void; leave: () => void }>()

function ensureTipElement() {
  if (tipElement) return tipElement
  const element = document.createElement('div')
  element.className = 'app-tip'
  element.setAttribute('role', 'tooltip')
  document.body.appendChild(element)
  tipElement = element
  return element
}

function show(target: HTMLElement) {
  const text = target.dataset.tip
  if (!text) return
  activeTarget = target
  const tip = ensureTipElement()
  tip.textContent = text
  const rect = target.getBoundingClientRect()
  const tipRect = tip.getBoundingClientRect()
  const gap = 8
  if (target.dataset.tipPlacement === 'right') {
    // 侧边栏等纵向排列的元素：气泡显示在右侧并垂直居中
    const top = Math.min(
      window.innerHeight - tipRect.height - 8,
      Math.max(8, rect.top + rect.height / 2 - tipRect.height / 2),
    )
    tip.style.top = `${top}px`
    tip.style.left = `${rect.right + gap}px`
  } else {
    const top = rect.top - tipRect.height - gap
    const left = Math.min(
      window.innerWidth - tipRect.width - 8,
      Math.max(8, rect.left + rect.width / 2 - tipRect.width / 2),
    )
    tip.style.top = `${top >= 4 ? top : rect.bottom + gap}px`
    tip.style.left = `${left}px`
  }
  tip.classList.add('show')
}

function hide() {
  activeTarget = null
  if (tipElement) tipElement.classList.remove('show')
}

if (typeof window !== 'undefined') {
  // 页面滚动或尺寸变化时隐藏，避免气泡与目标错位
  window.addEventListener('scroll', hide, true)
  window.addEventListener('resize', hide)
}

export const vTip: Directive<HTMLElement, string | undefined> = {
  mounted(el, binding) {
    if (binding.value) el.dataset.tip = binding.value
    const enter = () => show(el)
    const leave = () => hide()
    handlers.set(el, { enter, leave })
    el.addEventListener('mouseenter', enter)
    el.addEventListener('mouseleave', leave)
    el.addEventListener('focus', enter)
    el.addEventListener('blur', leave)
  },
  updated(el, binding) {
    if (binding.value) el.dataset.tip = binding.value
    else delete el.dataset.tip
    if (activeTarget === el) hide()
  },
  beforeUnmount(el) {
    const handler = handlers.get(el)
    if (handler) {
      el.removeEventListener('mouseenter', handler.enter)
      el.removeEventListener('mouseleave', handler.leave)
      el.removeEventListener('focus', handler.enter)
      el.removeEventListener('blur', handler.leave)
      handlers.delete(el)
    }
    if (activeTarget === el) hide()
  },
}
