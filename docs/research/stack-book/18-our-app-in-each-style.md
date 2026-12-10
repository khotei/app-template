## Глава 18. Наше приложение в каждом стиле: что изменится, сколько стоит, когда переходить

### Зачем эта глава

10 декабря Вы попросили показать «different realisations» и то, «how it reflects on our app and code
base», а для каждого неприменённого паттерна две картинки: сам паттерн и он же на нашем приложении.
Сами паттерны показаны в главе 17 ([гл. 17, стили](17-styles.md)); здесь — наше приложение в каждом
стиле: что переедет, что добавится, что сломается, сколько это стоит и какой сигнал оправдал бы
переход. После главы Вы опишете наше приложение одной точной фразой и назовёте порядок переходов,
если сигналы придут.

<a id="fig-18-1"></a>
![Наше приложение в четырёх стилях](figures/n18-our-app-four-ways.svg)
*Рис. 18.1 — Одно приложение в четырёх стилях: пурпурным то, что каждый стиль добавляет к
сегодняшнему.*

### 18.1 Сегодня, точно

<a id="p-our-style-today"></a>

Наше приложение — **модульный монолит**: модули по бизнес-возможностям (`chat`, `user`,
`identity`, [decisions.md:29-36](../../../docs/knowledge/decisions.md#L29-L36)), три приложения
`api`, `worker` и `web`, которые никогда не импортируют друг друга
([decisions.md:2232-2252](../../../docs/knowledge/decisions.md#L2232-L2252)), один Postgres и одна
транзакция на use case, даже когда он задевает несколько модулей. Развёрнуто оно как одна
Lambda api и по Lambda worker на каждое сообщение очереди:

```ts
// runtime/apps/worker.app.ts:55-58
/** A worker Lambda per queue message of `AppQueueMessages`, by its queue's name. */
export const QueueWorkerFunctions = Record.fromEntries(
  Arr.map(AppQueueMessages, (message) => [message.queue.name, buildWorkerFunction(message)]),
)
```

Тот же код запускается и процессами: `make app-start MODE=dev` поднимает api и worker как процессы
Bun, `MODE=stack` — как Lambda в floci
([decisions.md:1513-1523](../../../docs/knowledge/decisions.md#L1513-L1523)). Это урок переезда на
Alchemy (28 ноября — 9 декабря): мы сменили **развёртывание** (процессы → функции, выбор по режиму),
а **стиль** не изменился ни на строку. Модули, их границы и транзакции остались прежними; поменялись
только корни, которые подставляют клиентов под хост (гл. 20,
[порты и корни](20-ports-roots.md)).

Подробнее: [старая книга, «The modular monolith, as layers and three
apps»][pb-L6577].

### 18.2 Если сервисная архитектура по возможностям

<a id="p-our-service-based"></a>

#### Если бы

Сегодня сервисы разрезаны **по роли**: api принимает запросы, worker отвечает, web отдаёт страницу.
По **возможностям** `chat` и `identity` стали бы двумя сервисами, каждый своей функцией, над тем же
Postgres. Сейчас все маршруты обслуживает одна функция:

```ts
// runtime/apps/api.app.ts:69-71
export default class ApiFunction extends Lambda.Function<ApiFunction>()(
  'api',
  Effect.gen(function* () {
```

С изменением (набросок, не компилировался; `IdentityFunction` и `IdentityApp` новые):

```ts
// runtime/apps/identity.app.ts (новый)
export default class IdentityFunction extends Lambda.Function<IdentityFunction>()(
  'identity',
  Effect.gen(function* () {
    const { lambdaEnv } = yield* Database
    return { main: import.meta.url, functionUrl: true, env: lambdaEnv }
  }),
  /* IdentityApp.layer — маршруты identity, собранные как ApiAppLambda */
) {}
// runtime/apps/web.app.ts: Router шлёт /api/identity/* в identity, остальное в chat
```

`ApiApp` делится на два класса, Router в
[web.app.ts:54-56](../../../runtime/apps/web.app.ts#L54-L56) получает второй маршрут, а
`IdentityMiddleware` (проверка пользователя по cookie) нужна обоим сервисам и переезжает ниже, в
общий модуль или пакет. Use case, который задевает оба модуля, становится вызовом по HTTP или
сообщением, и общая транзакция исчезает.

<a id="fig-18-2"></a>
![Наши сервисы по роли и по возможности](figures/26-service-based-b-ours.svg)
*Рис. 18.2 — Сегодня три сервиса по роли; по возможности chat и identity выкатываются отдельно над
одним Postgres, Router делит их пути (пурпурным).*

| Выигрыш | Потеря | Что затронет |
|---|---|---|
| выкатка identity не трогает chat | второй холодный старт и бандл; транзакция через модули | `api.layer.ts`, `runtime/apps/`, Router, решения «Independent apps» и «One class per client» |

Статус: **частично (по ролям); по возможностям — можно**. Сигнал: две команды или два профиля
нагрузки; например, identity растёт (OAuth), и её выпуски начинают задерживать chat.

Подробнее: [старая книга, Service-based][pb-L5229];
[Function per capability][pb-L6635].

### 18.3 Если микросервисы

<a id="p-our-microservices"></a>

#### Если бы

Каждый модуль становится сервисом со своей базой и своей выкаткой. Сегодня один клиент видит все
таблицы, и у чата есть внешний ключ на пользователя:

```ts
// kernel/data/chat/chat.table.ts:26
      .references(() => users.id),
```

С изменением (набросок, не компилировался): у `chat` своя база и свой клиент; ключ на `users`
обрезан; `chat` держит копию id пользователей, которую кормит событие `UserCreated` (новое);
проверка
пользователя переезжает из middleware в процессе в токен, который проверяет каждый сервис; отправка
событий идёт через outbox (18.4), иначе сбой между коммитом и отправкой теряет событие. Контракт
модуля становится сетевым API со схемой, которую надо версионировать.

Что это стоит `AskChatUseCase`? Меньше, чем кажется: он пишет только записи `chat`
([ask-chat.use-case.ts:24-27](../../../application/use-cases/chat/ask-chat.use-case.ts#L24-L27)),
поэтому остаётся внутри сервиса `chat`. Теряется возможность, а не код: сегодня шаблон разрешает
use case над модулями в одной транзакции (форма `PlaceOrderUseCase`,
[architecture.md:281-317](../../../docs/knowledge/architecture.md#L281-L317)). После разделения
такой use case становится сагой: цепочкой локальных транзакций, где у каждого шага есть компенсация
([guide › What is a
Saga?](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/#what-is-a-saga)).

<a id="fig-18-3"></a>
![Наше приложение микросервисами](figures/26-microservices-b-ours.svg)
*Рис. 18.3 — Наше приложение микросервисами: токен, outbox, копия id пользователей и обрезанный
ключ — то, что добавляет разделение (пурпурным).*

| Выигрыш | Потеря | Что затронет |
|---|---|---|
| chat и identity падают и выкатываются врозь | база на сервис в простое; outbox; копия данных; токены; одному человеку не по силам | `kernel/data` целиком, решения «The data at the centre», «Records open, rules called», «Use cases above the modules», «One kernel» |

Статус: **не применяем**: одна команда, общие транзакции. Сигнал: независимые команды со своим
ритмом выпусков. Гид сам говорит, когда собирать обратно: части, которые выкатываются вместе или
постоянно говорят друг с другом, стоит слить
([guide ›
Microservices-Based](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/)).

Подробнее: [старая книга, Microservices][pb-L5151];
[guide › Data
Disintegrators](https://software-architecture-guild.com/guide/architecture/boundaries/managing-operational-data/#data-disintegrators-reasons-to-split-operational-data)
— когда данные действительно делят.

### 18.4 Если event-driven с публикацией и подпиской

<a id="p-our-pubsub"></a>

#### Если бы

Это продолжение редизайна очередей (5–9 декабря). Сегодня одно сообщение — одна очередь — один
обработчик (Datatype Channel, [гл. 10, обмен сообщениями](10-our-messaging.md)); сервис шлёт
событие после коммита прямо в очередь:

```ts
// application/chat/services/ask-chat.service.ts:89-93
      const event = new UserMessageCreated({
        ...Struct.pick(message, ['chatId', 'userId']),
        messageId: message.id,
      })
      const sent = yield* queue.send(event).pipe(failRunOnRefusal(run))
```

С публикацией и подпиской (Publish-Subscribe Channel) `UserMessageCreated` публикуется один раз в
тему SNS, а у каждого слушателя (ответ, биллинг) своя очередь, своя очередь недоставленных (DLQ) и
своя Lambda. Код сервиса не меняется: `ChatMessageQueue.send` остаётся. Меняется то, что стек
выводит из списка сообщений (набросок, не компилировался; `listeners`, `SnsTopic`,
`RawQueue.layerSnsBinding` новые):

```ts
// chat-queue.messages.ts: класс называет своих слушателей
{ name: 'user-message-created', ...replyDelivery, listeners: ['reply', 'charge'] }
// runtime: тема на сообщение, очередь с DLQ на слушателя, подписка SQS на тему
export const AppMessageTopics = SnsTopic.fromMessages(AppQueueMessages)
// корень api: отправка в тему, а не в очередь
RawQueue.layerSnsBinding(AppMessageTopics)
```

Чтобы публикация не терялась при сбое между коммитом и отправкой, добавляется Transactional Outbox:
событие пишется в таблицу в той же транзакции, а отдельный relay отправляет его позже. Одна
тонкость: слушатель `UserMessageCreated` списывает плату при вопросе, а не после ответа; чтобы
списывать после ответа, ответ должен сам публиковать факт, например `MessageReplied` (новое).

Картинка «на нашем приложении» — рисунок `23-pubsub-b-ours` в главе 10; здесь он не повторяется.

| Выигрыш | Потеря | Что затронет |
|---|---|---|
| второй слушатель падает отдельно, ответ не повторяется | тема, по очереди, DLQ и Lambda на слушателя; доставка SNS → SQS в floci не проверена | `chat-queue.messages.ts`, шаблоны `runtime/templates/`, корень api |

Статус: Publish-Subscribe — **стоит применить** со вторым слушателем; Transactional Outbox — **стоит
применить**, когда в логе появится зависший Run (событие не дошло после коммита).

Подробнее: [старая книга, SNS, EventBridge, PubSub][pb-L7046] — три инструмента и
их цена; [Alchemy › SNS › Fan out to
Queues](https://alchemy.run/aws/messaging/sns/#fan-out-to-queues);
[Alchemy › EventBridge](https://alchemy.run/aws/messaging/eventbridge/).

### 18.5 Если оркестрация движком процессов

<a id="p-our-workflow"></a>

#### Если бы

Сегодня ответ модели — пять шагов в одной функции (запуск Run, ответ модели, сокращение контекста
сверх лимита, запись ответа, перевод Run в `failed` при сбое). Транзакция в нём одна, у записи
ответа (`complete`): `start` пишет без неё, `answer` её не держит
([reply-chat.service.ts:62-109](../../../application/chat/services/reply-chat.service.ts#L62)):

```ts
// application/chat/services/reply-chat.service.ts:114-121
    const reply = Effect.fn('ReplyChatService.reply')(
      function* (where: ReplyChatWhere) {
        const started = yield* start(where)

        yield* answer(started).pipe(
          Effect.flatMap((answered) => complete(started, answered)),
          Effect.onError((cause) => failUnanswered(started, cause)),
        )
```

Как долговечный процесс (durable workflow) ответ стал бы `Workflow` из `effect/workflow`: каждый
шаг — `Activity`, его результат сохраняется, и после падения worker процесс продолжается с
прерванного шага.
Набросок, не компилировался: `ReplyChatService` сегодня отдаёт только `{ reply }`
([reply-chat.service.ts:128](../../../application/chat/services/reply-chat.service.ts#L128)), а
`start`, `answer`, `complete` — локальные константы внутри него, поэтому здесь они **новые** методы
сервиса.

```ts
// application/chat (набросок): Effect, без Alchemy
export const ReplyWorkflow = Workflow.make('ReplyWorkflow', {
  payload: { chatId: ChatId, userId: UserId, messageId: MessageId },
  idempotencyKey: ({ messageId }) => messageId,
})
export const ReplyWorkflowLive = ReplyWorkflow.toLayer(
  Effect.fn(function* (where) {
    const replies = yield* ReplyChatService // start, answer, complete: новые методы
    const started = yield* Activity.make({
      name: 'start', success: Run, execute: replies.start(where),
    })
    const answered = yield* Activity.make({ // Answer: новая схема
      name: 'answer', success: Answer, execute: replies.answer(started),
    })
    yield* Activity.make({ name: 'complete', execute: replies.complete(started, answered) })
  }),
)
// runtime/apps (набросок): хост Alchemy, только в runtime/
export class ReplyWorkflows extends Lambda.WorkflowFunction<ReplyWorkflows>()('reply-workflows', {
  workflows: [ReplyWorkflow],
}) {}
export default ReplyWorkflows.make({ main: import.meta.url }, ReplyWorkflowLive)
```

В модуле слой даёт `toLayer` из Effect
([Workflow.ts:142](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/workflow/Workflow.ts#L142)),
а не `Workflows.layer` из `alchemy/Workflows`, так что Alchemy остаётся вне `application/`. Хосту
Lambda нужен экспорт по умолчанию `ReplyWorkflows.make({ main, … }, …)`, как в
[Alchemy › Effect
workflows](https://alchemy.run/aws/compute/effect-workflows/#host-it-in-a-workflow-function).
Альтернатива — AWS Step Functions: определение на JSON рядом с TypeScript и Lambda на шаг.

<a id="fig-18-4"></a>
![Ответ сегодня и как ReplyWorkflow](figures/38-workflow-b-ours.svg)
*Рис. 18.4 — Сегодня упавший после запуска worker оставляет Run в `failed`; как `ReplyWorkflow`
повтор продолжает с шага `answer`.*

| Выигрыш | Потеря | Что затронет |
|---|---|---|
| ответ продолжается после падения worker | шаги вне `Activity` повторяются при воспроизведении и должны быть детерминированы; в процессе нет долговечного движка (`MODE=dev` ведёт себя иначе); работает ли durable Lambda в floci — не проверено | `ReplyChatService`, `runtime/apps/`, решения о задаче Run |

Статусы: orchestration-driven — **не применяем**; Saga — **не применяем** (вернуться, когда
появится внешнее действие, которое надо отменять: списание денег за ответ — как раз такое, и тогда
у шага списания будет компенсация `withCompensation`,
[Workflow.ts:181](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/workflow/Workflow.ts#L181));
Process manager — **частично** (статус Run), как отдельный компонент **не применяем**.

Подробнее: [старая книга, гл. 38][pb-L7202] — три хоста одного процесса и
расписания.

### 18.6 Порядок переходов

<a id="p-order-of-moves"></a>

Если сигналы придут, переходы идут от дешёвого и локального к дорогому, и каждый — как strangler fig
(гл. 17.6): Router в [web.app.ts:54-56](../../../runtime/apps/web.app.ts#L54-L56) остаётся спереди,
а
новая часть забирает маршрут за маршрутом.

| Переход | Сигнал | Первый файл |
|---|---|---|
| 1. Pub-sub | второй слушатель одного события | `application/chat/infrastructure/chat-queue.messages.ts` |
| 2. Outbox | зависший Run в логе | `application/chat/services/ask-chat.service.ts` |
| 3. Сервисная по возможностям | две команды или два профиля нагрузки | `runtime/apps/api.app.ts` |
| 4. Микросервисы | независимые команды и ритмы выпусков | `kernel/data/database.client.ts` |

<a id="fig-18-5"></a>
![Strangler fig на нашем Router](figures/27-strangler-fig-b-ours.svg)
*Рис. 18.5 — Разделение как strangler fig: Router остаётся, `/api/identity/*` уходит первым.*

Подробнее: [старая книга, Strangler fig][pb-L5528];
[«Which tool, for each should and could»][pb-L7559]. CQRS, event sourcing,
разделение базы и data mesh — в приложении Г, по строке со статусом.

### Запомнить

- Наше приложение — модульный монолит из трёх приложений над одним Postgres, развёрнутый как Lambda
  api и Lambda worker на каждое сообщение очереди.
- Переезд на Alchemy сменил развёртывание, а не стиль: модули и транзакции не изменились.
- Сервисная архитектура по возможностям стоит второй функции и общей транзакции; микросервисы —
  ещё и базы на сервис, outbox, копий данных и токенов.
- Самый дешёвый следующий шаг — публикация и подписка со вторым слушателем, затем outbox; разделение
  на сервисы — только по сигналу команд или нагрузки.
- Списание денег — первое внешнее действие, которое надо отменять, то есть сигнал вернуться к саге.

### Применить

Без кода, 20 минут. Ваш тест от 9 декабря: «what if we add one more message? Like billing». Задача —
`ChargeReply`: списать плату с пользователя после каждого ответа (её делает глава 21). Для сегодня и
для 18.2, 18.3, 18.4 выпишите файлы и ресурсы, которые она затронет, и посчитайте места.

<details>
<summary>Сравнить</summary>

- **Сегодня:** класс в `chat-queue.messages.ts`, обработчик и его строка в `chat-queue.handlers.ts`,
  отправитель в сервисах `chat`; раз в жизни — корни worker, потому что он впервые отправляет
  (гл. 21.1). Очередь, DLQ, URL и Lambda выводятся сами. Около 4 мест + 4 разово.
- **Сервисная по возможностям:** то же внутри сервиса `chat`; если биллинг — отдельный сервис, ещё
  его функция в `runtime/apps/` и привязка его очереди к отправителю. Около 6.
- **Микросервисы:** сервис биллинга со своей базой и миграцией, копия id пользователей по событию,
  сообщение как публичный контракт со схемой, outbox у отправителя, токен. Больше 10.
- **Pub-sub:** слушатель `charge` в списке сообщения и его обработчик; тема и подписка выводятся.
  Около 2, но списание тогда идёт при вопросе, если ответ не публикует свой факт.

</details>

### Проверить себя

1. Что изменил переезд на Alchemy: стиль или развёртывание?
2. Что разделение `chat` и `identity` стоит `AskChatUseCase`?
3. Какой сигнал включает pub-sub и что добавляется в стек?

<details>
<summary>Ответы</summary>

1. Развёртывание: процессы и функции по режиму; модули и транзакции те же (18.1).
2. Сам он пишет только записи `chat` и остаётся в его сервисе; теряется право на транзакцию через
   модули, которую use case может взять, и проверка пользователя становится токеном (18.2, 18.3).
3. Второй слушатель одного события; в стек добавляются тема SNS и по очереди с DLQ и Lambda на
   слушателя (18.4).

</details>

### Примечания

- Доставка SNS → SQS и durable Lambda в floci — не проверено.

[pb-L5151]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5151
[pb-L5229]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5229
[pb-L5528]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5528
[pb-L6577]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6577
[pb-L6635]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6635
[pb-L7046]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L7046
[pb-L7202]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L7202
[pb-L7559]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L7559
