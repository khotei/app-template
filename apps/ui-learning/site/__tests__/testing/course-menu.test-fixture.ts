import { Option } from 'effect'
import { Router } from 'effect/ui'
import { Case } from 'effect/ui/testing'

import { Course } from '#ui-learning/site/course'
import { CourseMenu } from '#ui-learning/site/course-menu'
import { SiteRoute } from '#ui-learning/site/site-route'

const layer = Router.memory({ routes: SiteRoute, url: '/' })

/** The menu closed, and open over a lesson, `/__workbench/CourseMenu/<key>`. */
export const CourseMenuCases = Case.make(CourseMenu, {
  onLesson: { layer, model: { isOpen: true }, props: { lesson: Course.find('l06-headless') } },
  start: { layer, props: { lesson: Option.none() } },
})
