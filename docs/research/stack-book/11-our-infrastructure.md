## Глава 11. Инфраструктура у нас: стек, хосты, привязки, режимы запуска

### Зачем эта глава

Вы прочтёте `runtime/` и слои приложений так, как их исполняют Alchemy и AWS. Вы узнаете, почему
существует каждый обходной путь (workaround) и сколько стоил бы другой хостинг. Глава отвечает на
Ваш вопрос от 2026-12-03 "why we provide queues in api.host.ts?" и на вопрос «это hack?» про каждую
пометку `WORKAROUND`.

<a id="fig-11-1"></a>
![Стек как корень инфраструктуры](figures/02-stack-root.svg)

*Рис. 11.1 — `runtime/app.stack.ts` объявляет ресурсы один раз и приложения по форме стадии;
`runtime/apps/<app>.app.ts` — корень каждой Lambda; приложения не импортируют `runtime/`.*

<a id="p-alchemy-move"></a>
### 11.1 Переезд на Alchemy на одной странице

С 28 ноября по 9 декабря приложения переехали из процессов на ноутбуке (MiniStack и Pulumi) в
один стек Alchemy. Теперь те же `api` и `worker` работают процессами или Lambda над floci
(эмулятором AWS) и Lambda на AWS. Решения, каждое со своей причиной:

