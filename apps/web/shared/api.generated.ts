import * as Schema from "effect/Schema"
import { HttpApi, HttpApiEndpoint, HttpApiGroup, HttpApiMiddleware, HttpApiSchema, HttpApiSecurity, OpenApi } from "effect/http-api"

export type ApiRun = { readonly "chatId": string, readonly "createdAt": string, readonly "id": string, readonly "updatedAt": string, readonly "userId": string, readonly "userMessageId": string, readonly "status": "queued" } | { readonly "chatId": string, readonly "createdAt": string, readonly "id": string, readonly "updatedAt": string, readonly "userId": string, readonly "userMessageId": string, readonly "status": "started" } | { readonly "chatId": string, readonly "createdAt": string, readonly "id": string, readonly "updatedAt": string, readonly "userId": string, readonly "userMessageId": string, readonly "assistantMessageId": string, readonly "status": "completed" } | { readonly "chatId": string, readonly "createdAt": string, readonly "id": string, readonly "updatedAt": string, readonly "userId": string, readonly "userMessageId": string, readonly "status": "failed" }

export const ApiRun = Schema.Union([Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "updatedAt": Schema.String, "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "userMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "status": Schema.Literal("queued") }), Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "updatedAt": Schema.String, "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "userMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "status": Schema.Literal("started") }), Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "updatedAt": Schema.String, "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "userMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "assistantMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "status": Schema.Literal("completed") }), Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "updatedAt": Schema.String, "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "userMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "status": Schema.Literal("failed") })]).annotate({ "identifier": "ApiRun" })

export type ApiChat = { readonly "createdAt": string, readonly "id": string, readonly "title": string | null, readonly "updatedAt": string, readonly "userId": string, readonly "run": ApiRun | null }

export const ApiChat = Schema.Struct({ "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "title": Schema.Union([Schema.String.check(Schema.isMinLength(1).annotate({ "expected": "a value with a length of at least 1" })).check(Schema.isMaxCodePoints(120).annotate({ "expected": "a string with at most 120 code points" })).check(Schema.isPattern(new globalThis.RegExp("^\\S[\\s\\S]*\\S$|^\\S$|^$", "u")).annotate({ "expected": "a string matching the RegExp ^\\S[\\s\\S]*\\S$|^\\S$|^$" })).check(Schema.isPattern(new globalThis.RegExp("^[^\\0]*$", "u")).annotate({ "expected": "a string matching the RegExp ^[^\\0]*$" })), Schema.Null]), "updatedAt": Schema.String, "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "run": Schema.Union([ApiRun, Schema.Null]) }).annotate({ "identifier": "ApiChat" })

export type RequestInvalidErrorEncoded = { readonly "_tag": "RequestInvalidError", readonly "issues": globalThis.ReadonlyArray<{ readonly "message": string, readonly "path": globalThis.ReadonlyArray<string | number> }> }

export const RequestInvalidErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("RequestInvalidError"), "issues": Schema.Array(Schema.Struct({ "message": Schema.String, "path": Schema.Array(Schema.Union([Schema.String, Schema.Int.check(Schema.isGreaterThanOrEqualTo(-9007199254740991).annotate({ "expected": "a value greater than or equal to -9007199254740991" })).check(Schema.isLessThanOrEqualTo(9007199254740991).annotate({ "expected": "a value less than or equal to 9007199254740991" }))])) })) }).annotate({ "identifier": "RequestInvalidErrorEncoded" })

export type IdentityUnknownErrorEncoded = { readonly "_tag": "IdentityUnknownError" }

export const IdentityUnknownErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("IdentityUnknownError") }).annotate({ "identifier": "IdentityUnknownErrorEncoded" })

export type LlmUsageLimitReachedErrorEncoded = { readonly "_tag": "LlmUsageLimitReachedError", readonly "renewsAt": string }

export const LlmUsageLimitReachedErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("LlmUsageLimitReachedError"), "renewsAt": Schema.String }).annotate({ "identifier": "LlmUsageLimitReachedErrorEncoded" })

export type LlmUsageGlobalBudgetReachedErrorEncoded = { readonly "_tag": "LlmUsageGlobalBudgetReachedError", readonly "renewsAt": string }

export const LlmUsageGlobalBudgetReachedErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("LlmUsageGlobalBudgetReachedError"), "renewsAt": Schema.String }).annotate({ "identifier": "LlmUsageGlobalBudgetReachedErrorEncoded" })

