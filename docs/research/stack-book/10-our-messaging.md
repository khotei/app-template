## Глава 10. Обмен сообщениями у нас: очередь на сообщение, события, обработчики

### Зачем эта глава

Здесь каждый паттерн EIP из гл. 7 (паттерны интеграции) показан в нашем коде: сообщение, канал,
отправка, приём, сбои. Вы узнаете, почему код устроен именно так: в этом виновата переделка
очередей 5–9 декабря. И узнаете, сколько стоила бы другая интеграция: fan-out через SNS, Outbox
или одна общая очередь. Глава отвечает на Ваш вопрос от 2026-12-09: "what if we add one more
message? Like billing".

<a id="fig-10-1"></a>
![Datatype Channel у нас: класс сообщения владеет своей очередью](figures/10-datatype-channel.svg)

*Рис. 10.1 — Datatype Channel у нас: у каждого класса сообщения своя очередь, свой DLQ и свой
worker-Lambda, и всё это выводится из одного списка.*

<a id="p-queue-redesign"></a>
### 10.1 Переделка очередей

**Было (2026-12-05).** Одна очередь и одна Lambda на все события, внутри — `switch` по `_tag`
(по описанию в истории проекта; кода этой формы на коммите книги нет):

```
api ──send(любое событие)──▶ одна очередь ──batch──▶ одна Lambda
                                                   switch(_tag): ответ | повтор | заголовок
```

**Стало (2026-12-09).** Вы сформулировали: "one message -> one queue -> multiple handlers in
workders". В коде стало так: одно сообщение, одна очередь, одна Lambda, один обработчик:

```
AskChatService ──UserMessageCreated──▶ user-message-created ──▶ worker-user-message-created
AskChatService ──MessageRetried─────▶ message-retried ──────▶ worker-message-retried
AskChatUseCase ──ChatInitialized────▶ chat-initialized ─────▶ worker-chat-initialized
```

