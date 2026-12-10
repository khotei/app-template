# Часть II. Наше приложение: что встроено, что можно иначе

Часть I дала слова: эффект и слой, стадия и привязка (binding), очередь и транзакция, паттерны
EIP и GoF. Часть II читает этими словами наше приложение. Каждая глава отвечает на три вопроса:
что у нас встроено и в каком файле; как это можно было встроить иначе и что бы это стоило; где
выбор виден в коде. Глава 9 — карта: одно сообщение пользователя от запроса до ответа модели.
Главы 10–12 приближают её части: обмен сообщениями, инфраструктуру и Effect. Паттерн здесь не
определяется заново: у каждого — ссылка на его раздел в части I, а здесь только «У нас» или
«Если бы» с кодом, ценой и статусом.

## Глава 9. Одно сообщение: от запроса до ответа модели

### Зачем эта глава

Вы держите весь путь одного сообщения в одном взгляде: каждый шаг — с файлом и паттерном. Так
Вы и просили: "I see full flow at once and don't need to jump" (2026-11-22). После главы Вы
проследите сообщение через api, Postgres, SQS и worker, назовёте у каждого шага понятие из части
I и скажете, какие шаги меняются в режимах `dev`, `local`, `stack` и при deploy.

<a id="fig-9-1"></a>
![Одно сообщение от запроса до ответа, шаги 1–13](figures/09-journey.svg)

*Рис. 9.1 — Путь сообщения «Hello»: api сохраняет и отвечает `202`, worker отвечает позже через
Run. Синий — путь сообщения.*

<a id="p-journey"></a>
### 9.1 Путь в одной картинке

Пользователь пишет «Hello». Api должен сохранить сообщение и ответить сразу, а модель отвечает
минутами, поэтому между api и worker стоит очередь. Шаги, в которых их встречает сообщение:

