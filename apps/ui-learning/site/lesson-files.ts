import { Schema } from 'effect'

/** One file of a lesson, its path from the lesson's folder. */
export const LessonFile = Schema.Struct({ path: Schema.String, text: Schema.String })
export type LessonFile = typeof LessonFile.Type