export type RunLimitReachedErrorEncoded = { readonly "_tag": "RunLimitReachedError", readonly "userId": string }

export const RunLimitReachedErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("RunLimitReachedError"), "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) }).annotate({ "identifier": "RunLimitReachedErrorEncoded" })

export type ChatNotFoundErrorEncoded = { readonly "_tag": "ChatNotFoundError", readonly "id": string }

export const ChatNotFoundErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("ChatNotFoundError"), "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) }).annotate({ "identifier": "ChatNotFoundErrorEncoded" })

export type ApiUserMessage = { readonly "chatId": string, readonly "createdAt": string, readonly "id": string, readonly "text": string, readonly "userId": string, readonly "author": "user", readonly "run": ApiRun }

export const ApiUserMessage = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "text": Schema.String.check(Schema.isPattern(new globalThis.RegExp("^[^\\0]*$", "u")).annotate({ "expected": "a string matching the RegExp ^[^\\0]*$" })), "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "author": Schema.Literal("user"), "run": ApiRun }).annotate({ "identifier": "ApiUserMessage" })

export type ApiCompletedRun = { readonly "chatId": string, readonly "createdAt": string, readonly "id": string, readonly "updatedAt": string, readonly "userId": string, readonly "userMessageId": string, readonly "assistantMessageId": string, readonly "status": "completed" }

export const ApiCompletedRun = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "updatedAt": Schema.String, "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "userMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "assistantMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "status": Schema.Literal("completed") }).annotate({ "title": "CompletedRun.json", "identifier": "ApiCompletedRun" })

export type ApiAssistantMessage = { readonly "chatId": string, readonly "createdAt": string, readonly "id": string, readonly "text": string, readonly "userId": string, readonly "author": "assistant", readonly "run": ApiCompletedRun }

export const ApiAssistantMessage = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "createdAt": Schema.String, "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "text": Schema.String.check(Schema.isPattern(new globalThis.RegExp("^[^\\0]*$", "u")).annotate({ "expected": "a string matching the RegExp ^[^\\0]*$" })), "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "author": Schema.Literal("assistant"), "run": ApiCompletedRun }).annotate({ "identifier": "ApiAssistantMessage" })

export type ApiMessage = ApiUserMessage | ApiAssistantMessage

export const ApiMessage = Schema.Union([ApiUserMessage, ApiAssistantMessage]).annotate({ "identifier": "ApiMessage" })

export type RunActiveErrorEncoded = { readonly "_tag": "RunActiveError", readonly "id": string }

export const RunActiveErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("RunActiveError"), "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) }).annotate({ "identifier": "RunActiveErrorEncoded" })

export type RunNotRetryableErrorEncoded = { readonly "_tag": "RunNotRetryableError" }

export const RunNotRetryableErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("RunNotRetryableError") }).annotate({ "identifier": "RunNotRetryableErrorEncoded" })

export type MessageNotFoundErrorEncoded = { readonly "_tag": "MessageNotFoundError", readonly "id": string }

export const MessageNotFoundErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("MessageNotFoundError"), "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) }).annotate({ "identifier": "MessageNotFoundErrorEncoded" })

export type RunNotFoundErrorEncoded = { readonly "_tag": "RunNotFoundError", readonly "where": { readonly "id": string } | { readonly "userMessageId": string } }

