import { answerJson } from '#api-client/testing'

const identity = { userId: '01980000-0000-7000-8000-000000000001' }

/** A fixture: the api's answer to a recognition, which registers the user. */
export const answerRegistered = answerJson(identity, 201)

/** A fixture: the answers of an api that knows the user, for one recognition. */
export const knownIdentityAnswers = {
  'GET /identity': [answerJson(identity)],
  'POST /identity': [answerRegistered],
}
