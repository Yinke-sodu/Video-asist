const ROW_MS = 250
const ROW_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'
const ROW_TRANSITION = `transform ${ROW_MS}ms ${ROW_EASE}`
const LINE_MS = 150
const NUDGE_PX = 8
const NUDGE_DECAY = 0.7
const DELAY_BASE_MS = 24
const DELAY_DIVISOR = 0.3
const LIFTED_Z = '30'

type ReorderDetail = { ids: string[] }

function translateY(el: HTMLElement): number {
  const value = getComputedStyle(el).transform
  if (!value || value === 'none') return 0
  try {
    return new DOMMatrixReadOnly(value).m42
  } catch {
    return 0
  }
}

function rowLabel(li: HTMLLIElement): string {
  const handle = li.querySelector<HTMLElement>('.level-handle')
  return li.dataset.label || handle?.textContent?.replace(/\s+/g, ' ').trim() || li.dataset.id || 'item'
}

/**
 * 层级列表拖拽排序自定义元素。
 * 指针拖拽 / 键盘排序、gap 涟漪位移、无障碍播报都在元素内部完成，
 * 提交顺序后通过冒泡的 reorder 事件把 id 顺序交给使用方。
 */
export class SortableLevelList extends HTMLElement {
  private abort: AbortController | null = null
  private ul: HTMLUListElement | null = null
  private live: HTMLElement | null = null
  private line: HTMLElement | null = null

  private timers = new Set<number>()
  private landingTimer = 0
  private landingHandler: ((event: TransitionEvent) => void) | null = null
  private landingRow: HTMLLIElement | null = null
  private landingGap = 0
  private landingFrom = 0
  private landingTargetY = 0
  private landingFocus = false
  private landingCancelled = false

  private activePointerId: number | null = null
  private pointerHandle: HTMLButtonElement | null = null
  private pointerRow: HTMLLIElement | null = null
  private pointerType = ''
  private startX = 0
  private startY = 0
  private baseX = 0
  private baseY = 0
  private originalIndex = -1
  private gapIndex = -1

  private rowDistance = 1
  private lineBaseTop = 0
  private lineLeft = 0
  private lineWidth = 0

  private lifted = false
  private liftedRow: HTMLLIElement | null = null
  private lineShown = false
  private restoreFocus = false
  private reduced = false

  private moving = new Set<HTMLLIElement>()
  private targets = new WeakMap<HTMLLIElement, string>()

  private keyboardActive = false
  private keyboardRow: HTMLLIElement | null = null
  private keyboardHandle: HTMLButtonElement | null = null
  private keyboardOriginalIndex = -1
  private keyboardGap = -1
  private suppressFocusOut = false

  connectedCallback() {
    this.connect()
  }

  disconnectedCallback() {
    this.abort?.abort()
    this.cleanup()
  }

  private connect() {
    this.abort?.abort()
    this.cleanup()
    this.abort = new AbortController()
    const { signal } = this.abort
    this.ul = this.querySelector('ul')
    if (!this.ul) {
      queueMicrotask(() => {
        if (this.isConnected && !this.ul) this.connect()
      })
      return
    }
    this.ensureAux()
    this.ul.addEventListener('pointerdown', this.onPointerDown as EventListener, { signal })
    this.ul.addEventListener('pointermove', this.onPointerMove as EventListener, { signal })
    this.ul.addEventListener('pointerup', this.onPointerUp as EventListener, { signal })
    this.ul.addEventListener('pointercancel', this.onPointerCancel as EventListener, { signal })
    this.ul.addEventListener('lostpointercapture', this.onLostPointerCapture as EventListener, {
      signal,
    })
    this.ul.addEventListener('keydown', this.onKeyDown as EventListener, { signal })
    this.ul.addEventListener('focusout', this.onFocusOut as EventListener, { signal })
    this.ul.addEventListener('transitionend', this.onTransitionEnd as EventListener, { signal })
    window.addEventListener('keydown', this.onWindowKeyDown, { signal })
    this.refreshPositions()
  }

  private ensureAux() {
    if (!this.live || !this.live.isConnected) {
      this.live = document.createElement('span')
      this.live.className = 'sr-only level-live'
      this.live.setAttribute('aria-live', 'polite')
      this.live.setAttribute('aria-atomic', 'true')
      this.appendChild(this.live)
    }
    if (!this.line || !this.line.isConnected) {
      this.line = document.createElement('div')
      this.line.className = 'level-gap-line'
      this.line.setAttribute('aria-hidden', 'true')
      this.appendChild(this.line)
    }
  }

