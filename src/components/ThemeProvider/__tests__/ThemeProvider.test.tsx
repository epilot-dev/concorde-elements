import { render } from '@testing-library/react'
import { useContext } from 'react'
import { describe, expect, it } from 'vitest'

import { ThemeContext } from '../context'
import { DefaultConcordeTheme } from '../DefaultConcordeTheme'
import { ThemeProvider } from '../ThemeProvider'
import type { JourneyDesignTokens } from '../types'

const variantsOf = (tokens: Record<string, string>) => {
  let variants: { input?: string; card?: string } | undefined
  const Probe = () => {
    variants = useContext(ThemeContext)?.variants

    return null
  }

  render(
    <ThemeProvider designTokens={tokens as JourneyDesignTokens} theme={DefaultConcordeTheme}>
      <Probe />
    </ThemeProvider>
  )

  return variants
}

const inputVariantOf = (input_variant: string) => variantsOf({ input_variant })?.input

describe('ThemeProvider input variant', () => {
  it('keeps the variants Concorde has', () => {
    expect(inputVariantOf('filled')).toBe('filled')
    expect(inputVariantOf('underlined')).toBe('underlined')
  })

  it('shows Spark’s surface input outlined, as Concorde has no such input', () => {
    expect(inputVariantOf('surface')).toBe('outlined')
  })
})

describe('ThemeProvider card variant', () => {
  it('shows Spark’s own card styles as Concorde’s shadow card', () => {
    expect(variantsOf({ card_variant: 'outlined' })?.card).toBe('outlined')
    expect(variantsOf({ card_variant: 'soft' })?.card).toBe('shadow')
    expect(variantsOf({ card_variant: 'ghost' })?.card).toBe('shadow')
  })
})
