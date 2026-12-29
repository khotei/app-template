import { Array as Arr } from 'effect'
import type { Html } from 'effect/ui/html'

/**
 * The paths of Lucide's shapes, copied as they are, a rectangle drawn as its path; their licence is
 * `lucide-license.txt`.
 */
const iconPaths = {
  arrowUp: ['m5 12 7-7 7 7', 'M12 19V5'],
  copy: [
    'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z',
    'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2',
  ],
  rotateCw: ['M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8', 'M21 3v5h-5'],
} as const

const sizeLooks = { lg: 'size-5', md: 'size-4' } as const

export type IconName = keyof typeof iconPaths

/**
 * A shape in the colour of the text it stands in, `lg` where it stands alone. A screen reader passes
 * it over: what it is drawn in says what it means.
 */
export const Icon = <M>(
  h: Html.H<M>,
  name: IconName,
  { size = 'md' }: { readonly size?: keyof typeof sizeLooks } = {},
) =>
  h.svg
    .attrs({
      'aria-hidden': 'true',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'stroke-width': '2',
      viewBox: '0 0 24 24',
    })
    .class('shrink-0', sizeLooks[size])
    .children(...Arr.map(iconPaths[name], (path) => h.path.attr('d', path)))
