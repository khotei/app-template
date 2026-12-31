import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'

/**
 * What Lucide draws its icons of, copied as it is; its licence is `lucide-license.txt`. `brand` is the
 * app's own.
 */
const icons = {
  arrowUp: (h) => [h.path.attr('d', 'm5 12 7-7 7 7'), h.path.attr('d', 'M12 19V5')],
  brand: (h) => [
    h.path.attr('d', 'M5 20 12 4l7 16'),
    h.circle.attrs({ cx: '12', cy: '15.5', fill: 'currentColor', r: '1.5' }),
  ],
  circleAlert: (h) => [
    h.circle.attrs({ cx: '12', cy: '12', r: '10' }),
    h.line.attrs({ x1: '12', x2: '12', y1: '8', y2: '12' }),
    h.line.attrs({ x1: '12', x2: '12.01', y1: '16', y2: '16' }),
  ],
  code: (h) => [h.path.attr('d', 'm16 18 6-6-6-6'), h.path.attr('d', 'm8 6-6 6 6 6')],
  copy: (h) => [
    h.rect.attrs({ height: '14', rx: '2', ry: '2', width: '14', x: '8', y: '8' }),
    h.path.attr('d', 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2'),
  ],
  lightbulb: (h) => [
    h.path.attr(
      'd',
      'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5',
    ),
    h.path.attr('d', 'M9 18h6'),
    h.path.attr('d', 'M10 22h4'),
  ],
  mail: (h) => [
    h.path.attr('d', 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7'),
    h.rect.attrs({ height: '16', rx: '2', width: '20', x: '2', y: '4' }),
  ],
  panelLeft: (h) => [
    h.rect.attrs({ height: '18', rx: '2', width: '18', x: '3', y: '3' }),
    h.path.attr('d', 'M9 3v18'),
  ],
  rotateCw: (h) => [
    h.path.attr('d', 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8'),
    h.path.attr('d', 'M21 3v5h-5'),
  ],
  squarePen: (h) => [
    h.path.attr('d', 'M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'),
    h.path.attr(
      'd',
      'M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z',
    ),
  ],
} as const satisfies Record<string, <M>(h: Html.H<M>) => View.Children<M, never>>

const sizeLooks = { lg: 'size-4.5', md: 'size-4', sm: 'size-3.5', xl: 'size-5' } as const

const strokeWidths = { regular: '2', thin: '1.5' } as const

export type IconName = keyof typeof icons

/**
 * A shape in the colour of the text it stands in, `xl` where it stands alone. A screen reader passes
 * it over: what it is drawn in says what it means.
 */
export const Icon = <M>(
  h: Html.H<M>,
  name: IconName,
  {
    size = 'md',
    stroke = 'regular',
  }: {
    readonly size?: keyof typeof sizeLooks
    readonly stroke?: keyof typeof strokeWidths
  } = {},
) =>
  h.svg
    .attrs({
      'aria-hidden': 'true',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'stroke-width': strokeWidths[stroke],
      viewBox: '0 0 24 24',
    })
    .class('shrink-0', sizeLooks[size])
    .children(...icons[name](h))
