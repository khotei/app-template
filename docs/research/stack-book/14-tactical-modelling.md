## Глава 14. Тактическое моделирование: сущность, значение, агрегат; где живут бизнес-правила

### Зачем эта глава

Глава 13 (стратегическое моделирование) решила, в каком модуле живёт понятие. Эта решает, какой оно
формы и куда положить каждое его правило: Ваша "strategy of modeling business models and rules"
(10.12). Сквозной пример — Run. После главы Вы отличите сущность от значения, назовёте инварианты
агрегата и место, где каждый держится, сравните четыре классических способа хранить бизнес-логику с
нашим и добавите новый статус как переход в таблице.

<a id="fig-14-1"></a>
![Где живёт правило: четыре способа](figures/n14-where-rules-live.svg)
*Рис. 14.1 — Четыре ответа на вопрос «где правило»: в процедуре запроса, в классе таблицы, в объекте
с данными и у нас — в группе чистых функций рядом с моделью, которую сервис вызывает между чтением
и записью.*

<a id="p-entity-value-object"></a>
### 14.1 Entity и value object — сущность и значение

#### Определение

**Сущность** (entity в смысле DDD) — то, что остаётся собой, пока меняются его поля: у неё есть
идентичность (обычно id) и жизненный цикл. Две сущности с одинаковыми полями — разные, если разные
id. **Значение** (value object) определяется только своим содержимым: два значения с равными полями
равны, значение не меняют, а заменяют, и проверяют при создании. Зачем различать: ответ на вопрос
«есть ли идентичность» решает ключ таблицы, форму обновления и сравнение. Цена: тип на каждое
понятие множит типы, поэтому мы брендируем только то, что читает правило.

