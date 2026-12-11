import { useContext, useMemo } from 'react'

import { ThemeContext } from './context'
import { DefaultConcordeTheme } from './DefaultConcordeTheme'
import '../../global.css'
import type { ConcordeTheme, ThemeProviderProps } from './types'
import type { InputVariant } from '../Input/types'
import type { ThemeCardVariant } from '../Card/types'
import { useGlobalStyles } from './useGlobalStyles'

/**
 * Returns the current theme context. Safe to use outside ThemeProvider —
 * falls back to DefaultConcordeTheme with no design-token overrides.
 */
const INPUT_VARIANTS: readonly string[] = ['outlined', 'filled', 'underlined']
const CARD_VARIANTS: readonly string[] = ['shadow', 'outlined']

// Concorde has no input like Spark's surface style; a variant it doesn't know shows outlined
const concordeInputVariant = (variant: string): InputVariant =>
  INPUT_VARIANTS.includes(variant) ? (variant as InputVariant) : 'outlined'

// Spark's own card styles have no Concorde card; they show as Concorde's default shadow card
const concordeCardVariant = (variant: string): ThemeCardVariant =>
  CARD_VARIANTS.includes(variant) ? (variant as ThemeCardVariant) : 'shadow'

export function useTheme(): ConcordeTheme {
  const context = useContext(ThemeContext)

  return context ?? DefaultConcordeTheme
}

export function ThemeProvider({
  children,
  theme = DefaultConcordeTheme,
  designTokens = {},
  darkMode = false
}: ThemeProviderProps) {
  useGlobalStyles({ theme, designTokens, darkMode })

  const mergedTheme = useMemo<ConcordeTheme>(() => {
    const hasVariantOverrides =
      designTokens.input_variant || designTokens.card_variant

    if (!hasVariantOverrides) return theme

    return {
      ...theme,
      variants: {
        ...theme.variants,
        ...(designTokens.input_variant && {
          input: concordeInputVariant(designTokens.input_variant)
        }),
        ...(designTokens.card_variant && {
          card: concordeCardVariant(designTokens.card_variant)
        })
      }
    }
  }, [theme, designTokens.input_variant, designTokens.card_variant])

  return (
    <ThemeContext.Provider value={mergedTheme}>
      {children}
    </ThemeContext.Provider>
  )
}

ThemeProvider.displayName = 'ThemeProvider'
