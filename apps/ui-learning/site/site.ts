// Lesson 17 teaches the page by its route and its title, lesson 3 the children.
import { Option, Schema } from 'effect'
import { Head, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'

import { Course, type Lesson } from '#ui-learning/site/course'
import { CourseMenu } from '#ui-learning/site/course-menu'
import { LessonPage } from '#ui-learning/site/lesson-page'
import { SiteRoute } from '#ui-learning/site/site-route'
import { StartPage } from '#ui-learning/site/start-page'

export const SiteMessage = UiSchema.TaggedEnum({ ChangedRoute: { route: SiteRoute } })

const name = 'Learning effect/ui'

const findLesson = (route: SiteRoute) =>
  SiteRoute.match(route, {
    Lesson: ({ params }) => Course.find(params.folder),
    NotFound: () => Option.none<Lesson>(),
    Start: () => Option.none<Lesson>(),
  })

// The arrow stands first or last by the CSS, and on a narrow screen it stands alone.
const Step = <M>(h: Html.H<M>, to: Option.Option<Lesson>, rel: 'next' | 'prev') =>
  Option.match(to, {
    onNone: () => null,
    onSome: (lesson) =>
      h.a
        .attrs({ href: SiteRoute.Lesson.href({ params: lesson }), rel })
        .children(h.span.children(lesson.title)),
  })

const Lost = <M>(h: Html.H<M>) =>
  h.div
    .class('site__lost')
    .children(
      h.h1.children('No lesson has this address'),
      h.p.children('Pick one from Lessons above.'),
      h.a.attr('href', SiteRoute.Start.href()).children('Every question of the course'),
    )

export const Site = Html.component({
  message: SiteMessage,
  model: SiteRoute,
  name: 'Site',
  props: Schema.Struct({ lessonOrigin: Schema.String, route: SiteRoute }),
}).make({
  head: ({ model }) => [
    Head.title(
      Option.match(findLesson(model), {
        onNone: () => name,
        onSome: ({ title }) => `${title} | ${name}`,
      }),
    ),
  ],
  init: ($) => $.props.route,
  subscriptions: ({ model }) => [
    Router.subscription(SiteRoute, model, (route) => SiteMessage.ChangedRoute({ route })),
  ],
  update: { ChangedRoute: ($, { route }) => $.set(route) },
  view: (h, route) => {
    const lesson = findLesson(route)
    return h.div.class('site').children(
      h.header.class('site__header').children(
        h.a.class('site__home').attr('href', SiteRoute.Start.href()).children('effect/ui'),
        CourseMenu(h, { props: { lesson } }),
        Option.match(lesson, {
          onNone: () => null,
          onSome: (current) => {
            const { next, previous } = Course.getNeighbours(current)
            return (
              h.nav
                .class('site__steps')
                // By its lesson, so that its links rest again after each step: `site.css` says why.
                .key(current.folder)
                .attr('aria-label', 'Neighbouring lessons')
                .children(Step(h, previous, 'prev'), Step(h, next, 'next'))
            )
          },
        }),
      ),
      SiteRoute.match(route, {
        Lesson: () =>
          Option.match(lesson, {
            onNone: () => Lost(h),
            // A page for each lesson, so the next starts with its answer closed, on its main file.
            onSome: (current) =>
              LessonPage(h, {
                key: current.folder,
                props: { lesson: current, lessonOrigin: h.props.lessonOrigin },
              }),
          }),
        NotFound: () => Lost(h),
        Start: () => StartPage(h),
      }),
    )
  },
})
