import { useContext, useMemo } from 'react'

import { ThemeContext, ThemeVariablesContext } from './context'
import { DefaultConcordeTheme } from './DefaultConcordeTheme'
import '../../global.css'
import type { ConcordeTheme, ThemeProviderProps } from './types'
import type { InputVariant } from '../Input/types'
import type { ThemeCardVariant } from '../Card/types'
import { useGlobalStyles } from './useGlobalStyles'
import { getDarkModeColorValues, resolveThemeVariables } from './utils'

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

const NO_DESIGN_TOKENS = {}
// On first use: utils and this module import each other
let defaultThemeVariables: Record<string, string> | undefined

/** The `--concorde-*` values the nearest ThemeProvider writes, resolved (dark mode included); the defaults outside one. */
export function useThemeVariables(): Record<string, string> {
  const variables = useContext(ThemeVariablesContext)

  return variables ?? (defaultThemeVariables ??= resolveThemeVariables(DefaultConcordeTheme, NO_DESIGN_TOKENS))
}

/** The page colour the theme paints `body` in, light and its dark twin, from the theme rather than the page. */
export function useThemePageColors(): { light?: string; dark?: string } {
  const theme = useTheme()

  return useMemo(() => {
    const light = resolveThemeVariables(theme, NO_DESIGN_TOKENS)

    return {
      light: light['--concorde-default-background'],
      dark: getDarkModeColorValues(light)['--concorde-default-background']
    }
  }, [theme])
}

export function ThemeProvider({
  children,
  theme = DefaultConcordeTheme,
  designTokens = NO_DESIGN_TOKENS,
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

  const variables = useMemo(
    () => resolveThemeVariables(theme, designTokens, darkMode),
    [theme, designTokens, darkMode]
  )

  return (
    <ThemeContext.Provider value={mergedTheme}>
      <ThemeVariablesContext.Provider value={variables}>
        {children}
      </ThemeVariablesContext.Provider>
    </ThemeContext.Provider>
  )
}

ThemeProvider.displayName = 'ThemeProvider'
