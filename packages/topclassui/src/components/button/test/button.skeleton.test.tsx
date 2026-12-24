import { describe, expect, it } from 'vitest'

import { CONTROL_HEIGHT } from '#shared/classes.js'
import { attr, classList, markup } from '#test/markup.js'
import { BUTTON_SIZES } from '../constants.js'
import { BUTTON_DEFAULTS } from '../constants.js'
import { ButtonSkeleton } from '../skeleton.js'

const classes = (...args: Parameters<typeof ButtonSkeleton>) =>
  classList(markup(<ButtonSkeleton {...args[0]} />))

describe('ButtonSkeleton', () => {
  it('is hidden from the accessibility tree', () => {
    expect(markup(<ButtonSkeleton />)).toContain('aria-hidden="true"')
  })

  for (const size of BUTTON_SIZES) {
    it(`${size} is the control height itself, read from CONTROL_HEIGHT`, () => {
      const height = CONTROL_HEIGHT[size]
      const list = classes({ size })
      expect(list.filter((c) => c.startsWith('h-')), size).toEqual(height === '' ? [] : [height])
    })
  }

  /** Written out, so one width repeated across the scale is a failure. */
  const WIDTH = { xs: 'w-16', sm: 'w-20', md: 'w-24', lg: 'w-28', xl: 'w-32' } as const

  it('reserves a width that grows with the size, never one width for all five', () => {
    expect(new Set(Object.values(WIDTH)).size).toBe(5)
    for (const size of BUTTON_SIZES) {
      const widths = classes({ size }).filter((c) => /^w-\d/.test(c))
      expect(widths, size).toEqual(size === 'custom' ? [] : [WIDTH[size]])
    }
  })

  it('starts at the same default size as the control it stands in for', () => {
    expect(classes({})).toEqual(classes({ size: BUTTON_DEFAULTS.size }))
  })

  it('wears the same box as the control: the radius knob, in the fill every other skeleton wears', () => {
    const list = classes({})
    expect(list).toContain('rounded-control')
    expect(list.filter((c) => c.startsWith('bg-'))).toEqual(['bg-neutral-soft'])
  })

  it('stretches when the button it stands in for does', () => {
    expect(classes({ fullWidth: true })).toContain('w-full')
  })

  // e2e/skeleton.spec measures it: with the fill erased, the box painted nothing at all.
  it('keeps one line under forced colours at every size, and no outline outside them', () => {
    for (const size of BUTTON_SIZES) {
      expect(classes({ size }).filter((c) => c.includes('outline')), size)
        .toEqual(['forced-colors:outline-(length:--tc-line-width)'])
    }
  })

  it('pulses, and stops pulsing for a reader who asked it to', () => {
    // Without the first, the second passes vacuously: nothing is animating.
    expect(classes({})).toContain('animate-pulse')
    expect(classes({})).toContain('motion-reduce:animate-none')
  })

  it('passes className, style and the rest through, as every component must', () => {
    const html = markup(<ButtonSkeleton className="mt-4" id="s" data-testid="x" />)
    expect(attr(html, 'class')).toContain('mt-4')
    expect(attr(html, 'id')).toBe('s')
    expect(attr(html, 'data-testid')).toBe('x')
  })
})
