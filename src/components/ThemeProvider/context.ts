import { createContext } from 'react'

import type { ConcordeTheme } from './types'

export const ThemeContext = createContext<ConcordeTheme | undefined>(undefined)

/** The theme's variables as resolved for the page (dark mode included), by `--concorde-*` name. */
export const ThemeVariablesContext = createContext<Record<string, string> | undefined>(undefined)
