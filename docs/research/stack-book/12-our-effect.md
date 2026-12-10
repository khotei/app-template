## Глава 12. Effect у нас: сервисы, ошибки в одном хвосте, паттерны доклада

### Зачем эта глава

Вы увидите, как наш код пользуется сервисами, слоями и ошибками Effect, и какие из пятнадцати
паттернов доклада Гарри Солоуэя «Advanced Effect Design Patterns» (Effect Miami #3) мы
применяем, а какие нет, и почему. После главы Вы прочтёте любой наш сервис и use case,
проследите причину ошибки до HTTP-статуса и скажете,
какой хвост какую ошибку обрабатывает. Пример главы — аудит дизайна 17–22 ноября.

<a id="fig-12-1"></a>
![Ошибка сама несёт свой HTTP-статус](figures/16-errors-render.svg)

*Рис. 12.1 — Схема ошибки несёт `httpApiStatus`, сервис просто завершается ошибкой, обработчик
ничего не сопоставляет, `HttpApi` отвечает этим статусом, и он же попадает в OpenAPI.*

<a id="p-services-ours"></a>
### 12.1 Сервисы и use case как сервис

#### Определение

`Context.Service` и `Layer` определены в гл. 2,
[2.1](02-effect-services-layers.md#c-context-service)
и [2.3](02-effect-services-layers.md#c-layer). Service Layer — слой операций приложения над
моделью (гл. 8, [8.6](08-gof-enterprise.md#p-enterprise)); статус **применён**.

#### У нас

Каждый сервис устроен одинаково: форма в аргументе типа, `make` берёт зависимости через `yield*`,
два статических слоя.

```ts
// application/chat/services/ask-chat.service.ts:29-31, 44-50, 111-116 (сокращено)
export class AskChatService extends Context.Service<
  AskChatService,
  { readonly ask: …; readonly retry: … }
>()('@app-template/application/chat/services/AskChatService', {
  make: Effect.gen(function* () {
    const chats = yield* ChatService
    const transaction = yield* Transaction
    const queue = yield* ChatMessageQueue
    // …
    return { ask, retry }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatService.layer, MessageService.layer, RunService.layer, Transaction.layer]),
  )
}
```

`layerNoDeps` оставляет зависимости открытыми, и тест подставляет заглушки; `layer` закрывает их
своими репозиториями. Use case устроен так же
([ask-chat.use-case.ts:14-52](../../../application/use-cases/chat/ask-chat.use-case.ts#L14-L52)).
Почему use case — сервис: обработчик берёт его через `yield*`, как любой сервис, а команда Effect
строит поведение сервисами, «modular, testable, and maintainable»
([decisions.md › Use cases as services](../../knowledge/decisions.md#use-cases-as-services)).

Подробнее: [services.md](../../../.claude/rules/effect/services.md) и
[layers.md](../../../.claude/rules/effect/layers.md) — наши правила; [старая книга, Service
Layer][pb-L4114].

<a id="p-one-tail"></a>
### 12.2 Ошибки в одном хвосте и ошибки, которые отображают себя сами

#### Определение

Ваше правило: "main code then 'throwing' erros and in the end we handle it to make main logic more
clean" (2026-11-20). И его уточнение в тот же день: "place of error handling should be align with
logic which it handle". То есть основной путь читается так, будто ничего не падает, а каждую
ошибку решают один раз, в хвосте той функции, которая знает, что с ней делать.

#### Из источника

Команда Effect заводит одну ошибку модуля с полем `reason` и снимает причины через
`catchReason`
([20_reason-errors.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/04_errors/20_reason-errors.ts)):

```ts
Effect.catchReason(
  "AiError", // The parent error _tag to catch
  "RateLimitError", // The reason _tag to catch
  (reason) => Effect.succeed(`Retry after ${reason.retryAfter} seconds`),
  (reason) => Effect.succeed(`Model call failed for reason: ${reason._tag}`)
)
```

#### У нас

**Ошибка модуля.** `ChatError` — одна ошибка модуля chat, причина — объединение шести классов
([chat-error.ts:11-24](../../../application/chat/domain/chat-error.ts#L11-L24)).

**Причина несёт статус.** Это паттерн доклада «Errors that render themselves»
([20:10](https://youtu.be/_tSGby_q890?t=1210)):

```ts
// application/chat/domain/chat.model.ts:37-41
export class ChatBusyError extends Schema.TaggedError<ChatBusyError>()(
  'ChatBusyError',
  { id: ChatId },
  { httpApiStatus: 409 },
) {}
```

Endpoint перечисляет её среди своих ошибок
([chat.http.ts:50](../../../application/http-api/chat/chat.http.ts#L50)), а хвост обработчика api
снимает причину с `ChatError` и завершается этой ошибкой
([apps/api/chat/chat.handler.ts:87-94](../../../apps/api/chat/chat.handler.ts#L87-L94)). `HttpApi`
отвечает `409` без таблицы сопоставления, и тот же статус попадает в OpenAPI. Статус —
**применён (`httpApiStatus`)**; `ErrorReporter.ignore` — **можно**, вместе с репортёром ошибок:
иначе ожидаемые 404 заглушат его сигнал.

**Хвост обработчика очереди.** Каждая причина обрабатывается один раз
([application/chat/queue-handlers/chat.handler.ts:19-37](../../../application/chat/queue-handlers/chat.handler.ts#L19-L37)):

```
reply ──RunNotFoundError──▶ logInfo «reply skipped»   (повторная доставка)
reply ──RunStartedError───▶ logWarning «reply failed» (Run уже хранит провал)
reply ──любая иная причина─▶ die                      (баг)
reply ──LlmError──────────▶ logWarning «reply failed»
reply ──interrupt─────────▶ logWarning «reply interrupted»
```

Хвост стоит там, где решение понятно: в обработчике очереди, а не в сервисе. Сервис не знает,
что повторная доставка — норма; обработчик знает.

Подробнее: [error-classes.md](../../../.claude/rules/effect/error-classes.md); [старая книга,
Errors that render themselves][pb-L3028] и
[`ErrorReporter.ignore`][pb-L4602].

<a id="p-interruption-regions"></a>
### 12.3 Области прерывания

Прерывание (interrupt) — третий исход эффекта после успеха и провала (гл. 1,
[1.5](01-effect-execution.md#c-error-channel)).
Его вызывают обрыв запроса клиентом или
срок вызова Lambda. Если оно придёт посреди `ask` после commit, Run останется `queued` без события,
чат будет занят, а повтор отвергнут. Поэтому `ask` целиком `uninterruptible`
([ask-chat.service.ts:68-69, 95](../../../application/chat/services/ask-chat.service.ts#L68-L95)).

`reply` тоже `uninterruptible`, но вызовы модели внутри — `interruptible`
([reply-chat.service.ts:71-84,
111-126](../../../application/chat/services/reply-chat.service.ts#L71-L126)):

```
reply (uninterruptible)
  start     — Run queued → generating; прерывание ждёт
  answer    — interruptible: модель отвечает минутами, worker может остановиться
  complete  — транзакция; прерывание ждёт commit
  хвост     — onError: Run → failed, прерывание тоже
```

Так ни одно прерывание не оставит Run в `generating` навсегда. Цена: прерывание ждёт, пока
закончится commit.

Подробнее: [decisions.md › A Run's job on interrupt and on two
deliveries](../../knowledge/decisions.md#a-runs-job-on-interrupt-and-on-two-deliveries).

<a id="p-curried-move"></a>
### 12.4 Переход с условием: `update(from, to)`

Итог аудита, который Вам понравился ("greate!", 2026-11-21). `RunService.update(from, to)` пишет
`to` только там, где строка ещё в статусе `from`
([run.service.ts:56-61](../../../application/chat/services/run.service.ts#L56-L61)):

```ts
yield* runs.update(row, Where.encode({ id: from.id, status: from.status }))
```

Вызывающий передаёт результат перехода:
`runs.update(run, yield* RunMove.fail(run, Cause.fail(error)))`
([ask-chat.service.ts:63](../../../application/chat/services/ask-chat.service.ts#L63)). Это запись
с guard: гонку решает `WHERE` в Postgres, без блокировки в процессе (гл. 16, согласованность).

`failRunOnRefusal(run)(sent)`
([:56-66](../../../application/chat/services/ask-chat.service.ts#L56-L66)) — частичное применение,
по-английски currying (Ваше слово "carrying", 2026-11-21): сначала фиксируем Run, потом получаем
функцию, которую можно передать в `pipe`.

Подробнее: [database.md › Guards](../../knowledge/database.md#guards).

<a id="p-talk-patterns"></a>
### 12.5 Пятнадцать паттернов доклада одним взглядом

Статусы — как в приложении Б старой книги
([patterns-book.md:7736][pb-L7736]).

| Паттерн | Что делает | Статус | Где в книге |
|---|---|---|---|
| Service factories ([0:00](https://youtu.be/_tSGby_q890?t=0)) | функция строит класс-сервис | применён (`QueueMessage`, `MessageQueue.of`, `EffectClass`) | гл. 2 |
| The Layer is the plugin ([3:57](https://youtu.be/_tSGby_q890?t=237)) | реализация подключается слоем | частично (листья хоста; не модель) | гл. 2, 20 |
| Capabilities in metadata ([8:20](https://youtu.be/_tSGby_q890?t=500)) | включённые возможности узнаются по предоставленным слоям | не применяем: всё обязательно, проверяет tsc | — |
| Branching conversations ([11:43](https://youtu.be/_tSGby_q890?t=703)) | ветвит историю диалога в памяти | не применяем: история в Postgres | — |
| Carrying context ([15:50](https://youtu.be/_tSGby_q890?t=950)) | хук, запущенный позже, получает контекст места регистрации | применён | гл. 2 |
| Errors that render themselves ([20:10](https://youtu.be/_tSGby_q890?t=1210)) | ошибка несёт свой HTTP-статус | применён (`httpApiStatus`); `ErrorReporter.ignore` можно, с репортёром | 12.2 |
| Atomic file writes ([22:47](https://youtu.be/_tSGby_q890?t=1367)) | запись файла целиком или никак | применён (`writeFileAtomic` Alchemy, [app-env.ts:70](../../../runtime/common/app-env.ts#L70)) | — |
| Variant schemas ([26:00](https://youtu.be/_tSGby_q890?t=1560)) | одна схема, варианты под insert, update, json | применён | гл. 15 |
| Shared configuration ([29:32](https://youtu.be/_tSGby_q890?t=1772)) | одни типизированные ключи настроек | частично (ключи, config hook); env-сервис не применяем; `GitHub.Secrets` можно | гл. 2 |
| Comparing AI models ([34:22](https://youtu.be/_tSGby_q890?t=2062)) | одна задача на нескольких моделях | можно: при втором провайдере или сравнении моделей | — |
| Decision models ([37:50](https://youtu.be/_tSGby_q890?t=2270)) | типизированное суждение модели | можно (судья, проверка traits) | — |
| Dynamic meta-schemas ([40:58](https://youtu.be/_tSGby_q890?t=2458)) | модель описывает схему, код строит из описания `Schema` | не применяем: все схемы известны при компиляции | — |
| Iframe RPC servers ([43:30](https://youtu.be/_tSGby_q890?t=2610)) | страница с секретом в скрытом iframe, связь через RPC | не применяем: в браузере нет ключей | — |
| Registering layers ([50:24](https://youtu.be/_tSGby_q890?t=3024)) | слой добавляет запись в реестр | не применяем: статичный `AppQueueHandlers` с проверкой tsc | гл. 10 |
| Agent traits ([51:20](https://youtu.be/_tSGby_q890?t=3080)) | требование на естественном языке проверяет модель при каждой правке | частично (форма); проверка на каждую правку можно | — |

Какой пересмотреть первым? У «не применяем» близкого повода нет. Ближе всех Registering
layers: признак — частые конфликтующие правки общего списка `application/queue-handlers.ts`
(`git log --oneline -- application/queue-handlers.ts`). Но цена высокая: пропадёт проверка
`missing` в tsc, а стек потеряет список очередей на время плана
([старая книга, гл. 25][pb-L4777]). Раньше него сработают «можно»:
`ErrorReporter.ignore` — с первым репортёром ошибок, Comparing AI models — со вторым провайдером.

Подробнее: [часть IV старой книги][pb-L2368] — каждый паттерн с кодом доклада;
[гл. 24–25 там же][pb-L4582]; [доклад](https://youtu.be/_tSGby_q890).

### Запомнить

- Сервис и use case устроены одинаково: форма в типе, `make` с `yield*` зависимостей, статики
  `layerNoDeps` (для тестов) и `layer`.
- У модуля одна ошибка с `reason`; причина несёт `httpApiStatus`, поэтому `HttpApi` отвечает нужным
  статусом без таблицы сопоставления.
- Каждую причину решают один раз, в хвосте той функции, которая знает, что с ней делать; прочее
  умирает как баг.
- `ask` и `reply` непрерываемы, а вызов модели прерываем: прерывание не оставит Run в промежуточном
  статусе.
- `update(from, to)` пишет только из ожидаемого статуса — запись с guard, без блокировки.

### Применить

Файл: `application/chat/queue-handlers/chat.handler.ts`.

1. Создайте worktree `book-ch12-tail`.
2. В локальном наброске заставьте `ReplyChatService.reply` завершаться ошибкой `ChatBusyError`
   (например, `yield* new ChatError({ reason: new ChatBusyError({ id: where.chatId }) })` в начале
   `reply`).
3. Предскажите, затем запустите `make typecheck`: отвергнет ли он изменение?
4. Решите, где эту причину обработать, по Вашему правилу "align with logic which it handle".
5. Удалите worktree: отбросьте правки (`git restore .`, новые файлы — `rm` по имени из
   `git status`), затем `make worktree-remove DIR=<путь>` и `git branch -D wt/book-ch12-tail`.

<details><summary>Ответ</summary>

`make typecheck` проходит: `ChatBusyError` уже в объединении `ChatError`, а запасной обработчик
`catchReasons` ([chat.handler.ts:28](../../../application/chat/queue-handlers/chat.handler.ts#L28))
превращает любую неперечисленную причину в дефект. Новый провал умрёт, потребитель запишет его в
лог один раз, а SQS доставит сообщение снова. Место решения: если «занят» — нормальный исход для
ответа, его ветка в `catchReasons` обработчика рядом с `RunStartedError`; если такого быть не
должно, пусть остаётся дефектом.

</details>

### Проверить себя

1. Как `ChatBusyError` становится `409` без таблицы сопоставления?
2. Почему `answer` прерываем внутри непрерываемого `reply`?
3. Какие паттерны доклада мы не применяем, и какой из них Вы пересмотрели бы первым?

<details><summary>Ответы</summary>

1. Схема причины несёт `httpApiStatus: 409`, endpoint перечисляет её, обработчик завершается этой
   ошибкой, `HttpApi` отвечает этим статусом (12.2).
2. Модель отвечает минутами; worker должен суметь остановиться, а хвост всё равно переведёт Run в
   `failed` (12.3).
3. Capabilities in metadata, Branching conversations, Dynamic meta-schemas, Iframe RPC servers,
   Registering layers. Ближе всех Registering layers (признак — конфликтующие правки общего
   списка), но он стоит проверки `missing`; раньше сработают «можно» (12.5).

</details>

[pb-L2368]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L2368
[pb-L3028]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L3028
[pb-L4114]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4114
[pb-L4582]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4582
[pb-L4602]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4602
[pb-L4777]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4777
[pb-L7736]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L7736
