## Глава 20. Порты, адаптеры и корни композиции

### Зачем эта глава

Глава 11 ([гл. 11, инфраструктура у нас](11-our-infrastructure.md)) показала хосты и привязки как
устройство стека; здесь то же самое как паттерны кода. После главы Вы решите, когда зависимости
нужен порт, где живут её адаптеры и какой корень что подставляет на каждом хосте, и будете
наращивать сервис обёрткой или композицией, не правя его.

<a id="fig-20-1"></a>
![Корни worker](figures/02-worker-roots.svg)
*Рис. 20.1 — Worker: один `WorkerApp.layer`, корень процесса (опрос всех очередей) и корень Lambda
(одна на сообщение); корни отличаются только листьями.*

### 20.1 Ports and Adapters — порты и адаптеры

<a id="p-ports-and-adapters"></a>

#### Определение

**Порт** (port) — интерфейс, который ядро приложения объявляет для того, что ему нужно снаружи.
**Адаптер** (adapter) реализует порт для одной технологии. Адаптеры бывают двух видов: **ведущие**
(driving) зовут ядро снаружи — HTTP-обработчик, потребитель очереди; **ведомые** (driven) ядро
зовёт само — очередь, база, языковая модель. Зачем: заменить технологию или подставить двойника в
тесте, не трогая ядро. Цена: интерфейс на каждую зависимость и лишний шаг для читателя, который
ищет,
что на самом деле выполняется.

#### Из источника

> They could be also called _driving_ adapters and _driven_ adapters.

