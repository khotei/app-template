# What each repository's write does when it writes no row

A `researcher` (`opus medium`, 127,328 tokens) read the tree of the lab's branch at `00930f8888`
(L9 merged, the fix of L11 not yet), for the owner's part 432 ("this should be for
delete,update,insert - these things should return something, correct? And if not, then this is
die"). It ran no test. `chat/`, `user/`, `usage/` stand for `application/core/chat/`,
`application/generic/user/`, `application/supporting/usage/`; a test is the module's
`__e2e__/infra/data/<name>.repository.e2e.ts`.

| Method | `.returning`, and the answer | No row written | Empty list | Test |
|---|---|---|---|---|
| `ChatRepository.insert` `chat/infra/data/chat.repository.ts:139` | none; what it was handed | cannot happen | skips the statement (`:146`), `[]` | empty: `chat.e2e:95` |
| `ChatRepository.update` `:86`, `:101` | `{ id }`; the handed chat, `updatedAt` renewed | **fails `ChatNotFoundError`** (`:96`); the fix's `L11.13` makes it die | `[]` | miss: `chat.e2e:306`, `:341`, `:368`; empty: `:324` |
| `ChatRepository.delete` `:122` | `{ id }`; void | dies: `filterOrFail` → `NoSuchElementError` (`:128`), `DbQuery.orDie` | takes no list | `chat.e2e:261` |
| `MessageRepository.insert` `chat/infra/data/message.repository.ts:118` | none; what it was handed | cannot happen | skips (`:125`), `[]` | empty: `message.e2e:130` |
| `RunRepository.insert` `chat/infra/data/run.repository.ts:127` | none; what it was handed | cannot happen | skips (`:134`), `[]` | empty: `run.e2e:212`; a refusal dies: `:176`, `:229` |
| `RunRepository.update` `:66`, `:82` | the whole row; the Run decoded from it | dies: `Effect.fromOption` → `NoSuchElementError`, `Effect.orDie` (`:77-79`) | `[]` | miss: `run.e2e:308`, `:397`; untested: the empty list, an unknown id with no `where` |
| `UserRepository.insert` `user/infra/data/user.repository.ts:49` | none; what it was handed | cannot happen | skips (`:56`), `[]` | empty: `user.e2e:65`; a refusal dies: `:73` |
| `UserRepository.insertCredential` `:61` | none; void | cannot happen | takes no list | a refusal dies: `user.e2e:102`, `:118` |
| `LlmPriceRepository.insert` `usage/infra/data/llm-price.repository.ts:106` | none; what it was handed | cannot happen | skips (`:113`), `[]` | empty: `llm-price.e2e:59`; a refusal dies: `:67` |
| `LlmPriceRepository.update` `:56`, `:71` | `{ id }`; the handed price, `updatedAt` renewed | dies: `filterOrFail` → `NoSuchElementError` (`:65`), `DbQuery.orDie` | `[]` | miss: `llm-price.e2e:151`, `:177`; untested: the empty list, an unknown id with no `where` |
| `LlmUsageRepository.insert` `usage/infra/data/llm-usage.repository.ts:75` | none; what it was handed | cannot happen | skips (`:82`), `[]` | empty: `llm-usage.e2e:135`; a refusal dies: `:143` |

- An insert cannot miss: none has a conflict clause (no `ON CONFLICT`, trigger, `CREATE RULE` or
  row-level policy in the tracked code), so it writes its rows or the database raises, which
  `DbQuery.orDie` (`packages/db/db-query.ts:23`) makes a defect.
- The rule `write-names-its-rows` already states it: "when it changes no row it names, it fails as
  a defect, which no caller catches to answer a refusal or a success" (strict), and "a delete
  returns nothing". One sentence of its Applicability reads two ways: "A typed answer to a lost
  race is added behaviour, outside this rule" can be read as permitting `ChatNotFoundError` on a
  chat's update. An empty list is left open by the text for every method.
- Unverified by the researcher: that the tests pass today (read only); that a plain insert always
  writes or raises (from the language's semantics, not probed); `kernel/data/file/file.repository.ts`
  (not opened).