  private cleanup() {
    this.clearTimers()
    this.clearLanding()
    this.moving.clear()
    this.targets = new WeakMap()
    this.landingRow = null
    this.pointerHandle = null
    this.pointerRow = null
    this.liftedRow = null
    this.activePointerId = null
    this.lifted = false
    this.lineShown = false
    this.keyboardActive = false
    this.keyboardRow = null
    this.keyboardHandle = null
    this.keyboardGap = -1
    this.keyboardOriginalIndex = -1
    this.suppressFocusOut = false
    this.rows().forEach((row) => {
      row.style.transition = 'none'
      row.style.transitionDelay = ''
      row.style.transform = ''
      row.style.zIndex = ''
      row.classList.remove('lifted', 'picked')
      row.querySelector<HTMLButtonElement>('.level-handle')?.setAttribute('aria-pressed', 'false')
    })
    this.line?.remove()
    this.live?.remove()
    this.line = null
    this.live = null
    this.ul = null
  }

  private addTimer(id: number) {
    this.timers.add(id)
  }

  private clearTimer(id: number) {
    if (id) {
      window.clearTimeout(id)
      this.timers.delete(id)
    }
  }

  private clearTimers() {
    this.timers.forEach((id) => window.clearTimeout(id))
    this.timers.clear()
    this.landingTimer = 0
  }

  private clearLanding() {
    if (this.landingTimer) {
      this.clearTimer(this.landingTimer)
      this.landingTimer = 0
    }
    if (this.landingHandler && this.landingRow) {
      this.landingRow.removeEventListener('transitionend', this.landingHandler)
    }
    this.landingHandler = null
  }

  private rows(): HTMLLIElement[] {
    if (!this.ul) return []
    return Array.from(this.ul.children).filter(
      (el): el is HTMLLIElement => el.tagName === 'LI',
    )
  }

  private prefersReduced(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  }

  private clampGap(value: number): number {
    const n = this.rows().length
    return Math.min(Math.max(0, value), Math.max(0, n - 1))
  }

  private setPosition(li: HTMLLIElement, position: number) {
    const el = li.querySelector<HTMLElement>('.level-pos')
    if (el) el.textContent = String(position)
  }

  private refreshPositions() {
    this.rows().forEach((row, index) => this.setPosition(row, index + 1))
  }

  private announce(message: string) {
    if (!this.live) this.ensureAux()
    if (!this.live) return
    this.live.textContent = message
  }

  private measureLayout() {
    if (!this.ul) return
    const rows = this.rows()
    if (!rows.length) return
    const ulRect = this.ul.getBoundingClientRect()
    const hostRect = this.getBoundingClientRect()
    const firstRect = rows[0].getBoundingClientRect()
    const firstTop = firstRect.top - translateY(rows[0])
    const secondRect = rows[1]?.getBoundingClientRect()
    const secondTop = secondRect ? secondRect.top - translateY(rows[1]) : 0
    this.rowDistance = secondRect ? secondTop - firstTop : firstRect.height || 1
    this.lineBaseTop = firstTop - hostRect.top
    this.lineLeft = ulRect.left - hostRect.left
    this.lineWidth = ulRect.width
  }

  private showLine(gap: number, _initial: boolean) {
    if (!this.line) return
    const top = this.lineBaseTop + gap * this.rowDistance - 1
    this.line.style.left = `${this.lineLeft}px`
    this.line.style.width = `${this.lineWidth}px`
    if (!this.lineShown) {
      this.line.style.transition = 'none'
      this.line.style.top = `${top}px`
      this.line.style.opacity = '0'
      void this.line.offsetHeight
      this.line.style.transition = this.reduced
        ? `opacity ${LINE_MS}ms ease-out`
        : `top ${LINE_MS}ms ease-out, opacity ${LINE_MS}ms ease-out`
      this.line.style.opacity = '1'
      this.lineShown = true
      return
    }
    this.line.style.transition = this.reduced
      ? `opacity ${LINE_MS}ms ease-out`
      : `top ${LINE_MS}ms ease-out, opacity ${LINE_MS}ms ease-out`
    this.line.style.top = `${top}px`
    this.line.style.opacity = '1'
  }

