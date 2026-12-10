## Глава 21. «А если добавить ещё одно?»: расширение по шаблону

### Зачем эта глава

9 декабря Вы проверили редизайн очередей вопросом: «Looks good, but what if we add one more message?
Like billing». Дизайн Вы оцениваете по тому, сколько мест трогает одно расширение. Эта глава
считает места для трёх расширений: сообщения, сущности и клиента хранилища. Новых понятий здесь нет,
каждый термин ведёт в главу, где он определён. Главная часть — практикум на час: Вы добавите
биллинг в настоящий репозиторий.

<a id="fig-21-1"></a>
![Карта мест правки ChargeReply](figures/n21-touch-map.svg)
*Рис. 21.1 — Карта мест правки `ChargeReply`: что правите Вы, что платится один раз и что стек
выводит сам.*

### 21.1 Ещё одно сообщение: биллинг ответа

<a id="p-one-more-message"></a>

**Сначала решите, задача это или событие.** Тест шаблона: «Unheard, does the system break, and does
the sender settle a refused send? Yes to either makes it a job»
([decisions.md:1767-1768](../../../docs/knowledge/decisions.md#L1767-L1768); гл. 7,
[паттерны интеграции](07-integration-patterns.md)). Если сообщение никто не услышит, ответ останется
неоплаченным: система ломается, значит, это задача (job). Задача называется `<Verb><Object>`
словами глоссария ([decisions.md:1760-1763](../../../docs/knowledge/decisions.md#L1760-L1763)), так
что Ваше «billing» становится `ChargeReply`, а не `BillingRequested`.

**Места правки в порядке шаблона** ([aws.md:219-224](../../../docs/knowledge/aws.md#L219-L224)):

```diff
// 1. application/chat/infrastructure/chat-queue.messages.ts: класс и его место в списке
+/** Charge the user `userId` for the reply to their message `messageId`, in the chat `chatId`. */
+export class ChargeReply extends QueueMessage<ChargeReply>()('ChargeReply', ids, {
+  name: 'charge-reply',
+  visibilityTimeout: Duration.minutes(2),
+  maxReceiveCount: 3,
+}) {}
-export const ChatQueueMessages = [UserMessageCreated, MessageRetried, ChatInitialized] as const
+export const ChatQueueMessages = [
+  UserMessageCreated, MessageRetried, ChatInitialized, ChargeReply,
+] as const

// 2. application/chat/queue-handlers/charge-reply.handler.ts (новый)
+import { Effect } from 'effect'
+
+import type { ChargeReply } from '#chat/infrastructure/chat-queue.messages'
+
+export class ChargeReplyHandler {
+  static readonly handle = Effect.fn('ChargeReplyHandler.handle')((job: ChargeReply) =>
+    Effect.logInfo('reply charged').pipe(
+      Effect.annotateLogs({ messageId: job.messageId, chatId: job.chatId, userId: job.userId }),
+    ),
+  )
+}

// 3. application/chat/queue-handlers/chat-queue.handlers.ts: импорт ChargeReply и обработчика, и
+  MessageQueue.on(ChargeReply, ChargeReplyHandler.handle),
```

Без шага 3 `make typecheck` откажет: каждому сообщению из `AppQueueMessages` нужен ровно один
обработчик ([queue-handlers.ts:6-11](../../../application/queue-handlers.ts#L6-L11)). Сообщение
несёт только id (Claim Check, гл. 7). В настоящем биллинге обработчик позвал бы сервис, который
делает работу (`<Verb><Model>Service.<verb>`); здесь хватит строки в логе.

**Кто отправляет.** После коммита ответа, по правилу «send after commit». `complete` — локальная
константа внутри `ReplyChatService`, звать `replies.complete` снаружи нельзя
([reply-chat.service.ts:89-109](../../../application/chat/services/reply-chat.service.ts#L89-L109)).
Спросите четыре вопроса «Where a change goes» (гл. 20.4): биллинг — не цель ответа, значит, не
правка; его должны получить все, кто получает `ReplyChatService` (оба обработчика ответа) за тем же
интерфейсом — значит, **обёртка**, статик рядом с `layer`, `make` не тронут:

```ts
// 4. application/chat/services/reply-chat.service.ts (набросок, не компилировался); импорт
// import { ChargeReply, ChatMessageQueue } from '#chat/infrastructure/chat-queue.messages'
  /** `layer` with each completed reply charged: `ChargeReply` sent after its commit. */
  static readonly layerCharged = Layer.effect(
    this,
    Effect.gen(function* () {
      const inner = yield* ReplyChatService
      const queue = yield* ChatMessageQueue
      const reply = Effect.fn('ReplyChatService.reply')(function* (where: ReplyChatWhere) {
        yield* inner.reply(where) // fails on an unanswered Run: nothing is charged
        const job = new ChargeReply({ ...Struct.pick(where, ['chatId', 'userId']),
          messageId: where.userMessageId })
        // Its send logs a refusal; the charge is then lost: the outbox's trigger (ch. 18.4).
        yield* queue.send(job).pipe(Effect.ignore)
      })
      return ReplyChatService.of({ ...inner, reply })
    }),
  ).pipe(Layer.provide(this.layer))
```

**Разовая цена: worker впервые отправляет.** До сих пор отправлял только api, поэтому сверх
чек-листа платятся ещё четыре места. Это не дефект шаблона, а новый лист у worker (гл. 20.2):

| Файл | Правка |
|---|---|
| `.misc/lint/biome.base.json` | правило сервиса ответа пускает `#chat/infrastructure/chat-queue.messages` — это решение о слоях, его запись в `decisions.md` |
| `apps/worker/worker.layer.ts` | `ReplyChatService.layerCharged` вместо `.layer`; `ChatMessageQueue.layer`; в `layerProcess` — `RawQueue.layerSqsConfig(AppEnv.QUEUE_URLS)` |
| `runtime/apps/worker.app.ts` | `RawQueue.layerSqsBinding(AppMessageQueues)` в `WorkerAppLambda` |
| `apps/e2e/testing/stand.test-layer.ts` | `RawQueue.layerSqs(queueUrls)` подставляется и под `layerWorkerTest` |

Клиент SQS процесс получает от `pollProcess`, так как `MessageQueue.poll` передаёт требования слоя
наружу ([message-queue.ts:217-235](../../../packages/aws/queue/message-queue.ts#L217-L235)).

**Выводится без строки кода:** очередь `charge-reply` и её DLQ
([app-message-queues.resource.ts:10](../../../runtime/resources/app-message-queues.resource.ts#L10)),
её URL в `QUEUE_URLS`, Lambda `worker-charge-reply`
([worker.app.ts:55-58](../../../runtime/apps/worker.app.ts#L55-L58)) с таймаутом на минуту меньше
видимости. Новый модуль `billing` добавил бы ещё свой список в `AppQueueMessages`
([queue-messages.ts:8](../../../application/queue-messages.ts#L8)) и свои обработчики в
`AppQueueHandlers`. Если биллинг должен слышать событие ответа, а не задачу, это уже сигнал к
публикации и подписке (гл. 18.4).

Подробнее: [старая книга, «Registering layers, for queue handlers»][pb-L4777] —
регистрация обработчиков при запуске (**не применяем**: проверку «один обработчик на сообщение»
делает tsc).

### 21.2 Ещё одна сущность

<a id="p-one-more-entity"></a>

Шаблон добавляет сущность **от данных наружу**, тест перед кодом и `make check` после каждого шага
([architecture.md:336-399](../../../docs/knowledge/architecture.md#L336-L399)). Почему в этом
порядке: каждый следующий слой импортирует предыдущий, так что на каждом шаге всё компилируется и
проверяется, а не висит на будущем коде.

| Шаг | Файлы | Учит |
|---|---|---|
| 1. Данные | `kernel/data/<store>/<entity>.table.ts`, `.entity.ts`, `.repository.ts`, `index.ts`; `relations.ts`; миграция `init` заново | гл. 15 |
| 2. Модель | `application/<module>/domain/<entity>.util.ts`, `.model.ts`, `<entity>-policy.ts`; ошибки в `reason` ошибки модуля | гл. 14–15 |
| 3. Сервис | `services/<entity>.service.ts`, `<Model>Service` над репозиторием через `RowCodec`; в `ApiServices` | гл. 12 |
| 4. Потоки | `<Verb><Model>Service`, use case над модулями или сообщение (21.1) | гл. 16 |
| 5. Граница | группа HTTP в `application/http-api/<entity>/`, в `Api`; обработчик в `apps/api/<entity>/`; `make api-snapshot` | гл. 9 |

Владелец записи — поле `<Name>EntityWhere`, которое берут чтения, поэтому чужая запись читается как
отсутствующая, а не проверяется после чтения (гл. 15). Новый модуль сначала получает свою точку
входа: `index.ts` и запись `./<module>` с псевдонимом `#<module>/*` в `application/package.json`;
правил Biome добавлять не нужно
([architecture.md:436-464](../../../docs/knowledge/architecture.md#L436-L464)).

### 21.3 Ещё один клиент хранилища

<a id="p-one-more-store"></a>

Пять шагов ([architecture.md:401-434](../../../docs/knowledge/architecture.md#L401-L434)), тот же
рисунок «один класс — слой на каждый хост», что у `DatabaseClient` и `RawQueue` (гл. 20.2):

1. **Клиент** — пакет `packages/<store>` или библиотека Effect; настройки получает аргументом.
2. **Слой данных** берёт клиента из контекста в `make` репозитория.
3. **Процесс:** `layerProcess` приложения читает настройки из `Config` и строит клиента
   (`<Client>.layerClientFromUrl(AppEnv.<STORE>_URL)`).
4. **Lambda:** её корень подставляет клиента через привязку Alchemy — статик класса клиента; ресурс
   объявлен в `runtime/` и передан аргументом. Почему не в приложении: привязка выдаёт права IAM и
   адрес во время плана (гл. 3, [Alchemy](03-alchemy.md)), а приложения Alchemy не импортируют,
   и TS2307 это отклоняет.
5. **e2e:** обвязка теста даёт клиента своей стадии, как `DatabaseClientTest`.

### 21.4 Число мест правки как вопрос ревью

<a id="p-touch-count"></a>

Для любого дизайна, который Вы читаете:

- Сколько файлов трогает ещё одно сообщение, сущность, хранилище? Какие из них выводятся сами?
- Место правки сверх чек-листа — признак нового листа или нарушенной границы? (21.1: новый лист.)
- Не пересекает ли какое-то место правки кольцо в неверную сторону (гл. 19)?
- Одно место на понятие; новое — обёрткой или композицией, а не сворачиванием блоков; «минимально» —
  значит мало понятий, а не мало строк.

### Запомнить

- Сообщение, без которого система ломается, — задача с именем `<Verb><Object>`: `ChargeReply`.
- Очередь, её DLQ, URL и Lambda выводятся из класса сообщения; tsc требует обработчик.
- Первая отправка из worker разово стоит четырёх мест: правило Biome, два корня, стенд e2e.
- Сущность добавляется от данных наружу: таблица, модель, сервис, потоки, граница.
- Клиент хранилища — один класс со слоем на хост; привязка Lambda — статик этого класса, а ресурс
  и вызов статика — в `runtime/`.

### Применить

Практикум, около часа. Всё — в одноразовом worktree, ничего не сливается.

1. Создайте worktree от коммита из выходных данных и подготовьте его:
   `git worktree add .claude/worktrees/book-ch21-billing -b book-ch21-billing <коммит>`, затем в
   нём `make worktree NAME=book-ch21-billing`.
2. Шаг 1 из 21.1 (класс), затем `make typecheck`: убедитесь, что он требует обработчик. Сделайте
   шаги 2 и 3.
3. Отправку решите сами: обёртка (шаг 4) или правка `reply` внутри `ReplyChatService`; запишите в
   две строки, почему. Добавьте разовые правки из таблицы.
4. `make typecheck`, `make lint`, `make test-unit` (без Docker); полностью `make check`
   (нужен Docker). Посчитайте затронутые файлы.
5. Необязательно, нужен Docker: `make app-start MODE=stack` и найдите четвёртую Lambda worker,
   `worker-charge-reply`.
6. Удалите worktree. `make worktree-remove` откажет, пока в нём есть правки, поэтому сначала
   отбросьте их: `git restore .`, а новые файлы — `rm` по имени (их покажет `git status`). Затем
   `make worktree-remove DIR=.claude/worktrees/book-ch21-billing` и
   `git branch -D wt/book-ch21-billing`: `make worktree` переименовал ветку в `wt/<имя>`.

<details>
<summary>Сравнить</summary>

Правлено 8, создан 1. По чек-листу: `chat-queue.messages.ts`, `chat-queue.handlers.ts`,
`reply-chat.service.ts` и новый `charge-reply.handler.ts`. Разово, за первую отправку из worker:
`biome.base.json` с записью в `decisions.md`, `worker.layer.ts`, `runtime/apps/worker.app.ts`,
`stand.test-layer.ts`. Выведено:
очередь, DLQ, URL, Lambda. Обёртка лучше правки: `reply` сохраняет одну цель, а биллинг можно снять,
вернув `.layer` в корне. Следующая задача от worker снова стоит четырёх мест чек-листа;
разовые уже оплачены.

</details>

### Проверить себя

1. Что выводится при добавлении сообщения без единой Вашей строки?
2. В каком порядке шаблон добавляет сущность и почему от данных наружу?
3. Где объявлена привязка Lambda к новому хранилищу, где её зовут и почему не в приложении?

<details>
<summary>Ответы</summary>

1. Очередь и её DLQ, URL в `QUEUE_URLS`, Lambda worker на очередь (21.1).
2. Данные, модель, сервис, потоки, граница: каждый слой импортирует предыдущий, и каждый шаг
   компилируется и проверяется сам (21.2).
3. Объявлена статиком класса клиента (как `RawQueue.layerSqsBinding` в `packages/aws/queue/`); зовёт
   её корень Lambda в `runtime/apps/` с ресурсом из `runtime/`. Приложения не импортируют Alchemy,
   а привязка работает во время плана (21.3).

</details>

### Примечания

- Наброски шагов 2 и 4 и правки корней не запускались: что `tsc` назовёт непредоставленный
  `RawQueue`
  в корнях, выведено из типов `MessageQueue.poll`, не проверено.

[pb-L4777]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4777
