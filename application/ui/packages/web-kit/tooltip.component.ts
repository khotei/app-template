import { Schema } from 'effect'
import type { View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Tooltip as KitTooltip, TooltipEvents } from 'effect/ui/kit'

/** The kit's `Tooltip` that holds itself whether it is open, so no caller of the tip does. */
const HeldTooltip = Html.component({
  message: TooltipEvents,
  model: Schema.Struct({ open: Schema.Boolean }),
  name: 'HeldTooltip',
  props: Schema.Struct({ disabled: Schema.Boolean }),
  restore: false,
}).make({
  init: () => ({ open: false }),
  // Once `disabled`, the kit asks for no close, and the tip would be back as soon as it is not.
  onPropsChange: ({ disabled }) => (disabled ? TooltipEvents.RequestedClose() : undefined),
  parts: (p, { open }) =>
    p.child(KitTooltip, {
      onEmit: (event) => event,
      parts: (tooltip) => tooltip,
      props: {
        disableHoverablePopup: true,
        disabled: p.props.disabled,
        open,
        side: 'right',
        sideOffset: 12,
      },
    }),
  update: {
    RequestedClose: ($) => $.evolve({ open: false }),
    RequestedOpen: ($) => $.evolve({ open: true }),
  },
})

/**
 * `control`, a button or a link that shows an icon alone, with its name on its right while a pointer
 * rests on it or the keyboard is on it. The control says `label` to a screen reader itself, and no
 * touch screen shows the tip. Each of a view takes a `key`.
 */
export const Tooltip = <M, B extends View.PartTarget<'a' | 'button'>>(
  h: Html.H<M>,
  {
    control,
    disabled = false,
    key,
    label,
  }: {
    readonly control: B
    readonly disabled?: boolean
    readonly key: string
    readonly label: string
  },
) =>
  HeldTooltip(h, {
    key,
    props: { disabled },
    view: (tooltip) =>
      h.div.children(
        tooltip.trigger(control),
        tooltip
          .positioner(h.div.class('overflow-visible border-0 bg-transparent p-0'))
          .children(
            tooltip
              .popup(
                h.div.class(
                  'rounded-full px-3 py-1.5 font-mono text-overline whitespace-nowrap text-foreground uppercase glass shadow-raised transition-opacity duration-120 starting:opacity-0',
                ),
              )
              .children(label),
          ),
      ),
  })
