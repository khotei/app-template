import { Array as Arr } from 'effect'
import type { Html } from 'effect/ui/html'

import { Button, Icon } from '@app-template/ui/web-kit'

const suggestions = [
  { icon: 'lightbulb', label: 'Explain a concept', text: 'Explain what a Layer is in Effect' },
  {
    icon: 'mail',
    label: 'Draft an email',
    text: 'Draft an email that moves a meeting to next week',
  },
  { icon: 'code', label: 'Review my code', text: 'Review this function for edge cases' },
] as const

/**
 * What may be asked first; not `shown`, they keep their place unseen, so that hiding them moves
 * nothing. The second press of a double click then lands on the box around them, which leaves the
 * focus in the field.
 */
export const Suggestions = <M>(
  h: Html.H<M>,
  { onPick, shown }: { readonly onPick: (text: string) => NoInfer<M>; readonly shown: boolean },
) =>
  h.div
    .on('mousedown', () => undefined, { preventDefault: 'always' })
    .children(
      h.div
        .attr('inert', shown ? undefined : '')
        .class('flex flex-wrap justify-center gap-2 inert:invisible')
        .children(
          ...Arr.map(suggestions, ({ icon, label, text }) =>
            Button(h, {
              onPress: onPick(text),
              tone: 'outlined',
            }).children(Icon(h, icon, { stroke: 'thin' }), label),
          ),
        ),
    )
