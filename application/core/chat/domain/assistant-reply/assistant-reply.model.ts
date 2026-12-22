import { Schema, SchemaTransformation, String as Str } from 'effect'

import { AssistantMessage } from '#chat/domain/message/message.model'
import { RunUsage } from '#chat/domain/run/run.model'

/**
 * What a reply's call returns. Decoding drops the U+0000 a message's `text` refuses, as a reply
 * is not refused for it.
 */
export class AssistantReply extends Schema.Class<AssistantReply>('AssistantReply')({
  text: Schema.String.pipe(
    Schema.decodeTo(
      AssistantMessage.fields.text,
      SchemaTransformation.transform({
        decode: (text) => Str.replaceAll(text, '\u0000', ''),
        encode: (text) => text,
      }),
    ),
  ),
  usage: RunUsage,
}) {}
