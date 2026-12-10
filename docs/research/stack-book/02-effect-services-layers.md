## Глава 2. Сервисы, `Layer`, `Context` и `Config`: откуда эффект берёт то, что ему нужно

### Зачем эта глава

После неё Вы назовёте для каждого сервиса в `R` слой, который его даёт, и скажете, как настройка
доходит до кода через `Config`. Глава отвечает на Ваше «I don't understand what is complexity of
config?? … We run it in run time gets envs, or what?» (09.12): ответ в 2.4. В конце — четыре
паттерна доклада Effect Miami о сервисах, каждый с нашим кодом.

<a id="fig-2-1"></a>
![Дыры R, слои и край, строящий граф](figures/n02-requirements-graph.svg)
*Рис. 2.1 — `R` — дыры эффекта; слои закрывают их, а край строит весь граф один раз.*

<a id="c-context-service"></a>
### 2.1 Требования и `Context.Service`

#### Определение

`Context.Service` — типизированный ключ вместе с формой сервиса: класс `X` говорит «мне нужен
сервис с такими методами» и не называет реализацию. **Зачем:** код просит возможность, а не
экземпляр, поэтому тест и хост подставляют каждый свою. **Как:** `yield* X` внутри генератора
достаёт сервис из контекста, и `X` попадает в `R` эффекта. `R` — список дыр, которые должен
закрыть кто-то снаружи; `Effect.runPromise` принимает только эффект, у которого `R` пуст
([Effect.ts:9853-9856](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Effect.ts#L9853-L9856)).

```ts
class Prices extends Context.Service<Prices, {
  readonly of: (sku: string) => Effect.Effect<number>
}>()('shop/Prices') {}

const total = Effect.gen(function* () {
  const prices = yield* Prices // дыра: R = Prices
  return (yield* prices.of('a')) * 2
}) // Effect<number, never, Prices>

Effect.runPromise(total) // ошибка tsc: Prices не предоставлен
Effect.runPromise(
  total.pipe(Effect.provideService(Prices, { of: () => Effect.succeed(21) })),
) // 42
```
*Набросок, не компилировался.*

**Цена.** Каждый сервис — класс и слой. Забытый `provide` — ошибка типа, а не падение в работе; в
этом и выигрыш.

#### Из источника

«Pass in the service class name as the first type parameter, and the service interface as the
second type parameter»
([01_service.ts:11-12](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/01_service.ts#L11-L12)).

#### У нас

```ts
// application/chat/services/ask-chat.service.ts:29-31, 44-50 (методы пропущены)
export class AskChatService extends Context.Service<
  AskChatService,
  {
// …
>()('@app-template/application/chat/services/AskChatService', {
  make: Effect.gen(function* () {
    const chats = yield* ChatService
    const messages = yield* MessageService
    const runs = yield* RunService
    const transaction = yield* Transaction
    const queue = yield* ChatMessageQueue
```

`make` — описание; его `R` — пять сервисов, которые он `yield*`. Разбор — в гл. 12 (Effect у нас).

Подробнее: [01_service.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/01_service.ts)
— `X.of` и `X['Service']`;
[migration/services.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/services.md)
— что заменило `Context.Tag`; [`services.md`](../../../.claude/rules/effect/services.md) — наши
правила.

<a id="c-context-reference"></a>
### 2.2 `Context.Reference` — сервис со значением по умолчанию

#### Определение

`Context.Reference` — ключ сервиса со значением по умолчанию: `yield*` отдаёт то, что
предоставили, а если ничего — значение по умолчанию. Поэтому в `R` он не попадает. **Зачем:**
константа, которую читают несколько сервисов, а тест меняет. **Цена:** забытая подмена молча берёт
значение по умолчанию, tsc не предупредит.

#### У нас

```ts
// application/chat/services/chat-context-tokens-limit.ts:7-10
export const ChatContextTokensLimit = Context.Reference<number>(
  '@app-template/application/chat/services/ChatContextTokensLimit',
  { defaultValue: () => 1_000_000 },
)
```

Тест подменяет его: `Layer.succeed(ChatContextTokensLimit, chatContextTokensLimit)`
([chat.test-layer.ts:77](../../../application/chat/__tests__/testing/chat.test-layer.ts#L77)).

Подробнее: [10_reference.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/10_reference.ts)
— флаг функции как `Reference`.

<a id="c-layer"></a>
### 2.3 `Layer`: построить, предоставить, собрать

#### Определение

`Layer<Out, E, In>` — описание того, как построить сервисы `Out` из сервисов `In`; при сборке
возможна ошибка `E`. Как и эффект, слой ничего не делает, пока его не построят.

- `Layer.effect(X, make)` — слой из эффекта `make`; `Layer.succeed(X, value)` — из готового
  значения.
- `b.pipe(Layer.provide(a))` — выходы `a` закрывают входы `b`; наружу видны только выходы `b`.
  `Layer.provideMerge` — то же, но выходы `a` тоже видны.
- `Layer.mergeAll(a, b)` ставит слои рядом: выходы и входы складываются.

```ts
const PricesLive = Layer.succeed(Prices, { of: () => Effect.succeed(21) }) // Layer<Prices>
const CartLive = Layer.effect(Cart, Effect.gen(function* () {
  const prices = yield* Prices
  return { total: (sku: string) => prices.of(sku) }
})) // Layer<Cart, never, Prices>: дыра Prices
const AppLive = CartLive.pipe(Layer.provide(PricesLive)) // Layer<Cart>: дыр нет

Effect.runPromise(program.pipe(Effect.provide(AppLive))) // program просит Cart
```
*Набросок, не компилировался; `Prices` из 2.1, `Cart` объявлен так же.*

**Один раз на граф.** Один и тот же объект слоя в одном графе строится один раз: его запоминает
`MemoMap`, «to memoize layer construction and ensure sharing of layers»
([Layer.ts:194-195](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Layer.ts#L194-L195)).
Поэтому `DatabaseClient`, который `yield*` каждый из четырёх репозиториев (чатов, сообщений, Run и
пользователей), — один клиент и один пул на граф.
Граф строит край, один раз: `Layer.launch` в процессе
([api.main.ts:16-20](../../../apps/api/api.main.ts#L16-L20)) или хост Lambda (гл. 3, Alchemy).

#### Из источника

«Use Layer.provide to compose the UserRepository layer with the SqlClient layer, exposing only the
UserRepository service»
([20_layer-composition.ts:53-54](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/20_layer-composition.ts#L53-L54)).

#### У нас

У сервиса два статических слоя: `layerNoDeps` с открытыми зависимостями и `layer` над ним:

```ts
// application/chat/services/ask-chat.service.ts:111-115
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatService.layer, MessageService.layer, RunService.layer, Transaction.layer]),
  )
```

Граф api собирает сервисы и оставляет открытыми листья, которые у каждого хоста свои:

```ts
// apps/api/api.layer.ts:39-49
export const ApiServices = Layer.mergeAll(
  AskChatUseCase.layer,
  AskChatService.layer,
  ChatService.layer,
  MessageService.layer,
  RunService.layer,
  IdentityService.layer,
).pipe(
  Layer.provide([BunCrypto.layer, ChatMessageQueue.layer]),
  Layer.provide(DatabaseClient.layer),
)
```

`ChatService.layer` здесь встречается дважды (сам и внутри `AskChatService.layer`), но строится
один раз. Открытые листья — `RawQueue` и клиент базы — закрывает процесс в `ApiApp.layerProcess`
([api.layer.ts:71-78](../../../apps/api/api.layer.ts#L71-L78)) и Lambda в своём входе; разбор — в
гл. 20 (порты и корни композиции).

**Цена.** Тип графа длинный, а незакрытый лист проявляется ошибкой типа на краю (`Layer.launch`),
далеко от сервиса, который его просит.

<a id="fig-2-2"></a>
![ApiApp.layer и слои, которые даёт ему хост](figures/14-layer-plugin.svg)
*Рис. 2.2 — `ApiApp.layer` оставляет листья открытыми; корень хоста даёт слой на каждый.*

Подробнее: [20_layer-composition.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/20_layer-composition.ts)
— `provide` против `provideMerge`;
[20_layer-unwrap.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/20_layer-unwrap.ts)
— слой, выбранный по настройке;
[migration/layer-memoization.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/layer-memoization.md)
— когда два `provide` строят слой дважды;
[20_layer-launch.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/06_running/20_layer-launch.ts);
[`layers.md`](../../../.claude/rules/effect/layers.md) — наше правило `layerNoDeps` и `layer`.

<a id="c-config"></a>
### 2.4 `Config` и `ConfigProvider`

#### Определение

`Config<A>` — описание чтения настройки: какой ключ и как его декодировать. `Config.String('KEY')`,
`Config.Port('PORT')`, `Config.Redacted('KEY')` (значение в обёртке `Redacted`, в логах его не
видно). `Config` — тоже эффект: ключ читается, когда выполняется эффект или строится слой, который
его `yield*`. Читает он из текущего `ConfigProvider`, а тот сам — `Context.Reference` со значением
по умолчанию `fromEnv()`, то есть из переменных окружения
([ConfigProvider.ts:351-354](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/ConfigProvider.ts#L351-L354)).
Тест подменяет источник слоем:

```ts
const port = Config.Port('PORT') // описание: ничего не прочитано
const program = Effect.gen(function* () {
  return yield* port // читается здесь, при запуске
})

Effect.runPromise(program) // из process.env.PORT
Effect.runPromise(
  program.pipe(
    Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ PORT: '3000' }))),
  ),
) // 3000
```
*Набросок, не компилировался.*

**Ответ на Ваш вопрос.** Да, в работе `Config` просто читает переменные окружения; само чтение не
сложно. Сложность в том, **когда и где** оно происходит, потому что один и тот же код запускается в
трёх местах:

- **Процесс** читает при старте, когда `Layer.launch` строит `ApiApp.layerProcess`: тот читает
  `AppEnv.DATABASE_URL` ([api.layer.ts:74](../../../apps/api/api.layer.ts#L74)) из файла, который
  пишет стек ([app-env.ts:3-11](../../../kernel/config/app-env.ts#L3-L11)).
- **Lambda** читает при init, но Alchemy выполняет Construction (гл. 3.3) и при плане, на машине
  того, кто деплоит, и привязывает к Lambda каждый прочитанный `Config`: «Any `Config` value
  that is evaluated with `yield*` in the Construction phase … is automatically bound to its
  environment at deploy time» ([Alchemy: Secrets & Config](https://alchemy.run/environments/secrets/)).
  Наш код говорит то же о `LOG_LEVEL`
  ([config.ts:14-18](../../../kernel/config/config.ts#L14-L18)).
- **Стек** читает при плане (гл. 3, Alchemy).

Если бы Construction Lambda прочитал `DATABASE_URL`, Lambda получила бы адрес базы с машины деплоя.
Поэтому Lambda строится над `ApiApp.layer`, а не над `layerProcess`, и получает базу через привязку
(binding) Alchemy ([api.app.ts:23-36](../../../runtime/apps/api.app.ts#L23-L36); гл. 3).

**Ваше решение от 05.12:** `Config` — только для того, чего стек знать не может. Так читается ключ
Anthropic ([config.ts:20](../../../kernel/config/config.ts#L20)), при сборке клиента
([llm.client.ts:24-35](../../../kernel/llm/llm.client.ts#L24-L35)); значения стека приходят
привязкой в Lambda или через `AppEnv` в процессе. Выигрыш: ни одно значение стека не будет случайно
прочитано при плане. Цена: процесс и Lambda получают базу двумя разными путями.

Подробнее: [Config.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Config.ts)
и [ConfigProvider.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/ConfigProvider.ts)
— описания модулей, `fromEnv`, `fromDotEnv`, `layerAdd`; старая книга, гл. 17
([Shared configuration][pb-L3333]) — ключи `AppEnvKey` с двух сторон.

<a id="p-service-factories"></a>
### 2.5 Service factories — фабрика сервисов

Паттерны 2.5–2.8 взяты из доклада Harry Solovay
[«Advanced Effect Design Patterns»](https://youtu.be/_tSGby_q890) (Effect Miami #3). Фабрика
сервисов — каррированная функция над `Context.Service`, которая прикрепляет к ключу схему и слой;
каждый член семейства объявляется одной строкой, а вызывающий видит обычный класс.

Каррированная функция берёт аргументы по частям: `<Self>() => (id, schema) => …` сначала получает
только тип `Self`, а возвращает функцию, которая получает остальное. Так нужно, потому что
TypeScript не даёт задать один параметр типа явно и вывести остальные: `Self` пишут руками, `Id` и
`Item` выводятся из аргументов.

**Зачем:** у семейства сервисов одна форма, например по классу на сообщение очереди. Без фабрики
каждый член повторяет ключ, схему и слой, и копии расходятся; с фабрикой форма записана один раз, и
новый член — одна строка. **Цена:** тип фабрики сложен, а ошибка `tsc` в нём длинная и указывает
внутрь фабрики. У `QueueMessage` есть и обход ограничения TypeScript: класс с обобщённым типом
экземпляра нельзя наследовать (TS2509), поэтому `queue` ставится статическим полем
([queue-message.ts:39-40](../../../packages/aws/queue/queue-message.ts#L39-L40)).

#### Из источника

```ts
export const Service =
  <Self>() =>
  <Id extends string, Item extends S.Top>(id: Id, schema: Item) => {
    const tag = Context.Service<Self, PubSub.PubSub<Item["Type"]>>()(id)
    const layer = Layer.effect(tag, PubSub.unbounded<Item["Type"]>())
    return Object.assign(tag, { schema, layer })
  }
```
[slides.md:106-112](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L106-L112),
[0:00](https://youtu.be/_tSGby_q890?t=0).

#### У нас

`QueueMessage` ([queue-message.ts:29-45](../../../packages/aws/queue/queue-message.ts#L29-L45)) и
`MessageQueue.of`
([chat-queue.messages.ts:46](../../../application/chat/infrastructure/chat-queue.messages.ts#L46)),
`ChatAssistant.layer(models)`
([chat-assistant.llm.ts:187](../../../application/chat/infrastructure/chat-assistant.llm.ts#L187)).
**Применён.** Разбор — в гл. 10 (обмен сообщениями) и гл. 12.

<a id="p-layer-plugin"></a>
### 2.6 The Layer is the plugin — слой как подключаемый модуль

Библиотека просит у пользователя слой обобщённого сервиса (у Effect — `LanguageModel`) и никогда не
называет поставщика; какой подключить, решает пользователь.

**Зачем:** код не привязан к поставщику, и замена поставщика — другой слой, а не правка кода.
**Как:** код зависит от `Context.Service` с формой сервиса (2.1), а настройка приложения передаёт
`Layer`, который эту форму заполняет (2.3). **Цена:** что именно выполняется, видно только на краю,
где собирают граф; общий интерфейс даёт лишь то, что умеют все поставщики, а особенность одного
приходится выносить отдельно.

#### Из источника

```ts
export default {
  layerLanguageModel: OpenRouterLanguageModel.layer({
    model: "anthropic/claude-sonnet-5.5",
  }).pipe(
    Layer.provide(OpenRouterClient.layerConfig({
      apiKey: Config.Redacted("OPENROUTER_API_KEY"),
    })),
  ),
} satisfies XConfig
```
[slides.md:296-306](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L296-L306),
[3:57](https://youtu.be/_tSGby_q890?t=237).

#### У нас

`ApiApp.layer` оставляет открытыми `RawQueue` и клиент базы, каждый хост даёт свои (рис. 2.2;
гл. 20). Тесты подставляют `Transaction.layerTest` вместо `Transaction.layer`
([db-transaction.ts:19-32](../../../packages/db/db-transaction.ts#L19-L32)): без базы, без
транзакции. `Layer.mock(UserRepository, users)` даёт репозиторий только с методами, которые нужны
кейсу; вызов остального завершает тест дефектом
([identity.test-layer.ts:9-13](../../../application/identity/__tests__/testing/identity.test-layer.ts#L9-L13)).
**Частично (листья хоста; не модель).** Модель как подключаемый слой — **можно** (гл. 12).

<a id="p-carrying-context"></a>
### 2.7 Carrying context — перенос контекста

Функция, которую сохранили и вызовут позже, выполнится с контекстом того, кто её вызвал. Чтобы она
работала со своими сервисами, контекст захватывают там, где функцию регистрируют, и снова
предоставляют там, где она выполняется.

**Зачем:** иначе сервисы, нужные функции, попадают в `R` того, кто её вызовет, а он о них не знает и
дать их не может. **Как:** `Effect.context<R>()` отдаёт текущий контекст как значение, а
`Effect.provideContext` закрывает им `R` функции. **Цена:** контекст снят в момент регистрации:
сервис, подменённый позже, функция не увидит; а то, что живёт дольше одного вызова (сервисы
воркера), живёт столько, сколько захвативший их код.

#### Из источника

```ts
const hooks = yield* Hooks
const context = yield* Effect.context<R>()
const fWithContext = flow(f, Effect.provideContext(context))
hooks.set(name, fWithContext)
```
[slides.md:828-831](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L828-L831),
[15:50](https://youtu.be/_tSGby_q890?t=950).

#### У нас

Lambda воркера строит сервисы один раз, при init (`Layer.build(layer)`), и даёт их потребителю на
каждом вызове: `consume(event).pipe(Effect.provideContext(services))`
([message-queue.ts:262-266](../../../packages/aws/queue/message-queue.ts#L262-L266)). **Применён.**

<a id="fig-2-3"></a>
![Init строит сервисы; каждый вызов получает их](figures/15-carrying-context.svg)
*Рис. 2.3 — Перенос контекста в Lambda воркера: построено при init, дано каждому вызову.*

Подробнее: старая книга, гл. 15 ([Carrying context][pb-L2817]) — полный код
доклада и почему не захватывается `Scope`.

<a id="p-shared-configuration"></a>
### 2.8 Shared configuration — общая конфигурация

Несколько сервисов читают общие настройки (стадию, регион, уровень логов), и каждый добавляет свои
ключи. Общие настройки — отдельный сервис (`SharedEnv`); сервис настроек конкретного сервиса
`yield*` его и сливает со своими `Config`.

**Зачем:** общие ключи читаются и проверяются в одном месте, а каждый сервис видит только свои и
общие. **Цена:** ещё по сервису на набор настроек; и чтение идёт при построении слоя, так что в
Lambda Alchemy оно случится ещё при плане (2.4).

#### Из источника

```ts
export class ServiceAEnv extends Context.Service<ServiceAEnv>()("service-a/Env", {
  make: Effect.gen(function* () {
    const shared = yield* SharedEnv
    return yield* Config.all({
      STRIPE_API_KEY: Config.Redacted("STRIPE_API_KEY"),
    }).pipe(Effect.map(Struct.assign(shared)))
  }),
}) {}
```
[slides.md:1461-1468](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1#L1461-L1468),
[29:32](https://youtu.be/_tSGby_q890?t=1772).

#### У нас

Ключи типизированы (`'DATABASE_URL' satisfies AppEnvKey`,
[app-env.ts:12-30](../../../kernel/config/app-env.ts#L12-L30)) и читаются там, где нужны;
config hook Alchemy привязывает к Lambda то, что прочитал её Construction (2.4), так что деплой и
выполнение сходятся. **Частично (типизированные ключи, config hook).** Сервис окружения — **не
применяем**: при плане он прочитал бы `DATABASE_URL` с машины деплоя (2.4;
[старая книга][pb-L4862]). `GitHub.Secrets` — **можно**, когда деплой переедет в
CI ([старая книга][pb-L4629]).

Подробнее: старая книга, гл. 14 ([Services and layers][pb-L2414]) — код доклада
целиком; там же отложенные паттерны о метаданных и регистрации слоёв.

### Запомнить

- `R` — список сервисов, которых эффекту не хватает; пока он не пуст, эффект не запустить, и это
  проверяет tsc.
- `Context.Service` — ключ с формой сервиса; `Context.Reference` — такой же ключ со значением по
  умолчанию, поэтому его нет в `R`.
- `Layer.provide` закрывает входы одного слоя выходами другого; один объект слоя строится один раз
  на граф, поэтому пул базы один.
- `Config` — описание чтения; оно происходит, когда строится слой, а у Lambda это случается ещё при
  плане, поэтому значения стека приходят привязкой.

### Применить

Файлы: `application/chat/services/chat-context-tokens-limit.ts`,
`application/chat/__tests__/services/reply-chat.service.test.ts`. Около 15 минут.

1. Создайте временный worktree `book-ch02-layers` и работайте в нём.
2. Найдите тесты, которые подменяют лимит: `grep -n chatContextTokensLimit` по папке
   `application/chat/__tests__/`.
3. В кейсе «reply whose prompt and text pass 0.8 of the assistant's tokens limit compacts the
   context…» (`:411-447`) замените `chatContextTokensLimit: 150` в строке 442 на `1000`.
   Предскажите, что изменится.
4. Запустите `make test-unit`.
5. Ответьте: почему лимит — `Reference`, а не `Config`? Удалите worktree.

<details><summary>Ответы</summary>

Шаг 3–4: ожидаемо падает этот кейс. 135 токенов больше 0,8 × 150 = 120, но меньше 0,8 × 1000 = 800
([chat-context-policy.ts:2-8](../../../application/chat/domain/chat-context-policy.ts#L2-L8)),
поэтому контекст не сжимается и проверка записи сжатого контекста не проходит.

Шаг 5: это константа кода, а не настройка развёртывания или секрет; тест её подменяет (2.2, 2.4).
</details>

### Проверить себя

1. Два сервиса оба `yield*` `DatabaseClient`; сколько пулов строит один граф?
2. Когда читается `AppEnv.DATABASE_URL` в процессе и когда в Lambda?
3. Что паттерн «The Layer is the plugin» даёт нашим тестам?

<details><summary>Ответы</summary>

1. Один: `DatabaseClient.layer` в графе строится один раз (2.3). У Lambda пул открывается на
   каждый вызов ([database.client.ts:30-31](../../../kernel/data/database.client.ts#L30-L31)), но
   клиент в графе всё равно один.
2. В процессе — при старте, когда строится `layerProcess`. Lambda его не читает: базу ей даёт
   привязка (2.4; гл. 3).
3. Сервис просит слой, а не реализацию, поэтому тест даёт свой: `Transaction.layerTest`,
   `Layer.mock` репозитория (2.6).
</details>

### Примечания

- Исход «Применить» (какой кейс падает при лимите 1000) выведен из кода, запуском не проверен.
- Наброски кода в главе не компилировались.

[pb-L2414]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L2414
[pb-L2817]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L2817
[pb-L3333]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L3333
[pb-L4629]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4629
[pb-L4862]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4862