— [Alistair Cockburn › Hexagonal
Architecture](https://alistair.cockburn.us/hexagonal-architecture/);
до этого он называет их первичными и вторичными (primary, secondary).

#### У нас

Слово «порт» в репозитории значит две вещи. В **глоссарии** порт — контракт, который объявляет
`domain/` модуля, словами домена, для нужды с несколькими реализациями
([glossary.md:304-310](../../../docs/knowledge/glossary.md#L304-L310)); таких файлов сегодня нет. В
**смысле Кокберна** порты — это листья, которые слой приложения оставляет открытыми, и их по-своему
подставляет каждый хост. Образец — `RawQueue`, один метод:

```ts
// packages/aws/queue/raw-queue.ts:102-107
export class RawQueue extends Context.Service<
  RawQueue,
  {
    readonly send: (queue: string, body: string) => Effect.Effect<void, QueueError>
  }
>()('@app-template/packages/aws/queue/RawQueue') {
```

Адаптеры — статики того же класса, по одному на хост
([raw-queue.ts:122-169](../../../packages/aws/queue/raw-queue.ts#L122-L169)): `layerSqs(queueUrls)`
над клиентом SQS по URL, `layerSqsConfig(AppEnv.QUEUE_URLS)` для процесса,
`layerSqsBinding(AppMessageQueues)`
над привязкой Alchemy `SQS.SendMessage` для Lambda; в тестах — `recordMessages`.

<a id="fig-20-2"></a>
![RawQueue как порт](figures/01-rawqueue-port.svg)
*Рис. 20.2 — `RawQueue`: один метод, адаптер на каждый хост и фейк для тестов.*

А `ChatAssistant` порта **не** имеет: один класс со своим слоем
([chat-assistant.llm.ts:187](../../../application/chat/infrastructure/chat-assistant.llm.ts#L187)).
Правило, которое держит порты редкими: «no port in front of one implementation … a port comes with
the second implementation»
([services.md:28-33](../../../.claude/rules/effect/services.md#L28-L33)). Тестовый двойник порта не
оправдывает: тест подставляет слой того же класса (`recordChatAssistant()`). У `RawQueue` порт
окупается, потому что вторая реализация настоящая: процесс и Lambda.

<a id="fig-20-3"></a>
![Правило редких портов](figures/01-port-rule-b-ours.svg)
*Рис. 20.3 — Один класс `ChatAssistant`, слой для работы и слой для теста; порт появится со вторым
поставщиком.*

Статус: **применён (на границе)**.

Подробнее: [старая книга, «Ports: two meanings»][pb-L216] и
[«The rule that keeps ports few»][pb-L300];
[layering.md › port-speaks-the-domain](../../../.claude/rules/design/layering.md#L23-L27) — порт
говорит словами домена, не клиента.

### 20.2 Composition Root — корень композиции: одно приложение, два хоста

<a id="p-composition-root"></a>

#### Определение

**Корень композиции** (Composition Root) — одно место рядом с точкой входа, где собирается граф
зависимостей; код ниже только объявляет, что ему нужно, и не строит свои зависимости сам. Зачем:
смена хоста (процесс → Lambda) трогает один файл, а не каждый сервис, и состав приложения виден в
одном месте. Цена у нас: два корня на приложение, которые надо держать в согласии.

#### Из источника

> A Composition Root is a (preferably) unique location in an application where modules are composed
> together.

— [Mark Seemann › Composition Root](https://blog.ploeh.dk/2011/07/28/CompositionRoot/).

#### У нас

У каждого приложения три уровня: общий слой и два корня, по корню на хост.

```ts
// apps/api/api.layer.ts:59-62 — на любом хосте; оставляет открытыми листья хоста
  static readonly layer = ApiRoutes.pipe(
    Layer.provide(ApiServices),
    Layer.provide(Layer.effect(References.MinimumLogLevel, logLevel)),
  )

// apps/api/api.layer.ts:71-78 — процесс: листья из настроек, которые пишет стек
  static readonly layerProcess = ApiApp.layer.pipe(
    Layer.provide([
      RawQueue.layerSqsConfig(AppEnv.QUEUE_URLS),
      DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL),
      Layer.succeed(SecureCookie, false),
    ]),
    Layer.provide(RawQueue.layerSqsClient),
  )

// runtime/apps/api.app.ts:29-36 — Lambda: те же листья через привязки Alchemy
const ApiAppLambda = ApiApp.layer.pipe(
  Layer.provide([
    RawQueue.layerSqsBinding(AppMessageQueues),
    DatabaseClient.layerClientFromAurora(Database),
    Http.Platform,
    SecureCookieByStage,
  ]),
)
```

У worker то же: `WorkerApp.layer`, `layerProcess` и `pollProcess`
([worker.layer.ts:46-66](../../../apps/worker/worker.layer.ts#L46-L66)), корень Lambda
`WorkerAppLambda` ([worker.app.ts:17-19](../../../runtime/apps/worker.app.ts#L17-L19)). Листья по
хостам ([architecture.md:239-245](../../../docs/knowledge/architecture.md#L239-L245)):

| Лист | Процесс | Lambda |
|---|---|---|
| отправка в очереди (api) | `RawQueue.layerSqsConfig(AppEnv.QUEUE_URLS)` | `RawQueue.layerSqsBinding(AppMessageQueues)` |
| клиент базы | `DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL)` | `DatabaseClient.layerClientFromAurora(Database)` |
| приём из очередей (worker) | `MessageQueue.poll(…)`, все очереди | `MessageQueue.subscriber(…)`, Lambda на очередь |
| HTTP-сервер (api) | `BunHttpServer.layerConfig(…)` | Function URL, `Http.Platform` |

Третий корень — стек `runtime/app.stack.ts`: он объявляет ресурсы один раз и выбирает, как
запускать приложения (гл. 11). Тип `Layer` держит корень честным: слой с непредоставленным листом не
скомпилируется. Но что оба хоста подставляют **одно и то же**, компилятор не проверяет: расхождение
видно только при запуске на том хосте, поэтому таблица выше записана в документации. Статус:
**применён**.

Подробнее: [decisions.md › Clients from the
context](../../../docs/knowledge/decisions.md#L1367-L1426);
[старая книга, гл. 2][pb-L341]; [«A layer per stage
kind»][pb-L4810]
— слой на вид стадии вместо таблиц `*ByKind` (**не применяем**);
[«A "host" Abstract Factory»][pb-L4891] (**не применяем**).

### 20.3 Модель как слой-плагин

<a id="p-model-as-plugin"></a>

#### Если бы

Сегодня `ChatAssistant` сам строит модели Anthropic, настройки рядом с промптами:

```ts
// application/chat/infrastructure/chat-assistant.llm.ts:116-124
  make: Effect.fnUntraced(function* (models: ChatAssistantModels) {
    const replyModel = yield* AnthropicLanguageModel.make({
      model: models.replyModel,
      config: {
        system: ChatAssistantPrompt.reply,
        max_tokens: 16_000,
        cache_control: { type: 'ephemeral' },
      },
    })
```

С изменением ассистент берёт общий `LanguageModel` из Effect, а поставщика выбирает корень worker
(набросок, не компилировался; `AnthropicLanguageModel.layer` есть в
[AnthropicLanguageModel.ts:843](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/ai/anthropic/src/AnthropicLanguageModel.ts#L843)):

```ts
// chat-assistant.llm.ts (набросок): слой на каждый выход вместо имён моделей
interface ChatAssistantModels {
  readonly reply: Layer.Layer<LanguageModel.LanguageModel>
  readonly summary: Layer.Layer<LanguageModel.LanguageModel>
  readonly title: Layer.Layer<LanguageModel.LanguageModel>
}
// apps/worker/worker.layer.ts (набросок): корень выбирает поставщика
ChatAssistant.layer({
  reply: AnthropicLanguageModel.layer({ model: 'claude-sonnet-5-5', config: { /* … */ } }),
  // summary, title …
})
```

Второй поставщик — Bedrock: пакет `@effect/ai-amazon-bedrock` версии 4.2.0 есть в вендоренном
репозитории Effect (`repos/effect/packages/ai/amazon-bedrock/package.json`), но не установлен.
Выигрыш: смена поставщика или запасной поставщик — правка в корне, без правки ассистента. Цена: ещё
один слой, а настройки Anthropic (`system`, `max_tokens`, `cache_control`) и промпты уходят в
корень,
хотя сегодня они намеренно живут в ассистенте. Статус: **можно**. Сигнал: второй поставщик,
внутренний шлюз или сравнение моделей.

Подробнее: [старая книга, «The model as a plugin layer»][pb-L6885];
[«`ChatAssistant` over a `LanguageModel` layer»][pb-L4587].

### 20.4 Обернуть или собрать

<a id="p-wrap-or-compose"></a>

#### Определение

Ваше правило от 19 ноября: «Composition is a key!! … We wrap or compose. Change internal service
only when this is change align with single responsibility». Каждый блок (сервис, правило модели,
util, use case) держит одну цель; изменение правит блок только для исправления или расширения этой
цели. Иначе это новый блок: **обёртка** (тот же интерфейс плюс одна обязанность для всех, кто
получает сервис) или **композиция** (новое имя поверх старых для тех, кому оно нужно)
([decisions.md:555-676](../../../docs/knowledge/decisions.md#L555-L676)). Цена: больше блоков,
файлов и слоёв.

Куда идёт изменение — четыре вопроса по порядку, первое «да» решает
([composition.md › Where a change
goes](../../../.claude/rules/design/composition.md#where-a-change-goes)):

1. исправление или своя цель блока расширена → править блок;
2. это должны получить все, кто получает сервис, за тем же интерфейсом (`guard`, аудит, повтор)
   → обернуть;
3. возможность нужна только части вызывающих → собрать новый блок над старыми;
4. порядок вызовов над моделями модуля → `<Verb><Model>Service`; над модулями → use case.

#### Из источника

Обёртка с тем же интерфейсом — **Decorator** из GoF
([refactoring.guru › Декоратор](https://refactoring.guru/ru/design-patterns/decorator)). Новый
сервис над старыми — композиция, «Favor object composition over class inheritance» (Gamma et al.,
1994, цитата по [decisions.md:617](../../../docs/knowledge/decisions.md#L617)).

#### У нас

Композиция: `AskChatService` собран над сервисами трёх моделей.

```ts
// application/chat/services/ask-chat.service.ts:45-50
  make: Effect.gen(function* () {
    const chats = yield* ChatService
    const messages = yield* MessageService
    const runs = yield* RunService
    const transaction = yield* Transaction
    const queue = yield* ChatMessageQueue
```

Use case над сервисами — `AskChatUseCase`
([ask-chat.use-case.ts:24-27](../../../application/use-cases/chat/ask-chat.use-case.ts#L24-L27)).
Обёртка эффекта — функция, которую ставят в хвост `Effect.fn`: `transaction.run` оборачивает запись
ответа в транзакцию
([reply-chat.service.ts:109](../../../application/chat/services/reply-chat.service.ts#L109)),
`runAsRequestRoot` — обработчик api
([api.app.ts:48-58](../../../runtime/apps/api.app.ts#L48-L58)). Статус Decorator: **применён**
(обёртки эффектов); обёртка сервиса (`layer<Variant>`) — правило, пока не использованное. Первое её
применение — в главе 21.1.

### Запомнить

- Порт в глоссарии — контракт домена для нужды с несколькими реализациями; в смысле Кокберна —
  лист, который слой приложения оставляет хосту.
- Порт появляется со второй реализацией; тестовый двойник — слой того же класса, а не повод для
  порта.
- У приложения один `layer` на все хосты и по корню на хост: `layerProcess` в `apps/`, корень Lambda
  в `runtime/apps/`.
- Компилятор проверяет, что корень подставил каждый лист, но не что оба корня подставили одно и то
  же.
- Новая цель — новый блок: обёртка для всех, кто получает сервис, композиция для части вызывающих.

### Применить

25 минут, в worktree `book-ch20-roots`. Файлы: `apps/api/api.layer.ts`, `runtime/apps/api.app.ts`.

1. Представьте новую ведомую зависимость api, `RateLimiter` (ограничение запросов пользователя): в
   процессе и тестах — в памяти, на Lambda — над DynamoDB. Кода не пишите.
2. Решите по нашему правилу: нужен ли порт в смысле глоссария, и где живёт класс.
3. Запишите, куда идёт слой каждого адаптера и какой корень его подставляет, как `diff` трёх корней.
4. Сравните с ответом ниже и удалите worktree: `make worktree-remove DIR=<путь>`, затем
   `git branch -D wt/book-ch20-roots`.

<details>
<summary>Ответ</summary>

Порта в смысле глоссария не нужно: лимит — забота транспорта api, а не правило домена, и у него
одна цель. Это клиент с двумя настоящими реализациями по хостам, как `RawQueue`: один класс
`RateLimiter` (`Context.Service`) со статиками `layerMemory` и `layerDynamoBinding(<ресурс>)`;
класс — в пакете (`packages/aws/…`, предлагаю), ресурс таблицы — в `runtime/resources/`.

```diff
 // apps/api/api.layer.ts — layer оставляет RateLimiter открытым, как RawQueue
 static readonly layerProcess = ApiApp.layer.pipe(
   Layer.provide([
     RawQueue.layerSqsConfig(AppEnv.QUEUE_URLS),
+    RateLimiter.layerMemory,
 // runtime/apps/api.app.ts
 const ApiAppLambda = ApiApp.layer.pipe(
   Layer.provide([
     RawQueue.layerSqsBinding(AppMessageQueues),
+    RateLimiter.layerDynamoBinding(RateLimits),
```

Набросок, не компилировался. Тест подставляет `RateLimiter.layerMemory` или `Layer.mock`.

</details>

### Проверить себя

1. Почему у `RawQueue` есть порт, а у `ChatAssistant` нет?
2. Что оставляет открытым `ApiApp.layer` и кто заполняет это на Lambda?
3. Новая цель для `ChatService`: править его или собрать поверх? По какому тесту?

<details>
<summary>Ответы</summary>

1. У `RawQueue` две настоящие реализации (процесс и Lambda); у ассистента одна, а тест подставляет
   слой того же класса (20.1).
2. `RawQueue`, клиент базы, HTTP-платформу и `SecureCookie`; на Lambda их подставляет `ApiAppLambda`
   в `runtime/apps/api.app.ts` через привязки Alchemy (20.2).
3. Собрать поверх, если это не исправление и не расширение его цели; если все, кто получает
   сервис, должны получить новое за тем же интерфейсом — обернуть (20.4).

</details>

[pb-L216]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L216
[pb-L300]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L300
[pb-L341]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L341
[pb-L4587]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4587
[pb-L4810]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4810
[pb-L4891]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4891
[pb-L6885]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6885
