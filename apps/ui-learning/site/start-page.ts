// Lesson 4 teaches the function that returns markup.
import { Array as Arr } from 'effect'
import type { Html } from 'effect/ui/html'

import { Course, course, type Lesson } from '#ui-learning/site/course'
import { SiteRoute } from '#ui-learning/site/site-route'

/** The course as a map: one question for each lesson. */
export const StartPage = <M>(h: Html.H<M>) =>
  h.div.class('start').children(
    h.h1.class('start__title').children('The questions a React developer asks of effect/ui'),
    h.p
      .class('start__lead')
      .children(
        'Each lesson answers one. Use it live, read its code beside it, and change that code in your editor: the page follows each save.',
      ),
    h.a
      .class('start__begin')
      .attr('href', SiteRoute.Lesson.href({ params: Course.first }))
      .children('Begin with the loop'),
    Arr.map(course, ({ lessons, name }) =>
      h.section
        .class('start__group')
        .children(
          h.h2.children(name),
          h.ol
            .attr('start', `${Course.getNumber(lessons[0])}`)
            .children(
              Arr.map(lessons, (lesson: Lesson) =>
                h.li.children(
                  h.a
                    .attr('href', SiteRoute.Lesson.href({ params: lesson }))
                    .children(lesson.question),
                  h.span.class('start__name').children(lesson.title),
                ),
              ),
            ),
        ),
    ),
  )
