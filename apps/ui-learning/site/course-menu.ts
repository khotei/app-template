// Lesson 9 teaches the kit part, here a menu, and lesson 17 the Command that goes to a page.
import { Array as Arr, Option, Schema } from 'effect'
import { Command, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Menu } from 'effect/ui/kit'

import { Course, course, Lesson } from '#ui-learning/site/course'
import { SiteRoute } from '#ui-learning/site/site-route'

export const CourseMenuModel = Schema.Struct({ isOpen: Schema.Boolean })

export const CourseMenuMessage = UiSchema.TaggedEnum({
  ReleasedSpace: { folder: Schema.String },
  RequestedMenu: { isOpen: Schema.Boolean },
})

// The kit's menu asks for every item it holds, in the order the arrows follow.
const items = Arr.flatMap(course, ({ lessons }) =>
  Arr.map(lessons, (lesson: Lesson) => ({ label: lesson.title, value: lesson.folder })),
)

const questionId = 'course-menu-question'

/** Every lesson, in its group. A label says the question of the lesson pointed at. */
export const CourseMenu = Html.component({
  message: CourseMenuMessage,
  model: CourseMenuModel,
  name: 'CourseMenu',
  props: Schema.Struct({ lesson: Schema.Option(Lesson) }),
}).make({
  init: () => ({ isOpen: false }),

  update: {
    /*
     * The kit takes Space for a pick and closes the menu, and the browser follows a link on Enter
     * and on a click alone. A menu still open had the Space as a letter of a title being typed.
     */
    ReleasedSpace: ($, { folder }) =>
      $.model.isOpen
        ? $.model
        : $.run(
            Router.push(SiteRoute, SiteRoute.Lesson({ params: { folder } })).pipe(Command.asNoop),
          ),

    RequestedMenu: ($, { isOpen }) => $.set({ isOpen }),
  },

  view: (h, { isOpen }) =>
    Menu(h, {
      onEmit: {
        Highlighted: () => undefined,
        Picked: () => undefined,
        RequestedClose: () => CourseMenuMessage.RequestedMenu({ isOpen: false }),
        RequestedOpen: () => CourseMenuMessage.RequestedMenu({ isOpen: true }),
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      props: { align: 'start', items, open: isOpen, sideOffset: 8 },
      view: (menu) => {
        const isCurrent = (lesson: Lesson) =>
          Option.exists(h.props.lesson, ({ folder }) => folder === lesson.folder)

        const LessonLink = (lesson: Lesson) =>
          menu
            .linkItem({
              closeOnClick: true,
              element: h.a
                .class('course-menu__lesson')
                .attrs({
                  'aria-current': isCurrent(lesson) ? 'page' : undefined,
                  'aria-describedby': questionId,
                  href: SiteRoute.Lesson.href({ params: lesson }),
                })
                .on('keyup', ({ key }) =>
                  key === ' '
                    ? CourseMenuMessage.ReleasedSpace({ folder: lesson.folder })
                    : undefined,
                ),
              value: lesson.folder,
            })
            .children(
              h.span.class('course-menu__number').children(`${Course.getNumber(lesson)}`),
              lesson.title,
            )

        const Group = ({ lessons, name }: (typeof course)[number]) =>
          menu.group({ element: h.div.class('course-menu__group'), group: name }).children(
            menu
              .groupLabel({ element: h.div.class('course-menu__name'), group: name })
              .children(name),
            Arr.map(lessons, (lesson: Lesson) => LessonLink(lesson)),
          )

        return h.div.class('course-menu').children(
          menu.trigger({ element: h.button.class('course-menu__trigger') }).children(
            h.span.children(
              Option.match(h.props.lesson, {
                onNone: () => 'Lessons',
                onSome: (lesson) => `${Course.getNumber(lesson)}. ${lesson.title}`,
              }),
            ),
          ),
          menu.positioner(h.div.class('course-menu__place')).children(
            menu.popup(h.div.class('course-menu__popup')).children(
              h.div.class('course-menu__groups').children(Arr.map(course, (group) => Group(group))),
              h.p
                .class('course-menu__question')
                .attr('id', questionId)
                .children(
                  Option.match(
                    Option.flatMap(Option.fromNullishOr(menu.highlighted), (folder) =>
                      Course.find(folder),
                    ),
                    { onNone: () => null, onSome: ({ question }) => question },
                  ),
                ),
            ),
          ),
        )
      },
    }),
})