  private hideLine() {
    if (!this.line) return
    this.line.style.transition = `opacity ${LINE_MS}ms ease-out`
    this.line.style.opacity = '0'
    this.lineShown = false
  }

  private setLiftedTransform(dx: number, dy: number) {
    const row = this.liftedRow
    if (!row) return
    row.style.transform = `translate3d(${this.baseX + dx}px, ${this.baseY + dy}px, 0)`
  }

  private applyGap(gap: number) {
    const row = this.liftedRow
    if (!row) return
    const rows = this.rows()
    const reduced = this.reduced
    rows.forEach((el, originalPos) => {
      if (el === row) return
      const remainingIndex = originalPos < this.originalIndex ? originalPos : originalPos - 1
      const slot = originalPos > this.originalIndex ? -this.rowDistance : 0
      let steps = 0
      let nudge = 0
      if (remainingIndex >= gap) {
        steps = remainingIndex - gap
        nudge = NUDGE_PX * Math.pow(NUDGE_DECAY, steps)
      } else {
        steps = gap - 1 - remainingIndex
        nudge = -NUDGE_PX * Math.pow(NUDGE_DECAY, steps)
      }
      if (reduced) nudge = steps === 0 ? Math.sign(nudge) * NUDGE_PX : 0
      const total = slot + nudge
      const transform = `translate3d(0, ${total}px, 0)`
      if (this.targets.get(el) === transform) return
      const wasMoving = this.moving.has(el)
      const delay = reduced
        ? 0
        : wasMoving
          ? 0
          : (DELAY_BASE_MS * (1 - Math.pow(NUDGE_DECAY, steps))) / DELAY_DIVISOR
      el.style.transition = reduced ? 'none' : ROW_TRANSITION
      el.style.transitionDelay = `${delay}ms`
      el.style.transform = transform
      this.targets.set(el, transform)
      if (!reduced) this.moving.add(el)
    })
    this.updateDragPositions(gap)
  }

  private updateDragPositions(gap: number) {
    const row = this.liftedRow
    if (!row) return
    const rows = this.rows()
    let remainingIndex = 0
    rows.forEach((el) => {
      if (el === row) {
        this.setPosition(el, gap + 1)
        return
      }
      this.setPosition(el, remainingIndex < gap ? remainingIndex + 1 : remainingIndex + 2)
      remainingIndex += 1
    })
  }

  private lift(dx: number, dy: number) {
    const row = this.pointerRow
    const handle = this.pointerHandle
    if (!row || !handle) return
    const rows = this.rows()
    this.originalIndex = rows.indexOf(row)
    this.lifted = true
    this.liftedRow = row
    row.classList.add('lifted')
    row.style.zIndex = LIFTED_Z
    row.style.transition = 'none'
    row.style.transitionDelay = '0ms'
    this.moving.delete(row)
    handle.setAttribute('aria-pressed', 'true')
    this.gapIndex = this.clampGap(
      Math.round((this.originalIndex * this.rowDistance + this.baseY) / this.rowDistance),
    )
    this.setLiftedTransform(dx, dy)
    this.applyGap(this.gapIndex)
    this.showLine(this.gapIndex, true)
  }

  private updateLifted(dx: number, dy: number) {
    if (!this.liftedRow) return
    this.setLiftedTransform(dx, dy)
    const gap = this.clampGap(
      Math.round((this.originalIndex * this.rowDistance + this.baseY + dy) / this.rowDistance),
    )
    if (gap !== this.gapIndex) {
      this.gapIndex = gap
      this.applyGap(gap)
      this.showLine(gap, false)
    }
  }

