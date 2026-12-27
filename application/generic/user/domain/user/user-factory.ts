import { SchemaModel } from '@app-template/packages/schema'

import { User } from '#user/domain/user/user.model'

/** New users. It checks nothing and stores nothing. */
export class UserFactory {
  /** The id and time of a new user, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(User)

  /** The new user of the id and time it is handed: a user is nothing more. */
  static readonly buildUser = (generated: Pick<User, 'createdAt' | 'id'>): User =>
    new User(generated)
}