- **Aurora Serverless v2, около $0 в простое.** На AWS минимум 0 ACU (единица мощности Aurora),
  пауза после 300 с простоя; в floci минимум 0,5, кластер не засыпает
  ([database.resource.ts:16-19](../../../runtime/resources/database.resource.ts#L16-L19); гл. 4,
  [4.5](04-aws-runtime.md#c-aurora-serverless)). Цена: первое соединение после паузы ждёт
  пробуждения, поэтому таймаут соединения 45 с
  ([database.client.ts:67](../../../kernel/data/database.client.ts#L67)).
- **Api — простая `Lambda.Function`, не Web Function.** Сборка Alchemy не включает `@aws-sdk/*`,
  а среда Web Function его не даёт, так что api, который шлёт в очередь, падает при загрузке
  (alchemy-run/alchemy#3753, [api.app.ts:66-68](../../../runtime/apps/api.app.ts#L66-L68)).
- **Lambda на Node, процессы на Bun.** Один и тот же код идёт «on Lambda's Node as on Bun»
  ([worker.layer.ts:24](../../../apps/worker/worker.layer.ts#L24)).
- **`dev` — процессы.** Сохранение файла показывается в процессе за 0,40 с (медиана), на Lambda —
  за 3,95 с, потому что каждое сохранение заново планирует стек
  ([decisions.md:1527-1530](../../../docs/knowledge/decisions.md#L1527-L1530)). Вы решили по замеру:
  "~4,5 с I think this is already show that we should use command.dev" (2026-12-06).
- **Preview убрали, потом вернули как `stack`.** 3 декабря `make preview` (Lambda в floci)
  удалили из-за пробелов floci (Function URL без `OPTIONS`, Router не доходит до Lambda в floci).
  8 декабря он вернулся как режим `MODE=stack` без Router: web идёт через Vite
  ([web.app.ts:80-91](../../../runtime/apps/web.app.ts#L80-L91)).
- **Шаблон и экземпляр** (11.3): Ваше разделение от 2026-12-09.

Урок в Ваших словах: время плана и время выполнения — разные машины; меряйте, прежде чем выбрать;
то, что сломано в Alchemy, — issue в upstream и пометка `WORKAROUND` у нас.

Подробнее: [aws.md:1-177](../../../docs/knowledge/aws.md#L1-L177) — локальная замена AWS целиком;
[decisions.md:1427-1558](../../../docs/knowledge/decisions.md#L1427-L1558) — клиенты по хостам и
режимы; [alchemy-native-apps.md](../alchemy-native-apps.md) — замеры и пробы.

<a id="p-stack-root"></a>
### 11.2 Стек как корень композиции

#### Из источника

Alchemy: "A **Stack** is the top-level unit of deployment in Alchemy. It groups resources together,
wires up providers, and tracks state across deploys"
([Alchemy: Stacks](https://alchemy.run/infrastructure-as-code/stack/)).

#### У нас

Composition Root — одно место, где собирается граф объектов (определение — в гл. 20,
[20.2](20-ports-roots.md#p-composition-root); статус **применён**). У нас это `app.stack.ts`:

```ts
// runtime/app.stack.ts:170-182
Effect.gen(function* () {
  const shapeConfig = yield* CurrentStage.pick(shapeByKind)
  const shape = yield* shapeConfig
  const buildDatabaseOutput = yield* CurrentStage.pick(databaseOutputByKind)
  const resources = yield* Resources
  const apps = yield* appsByShape[shape](resources)
  return {
    databases: { app: buildDatabaseOutput(resources.databases.app) },
    queues: resources.queues,
    buckets: resources.buckets,
    ...apps,
  }
}),
```

Читается сверху вниз:

- **Состояние по виду стадии:** хранилище AWS для deploy, `.alchemy/` дерева для dev
  ([:18-32](../../../runtime/app.stack.ts#L18-L32)).
- **Ресурсы один раз:** база, очереди, bucket
  ([:50-60](../../../runtime/app.stack.ts#L50-L60)); смена режима заменяет только строки
  приложений, данные остаются.
- **Приложения по форме:** `dev`, `local`, `stack`, `deploy`
  ([:154-159](../../../runtime/app.stack.ts#L154-L159)).
- **Выходы по виду стадии:** дерево видит полный URL базы, deploy — только endpoint, «so the
  master password never reaches its outputs or CI's log»
  ([:66-77](../../../runtime/app.stack.ts#L66-L77)).

Каждая таблица `*ByKind` и `appsByShape` — это Strategy: алгоритм выбирается по ключу, без `if`
(гл. 8, [8.1](08-gof-enterprise.md#p-strategy); статус **применён**).

**Почему классы Lambda импортируются динамически.** `alchemy dev` планирует заново, если
сохранили любой файл, который загрузил стек. Статический импорт `api.app.ts` перепланировал бы
стек на каждое сохранение и в `dev`, где Lambda нет
([:126-136](../../../runtime/app.stack.ts#L126-L136)).

Подробнее: [старая книга, гл. 2][pb-L341] — один стек, два хоста.

<a id="p-templates-instances"></a>
### 11.3 Шаблоны и экземпляры

**Шаблон** — фабрика класса для вида ресурса; он не знает приложения. `AuroraDatabase` объявляет
кластер Aurora на Postgres 18 с сетью, секретом и паролем
([aurora-database.template.ts:80](../../../runtime/templates/aurora-database.template.ts#L80)),
`SQSQueue` — очередь с DLQ
([sqs-queue.template.ts:24-46](../../../runtime/templates/sqs-queue.template.ts#L24-L46)).
**Экземпляр** называет роль в приложении и держит его выбор:

```ts
// runtime/resources/database.resource.ts:37-42
export class Database extends AuroraDatabase('database', {
  databaseName: 'app_template',
  migrations: migrationsFolder,
  capacity: Effect.map(defaultProviderMode, (mode) => capacityByMode[mode]),
  ssl: CurrentStage.pick(sslByKind),
}) {}
```

Зачем делить: шаблон можно перенести в другое приложение без правок, а всё, что знает
приложение, — имя базы, мощность, проверка сертификата — лежит в одном файле экземпляра. Имена
следуют правилу: шаблон `<Tech><Kind>` в `runtime/templates/`, экземпляр по роли в
`runtime/resources/` ([architecture.md:247-249](../../../docs/knowledge/architecture.md#L247-L249)).

Подробнее: [старая книга, «The bucket as a template instance»][pb-L4693].

<a id="p-hosts-bindings"></a>
### 11.4 Хосты и привязки: один класс на клиента

#### Определение

Привязка Alchemy (binding) имеет две половины: при плане она добавляет Lambda IAM-право и
переменную окружения, при выполнении читает эту переменную и даёт клиента (гл. 3,
[3.4](03-alchemy.md#c-alchemy-binding)). Adapter — объект, который приводит чужой интерфейс к нашему
(гл. 8, [8.4](08-gof-enterprise.md#p-adapter-decorator-facade)).

#### Из источника

<a id="fig-11-2"></a>
![Привязка как адаптер, в общем виде](figures/36-binding-as-adapter-a-generic.svg)

*Рис. 11.2 — В общем виде: порт приложения, а за ним адаптер к облаку, который привязка
создаёт при deploy и наполняет при выполнении.*

#### У нас

Слой приложения оставляет открытыми листья, которые зависят от хоста: клиент базы и `RawQueue`
([api.layer.ts:51-62](../../../apps/api/api.layer.ts#L51-L62)). У класса каждого клиента есть
статический слой на каждый хост, и две точки входа читаются как зеркало:

```ts
// apps/api/api.layer.ts:71-78 — процесс
static readonly layerProcess = ApiApp.layer.pipe(
  Layer.provide([
    RawQueue.layerSqsConfig(AppEnv.QUEUE_URLS),
    DatabaseClient.layerClientFromUrl(AppEnv.DATABASE_URL),
    Layer.succeed(SecureCookie, false),
  ]),
  Layer.provide(RawQueue.layerSqsClient),
)
// runtime/apps/api.app.ts:29-36 — Lambda
const ApiAppLambda = ApiApp.layer.pipe(
  Layer.provide([
    RawQueue.layerSqsBinding(AppMessageQueues),
    DatabaseClient.layerClientFromAurora(Database),
    Http.Platform,
    SecureCookieByStage,
  ]),
)
```

- `DatabaseClient.layerClientFromUrl` — пул процесса на всё время его жизни, URL из настроек,
  которые пишет стек; `layerClientFromAurora` — пул Lambda поверх привязки `RDS.Connect`, который
  открывается на первом запросе вызова и закрывается, когда вызов завершён, чтобы замороженная
  Lambda не держала сокет
  ([database.client.ts:46-70](../../../kernel/data/database.client.ts#L46-L70)).
- `RawQueue.layerSqsConfig` — SDK по URL; `layerSqsBinding` — `SQS.SendMessage` Alchemy
  ([raw-queue.ts:139-167](../../../packages/aws/queue/raw-queue.ts#L139-L167)).

**Ответ на "why we provide queues in api.host.ts?"** План идёт на Вашей машине или в CI, а Lambda
работает в AWS отдельным процессом. Готовый слой туда не передать: Lambda получает только
собранный код и переменные окружения. Поэтому init Lambda строит слой сам, из привязок. При плане
Alchemy выполняет тот же init на Bun, и каждая привязка регистрирует своё IAM-право и
переменную ([aws.md:34-37](../../../docs/knowledge/aws.md#L34-L37)). При выполнении та же строка
читает переменную и даёт клиента. Отсюда и очереди в точке входа api: их `SendMessage` нужен api,
и только там можно выдать на него право. Привязка здесь — Adapter между нашим портом и AWS; статус
**применён**.

<a id="fig-11-3"></a>
![Привязка как адаптер у нас](figures/36-binding-as-adapter-b-ours.svg)

*Рис. 11.3 — У нас: `RawQueue` — порт; в Lambda его даёт `layerSqsBinding` (IAM при deploy, URL
при выполнении), в процессе — `layerSqs` над SDK.*

Подробнее: [decisions.md:1367-1512](../../../docs/knowledge/decisions.md#L1367-L1512) — клиенты из
контекста, один класс на клиента; [старая книга, «Ports, adapters and the composition
root»][pb-L6794]; три корня рядом — рис. в гл. 20 (порты и корни).

<a id="p-workarounds"></a>
### 11.5 Обходные пути и что убирает каждый

| Обходной путь | Где | Почему | Уйдёт, когда |
|---|---|---|---|
| `runAsRequestRoot` | [api.app.ts:38-58](../../../runtime/apps/api.app.ts#L38-L58) | Function URL идёт мимо обработчиков ответа, cookie не ставится (alchemy#4079) | выйдет релиз с исправлением alchemy#4092 |
| `Function`, не `WebFunction` | [api.app.ts:66-68](../../../runtime/apps/api.app.ts#L66-L68) | Web Function не даёт `@aws-sdk/*` (alchemy#3753) | сборка Alchemy включит его |
| Динамический импорт Lambda | [app.stack.ts:126-136](../../../runtime/app.stack.ts#L126-L136) | `alchemy dev` перепланирует на каждое сохранение | `alchemy dev` будет следить только за объявленным |
| Сертификат не проверяется в floci | [database.resource.ts:21-31](../../../runtime/resources/database.resource.ts#L21-L31), [database.client.ts:40-47](../../../kernel/data/database.client.ts#L40-L47) | CA floci не доверяют ни Lambda в floci, ни Bun | процесс и Lambda floci будут доверять CA floci |
| Один файл входа на все worker-Lambda | [worker.app.ts:60-69](../../../runtime/apps/worker.app.ts#L60-L69) | загрузчик Alchemy берёт только default export из `main` | без срока: это устройство Alchemy |
| `fetch` как HTTP-клиент модели | [worker.layer.ts:24-29](../../../apps/worker/worker.layer.ts#L24-L29) | клиент undici падает под Bun; `fetch` Node режет ответ на 300 с | ответ дольше 300 с или undici под Bun |

**Это hack?** Нет, если hack — скрытый обход. Пять из шести подписаны в коде
`WORKAROUND(<issue>)` или `WORKAROUND(no issue)` с условием удаления, а у сертификата и `fetch` есть
ещё записи в decisions.md с ценой
([decisions.md:1622-1668](../../../docs/knowledge/decisions.md#L1622-L1668)). Шестой, общий файл
входа worker, — не обход, а устройство Alchemy; это объясняет комментарий. Найти все: `git grep -n
WORKAROUND`.

<a id="p-hosting-what-if"></a>
### 11.6 Что можно было разместить иначе

#### Если бы: api как Web Function

**Сейчас:** `Lambda.Function` — одно обращение на окружение. **С изменением:** `WebFunction` —
HTTP-сервер, «up to 128» запросов на окружение, ответы потоком
([Alchemy: Lambda Web Functions](https://alchemy.run/aws/compute/web-functions/)). В коде меняется
объявление класса и уходит `runAsRequestRoot`. **Цена:** пул базы `layerClientFromAurora`
открывается и закрывается на каждый вызов
([database.client.ts:49-55](../../../kernel/data/database.client.ts#L49-L55)), а Web Function
обслуживает много запросов в одном окружении; как пул поведёт себя тогда, не проверено. **Статус:
можно**, когда сборка Alchemy начнёт включать `@aws-sdk/*` (alchemy#3753).

#### Если бы: worker на ECS Fargate

**Сейчас:** вызов Lambda живёт не больше 15 минут (потолок Alchemy beta.88; AWS разрешает 30), а
ответ укладывается в 14. **С изменением:**
сервис ECS — контейнер, который крутит цикл вечно ("a worker that loops forever, a job that runs
for hours", [Alchemy: ECS](https://alchemy.run/aws/compute/ecs/)); тот же Effect с теми же
привязками ([Alchemy: Choosing a runtime](https://alchemy.run/aws/compute/choosing-a-runtime/)).
**Цена:** задача работает всегда, так что около $0 в простое уже не будет; нужен кластер; работает
ли ECS в floci, не проверено. **Статус: можно**, если ответу понадобится больше 30 минут, потолка
AWS; между 15 и 30 достаточно снять потолок Alchemy, оставаясь на Lambda.

Подробнее: [старая книга, часть VIII, гл. 35][pb-L6572] — стили размещения.

### Запомнить

- `app.stack.ts` — корень композиции: ресурсы один раз, приложения по форме стадии, выходы по виду
  стадии; таблицы `*ByKind` — Strategy.
- Шаблон (`AuroraDatabase`, `SQSQueue`) не знает приложения; экземпляр (`Database`,
  `AppMessageQueues`) держит его выбор.
- У класса клиента слой на каждый хост: процесс получает URL из настроек, Lambda строит клиента из
  привязки в своём init.
- План не может передать Lambda слой: Lambda получает только код и переменные окружения, поэтому
  привязка выполняется дважды — при плане (IAM, переменная) и при выполнении (клиент).
- Обходной путь подписан `WORKAROUND` с условием удаления; это не скрытый hack.

### Применить

Файл: `runtime/resources/database.resource.ts`. Ничего не меняйте; ответьте с `файл:строка`:

1. Что изменится, если `capacityByMode.live.MinCapacity` поменять с 0 на 0,5: стоимость простоя,
   задержка первого запроса, какие стадии это затронет?
2. Куда пошли бы экземпляр второй базы и привязка её клиента (11.3, 11.4)?

<details><summary>Ответ</summary>

1. Кластер на AWS перестанет засыпать: `SecondsUntilAutoPause` больше не сработает
   (предположительно), простой стоит 0,5 ACU круглосуточно, около 365 ACU-часов в месяц (цену
   ACU-часа смотрите на странице цен Aurora; здесь она не проверялась). Первый запрос после
   простоя не ждёт пробуждения. Затронуты только стадии deploy (`prod`, `pr-<n>`): в floci
   действует строка `local`, где уже 0,5 (`database.resource.ts:16-19`).
2. Экземпляр: новый файл `runtime/resources/<role>.resource.ts`, `class <Role> extends
   AuroraDatabase(...)`, и строка в `Resources` (`app.stack.ts:50-60`). Клиент: свой класс по
   образцу `DatabaseClient` со статиками `layerClientFromUrl` и `layerClientFromAurora`; Lambda
   даёт `…layerClientFromAurora(<Role>)` в `api.app.ts:29-36`, процесс —
   `…layerClientFromUrl(AppEnv.<ROLE>_URL)` в `layerProcess`
   ([architecture.md › Add a store's client](../../knowledge/architecture.md#add-a-stores-client)).

</details>

### Проверить себя

1. Почему точка входа Lambda даёт `layerClientFromAurora`, а не `layerClientFromUrl`?
2. Чем `AuroraDatabase` отличается от `Database`?
3. Назовите один обходной путь и условие, при котором он уйдёт.

<details><summary>Ответы</summary>

1. В Lambda нет URL из настроек стека; привязка `RDS.Connect` при плане выдаёт право на секрет, а
   при выполнении даёт адрес и пользователя; пул открывается на вызов и закрывается после (11.4).
2. `AuroraDatabase` — шаблон вида ресурса, не знает приложения; `Database` — экземпляр с ролью и
   выбором приложения (11.3).
3. Например, `Function` вместо `WebFunction` уйдёт, когда сборка Alchemy включит `@aws-sdk/*`,
   alchemy#3753 (11.5).

</details>

### Примечания

- Даты удаления `make preview` (2026-12-03) и его возвращения как `MODE=stack` (2026-12-08) взяты
  из заметок проекта, не из репозитория.
- Цена ACU-часа и то, что пауза не срабатывает при минимуме выше 0, не проверены.

[pb-L341]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L341
[pb-L4693]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4693
[pb-L6572]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6572
[pb-L6794]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6794