1. **HTTP-запрос.** `POST /chats/:chatId/messages` приходит в группу обработчиков `chats`:
   [chat.handler.ts:82-85](../../../apps/api/chat/chat.handler.ts#L82-L85) берёт `Identity` и зовёт
   use case. Это обработчик группы `HttpApi` (гл. 2, сервисы и слои,
   [2.1](02-effect-services-layers.md#c-context-service)).
2. **Use case.** `AskChatUseCase.ask`
   ([ask-chat.use-case.ts:31-43](../../../application/use-cases/chat/ask-chat.use-case.ts#L31-L43))
   читает чат пользователя, зовёт сервис, а для нового чата ещё шлёт `ChatInitialized` (событие
   «чат получил первое сообщение», по нему worker даёт чату заголовок).
3. **Транзакция.** `AskChatService.ask`
   ([ask-chat.service.ts:70-95](../../../application/chat/services/ask-chat.service.ts#L70-L95))
   пишет сообщение и Run в статусе `queued` одной транзакцией (гл. 5, Postgres и Drizzle,
   [5.3](05-postgres-drizzle.md#p-transaction)). Run — работа над ответом на одно сообщение.
4. **Отправка после commit.** Сервис отправляет `UserMessageCreated` — класс из одних id
   ([chat-queue.messages.ts:20-24](../../../application/chat/infrastructure/chat-queue.messages.ts#L20-L24)),
   через `RawQueue` в SQS. Api отвечает `202`: сообщение с Run `queued`
   ([chat.http.ts:49](../../../application/http-api/chat/chat.http.ts#L49)).
5. **Приём.** У очереди свой worker-Lambda
   ([worker.app.ts:31-53](../../../runtime/apps/worker.app.ts#L31-L53)); потребитель декодирует
   тело, зовёт обработчик и сообщает о неудачах в `batchItemFailures`
   ([message-queue.ts:126-131](../../../packages/aws/queue/message-queue.ts#L126-L131)).
6. **Ответ.** `UserMessageCreatedHandler` → `replyToMessage` → `ReplyChatService.reply`
   ([reply-chat.service.ts:114-126](../../../application/chat/services/reply-chat.service.ts#L114-L126)):
   старт Run (`queued → generating`), ответ модели Anthropic без открытой транзакции, затем
   завершение одной транзакцией (ответ и Run `done`). Старт, ответ и завершение — локальные
   функции внутри `make`; снаружи сервис даёт только `reply`.
7. **Чтение результата.** Клиент читает Run снова, пока тот не закончится. Чатового интерфейса в
   `apps/web` на этом коммите нет, только панель здоровья
   ([health-panel.ts](../../../apps/web/features/health/health-panel.ts)); e2e-тест опрашивает
   `GET /chats/:chatId/runs/:runId` каждые 100 мс, «as the browser's polling does»
   ([chat.e2e.ts:11-24](../../../apps/e2e/api/chat.e2e.ts#L11-L24)).

Подробнее: [старая книга, гл. 9][pb-L1590] — таблица паттернов по шагам;
[architecture.md › A use case](../../knowledge/architecture.md#a-use-case) — где живёт use case.

<a id="p-journey-hops"></a>
### 9.2 Чему учит каждый шаг

**Api: слой собирается один раз на хост.** Обработчик не создаёт сервисы, он их получает:
`ApiApp.layer` оставляет открытыми листья, которые зависят от хоста (клиент базы, `RawQueue`),
а точка входа их заполняет ([api.layer.ts:51-78](../../../apps/api/api.layer.ts#L51-L78)). На
Lambda это происходит в init, при холодном старте, и живёт до заморозки окружения (гл. 2,
[2.3 Layer](02-effect-services-layers.md#c-layer); гл. 3, Alchemy,
[3.3](03-alchemy.md#c-alchemy-phases)).

**Транзакция: сообщение и Run вместе или никак.** Комментарий в коде говорит зачем: «a Run that
loses the race keeps no message, and a send inside the transaction could be delivered before its
Run commits»
([ask-chat.service.ts:73-74](../../../application/chat/services/ask-chat.service.ts#L73-L74)). Гонку
двух запросов решает частичный уникальный индекс на активный Run чата (гл. 16, согласованность).

**Отправка после commit: здесь есть щель.** Если процесс api умрёт между commit и отправкой, Run
останется `queued`, и каждый следующий вопрос в этом чате получит `ChatBusyError` ([database.md ›
Stuck Runs](../../knowledge/database.md#stuck-runs)). Эту щель закрывает Transactional Outbox (гл.
7, [7.6](07-integration-patterns.md#p-delivery-failures)); статус: **стоит применить**, когда в логе
появится застрявший Run; разбор «Если бы» — в гл. 10. Отказ SQS принять сообщение — другой случай:
его сервис видит и сразу переводит Run в `failed`
([ask-chat.service.ts:56-66](../../../application/chat/services/ask-chat.service.ts#L56-L66)).

**Очередь: 15 минут и 3 доставки.** Очередь ответа прячет полученное сообщение на 15 минут
(visibility timeout: столько может работать наша Lambda — это потолок Alchemy beta.88, у AWS
потолок 30 минут) и после 3 неудачных доставок отдаёт его в DLQ
([chat-queue.messages.ts:17](../../../application/chat/infrastructure/chat-queue.messages.ts#L17);
гл. 4, AWS, [4.3](04-aws-runtime.md#c-sqs)). Timeout worker-Lambda — на минуту меньше видимости,
14 минут ([worker.app.ts:40](../../../runtime/apps/worker.app.ts#L40)), чтобы очередь не выдала
сообщение повторно, пока его ещё обрабатывают.

**Worker: Service Activator и Competing Consumers.** Потребитель превращает доставку в вызов
обычного сервиса — это Service Activator; несколько Lambda одной очереди или несколько fiber'ов
процесса забирают сообщения наперегонки — это Competing Consumers (гл. 7,
[7.5](07-integration-patterns.md#p-receiving)). Повторная доставка безопасна: Run уже не
`queued`, и обработчик это видит (гл. 10).

**Ответ: модель вне транзакции.** Ответ модели идёт минутами. Если держать транзакцию открытой,
соединение из пула ждёт Anthropic всё это время. Поэтому `answer` ничего не пишет, а `complete` —
одна короткая транзакция после ответа
([reply-chat.service.ts:71-109](../../../application/chat/services/reply-chat.service.ts#L71-L109);
[database.md › Transactions](../../knowledge/database.md#transactions): «no transaction or pooled
connection waits on them»).

Подробнее: [decisions.md › The chat's jobs in their
services](../../knowledge/decisions.md#the-chats-jobs-in-their-services) — кто делает работу каждого
сообщения.

<a id="p-run-modes-journey"></a>
### 9.3 Тот же путь в каждом режиме запуска

Код шагов 1–7 один во всех режимах. Меняются только листья, которые точка входа даёт слою
(гл. 11 и гл. 20, порты и корни композиции). Режим выбирает `appsByShape`
([app.stack.ts:154-159](../../../runtime/app.stack.ts#L154-L159)):

| Режим | api | worker | База и очереди | Как запускается |
|---|---|---|---|---|
| `dev` | процесс Bun под `Command.Dev`, `bun --watch` | процесс Bun, опрашивает очереди (`poll`) | Aurora и SQS в floci | `make app-start` (по умолчанию) |
| `local` | процесс, запускаете Вы | процесс, запускаете Вы | Aurora и SQS в floci | `make app-start MODE=local`, затем `make api-dev`, `make worker-dev` |
| `stack` | Lambda в floci | Lambda на очередь, в floci | Aurora и SQS в floci | `make app-start MODE=stack` |
| deploy | Lambda на AWS за CloudFront `Router` | Lambda на очередь | Aurora и SQS на AWS | `make app-deploy` |

Источник: [app.stack.ts:79-159](../../../runtime/app.stack.ts#L79-L159),
[web.app.ts:41-59](../../../runtime/apps/web.app.ts#L41-L59). Отличаются три шага:

- **Шаг 1:** в `dev` и `local` браузер идёт через Vite, который проксирует `/api` в процесс
  ([app.stack.ts:84](../../../runtime/app.stack.ts#L84)); при deploy `Router` шлёт `/api/*` в
  Function URL ([web.app.ts:54-57](../../../runtime/apps/web.app.ts#L54-L57)).
- **Шаг 4:** процесс шлёт через SDK по URL очередей, Lambda — через привязку Alchemy
  (таблица листьев: [architecture.md:239-245](../../../docs/knowledge/architecture.md#L239-L245)).
- **Шаг 5:** процесс сам опрашивает каждую очередь, Lambda вызывает event source mapping SQS.

Подробнее: [decisions.md › A tree's stage runs the apps by
mode](../../knowledge/decisions.md#a-trees-stage-runs-the-apps-by-mode) — почему режимов четыре и
цифры замеров; [aws.md › The local stand-in](../../knowledge/aws.md#the-local-stand-in) — что даёт
floci.

<a id="p-not-in-journey"></a>
### 9.4 Чего на пути нет

Нет Outbox: отправка идёт сразу после commit. Цена Outbox — таблица, relay, которому надо где-то
работать, и задержка до одного периода relay перед ответом (гл. 10, «Если бы»).

Нет Publish-Subscribe: у каждого сообщения один слушатель. Цена — топик, а на каждого слушателя
своя очередь, DLQ и Lambda (гл. 10, «Если бы»).

Нет движка workflow: ответ — одна функция сервиса, а состояние хранит Run. Цена движка — каждый
шаг становится `Activity`, код между шагами должен быть детерминирован, а в `MODE=dev` движка нет
(гл. 18, наше приложение в каждом стиле).

Нет потоковой выдачи ответа: клиент читает Run через api, ответного сообщения нет (Request-Reply —
**можно**, если понадобится выдавать ответ по мере генерации; [старая книга,
гл. 24][pb-L4727]). Цена — обратный канал от worker к браузеру, которого сегодня
нет, и сопоставление каждой части ответа с её Run.

### Запомнить

- Api сохраняет сообщение и Run одной транзакцией, отправляет событие после commit и отвечает
  `202`; ответ пользователю пишет worker позже, через Run.
- Одно сообщение — одна очередь SQS — один worker-Lambda — один обработчик.
- Модель отвечает вне транзакции; транзакция ответа короткая и открывается после ответа модели.
- Между commit и отправкой есть щель: умерший процесс оставляет Run `queued`; её закрыл бы Outbox.
- Режимы запуска меняют только листья слоя (как слать, как принимать, как подключаться к базе), а
  не код шагов.

### Применить

Без изменений в файлах. Работайте в отдельном worktree `book-ch09-journey`; после —
`make worktree-remove DIR=<путь>` и `git branch -D wt/book-ch09-journey`.

1. Выпишите по коду имена span'ов одного вопроса по порядку: имена дают `Effect.fn('…')` в
   файлах шагов 1–6, от обработчиков до сервисов. Репозитории в `kernel/data/` тоже дают span'ы;
   их пропустите. Функции на `Effect.fnUntraced` span'а не дают.
2. Необязательно, нужен Docker: `make app-start` (режим `dev`), затем по адресу api из вывода:
   `curl -c jar -X POST <api>/identity`, `curl -b jar -X POST <api>/chats`,
   `curl -b jar -X POST <api>/chats/<id>/messages -H 'content-type: application/json'
   -d '{"text":"Hello"}'` (одной командой).
   Найдите в логах api и worker строки с этими именами.

Проверка: список совпадает с ответом ниже.

<details><summary>Ответ</summary>

Api: `ChatHandler.ask` → `AskChatUseCase.ask` → `ChatService.getOne` → `AskChatService.ask` →
`MessageService.create`, `RunService.create` → `MessageQueue.send`. Worker:
`UserMessageCreatedHandler.handle` → `ChatHandler.replyToMessage` → `ReplyChatService.reply` →
`RunService.getOne`, `RunMove.start`, `RunService.update` → `ContextChatService.getMessages` →
`ChatAssistant.reply` → `MessageService.create`, `RunMove.complete`, `RunService.update`. Для
нового чата ещё `ChatInitializedHandler.handle`. `start`, `answer`, `complete` span'ов не дают. В
логах шага 2 между ними будут и span'ы репозиториев: `ChatRepository.selectOne`,
`RunRepository.update` и другие.

</details>

### Проверить себя

1. Почему вызов Anthropic идёт вне транзакции?
2. Какой шаг отличается между `dev` и `stack`?
3. Что будет, если процесс api умрёт между commit и отправкой?

<details><summary>Ответы</summary>

1. Ответ идёт минутами; открытая транзакция держала бы соединение из пула всё это время (9.2).
2. Шаги 1, 4 и 5: вход через Vite или Function URL, отправка через SDK или привязку, приём
   опросом или event source (9.3).
3. Run останется `queued`, чат будет отвечать `ChatBusyError`, пока Run не починят руками;
   закрыл бы Outbox (9.2, `database.md › Stuck Runs`).

</details>

### Примечания

- Что логгер Effect печатает имена открытых span'ов рядом со строкой лога, не проверено запуском.

[pb-L1590]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1590
[pb-L4727]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4727
