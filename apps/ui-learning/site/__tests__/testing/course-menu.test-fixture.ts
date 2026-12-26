import { Option } from 'effect'
import { Case } from 'effect/ui/testing'

import { Course } from '#ui-learning/site/course'
import { CourseMenu } from '#ui-learning/site/course-menu'

/** The menu closed, and open over a lesson, `/__workbench/CourseMenu/<key>`. */
export const CourseMenuCases = Case.make(CourseMenu, {
  onLesson: { model: { isOpen: true }, props: { lesson: Course.find('l06-headless') } },
  start: { props: { lesson: Option.none() } },
})
