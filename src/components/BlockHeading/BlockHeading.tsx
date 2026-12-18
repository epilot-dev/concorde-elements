import classNames from 'classnames'
import type { PropsWithChildren, ReactNode } from 'react'

import { Typography } from '..'

import classes from './BlockHeading.module.scss'

export type BlockHeadingProps = {
  title?: string
  subtitle?: string
  isGroup?: boolean
  required?: boolean
  isNested?: boolean
  blockId?: string
  /** Shown at the right end of the title row, e.g. a small action of the block */
  action?: ReactNode
}

export function BlockHeading({
  title,
  subtitle,
  isGroup,
  children,
  required,
  isNested,
  blockId,
  action
}: PropsWithChildren<BlockHeadingProps>) {
  const hasHeading = Boolean(title || subtitle)

  const titleElement = (
    <Typography
      as={isGroup || !isNested ? 'h3' : 'h4'}
      className={classNames(
        'Concorde-BlockHeading__Title',
        'title',
        classes.title
      )}
      id={blockId ? `${blockId}-title` : undefined}
      variant="primary"
    >
      {title}
    </Typography>
  )

  // The children keep their place whether or not the heading shows, so a heading that appears later never remounts them
  return (
    <>
      {hasHeading && (
        <div
          className={classNames(
            'Concorde-BlockHeading',
            classes.contentContainer,
            required && classes.required
          )}
        >
          {title && action ? (
            <div className={classes.titleRow}>
              {titleElement}
              <div className={classNames('Concorde-BlockHeading__Action', classes.action)}>
                {action}
              </div>
            </div>
          ) : (
            title && titleElement
          )}
          {subtitle && (
            <Typography
              className={classNames(
                'Concorde-BlockHeading__Subtitle',
                'subtitle',
                classes.subtitle
              )}
              id={blockId ? `${blockId}-subtitle` : undefined}
              variant="secondary"
            >
              {subtitle}
            </Typography>
          )}
        </div>
      )}
      {children}
    </>
  )
}