Осторожно со словом: в нашем коде `Entity` — форма строки в слое данных (`ChatEntity`, [гл. 15,
модель и строка](15-model-and-row.md#p-data-mapper)), а не сущность DDD
([`glossary.md`](../../knowledge/glossary.md)).

#### Из источника

> Two value objects are equal if all their attributes are equal.
>
> Two entities can have identical attribute values and still be different because their IDs differ.

[Guide: Domain Model Building Blocks › Value Objects,
Entities](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/#value-objects-modeling-precise-reusable-concepts)

#### У нас

Сущности — `Chat`, `Message`, `Run`: у каждой брендированный id, который делает вариант вставки
(`Model.UuidV7Insert(RunId)`), а у Run — жизненный цикл статусов
([`run.model.ts:68-90`](../../../application/chat/domain/run.model.ts#L68-L90)). Классы Effect
сравниваются по полям (`Equal.equals`), поэтому идентичность сущности — это поле `id` в ключе и в
`where`, а не ссылка на объект. Значения — `RunUsage`, структура без id
([`run.model.ts:22-29`](../../../application/chat/domain/run.model.ts#L22-L29)), и `ChatTitle`,
проверенный при создании:

```ts
// application/chat/domain/chat.model.ts:13-18
export const ChatTitle = Schema.String.check(
  Schema.isTrimmed(),
  Schema.isNonEmpty(),
  Schema.isMaxLength(maxTitleLength),
  Schema.isPattern(textPattern),
).pipe(Schema.brand('ChatTitle'))
```

Подробнее: [старая книга, гл. 6][pb-L1162] — строительные блоки на нашем коде.

<a id="p-aggregate"></a>
### 14.2 Aggregate — граница согласованности

#### Определение

**Агрегат** (aggregate) — группа сущностей и значений, которую меняют как одно целое: через один
вход, **корень** (aggregate root), в одной транзакции. Его **инварианты** — условия, которые верны
всегда, даже между двумя записями. Другие агрегаты он называет по id, а не держит объектами. Зачем:
правило проверяется в одном месте, и параллельные изменения сталкиваются в одной точке. Цена:
правило между агрегатами согласуется не сразу, через события или процесс; большой агрегат мешает
параллельной работе. В нашем [`glossary.md`](../../knowledge/glossary.md) агрегат — «модели, чьи
записи меняются вместе под одним инвариантом», а слово «root» в списке _Avoid_.

#### Из источника

> All changes within an aggregate occur in a single transaction via a single entry point, called
> the aggregate root.

[Guide: Domain Model Building Blocks ›
Aggregates](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/#aggregates-enforcing-invariants-and-consistency)

#### У нас

Корень ли `Chat` для своих Run и сообщений? Честный ответ — частично. Удаление чата каскадом уносит
его сообщения и Run ([`database.md:57-61`](../../knowledge/database.md#schema-and-entity-files)).
Но модели не держат коллекций: `Chat.run` — только новейший Run, поле для чтения. Run пишет свой
`RunService`, а правило «один активный Run на чат» держит база. Инварианты Run и места, где каждый
держится:

- **Статус идёт только по разрешённым переходам** — таблица `moveRunRules`
  ([`run-move.ts:13-18`](../../../application/chat/domain/run-move.ts#L13-L18)).
- **`failed` ⇔ есть `failure`; `done` ⇔ есть ответ ⇔ есть `usage`** — ходы `RunMove` и три `CHECK`
  ([`run.table.ts:61-66`](../../../kernel/data/chat/run.table.ts#L61-L66)).
- **Один активный Run на чат** — `ChatPolicy.ensureNotBusy` и частичный уникальный индекс
  ([`run.table.ts:81-83`](../../../kernel/data/chat/run.table.ts#L81-L83)).
- **Сообщение Run — из его же чата** — составной внешний ключ
  ([`run.table.ts:76-80`](../../../kernel/data/chat/run.table.ts#L76-L80)).
- **Владелец Run — владелец чата** — составной внешний ключ
  ([`run.table.ts:69-74`](../../../kernel/data/chat/run.table.ts#L69-L74)).

Третье правило проверяют дважды: политика — до записи, чтобы отказ был понятным (`ChatBusyError`),
индекс — в самой записи, потому что два запроса могут пройти проверку одновременно ([гл. 16,
согласованность](16-consistency.md#p-race-409-500)). Статус в старой книге: **частично** (Run и
`RunMove`; модели без методов; типизированный `where`).

<a id="fig-14-2"></a>
![Order гайда меняется только через свои методы; наш Run — только через статики RunMove.](figures/06-aggregate.svg)
*Рис. 14.2 — `Order` из гайда меняется только через свои методы; наш Run — только через статики
`RunMove`, и никто не ставит `status` снаружи.*

Подробнее: [`decisions.md:886-995`](../../knowledge/decisions.md#a-runs-guarded-moves) — ходы Run
и что отвергли.

<a id="p-where-rules-live"></a>
### 14.3 Где живут правила: четыре классических ответа

#### Определение

Фаулер описал четыре способа разложить бизнес-логику.

**Transaction Script** — "Organizes business logic by procedures where each procedure handles a
single request from the presentation"
([Fowler](https://martinfowler.com/eaaCatalog/transactionScript.html)). Одна функция на запрос
читает, проверяет и пишет. Подходит простым линейным правилам; цена — общее правило копируют в
каждую процедуру.

**Table Module** — "A single instance that handles the business logic for all rows in a database
table or view" ([Fowler](https://martinfowler.com/eaaCatalog/tableModule.html)). Один класс на
таблицу. Подходит логике, разложенной по таблицам; цена — правило над несколькими таблицами некуда
положить.

**Domain Model** — "An object model of the domain that incorporates both behavior and data"
([Fowler](https://martinfowler.com/eaaCatalog/domainModel.html)). Объекты держат данные и методы:
`order.ship()`. Подходит сложным, меняющимся правилам; цена — объекты надо отображать на таблицы, и
правило работает только на экземплярах своего класса.

**Active Record** — "An object that wraps a row in a database table or view, encapsulates the
database access, and adds domain logic on that data"
([Fowler](https://martinfowler.com/eaaCatalog/activeRecord.html)). Строка сама себя сохраняет:
`order.save()`. Подходит CRUD; цена — правило связано с базой, и тест без базы не обходится.

**Анемичная модель** (anemic domain model) — предупреждение, а не способ: объекты с одними данными,
"little more than bags of getters and setters", а вся логика ушла в сервисы
([Fowler](https://martinfowler.com/bliki/AnemicDomainModel.html)). Правила тогда расползаются по
сервисам и повторяются.

#### Из источника

> You can—and should—mix patterns in one system. Over-modeling everywhere burns attention and makes
> the architecture harder to work with.

[Guide: Best Practices › Use the simplest implementation pattern that
fits](https://software-architecture-guild.com/guide/architecture/domains/best-practices/#use-the-simplest-implementation-pattern-that-fits)

Подробнее: [Guide: Implementation patterns for the domain
layer](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/#implementation-patterns-for-the-domain-layer)
— когда какой подходит; [Guide: Domains
Evolution](https://software-architecture-guild.com/guide/architecture/domains/domains-evolution/#transaction-script--active-record)
— как один перерастает в другой.

<a id="p-functional-domain-model"></a>
### 14.4 У нас: данные-модели, правила-статики, сервисы

#### Определение

**Модель** — данные и их кодек (`Model.Class`, [гл. 15](15-model-and-row.md#p-variant-schemas)), без
методов, которые куда-то обращаются. **Правило** — чистая функция над переданными значениями,
статика класса своего вида в файле рядом с моделью: `<Model>Policy` — проверки
(`ChatPolicy.ensureNotBusy`), `<Model>Move` — переходы статуса (`RunMove.start`), `<Model>State` —
что значения говорят о записи (`ChatState.build`). **Сервис** читает, вызывает правило и пишет. Ваши
слова (17.11): "each service should be as plug in into environment … other logic should be as pure
functions which we plug in into this world".

Как это назвать: функциональная модель предметной области — правила Domain Model без её объектов.
Она не анемична: правила лежат не в сервисах, а рядом с данными, и тестируются простыми значениями
без слоёв. Правило типизировано по полям, которые читает (`Pick<Run, 'status'>`), поэтому работает с
любой формой: вариантом модели, чужой структурой, разворотом `{ ...run }`. Цена: правило ищут в
соседнем файле — находить его помогает имя по виду (`run-move.ts`); статик-класс запрещён правилом
Biome `noStaticOnlyClass`, и для домена его выключает отдельное исключение
([`decisions.md:677-744`](../../knowledge/decisions.md#rules-as-pure-functions)).

#### У нас

Переход — таблица и функция:

```ts
// application/chat/domain/run-move.ts:13-18, 30-37, 40-41
const moveRunRules = {
  queued: ['generating', 'failed'],
  generating: ['done', 'failed'],
  done: [],
  failed: [],
} as const satisfies Record<RunStatus, ReadonlyArray<RunStatus>>

const move = Effect.fnUntraced(function* (
  run: RunFields,
  to: Exclude<RunStatus, 'queued'>,
  fields: Partial<Pick<Run, 'failure' | 'assistantMessageId' | 'usage'>> = {},
) {
  yield* ensureRunMove(run, to)
  return new Run({ ...run, ...fields, status: to })
})

export class RunMove {
  static readonly start = Effect.fn('RunMove.start')((run: RunFields) => move(run, 'generating'))
```

Сервис — чтение, правило, запись:

```ts
// application/chat/services/ask-chat.service.ts:70-87
const ask = Effect.fn('AskChatService.ask')(function* (chat: Chat, text: string) {
  yield* ChatPolicy.ensureNotBusy(chat.run)

  // The message and its Run commit together, and alone: a Run that loses the race keeps no
  // message, and a send inside the transaction could be delivered before its Run commits.
  const { message, run } = yield* Effect.gen(function* () {
    const message = yield* messages.create({
      chatId: chat.id,
      userId: chat.userId,
      text,
      author: 'user',
    })
    const run = yield* runs.create({
      ...Struct.pick(message, ['chatId', 'userId']),
      userMessageId: message.id,
    })
    return { message, run }
  }).pipe(transaction.run)
```

Правила о правилах записаны блоками Subject, Requirement, Purpose:

```md
<!-- .claude/rules/design/domain-rules.md:23-31 -->
### rule-is-a-pure-function
- **Subject:** a business rule.
- **Requirement:** a pure function, a static of its model's group of its kind, over values passed
  in (time, ids), combined from small pieces of one condition or step each; a service, use case
  or repository only reads, calls it and writes (`yield* OrderPolicy.ensure<Rule>(order, at)`).
  Pieces are tested alone, a combination only for what it adds.
- **Purpose:** a pure piece is tested with plain values and no layer, and a new rule combines
  tested pieces
```

<a id="fig-14-3"></a>
![Таблица moveRunRules разрешает переходы, статики RunMove их делают; объект на состояние добавил бы
четыре класса.](figures/19-state-b-ours.svg)
*Рис. 14.3 — Таблица `moveRunRules` разрешает переходы, статики `RunMove` их делают; ход вне таблицы
умирает с `RunStatusInvalidError`.*

Подробнее: [`decisions.md:745-785`](../../knowledge/decisions.md#utils-apart-from-models) — утилиты
отдельно от моделей; [`decisions.md:488-532`](../../knowledge/decisions.md#each-models-own-statuses)
— у каждой модели свои статусы; [`model-rules.md`](../../../.claude/rules/drizzle/model-rules.md) —
группы правил.

<a id="p-domain-events-services"></a>
### 14.5 Domain event и domain service — коротко

**Доменное событие** (domain event) — факт, который утверждает предметная область, в прошедшем
времени: `UserMessageCreated`. У нас оно уходит сообщением в очередь после коммита ([гл. 10, обмен
сообщениями у нас](10-our-messaging.md#p-sending-ours)). **Доменный сервис** (domain service) —
поведение, которое не принадлежит одной сущности: `ReplyChatService` читает Run, сообщения и
контекст чата, зовёт модель и пишет ответ
([`reply-chat.service.ts:114-126`](../../../application/chat/services/reply-chat.service.ts#L114-L126)).
Подробнее: [Guide: Domain Services, Domain
Events](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/#domain-services-modeling-behaviors-not-data).

### Ваш вопрос

> "is this service level or repository?" (24.11)

Правило над значениями модели — статика группы модели (`RunPolicy.ensureUnstarted`). Чтение и запись
— методы сервиса модели над репозиторием (`RunService.getOne`, `RunService.update`). Репозиторий
говорит сущностями слоя данных, а не моделями, и правил не держит
([`architecture.md` › Where things live](../../knowledge/architecture.md#where-things-live)).
Проверка «чат занят» поэтому — не репозиторий и не сервис, а `ChatPolicy`; сервис лишь вызывает её
между чтением и записью.

### Запомнить

- Сущность определяет id и жизненный цикл, значение — содержимое; у нас идентичность — поле `id`,
  ведь классы Effect сравниваются по полям.
- Инвариант агрегата держат три места: ход модели, проверка до записи и ограничение базы.
- Transaction Script, Table Module, Domain Model и Active Record отвечают, где лежит правило; гайд
  советует простейший подходящий.
- У нас модель — данные с кодеком, правило — чистая статика группы рядом, сервис читает, вызывает и
  пишет.
- Наша модель не анемична: правила не в сервисах, а рядом с данными, и тестируются без слоёв.

### Применить

Добавьте статус `cancelled`, достижимый только из `queued`. Работайте в отдельном worktree
`book-ch14-cancel`. После отбросьте правки (`git restore .`, новые файлы — `rm` по имени из
`git status`), затем `make worktree-remove DIR=<путь>` и `git branch -D wt/book-ch14-cancel`.

1. Файлы: `application/chat/domain/run.model.ts`, `run-move.ts`, `chat-state.ts`,
   `kernel/data/chat/run.table.ts`, тесты в `application/chat/__tests__/domain/`.
2. Добавьте литерал в модель, в кортеж таблицы, строку в `moveRunRules`, статику `RunMove.cancel`,
   строку в `chatStates`.
3. Решите: должен ли `cancelled` не иметь `failure`? Если да — какой `CHECK` это держит?
4. `make typecheck` назовёт каждое забытое место (`satisfies Record<RunStatus, …>`), затем
   `make test-unit`.
5. `make migration-check` упадёт, пока `init` не пересоздан ([гл. 15, модель и
   строка](15-model-and-row.md#p-migrations-ours)).

<details><summary>Что затрагивает верный ответ</summary>

- `RunStatus` в `run.model.ts:11` и `runStatuses` в `run.table.ts:40` — оба, модель не импортирует
  таблицу.
- `moveRunRules`: `queued: ['generating', 'failed', 'cancelled']`, `cancelled: []`;
  `RunMove.cancel`.
- `chatStates`: строка для `cancelled` (например `'idle'`).
- `runs_failure_check` уже требует `failure` только у `failed`, так что `cancelled` без `failure`
  он держит сам.
- Тест в `run-move.test.ts`; снимок API (`make api-snapshot`), ведь статус виден в `ApiRun`;
  пересозданная миграция `init`.

</details>

### Проверить себя

1. `ChatTitle` — сущность или значение, и как это понять?
2. Какой инвариант Run держит только база, и почему там?
3. Почему наша модель не анемична, хотя у неё нет методов?

<details><summary>Ответы</summary>

1. Значение: у него нет id, два заголовка с одним текстом равны, и он проверяется при создании
   (§14.1).
2. «Сообщение Run — из его же чата» (составной ключ) и «владелец Run — владелец чата»; а «один
   активный Run» база держит вместе с политикой, потому что две записи могут пройти проверку
   одновременно (§14.2).
3. Правила лежат не в сервисах, а в группах рядом с моделью, чистыми функциями со своими тестами
   (§14.4).

</details>

[pb-L1162]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1162
