import { act, render } from '@testing-library/react'
import { Profiler, type ReactNode } from 'react'

import { InputBase } from '../InputBase'

type ResizeObserverCallbackStub = (
  entries: Partial<ResizeObserverEntry>[]
) => void

let observerCallbacks: ResizeObserverCallbackStub[] = []

class ResizeObserverStub {
  constructor(callback: ResizeObserverCallbackStub) {
    observerCallbacks.push(callback)
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom has no layout: every offsetWidth is 0. Labels and adornments get the
// widths below so the hook has something to measure.
let labelWidth = 0
let adornmentWidth = 0

const offsetWidthDescriptor = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  'offsetWidth'
)

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get(this: HTMLElement) {
      if (this instanceof HTMLLabelElement) return labelWidth
      if (this.classList.contains('Concorde-Input__Adornment-Start')) {
        return adornmentWidth
      }

      return 0
    }
  })
})

afterAll(() => {
  if (offsetWidthDescriptor) {
    Object.defineProperty(
      HTMLElement.prototype,
      'offsetWidth',
      offsetWidthDescriptor
    )
  }
})

beforeEach(() => {
  observerCallbacks = []
  labelWidth = 0
  adornmentWidth = 0
  vi.stubGlobal('ResizeObserver', ResizeObserverStub)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const renderWithProfiler = (node: ReactNode) => {
  const commits = { count: 0 }
  const tree = (child: ReactNode) => (
    <Profiler id="input-base" onRender={() => commits.count++}>
      {child}
    </Profiler>
  )
  const result = render(tree(node))

  return {
    ...result,
    commits,
    rerender: (next: ReactNode) => result.rerender(tree(next)),
    inputContainer: () =>
      result.container.querySelector('.Concorde-Input') as HTMLElement
  }
}

const labelWidthVar = (element: HTMLElement) =>
  element.style.getPropertyValue('--concorde-input-label-width')
const adornmentWidthVar = (element: HTMLElement) =>
  element.style.getPropertyValue('--concorde-input-start-adornment-width')

describe('useInputBase', () => {
  it('measures the label on mount without an extra render', () => {
    labelWidth = 115

    const { commits, inputContainer } = renderWithProfiler(
      <InputBase id="a" isRequired label="Zählerstandort" value="x">
        <input id="a" />
      </InputBase>
    )

    expect(commits.count).toBe(1)
    expect(labelWidthVar(inputContainer())).toBe('115px')
  })

  it('does not re-render while the floating label resizes frame by frame', () => {
    labelWidth = 115

    const { commits, container, inputContainer } = renderWithProfiler(
      <InputBase id="a" isRequired label="Zählerstandort" value="x">
        <input id="a" />
      </InputBase>
    )
    const label = container.querySelector('label') as HTMLLabelElement
    const notifyResize = observerCallbacks[observerCallbacks.length - 1]

    commits.count = 0

    // The label's font-size transition changes its width on every frame, and
    // the browser delivers each observer tick in its own task.
    for (const width of [108, 103, 99, 96, 94, 92, 90, 89, 88, 87]) {
      labelWidth = width
      act(() => notifyResize([{ target: label }]))
    }

    expect(commits.count).toBe(0)
    expect(labelWidthVar(inputContainer())).toBe('87px')
  })

  it('does not re-render when parents re-render with a new startAdornment element and unchanged widths', () => {
    labelWidth = 40
    adornmentWidth = 24

    const input = () => (
      <InputBase id="a" label="A" startAdornment={<span />}>
        <input id="a" />
      </InputBase>
    )
    const { commits, rerender, inputContainer } = renderWithProfiler(input())

    commits.count = 0

    for (let i = 0; i < 10; i++) {
      rerender(input())
    }

    // One commit per parent render, none extra.
    expect(commits.count).toBe(10)
    expect(labelWidthVar(inputContainer())).toBe('40px')
    expect(adornmentWidthVar(inputContainer())).toBe('24px')
  })

  it('updates the label width when the label text changes', () => {
    labelWidth = 40

    const { commits, rerender, inputContainer } = renderWithProfiler(
      <InputBase id="a" label="A">
        <input id="a" />
      </InputBase>
    )

    expect(labelWidthVar(inputContainer())).toBe('40px')

    commits.count = 0
    labelWidth = 120
    rerender(
      <InputBase id="a" label="A long label">
        <input id="a" />
      </InputBase>
    )

    expect(commits.count).toBe(1)
    expect(labelWidthVar(inputContainer())).toBe('120px')

    // A later render writes the measured width, it does not reset it.
    rerender(
      <InputBase id="a" label="A long label">
        <input id="a" />
      </InputBase>
    )

    expect(labelWidthVar(inputContainer())).toBe('120px')
  })

  it('keeps the last measured label width across parent re-renders', () => {
    labelWidth = 115

    const input = (helperText: string) => (
      <InputBase
        helperText={helperText}
        id="a"
        isRequired
        label="Zählerstandort"
        value="x"
      >
        <input id="a" />
      </InputBase>
    )
    const { container, rerender, inputContainer } = renderWithProfiler(
      input('one')
    )
    const label = container.querySelector('label') as HTMLLabelElement
    const notifyResize = observerCallbacks[observerCallbacks.length - 1]

    expect(labelWidthVar(inputContainer())).toBe('115px')

    labelWidth = 87
    act(() => notifyResize([{ target: label }]))
    expect(labelWidthVar(inputContainer())).toBe('87px')

    // Renders must not write an older width back over the measured one.
    for (const text of ['two', 'three', 'four']) {
      rerender(input(text))
      expect(labelWidthVar(inputContainer())).toBe('87px')
    }
  })

  it('updates the start adornment width when it appears', () => {
    labelWidth = 40
    adornmentWidth = 24

    const { commits, rerender, inputContainer } = renderWithProfiler(
      <InputBase id="a" label="A">
        <input id="a" />
      </InputBase>
    )

    expect(adornmentWidthVar(inputContainer())).toBe('')

    commits.count = 0
    rerender(
      <InputBase id="a" label="A" startAdornment={<span>€</span>}>
        <input id="a" />
      </InputBase>
    )

    expect(commits.count).toBe(1)
    expect(adornmentWidthVar(inputContainer())).toBe('24px')

    rerender(
      <InputBase id="a" label="A" startAdornment={<span>€</span>}>
        <input id="a" />
      </InputBase>
    )

    expect(adornmentWidthVar(inputContainer())).toBe('24px')
  })
})