  private onPointerDown = (event: PointerEvent) => {
    if (!this.ul || event.button !== 0) return
    const target = event.target as Element | null
    if (!target || !this.ul.contains(target)) return
    const liTarget = target.closest<HTMLLIElement>('li')
    if (!liTarget || !this.ul.contains(liTarget)) return
    const interactive = target.closest('button, .select-menu')
    if (interactive && !interactive.classList.contains('level-handle')) {
      if (this.landingRow) this.finishLanding()
      return
    }
    const handle = liTarget.querySelector<HTMLButtonElement>('.level-handle')
    if (!handle) return
    if (event.pointerType === 'touch' && !target.closest('.level-handle')) return
    if (this.activePointerId !== null) return
    if (this.keyboardActive) this.dropKeyboard(true)

    let li = liTarget
    let residual = 0
    if (this.landingRow) {
      residual = this.interruptLanding(li)
      li = liTarget.closest<HTMLLIElement>('li') ?? li
    }
    const rows = this.rows()
    const index = rows.indexOf(li)
    if (index < 0) return
    this.ensureAux()
    this.measureLayout()
    this.activePointerId = event.pointerId
    this.pointerHandle = handle
    this.pointerRow = li
    this.pointerType = event.pointerType
    this.startX = event.clientX
    this.startY = event.clientY
    this.baseX = 0
    this.baseY = residual
    this.originalIndex = index
    this.gapIndex = index
    this.lifted = false
    this.liftedRow = null
    this.restoreFocus = document.activeElement === handle
    this.reduced = this.prefersReduced()
    this.targets = new WeakMap()
    this.moving.clear()
    handle.setPointerCapture(event.pointerId)
  }

  private onPointerMove = (event: PointerEvent) => {
    if (event.pointerId !== this.activePointerId) return
    if (!this.pointerRow) return
    const dx = event.clientX - this.startX
    const dy = event.clientY - this.startY
    if (!this.lifted) {
      const threshold = this.pointerType === 'mouse' ? 3 : 10
      if (Math.hypot(dx, dy) < threshold) return
      this.lift(dx, dy)
      return
    }
    this.updateLifted(dx, dy)
  }