export const RunNotFoundErrorEncoded = Schema.Struct({ "_tag": Schema.Literal("RunNotFoundError"), "where": Schema.Union([Schema.Struct({ "id": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) }), Schema.Struct({ "userMessageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })]) }).annotate({ "identifier": "RunNotFoundErrorEncoded" })

export type ApiUserLlmUsage = { readonly "limitUsd": string | null, readonly "period": { readonly "endsAt": string, readonly "startedAt": string }, readonly "spentUsd": string, readonly "totals": { readonly "cacheReadTokens": number, readonly "cacheWriteTokens": number, readonly "calls": number, readonly "inputTokens": number, readonly "outputTokens": number } }

export const ApiUserLlmUsage = Schema.Struct({ "limitUsd": Schema.Union([Schema.String, Schema.Null]), "period": Schema.Struct({ "endsAt": Schema.String, "startedAt": Schema.String }), "spentUsd": Schema.String, "totals": Schema.Struct({ "cacheReadTokens": Schema.Int.check(Schema.isGreaterThanOrEqualTo(0).annotate({ "expected": "a value greater than or equal to 0" })).check(Schema.isLessThanOrEqualTo(9007199254740991).annotate({ "expected": "a value less than or equal to 9007199254740991" })), "cacheWriteTokens": Schema.Int.check(Schema.isGreaterThanOrEqualTo(0).annotate({ "expected": "a value greater than or equal to 0" })).check(Schema.isLessThanOrEqualTo(9007199254740991).annotate({ "expected": "a value less than or equal to 9007199254740991" })), "calls": Schema.Int.check(Schema.isGreaterThanOrEqualTo(0).annotate({ "expected": "a value greater than or equal to 0" })).check(Schema.isLessThanOrEqualTo(9007199254740991).annotate({ "expected": "a value less than or equal to 9007199254740991" })), "inputTokens": Schema.Int.check(Schema.isGreaterThanOrEqualTo(0).annotate({ "expected": "a value greater than or equal to 0" })).check(Schema.isLessThanOrEqualTo(9007199254740991).annotate({ "expected": "a value less than or equal to 9007199254740991" })), "outputTokens": Schema.Int.check(Schema.isGreaterThanOrEqualTo(0).annotate({ "expected": "a value greater than or equal to 0" })).check(Schema.isLessThanOrEqualTo(9007199254740991).annotate({ "expected": "a value less than or equal to 9007199254740991" })) }) }).annotate({ "identifier": "ApiUserLlmUsage" })

export type ApiIdentity = { readonly "userId": string }

export const ApiIdentity = Schema.Struct({ "userId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) }).annotate({ "identifier": "ApiIdentity" })

export type ChatsList200 = globalThis.ReadonlyArray<ApiChat>

export const ChatsList200 = Schema.Array(ApiChat)

export type ChatsList400 = RequestInvalidErrorEncoded

export const ChatsList400 = RequestInvalidErrorEncoded

export type ChatsList401 = IdentityUnknownErrorEncoded

export const ChatsList401 = IdentityUnknownErrorEncoded

export type ChatsCreateRequestJson = { readonly "message": { readonly "text": string }, readonly "title"?: string }

export const ChatsCreateRequestJson = Schema.Struct({ "message": Schema.Struct({ "text": Schema.String.check(Schema.isMaxCodePoints(20000).annotate({ "expected": "a string with at most 20000 code points" })).check(Schema.isPattern(new globalThis.RegExp("^[^\\0]*$", "u")).annotate({ "expected": "a string matching the RegExp ^[^\\0]*$" })) }), "title": Schema.optionalKey(Schema.String) })

export type ChatsCreate201 = ApiChat

export const ChatsCreate201 = ApiChat

export type ChatsCreate400 = RequestInvalidErrorEncoded

export const ChatsCreate400 = RequestInvalidErrorEncoded

export type ChatsCreate401 = IdentityUnknownErrorEncoded

export const ChatsCreate401 = IdentityUnknownErrorEncoded

export type ChatsCreate429 = LlmUsageLimitReachedErrorEncoded | LlmUsageGlobalBudgetReachedErrorEncoded | RunLimitReachedErrorEncoded

export const ChatsCreate429 = Schema.Union([LlmUsageLimitReachedErrorEncoded, LlmUsageGlobalBudgetReachedErrorEncoded, RunLimitReachedErrorEncoded])

export type ChatsGetPathParams = { readonly "chatId": string }

export const ChatsGetPathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsGet200 = ApiChat

export const ChatsGet200 = ApiChat

export type ChatsGet400 = RequestInvalidErrorEncoded

export const ChatsGet400 = RequestInvalidErrorEncoded

export type ChatsGet401 = IdentityUnknownErrorEncoded

export const ChatsGet401 = IdentityUnknownErrorEncoded

export type ChatsGet404 = ChatNotFoundErrorEncoded

export const ChatsGet404 = ChatNotFoundErrorEncoded

export type ChatsDeletePathParams = { readonly "chatId": string }

export const ChatsDeletePathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsDelete400 = RequestInvalidErrorEncoded

export const ChatsDelete400 = RequestInvalidErrorEncoded

export type ChatsDelete401 = IdentityUnknownErrorEncoded

export const ChatsDelete401 = IdentityUnknownErrorEncoded

export type ChatsDelete404 = ChatNotFoundErrorEncoded

export const ChatsDelete404 = ChatNotFoundErrorEncoded

export type ChatsRenamePathParams = { readonly "chatId": string }

export const ChatsRenamePathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsRenameRequestJson = { readonly "title": string }

export const ChatsRenameRequestJson = Schema.Struct({ "title": Schema.String })

export type ChatsRename200 = ApiChat

export const ChatsRename200 = ApiChat

export type ChatsRename400 = RequestInvalidErrorEncoded

export const ChatsRename400 = RequestInvalidErrorEncoded

export type ChatsRename401 = IdentityUnknownErrorEncoded

export const ChatsRename401 = IdentityUnknownErrorEncoded

export type ChatsRename404 = ChatNotFoundErrorEncoded

export const ChatsRename404 = ChatNotFoundErrorEncoded

export type ChatsListMessagesPathParams = { readonly "chatId": string }

export const ChatsListMessagesPathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsListMessages200 = globalThis.ReadonlyArray<ApiMessage>

export const ChatsListMessages200 = Schema.Array(ApiMessage)

export type ChatsListMessages400 = RequestInvalidErrorEncoded

export const ChatsListMessages400 = RequestInvalidErrorEncoded

export type ChatsListMessages401 = IdentityUnknownErrorEncoded

export const ChatsListMessages401 = IdentityUnknownErrorEncoded

export type ChatsListMessages404 = ChatNotFoundErrorEncoded

export const ChatsListMessages404 = ChatNotFoundErrorEncoded

export type ChatsAskMessagePathParams = { readonly "chatId": string }

export const ChatsAskMessagePathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsAskMessageRequestJson = { readonly "text": string }

export const ChatsAskMessageRequestJson = Schema.Struct({ "text": Schema.String.check(Schema.isMaxCodePoints(20000).annotate({ "expected": "a string with at most 20000 code points" })).check(Schema.isPattern(new globalThis.RegExp("^[^\\0]*$", "u")).annotate({ "expected": "a string matching the RegExp ^[^\\0]*$" })) })

export type ChatsAskMessage202 = ApiUserMessage

export const ChatsAskMessage202 = ApiUserMessage

export type ChatsAskMessage400 = RequestInvalidErrorEncoded

export const ChatsAskMessage400 = RequestInvalidErrorEncoded

export type ChatsAskMessage401 = IdentityUnknownErrorEncoded

export const ChatsAskMessage401 = IdentityUnknownErrorEncoded

export type ChatsAskMessage404 = ChatNotFoundErrorEncoded

export const ChatsAskMessage404 = ChatNotFoundErrorEncoded

export type ChatsAskMessage409 = RunActiveErrorEncoded

export const ChatsAskMessage409 = RunActiveErrorEncoded

export type ChatsAskMessage429 = LlmUsageLimitReachedErrorEncoded | LlmUsageGlobalBudgetReachedErrorEncoded | RunLimitReachedErrorEncoded

export const ChatsAskMessage429 = Schema.Union([LlmUsageLimitReachedErrorEncoded, LlmUsageGlobalBudgetReachedErrorEncoded, RunLimitReachedErrorEncoded])

export type ChatsRetryMessagePathParams = { readonly "chatId": string }

export const ChatsRetryMessagePathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsRetryMessage202 = ApiRun

export const ChatsRetryMessage202 = ApiRun

export type ChatsRetryMessage400 = RequestInvalidErrorEncoded

export const ChatsRetryMessage400 = RequestInvalidErrorEncoded

export type ChatsRetryMessage401 = IdentityUnknownErrorEncoded

export const ChatsRetryMessage401 = IdentityUnknownErrorEncoded

export type ChatsRetryMessage404 = ChatNotFoundErrorEncoded

export const ChatsRetryMessage404 = ChatNotFoundErrorEncoded

export type ChatsRetryMessage409 = RunNotRetryableErrorEncoded

export const ChatsRetryMessage409 = RunNotRetryableErrorEncoded

export type ChatsRetryMessage429 = LlmUsageLimitReachedErrorEncoded | LlmUsageGlobalBudgetReachedErrorEncoded | RunLimitReachedErrorEncoded

export const ChatsRetryMessage429 = Schema.Union([LlmUsageLimitReachedErrorEncoded, LlmUsageGlobalBudgetReachedErrorEncoded, RunLimitReachedErrorEncoded])

export type ChatsGetMessagePathParams = { readonly "chatId": string, readonly "messageId": string }

export const ChatsGetMessagePathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "messageId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsGetMessage200 = ApiMessage

export const ChatsGetMessage200 = ApiMessage

export type ChatsGetMessage400 = RequestInvalidErrorEncoded

export const ChatsGetMessage400 = RequestInvalidErrorEncoded

export type ChatsGetMessage401 = IdentityUnknownErrorEncoded

export const ChatsGetMessage401 = IdentityUnknownErrorEncoded

export type ChatsGetMessage404 = MessageNotFoundErrorEncoded

export const ChatsGetMessage404 = MessageNotFoundErrorEncoded

export type ChatsGetRunPathParams = { readonly "chatId": string, readonly "runId": string }

export const ChatsGetRunPathParams = Schema.Struct({ "chatId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })), "runId": Schema.String.annotate({ "format": "uuid" }).check(Schema.isPattern(new globalThis.RegExp("^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$", "u")).annotate({ "expected": "a string matching the RegExp ^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$" })) })

export type ChatsGetRun200 = ApiRun

export const ChatsGetRun200 = ApiRun

export type ChatsGetRun400 = RequestInvalidErrorEncoded

export const ChatsGetRun400 = RequestInvalidErrorEncoded

export type ChatsGetRun401 = IdentityUnknownErrorEncoded

export const ChatsGetRun401 = IdentityUnknownErrorEncoded

export type ChatsGetRun404 = RunNotFoundErrorEncoded

export const ChatsGetRun404 = RunNotFoundErrorEncoded

export type UsageGetCurrent200 = ApiUserLlmUsage

export const UsageGetCurrent200 = ApiUserLlmUsage

export type UsageGetCurrent400 = RequestInvalidErrorEncoded

export const UsageGetCurrent400 = RequestInvalidErrorEncoded

export type UsageGetCurrent401 = IdentityUnknownErrorEncoded

export const UsageGetCurrent401 = IdentityUnknownErrorEncoded

export type HealthGet200 = { readonly "status": "ok" }

export const HealthGet200 = Schema.Struct({ "status": Schema.Literal("ok") })

export type HealthGet400 = RequestInvalidErrorEncoded

export const HealthGet400 = RequestInvalidErrorEncoded

export type IdentityGet200 = ApiIdentity

export const IdentityGet200 = ApiIdentity

export type IdentityGet400 = RequestInvalidErrorEncoded

export const IdentityGet400 = RequestInvalidErrorEncoded

export type IdentityGet401 = IdentityUnknownErrorEncoded

export const IdentityGet401 = IdentityUnknownErrorEncoded

export type IdentityRecognise201 = ApiIdentity

export const IdentityRecognise201 = ApiIdentity

export type IdentityRecognise400 = RequestInvalidErrorEncoded

export const IdentityRecognise400 = RequestInvalidErrorEncoded

export const CookieSecurity = HttpApiSecurity.apiKey({ key: "user_secret", in: "cookie" })

export class CookieSecurityMiddleware extends HttpApiMiddleware.Service<CookieSecurityMiddleware>()("cookie security", { security: { "cookie": CookieSecurity } }) {}

class ChatsGroup extends HttpApiGroup.make("chats")
  .add(HttpApiEndpoint.get("list", "/chats", { success: ChatsList200, error: [ChatsList400.pipe(HttpApiSchema.status(400)), ChatsList401.pipe(HttpApiSchema.status(401))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.list"), 
    HttpApiEndpoint.post("create", "/chats", { payload: ChatsCreateRequestJson, success: ChatsCreate201.pipe(HttpApiSchema.status(201)), error: [ChatsCreate400.pipe(HttpApiSchema.status(400)), ChatsCreate401.pipe(HttpApiSchema.status(401)), ChatsCreate429.pipe(HttpApiSchema.status(429))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.create"), 
    HttpApiEndpoint.get("get", "/chats/:chatId", { params: ChatsGetPathParams, success: ChatsGet200, error: [ChatsGet400.pipe(HttpApiSchema.status(400)), ChatsGet401.pipe(HttpApiSchema.status(401)), ChatsGet404.pipe(HttpApiSchema.status(404))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.get"), 
    HttpApiEndpoint.delete("delete", "/chats/:chatId", { params: ChatsDeletePathParams, success: HttpApiSchema.Empty(204).annotate({ description: "<No Content>" }), error: [ChatsDelete400.pipe(HttpApiSchema.status(400)), ChatsDelete401.pipe(HttpApiSchema.status(401)), ChatsDelete404.pipe(HttpApiSchema.status(404))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.delete"), 
    HttpApiEndpoint.patch("rename", "/chats/:chatId", { params: ChatsRenamePathParams, payload: ChatsRenameRequestJson, success: ChatsRename200, error: [ChatsRename400.pipe(HttpApiSchema.status(400)), ChatsRename401.pipe(HttpApiSchema.status(401)), ChatsRename404.pipe(HttpApiSchema.status(404))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.rename"), 
    HttpApiEndpoint.get("listMessages", "/chats/:chatId/messages", { params: ChatsListMessagesPathParams, success: ChatsListMessages200, error: [ChatsListMessages400.pipe(HttpApiSchema.status(400)), ChatsListMessages401.pipe(HttpApiSchema.status(401)), ChatsListMessages404.pipe(HttpApiSchema.status(404))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.listMessages"), 
    HttpApiEndpoint.post("askMessage", "/chats/:chatId/messages", { params: ChatsAskMessagePathParams, payload: ChatsAskMessageRequestJson, success: ChatsAskMessage202.pipe(HttpApiSchema.status(202)), error: [ChatsAskMessage400.pipe(HttpApiSchema.status(400)), ChatsAskMessage401.pipe(HttpApiSchema.status(401)), ChatsAskMessage404.pipe(HttpApiSchema.status(404)), ChatsAskMessage409.pipe(HttpApiSchema.status(409)), ChatsAskMessage429.pipe(HttpApiSchema.status(429))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.askMessage"), 
    HttpApiEndpoint.post("retryMessage", "/chats/:chatId/runs", { params: ChatsRetryMessagePathParams, success: ChatsRetryMessage202.pipe(HttpApiSchema.status(202)), error: [ChatsRetryMessage400.pipe(HttpApiSchema.status(400)), ChatsRetryMessage401.pipe(HttpApiSchema.status(401)), ChatsRetryMessage404.pipe(HttpApiSchema.status(404)), ChatsRetryMessage409.pipe(HttpApiSchema.status(409)), ChatsRetryMessage429.pipe(HttpApiSchema.status(429))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.retryMessage"), 
    HttpApiEndpoint.get("getMessage", "/chats/:chatId/messages/:messageId", { params: ChatsGetMessagePathParams, success: ChatsGetMessage200, error: [ChatsGetMessage400.pipe(HttpApiSchema.status(400)), ChatsGetMessage401.pipe(HttpApiSchema.status(401)), ChatsGetMessage404.pipe(HttpApiSchema.status(404))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.getMessage"), 
    HttpApiEndpoint.get("getRun", "/chats/:chatId/runs/:runId", { params: ChatsGetRunPathParams, success: ChatsGetRun200, error: [ChatsGetRun400.pipe(HttpApiSchema.status(400)), ChatsGetRun401.pipe(HttpApiSchema.status(401)), ChatsGetRun404.pipe(HttpApiSchema.status(404))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "chats.getRun")) {}

class UsageGroup extends HttpApiGroup.make("usage")
  .add(HttpApiEndpoint.get("getCurrent", "/usage", { success: UsageGetCurrent200, error: [UsageGetCurrent400.pipe(HttpApiSchema.status(400)), UsageGetCurrent401.pipe(HttpApiSchema.status(401))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "usage.getCurrent")) {}

class HealthGroup extends HttpApiGroup.make("health")
  .add(HttpApiEndpoint.get("get", "/health", { success: HealthGet200, error: HealthGet400.pipe(HttpApiSchema.status(400)) })
      .annotate(OpenApi.Identifier, "health.get")) {}

class IdentityGroup extends HttpApiGroup.make("identity")
  .add(HttpApiEndpoint.get("get", "/identity", { success: IdentityGet200, error: [IdentityGet400.pipe(HttpApiSchema.status(400)), IdentityGet401.pipe(HttpApiSchema.status(401))] })
      .middleware(CookieSecurityMiddleware)
      .annotate(OpenApi.Identifier, "identity.get"), 
    HttpApiEndpoint.post("recognise", "/identity", { success: IdentityRecognise201.pipe(HttpApiSchema.status(201)), error: IdentityRecognise400.pipe(HttpApiSchema.status(400)) })
      .annotate(OpenApi.Identifier, "identity.recognise")) {}

export class Api extends HttpApi.make("Api")
  .annotate(OpenApi.Title, "Api")
  .annotate(OpenApi.Version, "0.0.1")
  .add(ChatsGroup, UsageGroup, HealthGroup, IdentityGroup) {}

