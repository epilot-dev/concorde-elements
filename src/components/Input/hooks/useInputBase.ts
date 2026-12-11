import { useEffect, useRef } from 'react'

import type { UseInputBaseOptions } from '../types'

export const useInputBase = (options: UseInputBaseOptions) => {
  const { label, startAdornment, isRequired, value, defaultValue } = options

  const hasValue = Boolean(value || defaultValue)
  const hasStartAdornment = Boolean(startAdornment)

  const isLabelEmpty = !label && !isRequired

  const inputContainerRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLLabelElement>(null)
  const startAdornmentRef = useRef<HTMLDivElement>(null)

  const labelWidthRef = useRef<string | undefined>()
  const startAdornmentWidthRef = useRef<string | undefined>()

  // Measure the label and adornment widths and write them to the container's
  // CSS variables directly. This hook is the only writer of these variables
  // (they are not part of InputBase's render style), so a render can never
  // commit an older width over a newer measurement. The label resizes on every
  // frame of its float transition, so this must not re-render.
  const setInputWidths = useRef(() => {
    const labelWidth = labelRef.current?.offsetWidth
    const startAdornmentWidth = startAdornmentRef.current?.offsetWidth
    const containerStyle = inputContainerRef.current?.style

    const actualLabelWidth = labelWidth ? `${labelWidth}px` : undefined
    const actualStartAdornmentWidth = startAdornmentWidth
      ? `${startAdornmentWidth}px`
      : undefined

    if (actualLabelWidth && labelWidthRef.current !== actualLabelWidth) {
      labelWidthRef.current = actualLabelWidth
      containerStyle?.setProperty(
        '--concorde-input-label-width',
        actualLabelWidth
      )
    }
    if (
      actualStartAdornmentWidth &&
      actualStartAdornmentWidth !== startAdornmentWidthRef.current
    ) {
      startAdornmentWidthRef.current = actualStartAdornmentWidth
      containerStyle?.setProperty(
        '--concorde-input-start-adornment-width',
        actualStartAdornmentWidth
      )
    }
  })

  // Set widths when input is modified
  useEffect(() => {
    setInputWidths.current()
  }, [hasValue, label, isRequired, hasStartAdornment])

  // Set label and adornment widths for correct label placement.
  useEffect(() => {
    const elements = [
      inputContainerRef.current,
      labelRef.current,
      startAdornmentRef.current
    ].filter((element): element is NonNullable<typeof element> =>
      Boolean(element)
    )

    if (!elements.length) {
      return
    }

    let observer: ResizeObserver | null = null

    try {
      observer = new ResizeObserver(setInputWidths.current)

      for (const element of elements) {
        observer.observe(element)
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log('Input: ResizeObserver error', error)
    }

    return () => {
      if (observer) {
        observer.disconnect()
      }
    }
  }, [hasStartAdornment])

  return {
    labelWidthRef,
    inputContainerRef,
    startAdornmentWidthRef,
    startAdornmentRef,
    isLabelEmpty,
    labelRef
  }
}
