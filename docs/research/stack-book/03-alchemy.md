## Глава 3. Alchemy: стек, стадии, ресурсы и привязки; время плана и время выполнения

<a id="ch-03"></a>

### Зачем эта глава

Alchemy — инфраструктура как код на Effect: одна программа объявляет очереди, базу и Lambda и
содержит код этих Lambda. Поэтому в `runtime/apps/api.app.ts` строки, которые выполняются на Вашем
ноутбуке при деплое, стоят рядом со строками, которые выполняются в AWS на каждый запрос. Глава
отвечает на Ваш вопрос от 12-03: «I still don't understand. first, why we provide queues in
api.host.ts?» (теперь `api.app.ts`). После неё Вы скажете про любую строку, где она выполняется: при
плане, при холодном старте Lambda или на каждый вызов.

<a id="fig-3-1"></a>
![План в CLI и Lambda в AWS: что переходит](figures/n03-plan-vs-run.svg)
*Рис. 3.1 — Где кончается стек и начинается Lambda: через границу переходят бандл, переменные
окружения и IAM-политика, а не объекты.*

### 3.1 Stack, Resource, Provider, State — стек, ресурс, провайдер, состояние

<a id="c-alchemy-stack"></a>

#### Определение

**Стек** (Stack) — это Effect, который файл отдаёт как `export default`: он объявляет ресурсы и
возвращает выходные значения (outputs), например URL api. **Ресурс** (Resource) — облачная вещь с
жизненным циклом: её создают, обновляют, заменяют и удаляют (очередь SQS, кластер Aurora, Lambda).
Объявить ресурс не значит создать: `yield*` ресурса только регистрирует его в стеке и возвращает
ссылки на будущие значения (`Output`), например `queue.queueUrl`
([Alchemy: Resources](https://alchemy.run/infrastructure-as-code/resource/)). Создаёт его
**провайдер** (Provider) — слой Effect на одно облако, у которого для каждого типа ресурса есть
`reconcile` (привести облако к объявленному) и `delete`. **Состояние** (State) — запись о том, что
уже создано: тип, входные свойства и выходные значения каждого ресурса. По ней следующий запуск
строит **план** — разницу между кодом и записью: создать (`+`), обновить (`~`), заменить (`±`),
удалить (`-`), ничего (`•`)
([Alchemy: Resource Lifecycle](https://alchemy.run/infrastructure-as-code/resource-lifecycle/)).

Зачем: инфраструктура — типизированный код на том же языке и с теми же `Layer`, что приложение.
Цена: состояние надо хранить (`.alchemy/` или облако) и не терять, иначе Alchemy не знает, что уже
создано; API — бета (2.0.0-beta.88), и её пробелы у нас закрыты помеченными обходами (гл. 11,
инфраструктура у нас).

#### Из источника

[Alchemy: Stacks](https://alchemy.run/infrastructure-as-code/stack/): "A **Stack** is the top-level
unit of deployment in Alchemy. It groups resources together, wires up providers, and tracks state
across deploys."

```typescript
export default Alchemy.Stack(
  "MyApp",
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    const bucket = yield* Cloudflare.R2.Bucket("Bucket");
    return { bucketName: bucket.bucketName };
  }),
);
```

#### У нас

Один стек, [`app.stack.ts:167-184`](../../../runtime/app.stack.ts#L167-L184): провайдеры AWS и
состояние по виду стадии — `AWS.state()` для деплоя, `Alchemy.localState()` для стадии дерева
([`:18-21`](../../../runtime/app.stack.ts#L18-L21)). Разбор — гл. 11, инфраструктура у нас.

Подробнее: [Providers](https://alchemy.run/infrastructure-as-code/provider/) — `reconcile` и
`diff`; [State Store](https://alchemy.run/state-store/) — где хранится состояние.

### 3.2 Stage — стадия

<a id="c-alchemy-stage"></a>

#### Определение

**Стадия** (stage) — изолированный экземпляр одного стека. У каждой стадии своё состояние и свои
физические имена ресурсов, поэтому деплой или удаление одной не трогает другую. Каждая команда
работает ровно с одной стадией: из `--stage`, иначе из `$ALCHEMY_STAGE`, иначе по умолчанию
`live_$USER` для `deploy` и `dev_$USER` для `dev`. Код читает имя стадии из контекста Effect.
Зачем: одна программа даёт песочницу каждому разработчику, стенд каждому PR и прод. Цена: стадии
копят ресурсы, которые надо удалять (`alchemy destroy --stage …`).

#### Из источника

[Alchemy: Stages](https://alchemy.run/environments/stages/): "Every deploy targets exactly one
stage, and resources from different stages never overlap."

```sh
$ alchemy deploy --stage live_sam    # -> myapp-live_sam-photos-a3f1
$ alchemy deploy --stage pr-147      # -> myapp-pr_147-photos-9b2c
```

#### У нас

Стадия дерева `<app name>_<tree name>` под `make app-start`, `prod` и `pr-<n>` под
`make app-deploy` ([`aws.md:13-16`](../../knowledge/aws.md#L13-L16)). Имя читает сервис `Stage` из
`alchemy/Stage`, а `CurrentStage.pick` выбирает по нему строку таблицы
([`current-stage.ts:12-17`](../../../runtime/common/current-stage.ts#L12-L17)); разбор — гл. 11,
инфраструктура у нас.

Подробнее: [Worktrees](https://alchemy.run/environments/worktrees/) — своя стадия на каждое дерево.

### 3.3 Construction и Runtime — два этапа одной программы

<a id="c-alchemy-phases"></a>

#### Определение

Программа Lambda в Alchemy — это **Effect, который возвращает Effect**. Внешний Effect — этап
**Construction** (построение): он объявляет, чем Lambda будет пользоваться, и строит клиентов.
Внутренний — этап **Runtime** (выполнение): обработчик, например `fetch`, который отвечает на один
запрос. Внешний выполняется дважды и в разных местах:

1. **При плане** — в процессе CLI на Вашем ноутбуке или в CI (`alchemy deploy`, `plan`, `dev`;
   `ALCHEMY_PHASE=plan`). Привязки здесь только записываются: «этой Lambda нужна отправка в очередь
   X». Из записей план делает IAM-политику и переменные окружения.
2. **При холодном старте** — внутри Lambda в AWS (`ALCHEMY_PHASE=runtime`), один раз на среду
   выполнения (гл. 4.1, Lambda). Те же строки возвращают живых клиентов.

Внутренний Effect выполняется только в развёрнутой Lambda, на каждый вызов, и никогда при плане.

Между планом и Lambda — граница двух процессов на двух машинах. Через неё переходят три вещи: бандл
(zip с кодом), переменные окружения и IAM-политика роли Lambda. Объект, слой (`Layer`), пул
соединений перейти не могут: это значения в памяти процесса CLI. Поэтому Lambda строит свои слои
сама, в своём Construction. Alchemy разворачивает ресурсы и бандлы, а не слои.

Где кончается стек: на строке `yield* ApiFunction` в стеке
([`app.stack.ts:136-138`](../../../runtime/app.stack.ts#L136-L138)) и на том, что Construction
записал при плане. Где начинается Lambda: AWS запускает бандл, загрузчик Alchemy берёт `export
default` файла `main` и выполняет Construction заново, уже в Lambda.

Зачем так: права, адрес и клиент описаны одним выражением и не расходятся; клиенты строятся раз на
среду, а не на запрос. Цена: каждая строка Construction должна работать в обоих местах: при плане не
ходить в сеть, а в Lambda не держать то, что надо закрывать, — среда может замёрзнуть и не
проснуться (гл. 4.1, Lambda).

#### Из источника

[Alchemy: Phases](https://alchemy.run/infrastructure-as-effects/phases/):

| Phase        | Code   | When it runs                          |
| ------------ | ------ | ------------------------------------- |
| Construction | outer  | At plantime **and** at cold start     |
| Runtime      | inner  | Only inside a deployed handler        |

[Alchemy: Lambda](https://alchemy.run/aws/compute/lambda/), раздел «Construction runs once per
environment»:

```typescript
Effect.gen(function* () {
  const putObject = yield* AWS.S3.PutObject(Files); // once per environment
  return {
    fetch: putObject({ Key: "hit", Body: "1" }).pipe(/* once per invocation */),
  };
});
```

#### У нас

`Lambda.Function` берёт имя, свойства (память, `timeout`, переменные: их план пишет в конфигурацию
Lambda, [`api.app.ts:71-81`](../../../runtime/apps/api.app.ts#L71-L81)) и программу
([`:82-86`](../../../runtime/apps/api.app.ts#L82-L86)). Её Construction строит слой `ApiAppLambda`
из привязок ([`:29-36`](../../../runtime/apps/api.app.ts#L29-L36)) и возвращает `fetch`; разбор —
гл. 11, инфраструктура у нас.

```typescript
  Effect.gen(function* () {
    const routes = yield* HttpRouter.toHttpEffect(ApiAppLambda)
    // The log line per response `HttpRouter.serve` adds by default, which a bare handler lacks.
    return { fetch: HttpMiddleware.logger(routes).pipe(runAsRequestRoot) }
  }),
```

**Ваш вопрос от 12-03: зачем очереди передаются в api Lambda?** Стек выполняется на Вашей машине, а
Lambda — в AWS, и ни один объект между ними не переходит, поэтому клиента SQS Lambda строит сама, в
Construction. А `RawQueue.layerSqsBinding(AppMessageQueues)` — привязка: при плане эта строка
сообщает Alchemy «эта Lambda шлёт в эти очереди» (отсюда правило IAM и URL в окружении), а при
холодном старте даёт клиента, который этот URL читает.

Подробнее:
[Runtime › Instance scope vs request scope](https://alchemy.run/infrastructure-as-effects/runtime/)
— что строить на среду, что на запрос;
[Phases](https://alchemy.run/infrastructure-as-effects/phases/) — `ALCHEMY_PHASE` и проверка
`__ALCHEMY_RUNTIME__`.

### 3.4 Binding — привязка

<a id="c-alchemy-binding"></a>

#### Определение

**Привязка** (Binding) — объявление «этот runtime пользуется этим ресурсом вот так», из которого
Alchemy делает три вещи сразу: право, настройку и клиента. Слово двузначное: в общем английском
binding — любая связь имени со значением (привязка переменной, binding к библиотеке); в книге
«привязка» — только в смысле Alchemy.

Зачем: без неё эти три вещи живут в трёх местах, и никто не сверяет их.

Как работает. При плане привязка добавляет в роль Lambda правило IAM на одно действие и один
ресурс (`sqs:SendMessage` на ARN очереди) — минимальные права (least privilege) получаются сами — и
пишет физическое имя или адрес ресурса в переменную окружения Lambda. В Lambda та же строка
возвращает клиента: функцию, которая подставляет адрес из окружения и возвращает Effect с
типизированными ошибками. Код развёртывания закрыт проверкой: `if (!globalThis.__ALCHEMY_RUNTIME__)`
([`BindingHttp.ts:17-31`](../../../repos/alchemy/packages/aws/src/SQS/BindingHttp.ts#L17-L31)).

Цена: клиент умеет только привязанную операцию, а не весь SDK; вторая операция — вторая привязка
(`SQS.SendMessage`, `SQS.ReceiveMessage` …), и к каждой нужен слой реализации (`SendMessageHttp`).

<a id="fig-3-2"></a>
![Привязка: право и адрес при плане, клиент в Lambda](figures/n03-binding-two-halves.svg)
*Рис. 3.2 — Две половины одной привязки: при плане право и адрес, в Lambda клиент.*

#### Из источника

[Alchemy: Bindings](https://alchemy.run/infrastructure-as-effects/binding/) показывает три места
обычного IaC:

```typescript
// infrastructure: grant access and pass the name
policy: { Action: ["dynamodb:GetItem"], Resource: [table.arn] },
environment: { JOBS_TABLE: table.name },
```

"Nothing checks that they agree. Rename the table, widen the policy, forget the env var, and you
find out at runtime. The binding is all three." С привязкой остаётся одна строка в Construction:
`const getItem = yield* AWS.DynamoDB.GetItem(Jobs);`.

#### У нас

`RawQueue.layerSqsBinding` строит отправителя из `SendMessage` на каждую очередь
([`raw-queue.ts:150-167`](../../../packages/aws/queue/raw-queue.ts#L150-L167)); база — через
`RDS.Connect` ([`database.client.ts:57-70`](../../../kernel/data/database.client.ts#L57-L70)). Рядом
стоит `layerSqsConfig`
([`raw-queue.ts:139-141`](../../../packages/aws/queue/raw-queue.ts#L139-L141)): он читает URL из
`Config` и годится процессу, которому стек пишет `.alchemy/app.env`. Разбор — гл. 11,
инфраструктура у нас.

Подробнее: [Event Sources](https://alchemy.run/infrastructure-as-effects/event-sources/) — привязка
получателя; [Layers](https://alchemy.run/infrastructure-as-effects/layers/) — типы держат границу.

### 3.5 Локальная разработка: `alchemy dev`, `Command.Dev`, локальные провайдеры

<a id="c-alchemy-dev"></a>

#### Определение

**`alchemy dev`** выполняет стек под `bun --watch` и строит план заново, когда Вы сохраняете файл,
который стек загрузил; подтверждения не спрашивает. Это тоже этап плана (`ALCHEMY_PHASE=plan`).
**`Command.Dev`** — долгоживущий процесс как ресурс стека: `alchemy dev` его запускает и
перезапускает при смене свойств, `destroy` останавливает, а при `deploy` он ничего не делает
([Alchemy: Dev servers](https://alchemy.run/command/dev-servers/)). **Локальные провайдеры** создают
ресурсы AWS в эмуляторе floci (форк floci от команды Alchemy, контейнер `alchemy-floci`, порт
4566); Lambda там работают в контейнерах за Function URL
([Alchemy: AWS local development](https://alchemy.run/aws/local-development/)).

Зачем: один файл стека для локального запуска и деплоя, без аккаунта AWS. Цена: эмулятор не во
всём равен AWS, и каждое расхождение у нас — помеченный обход.

#### У нас

В режиме `dev` api и worker — два `Command.Dev` под `bun --watch`
([`app.stack.ts:97-107`](../../../runtime/app.stack.ts#L97-L107)); на floci нет CloudFront Router,
и `/api` проксирует Vite ([`web.app.ts:87-91`](../../../runtime/apps/web.app.ts#L87-L91)). Режимы
`dev`, `local`, `stack` и обходы — гл. 11,
инфраструктура у нас.

Подробнее: [`aws.md` › The local stand-in](../../knowledge/aws.md#L11-L177) — что floci у нас
поднимает; [CLI › dev](https://alchemy.run/cli/dev/).

### 3.6 Команды CLI и состояние

<a id="c-alchemy-cli"></a>

| Команда | Что делает | Что с состоянием |
|---|---|---|
| `plan` | строит план, ничего не применяет | читает |
| `deploy` | план → подтверждение → применение | пишет |
| `dev` | `deploy` с локальными провайдерами, заново на каждое сохранение | пишет |
| `destroy` | `deploy` с пустым желаемым: все ресурсы стадии удаляются | очищает |
| `drift` | сверяет облако с состоянием; `--repair` возвращает облако к последнему деплою | читает |

Подробнее: [Alchemy: CLI](https://alchemy.run/cli/) — все команды и флаги.

### Запомнить

- Стек — Effect с `export default`, который объявляет ресурсы; провайдер их создаёт, состояние
  помнит созданное, план — разница между кодом и состоянием.
- Стадия — изолированный экземпляр стека: своё состояние и свои имена; одна команда — одна стадия.
- Внешний Effect программы Lambda (Construction) выполняется дважды: при плане в CLI и при холодном
  старте в Lambda; внутренний (обработчик) — только в Lambda, на каждый вызов.
- Из плана в Lambda переходят только бандл, переменные окружения и IAM-политика; слой, клиент и пул
  Lambda строит сама.
- Привязка — одно выражение, которое при плане даёт право IAM и адрес в окружении, а в Lambda —
  типизированного клиента.

### Применить

Только чтение, без команд. Файл:
[`runtime/apps/worker.app.ts`](../../../runtime/apps/worker.app.ts#L31-L53).

1. Прочитайте строки 31–53.
2. Пометьте каждую строку: «план», «холодный старт» или «вызов» (у строки может быть две метки).
3. Ответьте: почему `buildWorkerFunction` читает `message.queue.visibilityTimeout` в свойствах, а
   `AppMessageQueues[...]` — внутри Construction?

<details>
<summary>Ответ</summary>

- 31–33: объявление ресурса; выполняется при импорте файла и в стеке, и в Lambda.
- 34–44, свойства: «план» — память, `timeout` и переменные записываются в конфигурацию Lambda (в
  бандле этот Effect тоже вычисляется, но ничего не меняет:
  `repos/alchemy/packages/alchemy/src/Platform.ts:335-337`, не запускалось).
- 45–52, Construction: «план» и «холодный старт». При плане `yield*` очереди и
  `WorkerApp.subscribe` записывают подписку и права на получение; при холодном старте дают клиентов
  и строят `WorkerAppLambda` один раз на среду.
- «Вызов» здесь не виден: обработчик — `consume(event)` внутри `WorkerApp.subscribe`
  ([`message-queue.ts:262-267`](../../../packages/aws/queue/message-queue.ts#L262-L267)).

Почему так: `timeout` нужен AWS до первого вызова, поэтому его пишет план. Очередь нужна как клиент
и источник событий, а клиента строят там, где он работает: это половина привязки для выполнения.
</details>

### Проверить себя

1. Какая часть программы Lambda выполняется дважды и где?
2. Что привязка добавляет к Lambda при деплое?
3. Почему api Lambda получает очереди через `layerSqsBinding`, а не через `layerSqsConfig`?

<details>
<summary>Ответы</summary>

1. Construction, внешний Effect: при плане в CLI и при холодном старте в Lambda (3.3).
2. Правило IAM на одно действие и один ресурс в роли Lambda и переменную окружения с физическим
   именем или адресом ресурса (3.4).
3. `layerSqsConfig` читает URL из переменной, которую в Lambda никто не запишет, и не даёт права
   `sqs:SendMessage`; привязка при плане даёт и то и другое, а в Lambda — клиента (3.3, 3.4).
</details>
