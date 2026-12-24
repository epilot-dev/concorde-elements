import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { BlockHeading } from '../'

const onMount = vi.fn()

const Control = () => {
  useEffect(() => onMount(), [])

  return <input aria-label="Control" />
}

describe('BlockHeading', () => {
  beforeEach(() => {
    onMount.mockClear()
  })

  it('renders only its children without a title or subtitle', () => {
    const { container } = render(
      <BlockHeading>
        <Control />
      </BlockHeading>
    )

    expect(container.querySelector('.Concorde-BlockHeading')).toBeNull()
    expect(screen.getByRole('textbox', { name: 'Control' })).toBeInTheDocument()
  })

  it('keeps its children mounted when the heading appears later', () => {
    const { rerender } = render(
      <BlockHeading>
        <Control />
      </BlockHeading>
    )

    rerender(
      <BlockHeading subtitle="Where we deliver to" title="Your address">
        <Control />
      </BlockHeading>
    )

    expect(screen.getByRole('heading', { name: 'Your address' })).toBeInTheDocument()
    expect(screen.getByText('Where we deliver to')).toBeInTheDocument()
    expect(onMount).toHaveBeenCalledTimes(1)
  })

  it('puts an action at the end of the title row', () => {
    render(
      <BlockHeading
        action={<button type="button">Use my location</button>}
        title="Rechnungsadresse"
      />
    )

    const title = screen.getByRole('heading', { name: 'Rechnungsadresse' })

    expect(title.parentElement).toContainElement(
      screen.getByRole('button', { name: 'Use my location' })
    )
  })

  it('leaves out an action without a title', () => {
    render(
      <BlockHeading
        action={<button type="button">Use my location</button>}
        subtitle="Where we deliver to"
      />
    )

    expect(screen.queryByRole('button')).toBeNull()
  })

  it('lets the title row wrap so a long title and action never widen the page', () => {
    render(
      <BlockHeading
        action={<button type="button">Meinen Standort verwenden</button>}
        title="Rechnungsadresse"
      />
    )

    const row = screen.getByRole('heading', { name: 'Rechnungsadresse' })
      .parentElement as HTMLElement
    const action = screen.getByRole('button').parentElement as HTMLElement
    const scss = readFileSync(
      join(__dirname, '../BlockHeading.module.scss'),
      'utf8'
    )

    expect(row.className).toContain('titleRow')
    expect(action.className).toContain('action')
    expect(scss).toMatch(/\.titleRow\s*\{[^}]*flex-wrap:\s*wrap/)
    expect(scss).toMatch(/\.titleRow > \.title\s*\{[^}]*min-width:\s*0/)
    expect(scss).toMatch(/\.action\s*\{[^}]*margin-left:\s*auto/)
  })

  it('renders no title row without an action', () => {
    render(<BlockHeading title="Rechnungsadresse" />)

    expect(
      screen.getByRole('heading', { name: 'Rechnungsadresse' }).className
    ).not.toContain('min-w-0')
    expect(
      screen.getByRole('heading', { name: 'Rechnungsadresse' }).parentElement
        ?.className
    ).not.toContain('titleRow')
  })
})