**Почему так.** Ваше правило «одно место на понятие»: "single source of truth and easy find all
dependencies by queue" (2026-12-05). Класс сообщения сам несёт имя очереди и то, как она доставляет
([chat-queue.messages.ts:20-40](../../../application/chat/infrastructure/chat-queue.messages.ts#L20-L40)).
Стек выводит остальное из одного списка `AppQueueMessages`
([queue-messages.ts:8](../../../application/queue-messages.ts#L8)): очереди с DLQ
([app-message-queues.resource.ts:10](../../../runtime/resources/app-message-queues.resource.ts#L10))
и worker-Lambda на каждую очередь
([worker.app.ts:56-58](../../../runtime/apps/worker.app.ts#L56-L58)):

```ts
// runtime/resources/app-message-queues.resource.ts:10
export const AppMessageQueues = SQSQueue.fromMessages(AppQueueMessages)
// runtime/apps/worker.app.ts:56-58
export const QueueWorkerFunctions = Record.fromEntries(
  Arr.map(AppQueueMessages, (message) => [message.queue.name, buildWorkerFunction(message)]),
)
```

**Как это называется.** Datatype Channel — канал, по которому ходит один тип сообщения (гл. 7,
[7.3](07-integration-patterns.md#p-datatype-channel)); статус **применён**. Тип проверяет и
компилятор: две записи с одной очередью в `MessageQueue.of` не проходят typecheck (`OneQueueEach`,
[message-queue.ts:69-73](../../../packages/aws/queue/message-queue.ts#L69-L73)).

Ваше «multiple handlers» пока не встроено: сегодня у сообщения ровно один обработчик
([decisions.md › Jobs as queue messages](../../knowledge/decisions.md#jobs-as-queue-messages)).
Второй слушатель одного события — повод для Publish-Subscribe (10.5).

Подробнее: [decisions.md:1750-1936](../../../docs/knowledge/decisions.md#L1750-L1936) — решение
целиком, с отвергнутыми вариантами; [aws.md › Queues](../../knowledge/aws.md#queues) — как очередь
доставляет.

<a id="p-message-channel-ours"></a>
### 10.2 Сообщение и его канал

#### Определение

Message, Event Message и Command Message определены в гл. 7,
[7.1](07-integration-patterns.md#p-message): событие сообщает факт, команда просит
работу.

#### У нас

`QueueMessage` — фабрика класса: `Schema.TaggedClass` с полями и статическим `queue` (имя,
видимость, число доставок до DLQ)
([queue-message.ts:29-45](../../../packages/aws/queue/queue-message.ts#L29-L45)). Сообщение
объявляется одной строкой:

```ts
// application/chat/infrastructure/chat-queue.messages.ts:10, 20-24
const ids = { chatId: ChatId, userId: UserId, messageId: MessageId }

export class UserMessageCreated extends QueueMessage<UserMessageCreated>()(
  'UserMessageCreated',
  ids,
  { name: 'user-message-created', ...replyDelivery },
) {}
```

**Только id — это Claim Check.** Текст сообщения остаётся в Postgres, по очереди идут только три
id; worker читает запись сам. Статус — **применён (только идентификаторы)**. Причина записана в
коде: «Its fields go into the logs, so a message carries ids, never a user's text»
([queue-message.ts:27](../../../packages/aws/queue/queue-message.ts#L27)). Та же мысль привела Вас
к удалению вложений 16–19 ноября: не копировать байты, а ссылаться на запись (гл. 7,
[7.6](07-integration-patterns.md#p-delivery-failures)).

**События, но два ведут себя как команды.** Тест из decisions.md: если сообщение никто не
услышал, ломается ли система, и отвечает ли отправитель за отказ отправки? «Да» хотя бы на одно
означает, что это работа (команда). `ChatInitialized` — чистое событие: без заголовка чат живёт.
`UserMessageCreated` и `MessageRetried` по смыслу команды: без них Run навсегда останется `queued`,
и при отказе отправитель переводит Run в `failed`. Вы назвали их событиями сознательно, как факты
("MessageRetried - as fact, not action", 2026-11-27). Статусы: Event Message — **применён (два
сообщения ответа — с семантикой команды)**; Command Message — **частично (по поведению, не по
имени)**.

Подробнее: [старая книга, гл. 10][pb-L1628] — сообщение и канал, с исходными
примерами EIP.

<a id="p-sending-ours"></a>
### 10.3 Отправка: шлюз, переводчик, адаптер

#### Определение

Messaging Gateway, Message Translator и Channel Adapter определены в гл. 7,
[7.4](07-integration-patterns.md#p-sending): шлюз прячет обмен сообщениями за методом,
переводчик меняет формат, адаптер подключает приложение к каналу.

#### У нас

Три паттерна — три слоя одного вызова `queue.send(event)`:

```
AskChatService ──send(UserMessageCreated)──▶ ChatMessageQueue   (Messaging Gateway)
ChatMessageQueue ──encode класса → JSON──▶ body                 (Message Translator)
ChatMessageQueue ──send('user-message-created', body)──▶ RawQueue (Channel Adapter)
RawQueue ──layerSqs: SDK по URL | layerSqsBinding: Alchemy──▶ SQS
```

- **Messaging Gateway:** `ChatMessageQueue = MessageQueue.of(ChatQueueMessages)`
  ([chat-queue.messages.ts:46](../../../application/chat/infrastructure/chat-queue.messages.ts#L46),
  [message-queue.ts:145-181](../../../packages/aws/queue/message-queue.ts#L145-L181)). Сервис видит
  только `send`, который принимает лишь сообщения своего модуля. О SQS сервис не знает; Вы этого и
  хотели: "service should not care about sqs" (2026-11-19).
- **Message Translator:** кодек класса, `Schema.fromJsonString(Schema.toCodecJson(message))`
  ([message-queue.ts:102-104](../../../packages/aws/queue/message-queue.ts#L102-L104)); тот же кодек
  декодирует тело на стороне worker.
- **Channel Adapter:** `RawQueue` с листом на каждый хост
  ([raw-queue.ts:122-167](../../../packages/aws/queue/raw-queue.ts#L122-L167)): `layerSqs` и
  `layerSqsConfig` для процесса (SDK, URL очередей из настроек), `layerSqsBinding` для Lambda
  (`SQS.SendMessage` от Alchemy, который при deploy выдаёт IAM-право). Подробно о листьях — гл. 11.

Все три — **применён**.

**Отправка после commit, отказ — виден пользователю.** Сервис шлёт после транзакции и
навешивает на отправку `failRunOnRefusal(run)`
([ask-chat.service.ts:56-66, 93](../../../application/chat/services/ask-chat.service.ts#L56-L93)):
если SQS отказал, Run переходит в `failed` с полным текстом ошибки. Api всё равно отвечает `202`, а
в теле — сообщение с Run `failed`; пользователь видит провал и может нажать «повторить»
(`POST /chats/:chatId/runs`; [database.md › The sends](../../knowledge/database.md#the-sends)).
Отказ отправки `ChatInitialized` только пишется в лог: заголовок ничего не решает
([ask-chat.use-case.ts:40-41](../../../application/use-cases/chat/ask-chat.use-case.ts#L40-L41)).

<a id="fig-10-2"></a>
![Слои отправки: шлюз, переводчик, адаптер](figures/11-send-layers.svg)

*Рис. 10.2 — Отправка у нас: `ChatMessageQueue` кодирует класс и передаёт тело в `RawQueue`, у
которой свой лист на процесс и на Lambda.*

Подробнее: [старая книга, гл. 11][pb-L1804] — отправка по шагам, с исходными
примерами EIP.

<a id="p-receiving-ours"></a>
### 10.4 Приём: потребители, обработчики, сбои

#### Определение

Polling Consumer, Event-Driven Consumer, Competing Consumers и Service Activator определены в гл.
7, [7.5](07-integration-patterns.md#p-receiving); Idempotent Receiver и Dead Letter Channel
— в [7.6](07-integration-patterns.md#p-delivery-failures).

#### У нас

**Один обработчик на сообщение, это проверяет tsc.** Модуль перечисляет обработчики, приложение
собирает их в одну карту:

```ts
// application/chat/queue-handlers/chat-queue.handlers.ts:13-17
export const ChatQueueHandlers = [
  MessageQueue.on(UserMessageCreated, UserMessageCreatedHandler.handle),
  MessageQueue.on(MessageRetried, MessageRetriedHandler.handle),
  MessageQueue.on(ChatInitialized, ChatInitializedHandler.handle),
] as const
// application/queue-handlers.ts:11
export const AppQueueHandlers = MessageQueue.handlers(AppQueueMessages, [...ChatQueueHandlers])
```

Сообщение без обработчика, лишний обработчик или второй обработчик одного сообщения не проходят
typecheck (`missing`, `unlisted`, `repeated`:
[message-queue.ts:85-97](../../../packages/aws/queue/message-queue.ts#L85-L97)).

**Потребитель — Service Activator.** `consume` декодирует каждую запись, вызывает обработчик и
возвращает `batchItemFailures` — id записей, которые не декодировались, упали или умерли
([message-queue.ts:106-131](../../../packages/aws/queue/message-queue.ts#L106-L131)). Остальные
SQS удаляет.

**Два хоста — два способа получить пакет:**

- процесс опрашивает очередь сам (Polling Consumer): `MessageQueue.poll` → `RawQueue.poll`, до 10
  пакетов одновременно, видимость 30 с, которую цикл продлевает каждые 10 с
  ([message-queue.ts:217-236](../../../packages/aws/queue/message-queue.ts#L217-L236),
  [raw-queue.ts:72-87](../../../packages/aws/queue/raw-queue.ts#L72-L87));
- Lambda получает пакет от event source mapping SQS (Event-Driven Consumer):
  `MessageQueue.subscriber`, одно сообщение на вызов
  ([message-queue.ts:246-267](../../../packages/aws/queue/message-queue.ts#L246-L267)).

Несколько Lambda или fiber'ов на одной очереди — Competing Consumers. Статус — **применён
(масштабированием Lambda; 10 fiber'ов в процессе)**.

<a id="fig-10-3"></a>
![Приём на двух хостах](figures/12-receive-hosts.svg)

*Рис. 10.3 — Приём у нас: процесс опрашивает очередь циклом, Lambda вызывает event source; оба
передают пакет одному и тому же `consume`.*

**Что ломается и где:**

- **Обработчик упал.** Хвост обработчика обрабатывает каждую причину один раз
  ([chat.handler.ts:19-37](../../../application/chat/queue-handlers/chat.handler.ts#L19-L37)):
  пропустить, записать в лог или умереть. Подробно — гл. 12. Умерший обработчик логируется
  потребителем, запись попадает в `batchItemFailures`, SQS доставит её снова.
- **Сообщение пришло дважды (Idempotent Receiver, по статусу).** Ответ ищет активный Run
  сообщения. Если Run уже `done`, его нет: `RunNotFoundError`, и обработчик пропускает доставку
  ([chat.handler.ts:22-23](../../../application/chat/queue-handlers/chat.handler.ts#L22-L23)).
  Если Run `generating`, значит, прошлый worker умер, и Run переходит в `failed`
  (`RunStartedError`). Если две доставки пришли одновременно, запись проигравшего умирает на guard в
  `UPDATE … WHERE status`. Статус — **применён (по статусу, без таблицы обработанных id)**.
- **Три неудачи.** После 3 доставок сообщение уходит в DLQ, и его никто не читает: Run остаётся
  активным, пока его не починят руками
  ([database.md › Stuck Runs](../../knowledge/database.md#stuck-runs)). Dead Letter Channel —
  **применён (его никто не читает)**.

Подробнее: [старая книга, гл. 12–13][pb-L1983] — потребители и сбои;
[decisions.md › A Run's job on interrupt and on two
deliveries](../../knowledge/decisions.md#a-runs-job-on-interrupt-and-on-two-deliveries); [старая
книга, «Alchemy's queue event source in the process»][pb-L4650] — почему процесс не
принимает через event source Alchemy: процесс не хост Alchemy (это `Command.Dev`), и цикл Alchemy
умирает на первом неудачном приёме (issue в Alchemy об этом не заведён).

<a id="p-messaging-what-if"></a>
### 10.5 Что можно было встроить иначе

<a id="p-pubsub-ours"></a>
#### Если бы: Publish-Subscribe через SNS (второй слушатель, например billing)

**Сейчас.** Второй слушатель `UserMessageCreated` пришлось бы вызывать внутри
`UserMessageCreatedHandler`. Тогда сбой billing вернёт сообщение в очередь, и ответ пойдёт заново.

**С паттерном** (гл. 7, [7.2](07-integration-patterns.md#p-point-to-point); гл. 4, SNS,
[4.4](04-aws-runtime.md#c-sns)): отправитель публикует один раз в SNS-топик, а у каждого слушателя
своя очередь, свой DLQ и своя Lambda. Набросок, не компилировался:

```ts
// runtime/templates/sns-topic.template.ts (новый)
const topic = yield* SNS.Topic(id)
yield* Effect.forEach(listeners, ({ name, delivery }) =>
  Effect.gen(function* () {
    const queue = yield* SQSQueue(name, delivery)
    yield* SNS.Subscription(`${name}-subscription`, {
      topicArn: topic.topicArn, protocol: 'sqs', endpoint: queue.queueArn,
      attributes: { RawMessageDelivery: 'true' },
    })
  }),
)
```

<a id="fig-10-4"></a>
![SNS-топик и очередь на слушателя](figures/23-pubsub-b-ours.svg)

*Рис. 10.4 — Если бы: `AskChatService` публикует в топик `user-message-created`, ответ и billing
читают каждый свою очередь. Пурпурный — новое.*

**Цена:** топик, а на каждого слушателя — очередь, DLQ и Lambda; `publish` рядом с `RawQueue.send`;
`MessageQueue.handlers` с ключом по очереди слушателя, а не по сообщению; решение «Jobs as queue
messages» переписывается («один слушатель — одна очередь»). Доставку SNS→SQS в floci не проверяли.
**Статус: стоит применить**, как только в плане появится второй слушатель одного сообщения. С
одним слушателем топику нечего раздавать.

<a id="p-outbox-ours"></a>
#### Если бы: Transactional Outbox

**Сейчас → с паттерном** (гл. 7, [7.6](07-integration-patterns.md#p-delivery-failures)).
Набросок, не компилировался; `outbox` — новое:

```diff
// application/chat/services/ask-chat.service.ts:75-93
  const { message, run } = yield* Effect.gen(function* () {
    const message = yield* messages.create({ /* … */ })
    const run = yield* runs.create({ /* … */ })
+   yield* outbox.offer(new UserMessageCreated({ /* … */ })) // в той же транзакции
    return { message, run }
  }).pipe(transaction.run)
- const sent = yield* queue.send(event).pipe(failRunOnRefusal(run))
+ // отправляет relay: читает outbox, шлёт в SQS, отмечает отправленным
```

<a id="fig-10-5"></a>
![Отправка после commit и Outbox на её месте](figures/23-outbox-b-ours.svg)

*Рис. 10.5 — Если бы: строка outbox коммитится вместе с сообщением и Run, relay отправляет её
позже. Пурпурный — новая таблица, relay и задержка.*

**Инструмент.** В Effect есть `PersistedQueue`, его документация называет этот случай: "useful
for durable handoffs, background jobs, outbox-style integrations"
([PersistedQueue.ts:1-9](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/persistence/PersistedQueue.ts#L1-L9)).
Он хранит очередь в памяти, в SQL или в Redis (`layerStoreMemory`, `layerStoreSql`,
`layerStoreRedis`). Входит ли `offer` в нашу транзакцию — предположительно да, через общий
`SqlClient`; не проверено.

**Цена:** таблица и её миграция; relay, которому где-то надо работать (цикл в worker или Lambda по
расписанию); задержка до одного периода relay перед стартом ответа; работа `failRunOnRefusal`
переезжает в relay; «Jobs as queue messages» переписывается, так как оно отвергло таблицу задач.
**Статус: стоит применить**, когда на практике увидят Run, застрявший `queued` после падения api.

#### Если бы: одна очередь на все сообщения (форма до переделки)

**Цена была:** `switch` по `_tag` в одной Lambda; одна видимость на работы разной длины (ответу
нужно 15 минут, заголовку 2); общие повторы и общий DLQ для разных работ. **Статус: не
применяем** — Datatype Channel убрал все три проблемы, а новый тип сообщения стоит одной строки.

Подробнее: [старая книга, Publish-Subscribe][pb-L4408] и
[Transactional Outbox][pb-L4500] — полный разбор; [часть VIII старой
книги][pb-L7046] — SNS, EventBridge, `PersistedQueue` и потоки из базы.

### Запомнить

- Класс сообщения владеет своей очередью: имя, видимость и число доставок; стек выводит из списка
  `AppQueueMessages` очереди, их DLQ, URL и worker-Lambda.
- По очереди идут только id (Claim Check): текст остаётся в Postgres и не попадает в логи.
- `ChatMessageQueue` — шлюз, кодек класса — переводчик, `RawQueue` с листом на хост — адаптер.
- Отказ SQS переводит Run в `failed`, и пользователь его видит; повторная доставка безопасна, потому
  что ответ проверяет статус Run.
- Второй слушатель одного события — повод для SNS fan-out; застрявший после падения api Run —
  повод для Outbox.

### Применить

Без изменений в файлах (сообщение по-настоящему добавляет гл. 21). Перечислите каждый файл и
строку, которые нужны новому событию `MessageEdited` модуля chat (пользователь отредактировал
сообщение), и то, что выведется само, без строки кода. Сравните с ответом.

<details><summary>Ответ</summary>

Нужно написать: класс `MessageEdited` и его место в `ChatQueueMessages`
(`chat-queue.messages.ts`); файл обработчика `message-edited.handler.ts`; одну строку
`MessageQueue.on(MessageEdited, …)` в `chat-queue.handlers.ts`; `send` в сервисе, который пишет
правку, после commit. Выведется само: очередь `message-edited`, её DLQ, её URL в настройках
процесса, привязка api на отправку и Lambda `worker-message-edited`. Забытый обработчик не пройдёт
typecheck (`missing`).

</details>

### Проверить себя

1. Из какого одного списка стек выводит очереди и Lambda?
2. Что увидит пользователь, если SQS откажет в отправке `UserMessageCreated`?
3. Когда применять pub-sub и сколько он стоит?

<details><summary>Ответы</summary>

1. `AppQueueMessages`, `application/queue-messages.ts` (10.1).
2. Ответ `202` с сообщением, чей Run уже `failed`, с текстом ошибки, и возможность повторить
   (10.3).
3. Когда у одного сообщения появится второй слушатель; цена — топик плюс очередь, DLQ и Lambda на
   слушателя, и переписанное решение «Jobs as queue messages» (10.5).

</details>

### Примечания

- Форма «одна очередь, `switch` по `_tag`» (2026-12-05) взята из истории проекта; на коммите книги
  её кода нет.
- Доставка SNS→SQS в floci и вхождение `PersistedQueue.offer` в нашу транзакцию не проверены.

[pb-L1628]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1628
[pb-L1804]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1804
[pb-L1983]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1983
[pb-L4408]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4408
[pb-L4500]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4500
[pb-L4650]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4650
[pb-L7046]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L7046