  private onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== this.activePointerId) return
    const handle = this.pointerHandle
    const wasLifted = this.lifted
    const restoreFocus = this.restoreFocus || document.activeElement === handle
    this.activePointerId = null
    if (handle?.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId)
    if (!wasLifted) {
      this.resetPointer()
      return
    }
    this.drop(restoreFocus)
  }

  private onPointerCancel = (event: PointerEvent) => {
    if (event.pointerId !== this.activePointerId) return
    this.activePointerId = null
    this.cancelDrag()
  }

  private onLostPointerCapture = (event: PointerEvent) => {
    if (event.pointerId !== this.activePointerId) return
    this.activePointerId = null
    this.cancelDrag()
  }

  private resetPointer() {
    const row = this.pointerRow
    if (row) {
      row.style.transition = this.reduced ? 'none' : ROW_TRANSITION
      row.style.transitionDelay = '0ms'
      row.style.transform = ''
      row.style.zIndex = ''
      row.classList.remove('lifted')
    }
    this.pointerHandle = null
    this.pointerRow = null
    this.lifted = false
    this.liftedRow = null
    this.gapIndex = -1
    this.originalIndex = -1
    this.baseX = 0
    this.baseY = 0
    this.targets = new WeakMap()
    this.moving.clear()
  }

  private drop(restoreFocus: boolean) {
    const row = this.liftedRow
    if (!row) {
      this.resetPointer()
      return
    }
    const gap = this.gapIndex
    const from = this.originalIndex
    const rows = this.rows()
    const n = rows.length
    const label = rowLabel(row)
    const handle = row.querySelector<HTMLButtonElement>('.level-handle')
    const reduced = this.reduced

    rows.forEach((el, index) => {
      if (el === row) return
      const slot = index > from ? -this.rowDistance : 0
      const transform = `translate3d(0, ${slot}px, 0)`
      el.style.transition = reduced ? 'none' : ROW_TRANSITION
      el.style.transitionDelay = '0ms'
      el.style.transform = transform
      this.targets.set(el, transform)
      if (!reduced) this.moving.add(el)
    })
    const targetY = (gap - from) * this.rowDistance
    row.style.transition = reduced ? 'none' : ROW_TRANSITION
    row.style.transitionDelay = '0ms'
    row.style.transform = `translate3d(0, ${targetY}px, 0)`
    this.hideLine()
    this.updateDragPositions(gap)
    this.announce(`Dropped ${label} at position ${gap + 1} of ${n}.`)
    handle?.setAttribute('aria-pressed', 'false')

    this.pointerHandle = null
    this.pointerRow = null
    this.lifted = false
    this.liftedRow = null
    this.gapIndex = -1
    this.targets = new WeakMap()

    if (reduced) {
      this.clearAllRowTransforms()
      this.commitReorder(row, gap, restoreFocus)
      return
    }
    this.beginLanding(row, from, gap, targetY, restoreFocus, false)
  }

  private cancelDrag() {
    const row = this.liftedRow
    const handle = this.pointerHandle
    if (!row) {
      this.resetPointer()
      return
    }
    const from = this.originalIndex
    const rows = this.rows()
    const n = rows.length
    const label = rowLabel(row)
    const reduced = this.reduced
    const restoreFocus = this.restoreFocus || document.activeElement === handle

    rows.forEach((el) => {
      if (el === row) return
      el.style.transition = reduced ? 'none' : ROW_TRANSITION
      el.style.transitionDelay = '0ms'
      el.style.transform = 'translate3d(0, 0, 0)'
      this.targets.set(el, 'translate3d(0, 0, 0)')
      if (!reduced) this.moving.add(el)
    })
    row.style.transition = reduced ? 'none' : ROW_TRANSITION
    row.style.transitionDelay = '0ms'
    row.style.transform = 'translate3d(0, 0, 0)'
    this.hideLine()
    this.announce(`Cancelled moving ${label}. Returned to position ${from + 1} of ${n}.`)
    handle?.setAttribute('aria-pressed', 'false')

    this.pointerHandle = null
    this.pointerRow = null
    this.lifted = false
    this.liftedRow = null
    this.gapIndex = -1
    this.targets = new WeakMap()

    if (reduced) {
      this.clearAllRowTransforms()
      this.refreshPositions()
      if (restoreFocus) this.focusHandle(row)
      return
    }
    this.beginLanding(row, from, from, 0, restoreFocus, true)
  }

  private beginLanding(
    row: HTMLLIElement,
    from: number,
    gap: number,
    targetY: number,
    restoreFocus: boolean,
    cancelled: boolean,
  ) {
    this.clearLanding()
    this.landingRow = row
    this.landingFrom = from
    this.landingGap = gap
    this.landingTargetY = targetY
    this.landingFocus = restoreFocus
    this.landingCancelled = cancelled
    const finish = () => this.finishLanding()
    this.landingHandler = (event: TransitionEvent) => {
      if (event.target !== row || event.propertyName !== 'transform') return
      finish()
    }
    row.addEventListener('transitionend', this.landingHandler)
    this.landingTimer = window.setTimeout(finish, ROW_MS + 50)
    this.addTimer(this.landingTimer)
  }

  private finishLanding() {
    const row = this.landingRow
    if (!row) return
    const cancelled = this.landingCancelled
    const gap = this.landingGap
    const focus = this.landingFocus
    this.clearLanding()
    this.landingRow = null
    this.clearAllRowTransforms()
    if (cancelled) {
      this.refreshPositions()
      if (focus) this.focusHandle(row)
      return
    }
    this.commitReorder(row, gap, focus)
  }

  private commitReorder(row: HTMLLIElement, gap: number, focus: boolean) {
    const rows = this.rows()
    const current = rows.indexOf(row)
    if (current >= 0 && gap !== current) {
      const without = rows.filter((el) => el !== row)
      const ref = without[gap] ?? null
      this.ul?.insertBefore(row, ref)
    }
    this.clearAllRowTransforms()
    this.refreshPositions()
    this.dispatchReorder()
    if (focus) {
      queueMicrotask(() => this.focusHandle(row))
    }
  }

  private focusHandle(row: HTMLLIElement) {
    row.querySelector<HTMLButtonElement>('.level-handle')?.focus({ preventScroll: true })
  }

  private interruptLanding(takeOverRow: HTMLLIElement): number {
    const landing = this.landingRow
    if (!landing) return 0
    const currentY = translateY(landing)
    const cancelled = this.landingCancelled
    const gap = this.landingGap
    const targetY = this.landingTargetY
    const focus = this.landingFocus
    this.clearLanding()
    this.landingRow = null
    this.clearAllRowTransforms()
    if (cancelled) {
      this.refreshPositions()
      return 0
    }
    const rows = this.rows()
    const current = rows.indexOf(landing)
    if (current >= 0 && gap !== current) {
      const without = rows.filter((el) => el !== landing)
      const ref = without[gap] ?? null
      this.ul?.insertBefore(landing, ref)
    }
    this.refreshPositions()
    this.dispatchReorder()
    if (focus) this.focusHandle(landing)
    if (landing === takeOverRow) {
      const residual = currentY - targetY
      landing.style.transition = 'none'
      landing.style.transform = `translate3d(0, ${residual}px, 0)`
      return residual
    }
    return 0
  }

  private clearAllRowTransforms() {
    const rows = this.rows()
    rows.forEach((el) => {
      el.style.transition = 'none'
      el.style.transitionDelay = '0ms'
      el.style.transform = ''
      el.style.zIndex = ''
      el.classList.remove('lifted', 'picked')
      el.querySelector<HTMLButtonElement>('.level-handle')?.setAttribute('aria-pressed', 'false')
    })
    void this.ul?.offsetHeight
    rows.forEach((el) => {
      el.style.transition = ''
      el.style.transitionDelay = ''
    })
    this.moving.clear()
    this.targets = new WeakMap()
    this.lineShown = false
    if (this.line) {
      this.line.style.opacity = '0'
      this.line.style.transition = `opacity ${LINE_MS}ms ease-out`
    }
  }

  private onTransitionEnd = (event: TransitionEvent) => {
    const target = event.target as HTMLElement | null
    if (!target || target.tagName !== 'LI') return
    if (event.propertyName !== 'transform') return
    this.moving.delete(target as HTMLLIElement)
  }

  private onWindowKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    if (this.activePointerId !== null) {
      event.preventDefault()
      const handle = this.pointerHandle
      const pid = this.activePointerId
      this.activePointerId = null
      if (handle?.hasPointerCapture(pid)) handle.releasePointerCapture(pid)
      this.cancelDrag()
      return
    }
    if (this.landingRow && !this.landingCancelled) {
      event.preventDefault()
      this.cancelLanding()
    }
  }

  private cancelLanding() {
    const row = this.landingRow
    if (!row) return
    const from = this.landingFrom
    const focus = this.landingFocus
    const rows = this.rows()
    const n = rows.length
    const label = rowLabel(row)
    const reduced = this.reduced
    this.clearLanding()
    this.landingRow = null
    rows.forEach((el) => {
      el.style.transition = reduced ? 'none' : ROW_TRANSITION
      el.style.transitionDelay = '0ms'
      el.style.transform = 'translate3d(0, 0, 0)'
      this.targets.set(el, 'translate3d(0, 0, 0)')
      if (!reduced) this.moving.add(el)
    })
    this.hideLine()
    this.announce(`Cancelled moving ${label}. Returned to position ${from + 1} of ${n}.`)
    row.querySelector<HTMLButtonElement>('.level-handle')?.setAttribute('aria-pressed', 'false')
    if (reduced) {
      this.clearAllRowTransforms()
      this.refreshPositions()
      if (focus) queueMicrotask(() => this.focusHandle(row))
      return
    }
    this.beginLanding(row, from, from, 0, focus, true)
  }

  private onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as Element | null
    const handle = target?.closest<HTMLButtonElement>('.level-handle')
    if (!handle || !this.ul?.contains(handle)) return
    if (this.activePointerId !== null) return
    const li = handle.closest<HTMLLIElement>('li')
    if (!li) return
    const key = event.key

    if (!this.keyboardActive) {
      if (key === ' ' || key === 'Enter') {
        event.preventDefault()
        if (event.repeat) return
        this.pickUpKeyboard(li, handle)
      }
      return
    }
    if (li !== this.keyboardRow) return
    const rows = this.rows()
    const n = rows.length

    if (key === 'ArrowUp') {
      event.preventDefault()
      if (this.keyboardGap <= 0) {
        this.announce('Already at the first position.')
        return
      }
      this.moveKeyboardTo(this.keyboardGap - 1)
      return
    }
    if (key === 'ArrowDown') {
      event.preventDefault()
      if (this.keyboardGap >= n - 1) {
        this.announce('Already at the last position.')
        return
      }
      this.moveKeyboardTo(this.keyboardGap + 1)
      return
    }
    if (key === 'Home') {
      event.preventDefault()
      if (this.keyboardGap === 0) {
        this.announce('Already at the first position.')
        return
      }
      this.moveKeyboardTo(0)
      return
    }
    if (key === 'End') {
      event.preventDefault()
      if (this.keyboardGap === n - 1) {
        this.announce('Already at the last position.')
        return
      }
      this.moveKeyboardTo(n - 1)
      return
    }
    if (key === ' ' || key === 'Enter') {
      event.preventDefault()
      if (event.repeat) return
      this.dropKeyboard(true)
      return
    }
    if (key === 'Escape') {
      event.preventDefault()
      this.cancelKeyboard()
    }
  }

  private pickUpKeyboard(li: HTMLLIElement, handle: HTMLButtonElement) {
    if (this.landingRow) this.finishLanding()
    const rows = this.rows()
    const index = rows.indexOf(li)
    if (index < 0) return
    this.ensureAux()
    this.measureLayout()
    this.reduced = this.prefersReduced()
    this.keyboardActive = true
    this.keyboardRow = li
    this.keyboardHandle = handle
    this.keyboardOriginalIndex = index
    this.keyboardGap = index
    handle.setAttribute('aria-pressed', 'true')
    li.classList.add('picked')
    const label = rowLabel(li)
    this.refreshPositions()
    this.announce(
      `Picked up ${label}. Position ${index + 1} of ${rows.length}. Use the arrow keys to move, Space to drop, Escape to cancel.`,
    )
    this.showLine(index, true)
  }

  private moveRowDom(li: HTMLLIElement, targetIndex: number, focusHandle: boolean) {
    const rows = this.rows()
    const current = rows.indexOf(li)
    if (current < 0 || current === targetIndex) return
    const without = rows.filter((el) => el !== li)
    const ref = without[targetIndex] ?? null
    this.suppressFocusOut = true
    this.ul?.insertBefore(li, ref)
    if (focusHandle) this.focusHandle(li)
    queueMicrotask(() => {
      this.suppressFocusOut = false
    })
  }

  private moveKeyboardTo(nextIndex: number) {
    const li = this.keyboardRow
    if (!li) return
    const rows = this.rows()
    const clamped = Math.min(Math.max(0, nextIndex), Math.max(0, rows.length - 1))
    this.moveRowDom(li, clamped, true)
    this.keyboardGap = clamped
    this.refreshPositions()
    const n = this.rows().length
    this.announce(`Moved to position ${clamped + 1} of ${n}.`)
    if (this.lineShown) this.showLine(clamped, false)
  }

  private dropKeyboard(keepFocus: boolean) {
    const li = this.keyboardRow
    const handle = this.keyboardHandle
    if (!li) return
    const rows = this.rows()
    const pos = rows.indexOf(li)
    const n = rows.length
    const label = rowLabel(li)
    this.keyboardActive = false
    this.keyboardRow = null
    this.keyboardHandle = null
    this.keyboardGap = -1
    this.keyboardOriginalIndex = -1
    handle?.setAttribute('aria-pressed', 'false')
    li.classList.remove('picked')
    this.hideLine()
    this.refreshPositions()
    this.dispatchReorder()
    this.announce(`Dropped ${label} at position ${pos + 1} of ${n}.`)
    if (keepFocus) {
      queueMicrotask(() => this.focusHandle(li))
    }
  }

  private cancelKeyboard() {
    const li = this.keyboardRow
    const handle = this.keyboardHandle
    if (!li) return
    const from = this.keyboardOriginalIndex
    const rows = this.rows()
    const n = rows.length
    const label = rowLabel(li)
    const current = rows.indexOf(li)
    if (current !== from && from >= 0) this.moveRowDom(li, from, true)
    this.keyboardActive = false
    this.keyboardRow = null
    this.keyboardHandle = null
    this.keyboardGap = -1
    this.keyboardOriginalIndex = -1
    handle?.setAttribute('aria-pressed', 'false')
    li.classList.remove('picked')
    this.hideLine()
    this.refreshPositions()
    this.announce(`Cancelled moving ${label}. Returned to position ${from + 1} of ${n}.`)
    queueMicrotask(() => this.focusHandle(li))
  }

  private onFocusOut = (event: FocusEvent) => {
    if (!this.keyboardActive || this.suppressFocusOut) return
    const handle = this.keyboardHandle
    if (!handle) return
    const next = event.relatedTarget as Node | null
    if (next && handle.contains(next)) return
    this.dropKeyboard(false)
  }

  private dispatchReorder() {
    const ids = this.rows()
      .map((row) => row.dataset.id)
      .filter((id): id is string => Boolean(id))
    const detail: ReorderDetail = { ids }
    const event = new CustomEvent<ReorderDetail>('reorder', { bubbles: true, detail })
    Object.defineProperty(event, 'ids', { value: ids })
    this.dispatchEvent(event)
  }
}

if (!customElements.get('sortable-level-list')) {
  customElements.define('sortable-level-list', SortableLevelList)
}
