import { render, renderHook } from '@testing-library/react'
import { useContext } from 'react'
import { describe, expect, it } from 'vitest'

import { ThemeContext } from '../context'
import { DefaultConcordeTheme } from '../DefaultConcordeTheme'
import { ThemeProvider, useThemePageColors } from '../ThemeProvider'
import type { ConcordeTheme, JourneyDesignTokens } from '../types'
import { convertThemeToCssVariables } from '../utils'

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

describe('useThemePageColors', () => {
  // The value Concorde's CSS writes for a variable
  const written = (css: string, name: string) =>
    css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim()

  it('gives the page colour and its dark twin as the theme writes them', () => {
    const theme: ConcordeTheme = {
      ...DefaultConcordeTheme,
      palette: { ...DefaultConcordeTheme.palette, background: { default: '#faf7f2' } }
    } as ConcordeTheme
    const { result } = renderHook(() => useThemePageColors(), {
      wrapper: ({ children }) => <ThemeProvider theme={theme}>{children}</ThemeProvider>
    })
    const css = convertThemeToCssVariables(theme, {})

    expect(result.current.light).toBe('#faf7f2')
    expect(result.current.dark).toBe(written(css, '--concorde-default-background-dark'))
    expect(result.current.dark).toMatch(/^#[0-9a-f]{6}$/i)
    expect(result.current.dark).not.toBe('#faf7f2')
  })
})
