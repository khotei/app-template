# Послесловие и приложения

<a id="back-afterword"></a>
## Послесловие

Книга дала словарь и механизмы; дальше — глубже по каждому пробелу и три опыта в нашем репозитории.

**Что читать дальше, по пробелу.**

- **Effect:** примеры команды Effect по темам, от сервисов до SQL,
  [`ai-docs/src`](https://github.com/Effect-TS/effect/tree/effect%404.2.0/ai-docs/src).
- **Alchemy:** [What is Alchemy](https://alchemy.run/what-is-alchemy/), затем раздел AWS сайта.
- **AWS:** руководства разработчика
  [Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) и
  [SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html).
- **Postgres:** глава о параллельном доступе,
  [Concurrency Control](https://www.postgresql.org/docs/current/mvcc.html).
- **Архитектура:** [гид Software Architecture
  Guild](https://software-architecture-guild.com/guide/architecture/) по порядку разделов.
- **Интеграция:** [каталог EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/),
  страницы паттернов, которых нет в главе 7.

**Три опыта, которые стоит провести в репозитории.** Каждый — во временном worktree, как
«Применить».

1. **Гонка: 409 или 500.** Две вставки Run в один чат одновременно; какой код получит проигравший и
   как превратить 500 в 409 (гл. 16, согласованность,
   [16.5](16-consistency.md#p-race-409-500)).
2. **Публикация и подписка со вторым слушателем.** Добавить второго слушателя одного события через
   SNS и посмотреть, что трогает изменение (гл. 18, наше приложение в каждом стиле,
   [18.4](18-our-app-in-each-style.md#p-our-pubsub)).
3. **Модель как слой-плагин.** Вынести выбор поставщика модели в корень и подключить второго через
   `LanguageModel` (гл. 20, порты и корни, [20.3](20-ports-roots.md#p-model-as-plugin)).

Полные доводы «стоит применить / можно / не применяем» — в части VI старой книги
([patterns-book.md:4330][pb-L4330]).

<a id="app-a"></a>
## Приложение А. Глоссарий

Термины книги по областям. У каждого: значение, с чем не путать, источник и раздел, где он
определён. Термин из [`glossary.md`](../../knowledge/glossary.md) сохраняет его значение; там
термины стоят под заголовками разделов, поэтому ссылка ведёт на раздел. Знак ≠ — с чем не
путать. Названия паттернов и стилей — в [приложении Б](#app-b).

<a id="gl-effect"></a>
### Effect

- **Эффект / `Effect`** — описание программы с успехом `A`, ошибкой `E` и требованиями `R`; само
  ничего не выполняет. ≠ `Promise`, который работает сразу.
  [ai-docs](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/10_creating-effects.ts)
  [1.1](01-effect-execution.md#c-effect-description)
- **Fiber** — лёгкий поток, в котором runtime выполняет описание. ≠ поток ОС.
  [runtime.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/runtime.md)
  [1.1](01-effect-execution.md#c-effect-description)
- **`pipe`** — `pipe(x, f, g)` есть `g(f(x))`; шаг получает результат прошлого как есть. ≠ `map`,
  `flatMap`, `tap`, которые дают функции значение успеха при запуске.
  [API](https://effect.website/docs/v4/api/effect) [1.2](01-effect-execution.md#c-pipe)
- **`yield*`** — в генераторе запускает эффект и отдаёт значение успеха; неудача останавливает
  генератор. ≠ `yield` без звёздочки.
  [effect-gen](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/01_effect-gen.ts)
  [1.3](01-effect-execution.md#c-yield)
- **`Effect.gen` / `Effect.fn`** — один эффект; функция, каждый вызов которой даёт эффект со
  span'ом. Хвост — аргументы после тела, работают как `pipe`.
  [effect-fn](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/02_effect-fn.ts)
  [1.4](01-effect-execution.md#c-fn-vs-gen)
- **Неудача, дефект, прерывание / failure, defect, interrupt** — ожидаемая ошибка из `E`; баг вне
  типа; остановка снаружи; `Cause` хранит любую.
  [cause.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/cause.md)
  [1.5](01-effect-execution.md#c-error-channel)
- **Область прерывания / interruption region** — участок `uninterruptible`: прерывание ждёт его
  конца. ≠ хвост `onError`.
  [decisions.md](../../knowledge/decisions.md#a-runs-job-on-interrupt-and-on-two-deliveries)
  [12.3](12-our-effect.md#p-interruption-regions)
- **Ошибки в одном хвосте / errors in one tail** — основной путь читается, будто ничего не падает;
  ошибку решают один раз в конце. [error-classes.md](../../../.claude/rules/effect/error-classes.md)
  [12.2](12-our-effect.md#p-one-tail)
- **Ошибка модуля с причиной / module error with `reason`** — одна ошибка на модуль, причина —
  объединение классов, снимается `catchReason`.
  [reason-errors](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/04_errors/20_reason-errors.ts)
  [12.2](12-our-effect.md#p-one-tail)
- **Требования `R` / requirements** — сервисы, которых эффекту не хватает; запуск возможен, когда
  `R` пуст. ≠ `E`, канал ошибок.
  [Effect.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Effect.ts#L9853-L9856)
  [2.1](02-effect-services-layers.md#c-context-service)
- **Сервис / `Context.Service`** — типизированный ключ с формой сервиса; `yield*` добавляет его в
  `R`. **Два смысла:** у Effect — ключ в коде; в архитектуре — единица развёртывания (6.1).
  [service](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/01_service.ts)
  [2.1](02-effect-services-layers.md#c-context-service)
- **`Context.Reference`** — ключ сервиса со значением по умолчанию, поэтому в `R` не попадает. ≠
  `Config`.
  [reference](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/10_reference.ts)
  [2.2](02-effect-services-layers.md#c-context-reference)
- **Слой / `Layer`** — как построить сервисы из других; в графе строится один раз; `Layer.provide`
  закрывает входы выходами. **Два смысла:** значение Effect; слой модуля или стиля (19.2).
  [layer-composition](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/20_layer-composition.ts)
  [2.3](02-effect-services-layers.md#c-layer)
- **`Config` / `ConfigProvider`** — описание чтения настройки (ключ и декодер) и источник, из
  которого оно читает. ≠ значения стека, пришедшие привязкой.
  [Config.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Config.ts)
  [2.4](02-effect-services-layers.md#c-config)
- **`Model.Class`** — класс, который из одного списка полей выводит модель и схемы её вариантов
  (`select`, `insert`, `json` …). ≠ таблица Drizzle.
  [row-codec.md](../../../.claude/rules/drizzle/row-codec.md)
  [15.2](15-model-and-row.md#p-variant-schemas)

<a id="gl-alchemy-aws"></a>
### Alchemy и AWS

- **Стек / stack** — `Effect` с `export default`: объявляет ресурсы и возвращает выходы. ≠ стек
  вызовов. [Stacks](https://alchemy.run/infrastructure-as-code/stack/)
  [3.1](03-alchemy.md#c-alchemy-stack)
- **Ресурс, провайдер, состояние / resource, provider, state** — облачная вещь с жизненным циклом;
  слой на одно облако, который её создаёт; запись о созданном. ≠ состояние Run (14.4).
  [Resources](https://alchemy.run/infrastructure-as-code/resource/)
  [3.1](03-alchemy.md#c-alchemy-stack)
- **План / plan** — разница между кодом стека и состоянием: создать, обновить, заменить, удалить.
  [Lifecycle](https://alchemy.run/infrastructure-as-code/resource-lifecycle/)
  [3.1](03-alchemy.md#c-alchemy-stack)
- **Стадия / stage** — экземпляр стека со своим состоянием. **Два смысла:** копия стека у Alchemy;
  шаг конвейера в CI. Вид стадии — дерево или развёртывание.
  [Stages](https://alchemy.run/environments/stages/) [3.2](03-alchemy.md#c-alchemy-stage)
- **Construction и Runtime** — внешний `Effect` программы Lambda (при плане и холодном старте) и
  внутренний, обработчик (на каждый вызов).
  [Phases](https://alchemy.run/infrastructure-as-effects/phases/)
  [3.3](03-alchemy.md#c-alchemy-phases)
- **Привязка / binding** — при плане даёт Lambda право IAM и переменную, при выполнении — клиента.
  **Два смысла:** этот; в общем — связь имени со значением.
  [Bindings](https://alchemy.run/infrastructure-as-effects/binding/)
  [3.4](03-alchemy.md#c-alchemy-binding)
- **`alchemy dev`, `Command.Dev`, floci** — стек под `bun --watch`; процесс как ресурс стека;
  эмулятор AWS для локальных провайдеров. ≠ `Command` GoF. [dev](https://alchemy.run/cli/dev/)
  [3.5](03-alchemy.md#c-alchemy-dev)
- **Хост / host** — где работает приложение: процесс Bun или Lambda. ≠ open host service.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [11.4](11-our-infrastructure.md#p-hosts-bindings)
- **Режим запуска / run mode** — как стадия запускает api и worker: `dev`, `local`, `stack`. ≠ вид
  стадии. [decisions.md](../../knowledge/decisions.md#a-trees-stage-runs-the-apps-by-mode)
  [9.3](09-one-message.md#p-run-modes-journey)
- **Шаблон и экземпляр / template, instance** — фабрика класса для вида ресурса и ресурс приложения
  с ролью. ≠ «the template», весь репозиторий.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [11.3](11-our-infrastructure.md#p-templates-instances)
- **Обходной путь / workaround** — обход чужой ошибки с пометкой `WORKAROUND(<issue>)` и условием
  удаления. ≠ скрытый hack. [decisions.md](../../../docs/knowledge/decisions.md#L1622-L1668)
  [11.5](11-our-infrastructure.md#p-workarounds)
- **Lambda, среда выполнения, холодный старт** — код по событию; песочница на один вызов за раз;
  первый запуск среды (Init). ≠ обработчик сообщения.
  [lifecycle](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html)
  [4.1](04-aws-runtime.md#c-lambda)
- **Function URL, CloudFront, CORS** — адрес HTTPS прямо на Lambda; сеть доставки перед ним; правило
  браузера для чужого origin.
  [URLs](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html)
  [4.2](04-aws-runtime.md#c-function-url)
- **SQS** — очередь: стандартная доставляет хотя бы раз и в любом порядке. ≠ SNS.
  [SQS](https://alchemy.run/aws/messaging/sqs/) [4.3](04-aws-runtime.md#c-sqs)
- **Visibility timeout** — сколько полученное сообщение скрыто от других; неудалённое потом видно
  снова. ≠ timeout Lambda.
  [visibility](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)
  [4.3](04-aws-runtime.md#c-sqs)
- **Redrive policy, DLQ** — после `maxReceiveCount` получений сообщение уходит в очередь
  недоставленных. ≠ Policy модели.
  [DLQ](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html)
  [4.3](04-aws-runtime.md#c-sqs)
- **Event source mapping, partial batch response** — Lambda сама читает очередь пачками; функция
  возвращает `batchItemFailures`, остальное удаляется.
  [errors](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html)
  [4.3](04-aws-runtime.md#c-sqs)
- **SNS, topic, fan-out** — рассылка копии каждой подписке; адрес публикации; SNS → SQS на каждого
  слушателя. ≠ Competing Consumers.
  [fan-out](https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html)
  [4.4](04-aws-runtime.md#c-sns)
- **Aurora Serverless v2, ACU, auto-pause** — Postgres с мощностью от минимума до максимума; единица
  мощности (~2 ГиБ); сон при 0 ACU. [how it
  works](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.how-it-works.html)
  [4.5](04-aws-runtime.md#c-aurora-serverless)
- **IAM, роль, минимальные права** — проверка каждого вызова API; удостоверение Lambda; только
  нужные действия на нужных ресурсах.
  [IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)
  [4.6](04-aws-runtime.md#c-iam)
- **Бессерверные функции / serverless, FaaS** — код на событие, плата за вызовы. ≠ стиль: это
  развёртывание. [Serverless](https://martinfowler.com/articles/serverless.html)
  [17.5](17-styles.md#p-serverless)

<a id="gl-data"></a>
### Данные и Postgres

- **Ограничение / constraint** — правило, которое Postgres проверяет при каждой записи. ≠ Policy,
  проверка до записи. [constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
  [5.1](05-postgres-drizzle.md#p-constraints)
- **Первичный и внешний ключ / primary, foreign key** — запрет повтора и NULL; запрет ссылки на
  несуществующую строку; id — uuid v7.
  [constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
  [15.3](15-model-and-row.md#p-keys-ownership)
- **Составной ключ владельца / owner composite foreign key** — ключ по `(chat_id, user_id)` не даёт
  записи разойтись с владельцем чата.
  [decisions.md](../../knowledge/decisions.md#the-owner-on-a-chats-records)
  [15.3](15-model-and-row.md#p-keys-ownership)
- **Частичный уникальный индекс / partial unique index** — уникальность только среди строк с
  условием `WHERE`: один активный Run на чат.
  [partial](https://www.postgresql.org/docs/current/indexes-partial.html)
  [5.1](05-postgres-drizzle.md#p-constraints)
- **Join, `LATERAL`** — inner оставляет совпавшие пары, left — каждую строку слева; `LATERAL`
  выполняет подзапрос на каждую строку слева.
  [LATERAL](https://www.postgresql.org/docs/current/queries-table-expressions.html)
  [5.2](05-postgres-drizzle.md#p-lateral)
- **Транзакция / transaction** — команды между `BEGIN` и `COMMIT`, сохраняются целиком или никак. ≠
  Unit of Work; Run. [isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
  [5.3](05-postgres-drizzle.md#p-transaction)
- **Уровень изоляции / isolation level** — что транзакция видит из чужих изменений: Read Committed
  по умолчанию, Serializable обрывает одну из конфликтующих.
  [isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
  [5.3](05-postgres-drizzle.md#p-transaction)
- **Блокировка строки / row lock** — `UPDATE` и `SELECT … FOR UPDATE` держат строку до `COMMIT`. ≠
  запись с условием. [locking](https://www.postgresql.org/docs/current/explicit-locking.html)
  [5.3](05-postgres-drizzle.md#p-transaction)
- **Savepoint** — `run` внутри `run`: откатывается один, фиксируется с внешней транзакцией.
  [database.md](../../knowledge/database.md#transactions)
  [16.1](16-consistency.md#p-transaction-boundary)
- **Граница транзакции / transaction boundary** — что входит в транзакцию; у нас одна на use case,
  модель и очередь снаружи. [database.md](../../knowledge/database.md#transactions)
  [16.1](16-consistency.md#p-transaction-boundary)
- **Оптимистичная параллельность, запись с условием / optimistic concurrency, write guard** — чтение
  не блокирует; `UPDATE … WHERE status = <прочитанный>`. ≠ guard импортов.
  [database.md](../../knowledge/database.md#guards)
  [16.2](16-consistency.md#p-optimistic-concurrency)
- **Drizzle** — ORM: таблица объявлена на TypeScript, запросы строятся методами, похожими на SQL. ≠
  Effect SQL, без генерации миграций. [schema](https://orm.drizzle.team/docs/sql-schema-declaration)
  [5.4](05-postgres-drizzle.md#p-drizzle)
- **Миграция / migration** — файл SQL к следующей версии схемы; `drizzle-kit generate` пишет его по
  разнице с прошлым снимком. [migrations](https://orm.drizzle.team/docs/migrations)
  [5.5](05-postgres-drizzle.md#p-migrations)
- **Строка, сущность слоя данных / row, entity** — запись, как её хранит база (`ChatEntity`). **Два
  смысла:** сущность DDD — это объект с идентичностью (14.1).
  [database.md](../../knowledge/database.md#entities-and-models)
  [15.1](15-model-and-row.md#p-data-mapper)
- **`RowCodec`** — статики, которые кодируют вариант модели в строку и обратно; класса-маппера нет.
  [row-codec.md](../../../.claude/rules/drizzle/row-codec.md)
  [15.1](15-model-and-row.md#p-data-mapper)
- **Репозиторий / repository** — один на хранилище, говорит сущностями, метод на глагол. ≠ сервис
  модели. [database.md](../../knowledge/database.md#repositories)
  [15.6](15-model-and-row.md#p-repository-shape)

<a id="gl-architecture"></a>
### Архитектура

- **Стиль архитектуры / architecture style** — именованная крупная форма системы: единицы
  развёртывания, данные, связь частей. ≠ паттерн, он мельче.
  [Foundations](https://software-architecture-guild.com/guide/architecture/styles/foundations/)
  [6.1](06-architecture-vocabulary.md#p-style-component) [17.1](17-styles.md#p-architecture-style)
- **Компонент / component** — логическая единица с одной ответственностью и контрактом.
  [Component](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/)
  [6.1](06-architecture-vocabulary.md#p-style-component)
- **Модуль / module** — у гида граница знания; у нас папка `application/<module>/` по возможности
  бизнеса. ≠ модуль Effect (`Array`, `Schema`).
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [6.1](06-architecture-vocabulary.md#p-style-component)
  [13.3](13-strategic-modelling.md#p-bounded-context)
- **Единица развёртывания / deployment unit** — то, что выкатывают отдельно. ≠ модуль.
  [Foundations](https://software-architecture-guild.com/guide/architecture/styles/foundations/)
  [17.1](17-styles.md#p-architecture-style)
- **Глубокий модуль / deep module** — много работы за маленьким интерфейсом. ≠ короткий.
  [Modularity](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/)
  [6.2](06-architecture-vocabulary.md#p-modularity)
- **Связанность / coupling** — знание одной части о другой: сила (сколько знания), расстояние
  (сколько согласования), изменчивость. ≠ связность (cohesion).
  [Balancing](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)
  [6.3](06-architecture-vocabulary.md#p-coupling)
- **Контракт / contract** — что сторона обещает наружу. **Три смысла:** контракт модуля (папка
  `contract/`), контракт API (HTTP-поверхность), контракт связи у гида.
  [Contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)
  [6.3](06-architecture-vocabulary.md#p-coupling) [19.2](19-rings-and-layers.md#p-module-layers)
- **Stamp coupling** — получателю отдают всю структуру, когда нужны два поля. ≠ Claim Check.
  [Contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)
  [6.3](06-architecture-vocabulary.md#p-coupling)
- **Характеристика, сценарий качества / characteristic, quality scenario** — свойство, которое
  система держит (скорость, цена); его запись: стимул, окружение, мера отклика.
  [Characteristic](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/)
  [6.4](06-architecture-vocabulary.md#p-characteristics)
- **Анализ компромиссов / trade-off analysis** — что каждый вариант выигрывает и теряет.
  [Trade-off](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/)
  [6.4](06-architecture-vocabulary.md#p-characteristics)
- **ADR** — запись одного решения: почему, что выбрали, чем платят; у нас — `decisions.md`.
  [ADR](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/)
  [6.5](06-architecture-vocabulary.md#p-adr-fitness)
- **Fitness function, guard** — автоматическая проверка характеристики; у нас guard — настройка
  Biome, линкера и `tsc`, не код тестов. ≠ запись с условием.
  [Measuring](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/)
  [19.3](19-rings-and-layers.md#p-fitness-function)
- **Кольцо / ring** — одна из трёх зон: данные, поведение, граница; зависимость внутрь. ≠ слой.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [19.1](19-rings-and-layers.md#p-rings)
- **Правило зависимостей / dependency rule** — зависимости в коде направлены только внутрь. [Clean
  Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
  [19.1](19-rings-and-layers.md#p-rings)
- **Слой модуля / module layer** — `domain/`, `services/`, `infrastructure/`, `contract/`. **Три
  смысла слоя:** этот, слой стиля, `Layer` Effect.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [19.2](19-rings-and-layers.md#p-module-layers)
- **Пути импорта / import paths** — чужая часть `@app-template/<folder>`, своя `#<part>/<path>`.
  [architecture.md](../../../docs/knowledge/architecture.md#L144-L177)
  [19.4](19-rings-and-layers.md#p-import-paths)
- **Порт / port** — **два смысла:** у Кокберна — интерфейс ядра для внешней нужды (у нас лист для
  хоста); в нашем глоссарии — контракт в `domain/` при двух реализациях.
  [Hexagonal](https://alistair.cockburn.us/hexagonal-architecture/)
  [20.1](20-ports-roots.md#p-ports-and-adapters)
- **Адаптер, ведущий и ведомый / adapter, driving, driven** — реализация порта для одной технологии;
  ведущий зовёт ядро, ведомого зовёт ядро.
  [Hexagonal](https://alistair.cockburn.us/hexagonal-architecture/)
  [20.1](20-ports-roots.md#p-ports-and-adapters)
- **Лист / leaf** — наш сервис без наших ниже, выходит за процесс; корень хоста его подставляет.
  [glossary.md](../../knowledge/glossary.md#tests) [20.2](20-ports-roots.md#p-composition-root)
- **Корень композиции / composition root** — одно место, где собирается граф зависимостей.
  [Seemann](https://blog.ploeh.dk/2011/07/28/CompositionRoot/)
  [20.2](20-ports-roots.md#p-composition-root)
- **Обернуть или собрать / wrap, compose** — блок с тем же интерфейсом для всех, кто получает
  сервис, или с новым именем для тех, кому нужен.
  [composition.md](../../../.claude/rules/design/composition.md#where-a-change-goes)
  [20.4](20-ports-roots.md#p-wrap-or-compose)
- **Тест удалением / deletion test** — мысленно удалить понятие: если нужда всплывёт, оно нужно.
  [minimal.md](../../../.claude/rules/design/minimal.md#L18-L24)
  [13.5](13-strategic-modelling.md#p-deletion-test)
- **Хореография, оркестрация / choreography, orchestration** — участники реагируют на события сами;
  процесс ведёт один компонент.
  [Workflows](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/)
  [17.4](17-styles.md#p-event-driven)

<a id="gl-ddd"></a>
### Домен (DDD)

- **Домен, поддомен / domain, subdomain** — задача бизнеса и её часть: основной (отличает продукт),
  вспомогательный, типовой (покупают). ≠ ограниченный контекст.
  [Domain](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/)
  [13.1](13-strategic-modelling.md#p-subdomains)
- **Единый язык / ubiquitous language** — у слова одно значение, у значения одно слово; у нас
  `glossary.md`.
  [Modeling](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/)
  [13.2](13-strategic-modelling.md#p-ubiquitous-language)
- **Ограниченный контекст / bounded context** — граница, внутри которой верна одна модель. ≠
  поддомен (часть задачи).
  [Contexts](https://software-architecture-guild.com/guide/architecture/domains/bounded-contexts/)
  [13.3](13-strategic-modelling.md#p-bounded-context)
- **Записи открыты, правила вызываются / records open, rules called** — любой модуль пишет любую
  запись, чужое правило вызывает. ≠ один писатель у гида.
  [decisions.md](../../knowledge/decisions.md#records-open-rules-called)
  [13.3](13-strategic-modelling.md#p-bounded-context)
- **Сущность, значение / entity, value object** — объект с id и жизнью; объект, равный по
  содержимому. ≠ сущность слоя данных. [Building
  blocks](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/)
  [14.1](14-tactical-modelling.md#p-entity-value-object)
- **Агрегат, корень, инвариант / aggregate, root, invariant** — группа, которую меняют целиком через
  корень; условие, верное всегда. [Building
  blocks](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/)
  [14.2](14-tactical-modelling.md#p-aggregate)
- **Доменное событие, доменный сервис / domain event, domain service** — факт в прошедшем времени;
  поведение вне одной сущности. ≠ `Context.Service`. [Building
  blocks](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/)
  [14.5](14-tactical-modelling.md#p-domain-events-services)
- **Анемичная модель / anemic domain model** — данные без поведения, логика в сервисах. ≠ наша
  модель: правила рядом с данными. [Fowler](https://martinfowler.com/bliki/AnemicDomainModel.html)
  [14.3](14-tactical-modelling.md#p-where-rules-live)

<a id="gl-integration"></a>
### Интеграция

- **Сообщение / message** — запись с заголовком и телом в канале. ≠ сообщение чата.
  [Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/Message.html)
  [7.1](07-integration-patterns.md#p-message)
- **Сообщение очереди / queue message** — класс на `QueueMessage`, который называет свою очередь.
  [glossary.md](../../knowledge/glossary.md#queues)
  [10.2](10-our-messaging.md#p-message-channel-ours)
- **Событие и задача / event, job** — событие сообщает факт (`UserMessageCreated`); задача поручает
  работу (`ChargeReply`). ≠ `SqsEvent`, job в CI. [glossary.md](../../knowledge/glossary.md#queues)
  [10.2](10-our-messaging.md#p-message-channel-ours)
- **Потребитель и обработчик / consumer, handler** — первый декодирует пачку и сообщает сбои; второй
  обслуживает одно сообщение или запрос.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [10.4](10-our-messaging.md#p-receiving-ours)
- **Идемпотентность / idempotent** — повтор даёт тот же исход. ≠ бесплатный повтор.
  [Idempotent](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html)
  [7.6](07-integration-patterns.md#p-delivery-failures)
- **HTTP-код отказа / HTTP status** — кто исправит: 400 клиент, 404 нечего (и для чужого), 409
  позже, 500 мы. [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110)
  [16.4](16-consistency.md#p-http-statuses)

<a id="gl-app"></a>
### Наше приложение

- **Run** — работа над ответом на одно сообщение; статус `queued → generating → done | failed`.
  Активный — не конечный; застрявший — его ничто не завершит. ≠ глагол run.
  [glossary.md](../../knowledge/glossary.md#chat) [16.3](16-consistency.md#p-run-life)
- **Модель, правило, политика / model, rule, policy** — данные с кодеком; чистая функция-статика;
  проверки перед записью. ≠ языковая модель.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [14.4](14-tactical-modelling.md#p-functional-domain-model)
- **Ход, состояние / move, state** — чистый переход статуса по таблице `moveRunRules`; то, что
  значения говорят о записи. ≠ GoF State; состояние Alchemy.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [14.4](14-tactical-modelling.md#p-functional-domain-model)
- **Переход с условием** — `RunService.update(from, to)` пишет `to`, только пока строка в `from`.
  Каррирована не она, а `failRunOnRefusal(run)(sent)`.
  [database.md](../../knowledge/database.md#guards) [12.4](12-our-effect.md#p-curried-move)
- **Use case** — порядок вызовов над модулями, его записи в одной транзакции; у нас сервис.
  [glossary.md](../../knowledge/glossary.md#architecture-language)
  [12.1](12-our-effect.md#p-services-ours)
- **Клиент хранилища / store client** — один класс со слоем на хост; привязка Lambda — его статик,
  ресурс и вызов статика — в `runtime/`.
  [architecture.md](../../../docs/knowledge/architecture.md#L401-L434)
  [21.3](21-one-more.md#p-one-more-store)
- **Число мест правки / touch count** — сколько файлов трогает «ещё одно»; вопрос ревью. ≠ число
  строк. [aws.md](../../../docs/knowledge/aws.md#L219-L224) [21.4](21-one-more.md#p-touch-count)

<a id="app-b"></a>
## Приложение Б. Указатель паттернов

Статусы и уточнения — из приложения Б старой книги
([patterns-book.md:7735][pb-L7735]), в переводе. «—» стоит там, где старая книга
даёт не один из пяти статусов («departed», «merged»): её слово — в скобках. `L<n>` — строка
старой книги, где паттерн разобран, если в этой книге его нет. Каталоги: гид, EIP, RG
(refactoring.guru), PoEAA, доклад (видео с минутой).

|Паттерн|Каталог|Статус|Определён|У нас|
|---|---|---|---|---|
|Abstract Factory|[RG](https://refactoring.guru/ru/design-patterns/abstract-factory)|не применяем|[8.5](08-gof-enterprise.md#p-factories)|—|
|Active Record|[PoEAA](https://martinfowler.com/eaaCatalog/activeRecord.html)|— (в старой книге нет)|[14.3](14-tactical-modelling.md#p-where-rules-live)|—|
|Adapter (GoF)|[RG](https://refactoring.guru/ru/design-patterns/adapter)|применён|[8.4](08-gof-enterprise.md#p-adapter-decorator-facade)|[11.4](11-our-infrastructure.md#p-hosts-bindings)|
|Agent traits|[51:20](https://youtu.be/_tSGby_q890?t=3080)|частично (форма); проверка на каждую правку — можно|[12.5](12-our-effect.md#p-talk-patterns)|—|
|Aggregates, domain events, repositories|[гид](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/)|частично (Run и `RunMove`; модели без методов; типизированный `where`)|[14.2](14-tactical-modelling.md#p-aggregate)|[14.4](14-tactical-modelling.md#p-functional-domain-model)|
|Anti-corruption layer|[гид](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/)|применён|[13.3](13-strategic-modelling.md#p-bounded-context)|[13.3](13-strategic-modelling.md#p-bounded-context)|
|API gateway|[m.io](https://microservices.io/patterns/apigateway.html)|частично (только маршрутизация); полный — можно|[17.3](17-styles.md#p-orchestration-driven)|—|
|arc42|[arc42](https://arc42.org/overview)|не применяем (только сопоставление)|[L6281][pb-L6281]|—|
|Architecture decision records|[гид](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/)|применён (одна страница, семь полей)|[6.5](06-architecture-vocabulary.md#p-adr-fitness)|[6.5](06-architecture-vocabulary.md#p-adr-fitness)|
|Atomic file writes|[22:47](https://youtu.be/_tSGby_q890?t=1367)|применён (`writeFileAtomic` Alchemy)|[12.5](12-our-effect.md#p-talk-patterns)|[12.5](12-our-effect.md#p-talk-patterns)|
|Backends for frontends|[Azure](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends)|можно|[17.3](17-styles.md#p-orchestration-driven)|—|
|Balancing coupling|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)|применён (сообщения только с id; use cases в одном процессе)|[6.3](06-architecture-vocabulary.md#p-coupling)|—|
|Branching conversations|[11:43](https://youtu.be/_tSGby_q890?t=703)|не применяем|[12.5](12-our-effect.md#p-talk-patterns)|—|
|C4 model|[c4](https://c4model.com/)|можно|[L6236][pb-L6236]|—|
|Capabilities in metadata|[8:20](https://youtu.be/_tSGby_q890?t=500)|не применяем|[12.5](12-our-effect.md#p-talk-patterns)|—|
|Carrying context|[15:50](https://youtu.be/_tSGby_q890?t=950)|применён|[2.7](02-effect-services-layers.md#p-carrying-context)|[12.5](12-our-effect.md#p-talk-patterns)|
|Channel Adapter|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ChannelAdapter.html)|применён|[7.4](07-integration-patterns.md#p-sending)|[10.3](10-our-messaging.md#p-sending-ours)|
|Claim Check|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/StoreInLibrary.html)|применён (только идентификаторы)|[7.6](07-integration-patterns.md#p-delivery-failures)|[10.2](10-our-messaging.md#p-message-channel-ours)|
|Code replication, shared services|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/)|репликация применена (значения); общий сервис — не применяем|[L6100][pb-L6100]|—|
|Command (GoF)|[RG](https://refactoring.guru/ru/design-patterns/command)|применён|[8.3](08-gof-enterprise.md#p-command)|[8.3](08-gof-enterprise.md#p-command)|
|Command Message|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CommandMessage.html)|частично (по поведению, не по имени)|[7.1](07-integration-patterns.md#p-message)|[10.2](10-our-messaging.md#p-message-channel-ours)|
|Comparing AI models|[34:22](https://youtu.be/_tSGby_q890?t=2062)|можно|[12.5](12-our-effect.md#p-talk-patterns)|[20.3](20-ports-roots.md#p-model-as-plugin)|
|Competing Consumers|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CompetingConsumers.html)|применён (масштабированием Lambda; 10 fiber'ов в процессе)|[7.5](07-integration-patterns.md#p-receiving)|[10.4](10-our-messaging.md#p-receiving-ours)|
|Composition Root|[Seemann](https://blog.ploeh.dk/2011/07/28/CompositionRoot/)|применён|[20.2](20-ports-roots.md#p-composition-root)|[11.2](11-our-infrastructure.md#p-stack-root)|
|Content-Based Router|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ContentBasedRouter.html)|не применяем|[7.7](07-integration-patterns.md#p-integration-others)|—|
|Context map|[гид](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/)|применён (связи); карта как документ — можно|[13.4](13-strategic-modelling.md#p-context-map)|[13.4](13-strategic-modelling.md#p-context-map)|
|Contracts, no stamp coupling|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)|применён|[6.3](06-architecture-vocabulary.md#p-coupling)|[19.2](19-rings-and-layers.md#p-module-layers)|
|Core, supporting, generic subdomains|[гид](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/)|можно (подписать модули)|[13.1](13-strategic-modelling.md#p-subdomains)|—|
|CQRS|[гид](https://software-architecture-guild.com/guide/architecture/domains/bounded-contexts/)|не применяем|[L5750][pb-L5750]|—|
|Data Mapper|[PoEAA](https://martinfowler.com/eaaCatalog/dataMapper.html)|применён|[8.6](08-gof-enterprise.md#p-enterprise)|[15.1](15-model-and-row.md#p-data-mapper)|
|Data ownership, one writer|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/)|— (departed: записи открыты, правила вызываются)|[6.2](06-architecture-vocabulary.md#p-modularity)|[13.3](13-strategic-modelling.md#p-bounded-context)|
|Data product, data mesh|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/managing-analytical-data/)|можно (представление расхода); mesh — не применяем|[L5933][pb-L5933]|—|
|Datatype Channel|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DatatypeChannel.html)|применён|[7.3](07-integration-patterns.md#p-datatype-channel)|[10.1](10-our-messaging.md#p-queue-redesign)|
|Dead Letter Channel|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DeadLetterChannel.html)|применён (его никто не читает)|[7.6](07-integration-patterns.md#p-delivery-failures)|[10.4](10-our-messaging.md#p-receiving-ours)|
|Decision models|[37:50](https://youtu.be/_tSGby_q890?t=2270)|можно (судья, проверка traits)|[12.5](12-our-effect.md#p-talk-patterns)|—|
|Decorator|[RG](https://refactoring.guru/ru/design-patterns/decorator)|применён (обёртки эффектов); обёртка сервиса — правило, пока без применения|[8.4](08-gof-enterprise.md#p-adapter-decorator-facade)|[20.4](20-ports-roots.md#p-wrap-or-compose)|
|Deep modules|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/)|применён|[6.2](06-architecture-vocabulary.md#p-modularity)|—|
|Documentation management|[гид](https://software-architecture-guild.com/guide/architecture/documentation/documentation-management/)|применён|[L6296][pb-L6296]|—|
|Domain Model|[PoEAA](https://martinfowler.com/eaaCatalog/domainModel.html)|— (в старой книге нет)|[14.3](14-tactical-modelling.md#p-where-rules-live)|[14.4](14-tactical-modelling.md#p-functional-domain-model)|
|Dynamic meta-schemas|[40:58](https://youtu.be/_tSGby_q890?t=2458)|не применяем|[12.5](12-our-effect.md#p-talk-patterns)|—|
|Errors that render themselves|[20:10](https://youtu.be/_tSGby_q890?t=1210)|применён (`httpApiStatus`); `ErrorReporter.ignore` — можно, с репортёром|[12.2](12-our-effect.md#p-one-tail)|[12.2](12-our-effect.md#p-one-tail)|
|Event Message|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventMessage.html)|применён (два сообщения ответа — с семантикой команды)|[7.1](07-integration-patterns.md#p-message)|[10.2](10-our-messaging.md#p-message-channel-ours)|
|Event sourcing|[гид](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/)|не применяем|[L5672][pb-L5672]|—|
|Event-Driven Consumer|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventDrivenConsumer.html)|применён|[7.5](07-integration-patterns.md#p-receiving)|[10.4](10-our-messaging.md#p-receiving-ours)|
|Event-driven style|[гид](https://software-architecture-guild.com/guide/architecture/styles/event-driven/)|частично (события и идемпотентные потребители; без outbox)|[17.4](17-styles.md#p-event-driven)|[18.4](18-our-app-in-each-style.md#p-our-pubsub)|
|EventStorming|[гид](https://software-architecture-guild.com/guide/architecture/domains/discovering-domains-and-contexts/)|можно|[L6045][pb-L6045]|—|
|Evolving the domain model|[гид](https://software-architecture-guild.com/guide/architecture/domains/domains-evolution/)|применён|[L6084][pb-L6084]|[14.3](14-tactical-modelling.md#p-where-rules-live)|
|Facade|[RG](https://refactoring.guru/ru/design-patterns/facade)|применён как Gateway|[8.4](08-gof-enterprise.md#p-adapter-decorator-facade)|[8.4](08-gof-enterprise.md#p-adapter-decorator-facade)|
|Factory Method|[RG](https://refactoring.guru/ru/design-patterns/factory-method)|не применяем (у нас фабрики классов)|[8.5](08-gof-enterprise.md#p-factories)|—|
|Fitness functions, dynamic|[гид](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/)|можно|[6.5](06-architecture-vocabulary.md#p-adr-fitness)|—|
|Fitness functions, static|[гид](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/)|применён как настройка|[6.5](06-architecture-vocabulary.md#p-adr-fitness)|[19.3](19-rings-and-layers.md#p-fitness-function)|
|Flow metrics|[гид](https://software-architecture-guild.com/guide/architecture/validation/architecture-metrics/)|можно|[L6381][pb-L6381]|—|
|Gateway (PoEAA)|[PoEAA](https://martinfowler.com/eaaCatalog/gateway.html)|применён|[8.6](08-gof-enterprise.md#p-enterprise)|[8.6](08-gof-enterprise.md#p-enterprise)|
|Goal–Question–Metric|[гид](https://software-architecture-guild.com/guide/architecture/validation/measuring-system-qualities/)|можно|[L6208][pb-L6208]|—|
|Hybrid governance|[гид](https://software-architecture-guild.com/guide/architecture/validation/architecture-governance/)|применён|[6.5](06-architecture-vocabulary.md#p-adr-fitness)|—|
|Idempotent Receiver|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html)|применён (по статусу, без таблицы обработанных id)|[7.6](07-integration-patterns.md#p-delivery-failures)|[10.4](10-our-messaging.md#p-receiving-ours)|
|Iframe RPC servers|[43:30](https://youtu.be/_tSGby_q890?t=2610)|не применяем|[12.5](12-our-effect.md#p-talk-patterns)|—|
|Invalid Message Channel|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/InvalidMessageChannel.html)|— (merged: слит с очередью недоставленных)|[L2282][pb-L2282]|—|
|Layered monolith|[гид](https://software-architecture-guild.com/guide/architecture/styles/layered-monolith/)|применён (внутри каждого модуля и как кольца)|[17.2](17-styles.md#p-layered-monolith)|[19.2](19-rings-and-layers.md#p-module-layers)|
|Mediator, Observer, Visitor, Template Method|[RG](https://refactoring.guru/ru/design-patterns/catalog)|не применяем|[8.7](08-gof-enterprise.md#p-gof-not-applied)|—|
|Message|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/Message.html)|применён|[7.1](07-integration-patterns.md#p-message)|[10.2](10-our-messaging.md#p-message-channel-ours)|
|Message Dispatcher|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageDispatcher.html)|частично (по каналу, не по содержимому)|[7.7](07-integration-patterns.md#p-integration-others)|—|
|Message Translator|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageTranslator.html)|применён|[7.4](07-integration-patterns.md#p-sending)|[10.3](10-our-messaging.md#p-sending-ours)|
|Messaging Gateway|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingGateway.html)|применён|[7.4](07-integration-patterns.md#p-sending)|[10.3](10-our-messaging.md#p-sending-ours)|
|Microkernel|[гид](https://software-architecture-guild.com/guide/architecture/styles/microkernel-monolith/)|можно (модель как плагин); целиком — не применяем|[17.2](17-styles.md#p-microkernel)|[20.3](20-ports-roots.md#p-model-as-plugin)|
|Microservices|[гид](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/)|не применяем|[17.3](17-styles.md#p-microservices)|[18.3](18-our-app-in-each-style.md#p-our-microservices)|
|Modular monolith|[гид](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)|применён, с четырьмя записанными отступлениями|[17.2](17-styles.md#p-modular-monolith)|[18.1](18-our-app-in-each-style.md#p-our-style-today)|
|Optimistic Offline Lock|[PoEAA](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html)|— (в старой книге нет)|[16.2](16-consistency.md#p-optimistic-concurrency)|[16.2](16-consistency.md#p-optimistic-concurrency)|
|Options thinking|[гид](https://software-architecture-guild.com/guide/architecture/validation/economic-analysis/)|применён на словах; числа — можно|[L6370][pb-L6370]|—|
|Orchestration and choreography|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/)|применён (use cases; события)|[17.4](17-styles.md#p-event-driven)|—|
|Orchestration-driven architecture|[гид](https://software-architecture-guild.com/guide/architecture/styles/orchestration-driven/)|не применяем|[17.3](17-styles.md#p-orchestration-driven)|[18.5](18-our-app-in-each-style.md#p-our-workflow)|
|Pipeline (pipes and filters)|[гид](https://software-architecture-guild.com/guide/architecture/styles/pipeline-monolith/)|не применяем|[17.2](17-styles.md#p-pipeline)|—|
|Point-to-Point Channel|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PointToPointChannel.html)|применён|[7.2](07-integration-patterns.md#p-point-to-point)|[10.2](10-our-messaging.md#p-message-channel-ours)|
|Polling Consumer|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PollingConsumer.html)|применён|[7.5](07-integration-patterns.md#p-receiving)|[10.4](10-our-messaging.md#p-receiving-ours)|
|Ports and Adapters|[Cockburn](https://alistair.cockburn.us/hexagonal-architecture/)|применён (на границе)|[20.1](20-ports-roots.md#p-ports-and-adapters)|[20.1](20-ports-roots.md#p-ports-and-adapters)|
|Process manager|[гид](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/)|частично (статус Run); как компонент — не применяем|[7.7](07-integration-patterns.md#p-integration-others)|[18.5](18-our-app-in-each-style.md#p-our-workflow)|
|Publish-Subscribe Channel|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PublishSubscribeChannel.html)|стоит применить (второй слушатель)|[7.2](07-integration-patterns.md#p-point-to-point)|[10.5](10-our-messaging.md#p-pubsub-ours)|
|Quality attribute scenarios|[гид](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/)|можно (и по каждому атрибуту)|[6.4](06-architecture-vocabulary.md#p-characteristics)|—|
|Query Object|[PoEAA](https://martinfowler.com/eaaCatalog/queryObject.html)|частично (типизированные объекты `where`)|[8.6](08-gof-enterprise.md#p-enterprise)|[15.6](15-model-and-row.md#p-repository-shape)|
|Registering layers|[50:24](https://youtu.be/_tSGby_q890?t=3024)|не применяем|[12.5](12-our-effect.md#p-talk-patterns)|[21.1](21-one-more.md#p-one-more-message)|
|Registry|[PoEAA](https://martinfowler.com/eaaCatalog/registry.html)|частично (статический)|[8.6](08-gof-enterprise.md#p-enterprise)|—|
|Repository|[PoEAA](https://martinfowler.com/eaaCatalog/repository.html)|применён|[8.6](08-gof-enterprise.md#p-enterprise)|[15.6](15-model-and-row.md#p-repository-shape)|
|Request-Reply, Correlation Identifier|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/RequestReply.html)|можно (потоковая выдача)|[7.7](07-integration-patterns.md#p-integration-others)|[9.4](09-one-message.md#p-not-in-journey)|
|Risk storming|[rs](https://riskstorming.com/)|можно|[L6336][pb-L6336]|—|
|Saga|[m.io](https://microservices.io/patterns/data/saga.html)|не применяем (вернуться, когда появится внешнее действие, которое надо отменять)|[7.7](07-integration-patterns.md#p-integration-others)|[18.5](18-our-app-in-each-style.md#p-our-workflow)|
|Scenario-based evaluation|[гид](https://software-architecture-guild.com/guide/architecture/validation/architecture-evaluation/)|можно|[L6323][pb-L6323]|—|
|Serverless (FaaS)|[Fowler](https://martinfowler.com/articles/serverless.html)|— (развёртывание, не стиль)|[17.5](17-styles.md#p-serverless)|[18.1](18-our-app-in-each-style.md#p-our-style-today)|
|Service Activator|[EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingAdapter.html)|применён|[7.5](07-integration-patterns.md#p-receiving)|[10.4](10-our-messaging.md#p-receiving-ours)|
|Service factories|[0:00](https://youtu.be/_tSGby_q890?t=0)|применён|[2.5](02-effect-services-layers.md#p-service-factories)|[12.5](12-our-effect.md#p-talk-patterns)|
|Service Layer|[PoEAA](https://martinfowler.com/eaaCatalog/serviceLayer.html)|применён|[8.6](08-gof-enterprise.md#p-enterprise)|[12.1](12-our-effect.md#p-services-ours)|
|Service mesh, sidecar|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/sharing/)|не применяем|[L5492][pb-L5492]|—|
|Service-based architecture|[гид](https://software-architecture-guild.com/guide/architecture/styles/service-based/)|частично (по ролям); по возможностям — можно|[17.3](17-styles.md#p-service-based)|[18.2](18-our-app-in-each-style.md#p-our-service-based)|
|Shared configuration|[29:32](https://youtu.be/_tSGby_q890?t=1772)|частично (типизированные ключи, хук конфигурации); сервис env — не применяем; `GitHub.Secrets` — можно|[2.8](02-effect-services-layers.md#p-shared-configuration)|[12.5](12-our-effect.md#p-talk-patterns)|
|Shared kernel|[гид](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/)|применён (контракт `user`, `packages/*`); `kernel/data` шире|[L836][pb-L836]|—|
|Space-based architecture|[гид](https://software-architecture-guild.com/guide/architecture/styles/space-based/)|не применяем|[17.3](17-styles.md#p-space-based)|—|
|Splitting the operational database|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/managing-operational-data/)|не применяем|[L5891][pb-L5891]|—|
|State (GoF)|[RG](https://refactoring.guru/ru/design-patterns/state)|не применяем (таблица переходов вместо него)|[8.2](08-gof-enterprise.md#p-state)|[14.4](14-tactical-modelling.md#p-functional-domain-model)|
|Strangler fig|[Fowler](https://martinfowler.com/bliki/StranglerFigApplication.html)|можно, при разделении|[17.6](17-styles.md#p-strangler-fig)|[18.6](18-our-app-in-each-style.md#p-order-of-moves)|
|Strategy|[RG](https://refactoring.guru/ru/design-patterns/strategy)|применён|[8.1](08-gof-enterprise.md#p-strategy)|[11.2](11-our-infrastructure.md#p-stack-root)|
|Table Module|[PoEAA](https://martinfowler.com/eaaCatalog/tableModule.html)|— (в старой книге нет)|[14.3](14-tactical-modelling.md#p-where-rules-live)|—|
|The architecture process, katas|[гид](https://software-architecture-guild.com/guide/architecture/fundamentals/architecture-process/)|не применяем|[L6405][pb-L6405]|—|
|The Layer is the plugin|[3:57](https://youtu.be/_tSGby_q890?t=237)|частично (листья хоста; не модель)|[2.6](02-effect-services-layers.md#p-layer-plugin)|[20.3](20-ports-roots.md#p-model-as-plugin)|
|Trade-off analysis|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/)|применён (поля Rejected и Cost, без матрицы)|[6.4](06-architecture-vocabulary.md#p-characteristics)|—|
|Trade-off: publish-subscribe vs point-to-point|[гид](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/)|выбран «точка — точка»; веер — стоит применить со вторым слушателем|[7.2](07-integration-patterns.md#p-point-to-point)|[18.4](18-our-app-in-each-style.md#p-our-pubsub)|
|Transaction Script|[PoEAA](https://martinfowler.com/eaaCatalog/transactionScript.html)|— (в старой книге нет)|[14.3](14-tactical-modelling.md#p-where-rules-live)|—|
|Transactional Outbox|[m.io](https://microservices.io/patterns/data/transactional-outbox.html)|стоит применить (застрявший Run в логе)|[7.6](07-integration-patterns.md#p-delivery-failures)|[10.5](10-our-messaging.md#p-outbox-ours)|
|Transactions local to a module|[гид](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)|— (departed: одна транзакция на use case)|[16.1](16-consistency.md#p-transaction-boundary)|[16.1](16-consistency.md#p-transaction-boundary)|
|Ubiquitous language|[гид](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/)|применён|[13.2](13-strategic-modelling.md#p-ubiquitous-language)|[13.2](13-strategic-modelling.md#p-ubiquitous-language)|
|Unit of Work|[PoEAA](https://martinfowler.com/eaaCatalog/unitOfWork.html)|не применяем|[8.6](08-gof-enterprise.md#p-enterprise)|—|
|Variant schemas|[26:00](https://youtu.be/_tSGby_q890?t=1560)|применён|[15.2](15-model-and-row.md#p-variant-schemas)|[15.2](15-model-and-row.md#p-variant-schemas)|
|View families|[гид](https://software-architecture-guild.com/guide/architecture/documentation/overview-documenting-architecture/)|применён|[L6270][pb-L6270]|—|

<a id="app-c"></a>
## Приложение В. Источники

Все ссылки книги по источникам, с главами, которые их цитируют. Номер главы стоит перед группой
страниц; «посл.» — послесловие.

**Гид Software Architecture Guild.** гл. 6:
[architecture](https://software-architecture-guild.com/guide/architecture/)
[balancing-coupling](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)
[contracts](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/)
[dimensions-of-coupling](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/)
[what-is-a-service](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-a-service/)
[what-is-modularity](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/)
[availability](https://software-architecture-guild.com/guide/architecture/characteristics/availability/)
[catalog](https://software-architecture-guild.com/guide/architecture/characteristics/catalog/)
[measuring-and-governing](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/)
[what-is-an-architecture-characteristic](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/)
[architectural-decision-records](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/)
[architecture-governance](https://software-architecture-guild.com/guide/architecture/validation/architecture-governance/);
гл. 6, 7:
[trade-off-analysis](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/);
гл. 6, 13:
[what-is-component](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/);
гл. 6, 17:
[foundations](https://software-architecture-guild.com/guide/architecture/styles/foundations/); гл.
7, 13:
[integration-of-bounded-contexts](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/);
гл. 13:
[bounded-contexts](https://software-architecture-guild.com/guide/architecture/domains/bounded-contexts/)
[what-is-the-business-domain](https://software-architecture-guild.com/guide/architecture/domains/what-is-the-business-domain/);
гл. 13, 14:
[modeling-business-domain](https://software-architecture-guild.com/guide/architecture/domains/modeling-business-domain/);
гл. 14:
[best-practices](https://software-architecture-guild.com/guide/architecture/domains/best-practices/)
[domain-model-building-blocks](https://software-architecture-guild.com/guide/architecture/domains/domain-model-building-blocks/)
[domains-evolution](https://software-architecture-guild.com/guide/architecture/domains/domains-evolution/);
гл. 17: [styles](https://software-architecture-guild.com/guide/architecture/styles/)
[event-driven](https://software-architecture-guild.com/guide/architecture/styles/event-driven/)
[layered-monolith](https://software-architecture-guild.com/guide/architecture/styles/layered-monolith/)
[microkernel-monolith](https://software-architecture-guild.com/guide/architecture/styles/microkernel-monolith/)
[modular-monolith](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/)
[orchestration-driven](https://software-architecture-guild.com/guide/architecture/styles/orchestration-driven/)
[pipeline-monolith](https://software-architecture-guild.com/guide/architecture/styles/pipeline-monolith/)
[selecting-a-style](https://software-architecture-guild.com/guide/architecture/styles/selecting-a-style/)
[service-based](https://software-architecture-guild.com/guide/architecture/styles/service-based/)
[space-based](https://software-architecture-guild.com/guide/architecture/styles/space-based/); гл.
17, 18:
[managing-distributed-workflows](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/)
[microservices-based](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/);
гл. 18:
[managing-operational-data](https://software-architecture-guild.com/guide/architecture/boundaries/managing-operational-data/).

**Enterprise Integration Patterns.** гл. 7:
[messaging](https://www.enterpriseintegrationpatterns.com/patterns/messaging/)
[ChannelAdapter](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ChannelAdapter.html)
[CommandMessage](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CommandMessage.html)
[CompetingConsumers](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CompetingConsumers.html)
[ContentBasedRouter](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ContentBasedRouter.html)
[CorrelationIdentifier](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CorrelationIdentifier.html)
[DatatypeChannel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DatatypeChannel.html)
[DeadLetterChannel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DeadLetterChannel.html)
[EventDrivenConsumer](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventDrivenConsumer.html)
[EventMessage](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventMessage.html)
[IdempotentReceiver](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html)
[Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/Message.html)
[MessageDispatcher](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageDispatcher.html)
[MessageTranslator](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageTranslator.html)
[MessagingAdapter](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingAdapter.html)
[MessagingGateway](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingGateway.html)
[PointToPointChannel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PointToPointChannel.html)
[PollingConsumer](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PollingConsumer.html)
[ProcessManager](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ProcessManager.html)
[PublishSubscribeChannel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PublishSubscribeChannel.html)
[RequestReply](https://www.enterpriseintegrationpatterns.com/patterns/messaging/RequestReply.html)
[StoreInLibrary](https://www.enterpriseintegrationpatterns.com/patterns/messaging/StoreInLibrary.html).

**refactoring.guru.** гл. 8:
[abstract-factory](https://refactoring.guru/ru/design-patterns/abstract-factory)
[adapter](https://refactoring.guru/ru/design-patterns/adapter)
[catalog](https://refactoring.guru/ru/design-patterns/catalog)
[command](https://refactoring.guru/ru/design-patterns/command)
[facade](https://refactoring.guru/ru/design-patterns/facade)
[factory-method](https://refactoring.guru/ru/design-patterns/factory-method)
[state](https://refactoring.guru/ru/design-patterns/state)
[strategy](https://refactoring.guru/ru/design-patterns/strategy); гл. 8, 20:
[decorator](https://refactoring.guru/ru/design-patterns/decorator).

**Фаулер и другие авторы.** гл. 7: [saga](https://microservices.io/patterns/data/saga.html); гл. 8:
[eaaCatalog](https://martinfowler.com/eaaCatalog/)
[gateway](https://martinfowler.com/eaaCatalog/gateway.html)
[queryObject](https://martinfowler.com/eaaCatalog/queryObject.html)
[registry](https://martinfowler.com/eaaCatalog/registry.html)
[repository](https://martinfowler.com/eaaCatalog/repository.html)
[serviceLayer](https://martinfowler.com/eaaCatalog/serviceLayer.html)
[unitOfWork](https://martinfowler.com/eaaCatalog/unitOfWork.html); гл. 8, 15:
[dataMapper](https://martinfowler.com/eaaCatalog/dataMapper.html); гл. 14:
[AnemicDomainModel](https://martinfowler.com/bliki/AnemicDomainModel.html)
[activeRecord](https://martinfowler.com/eaaCatalog/activeRecord.html)
[domainModel](https://martinfowler.com/eaaCatalog/domainModel.html)
[tableModule](https://martinfowler.com/eaaCatalog/tableModule.html)
[transactionScript](https://martinfowler.com/eaaCatalog/transactionScript.html); гл. 16:
[optimisticOfflineLock](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html); гл. 17:
[serverless](https://martinfowler.com/articles/serverless.html)
[StranglerFigApplication](https://martinfowler.com/bliki/StranglerFigApplication.html); гл. 19:
[the-clean-architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html);
гл. 19, 20: [hexagonal-architecture](https://alistair.cockburn.us/hexagonal-architecture/); гл. 20:
[CompositionRoot](https://blog.ploeh.dk/2011/07/28/CompositionRoot/).

**Effect 4.2.0.** гл. 1: [effect](https://effect.website/docs/v4/api/effect)
[01_effect-gen](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/01_effect-gen.ts)
[02_effect-fn](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/02_effect-fn.ts)
[10_creating-effects](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/10_creating-effects.ts)
[10_run-main](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/06_running/10_run-main.ts)
[cause](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/cause.md)
[error-handling](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/error-handling.md)
[generators](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/generators.md)
[runtime](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/runtime.md)
[yieldable](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/yieldable.md)
[04_errors](https://github.com/Effect-TS/effect/tree/effect%404.2.0/ai-docs/src/01_effect/04_errors);
гл. 1, 2:
[Effect](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Effect.ts); гл.
2:
[01_service](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/01_service.ts)
[10_reference](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/10_reference.ts)
[20_layer-composition](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/20_layer-composition.ts)
[20_layer-unwrap](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/03_services/20_layer-unwrap.ts)
[20_layer-launch](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/06_running/20_layer-launch.ts)
[layer-memoization](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/layer-memoization.md)
[services](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/services.md)
[Config](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Config.ts)
[ConfigProvider](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/ConfigProvider.ts)
[Layer](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Layer.ts); гл.
5:
[10_basics](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/40_sql/10_basics.ts)
[SqlClient](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/sql/SqlClient.ts);
гл. 10:
[PersistedQueue](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/persistence/PersistedQueue.ts);
гл. 12:
[20_reason-errors](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/04_errors/20_reason-errors.ts);
гл. 18:
[Workflow](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/workflow/Workflow.ts);
гл. 20:
[AnthropicLanguageModel](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/ai/anthropic/src/AnthropicLanguageModel.ts).

**Доклад «Advanced Effect Design Patterns».** гл. 2, 12: [видео](https://youtu.be/_tSGby_q890)
[0:00](https://youtu.be/_tSGby_q890?t=0) [29:32](https://youtu.be/_tSGby_q890?t=1772)
[3:57](https://youtu.be/_tSGby_q890?t=237) [15:50](https://youtu.be/_tSGby_q890?t=950); гл. 2, 15:
[slides.md](https://github.com/harrysolovay/effect-miami/blob/936e06aaf74e68118bde554c1b9dc1069cc8129b/slides.md?plain=1);
гл. 12: [20:10](https://youtu.be/_tSGby_q890?t=1210) [22:47](https://youtu.be/_tSGby_q890?t=1367)
[34:22](https://youtu.be/_tSGby_q890?t=2062) [37:50](https://youtu.be/_tSGby_q890?t=2270)
[40:58](https://youtu.be/_tSGby_q890?t=2458) [43:30](https://youtu.be/_tSGby_q890?t=2610)
[50:24](https://youtu.be/_tSGby_q890?t=3024) [51:20](https://youtu.be/_tSGby_q890?t=3080)
[8:20](https://youtu.be/_tSGby_q890?t=500) [11:43](https://youtu.be/_tSGby_q890?t=703); гл. 12, 15:
[26:00](https://youtu.be/_tSGby_q890?t=1560).

**Alchemy 2.0.0-beta.88.** гл. 2: [secrets](https://alchemy.run/environments/secrets/); гл. 3:
[local-development](https://alchemy.run/aws/local-development/) [cli](https://alchemy.run/cli/)
[dev](https://alchemy.run/cli/dev/) [dev-servers](https://alchemy.run/command/dev-servers/)
[stages](https://alchemy.run/environments/stages/)
[worktrees](https://alchemy.run/environments/worktrees/)
[provider](https://alchemy.run/infrastructure-as-code/provider/)
[resource-lifecycle](https://alchemy.run/infrastructure-as-code/resource-lifecycle/)
[resource](https://alchemy.run/infrastructure-as-code/resource/)
[binding](https://alchemy.run/infrastructure-as-effects/binding/)
[event-sources](https://alchemy.run/infrastructure-as-effects/event-sources/)
[layers](https://alchemy.run/infrastructure-as-effects/layers/)
[phases](https://alchemy.run/infrastructure-as-effects/phases/)
[runtime](https://alchemy.run/infrastructure-as-effects/runtime/)
[state-store](https://alchemy.run/state-store/); гл. 3, 4:
[lambda](https://alchemy.run/aws/compute/lambda/); гл. 3, 11:
[stack](https://alchemy.run/infrastructure-as-code/stack/); гл. 4:
[drizzle-aurora](https://alchemy.run/aws/data/drizzle-aurora/)
[rds](https://alchemy.run/aws/data/rds/) [iam](https://alchemy.run/aws/iam/)
[sqs](https://alchemy.run/aws/messaging/sqs/); гл. 4, 11:
[web-functions](https://alchemy.run/aws/compute/web-functions/); гл. 4, 18:
[sns](https://alchemy.run/aws/messaging/sns/); гл. 11: [ecs](https://alchemy.run/aws/compute/ecs/);
гл. 11, 17: [choosing-a-runtime](https://alchemy.run/aws/compute/choosing-a-runtime/); гл. 18:
[effect-workflows](https://alchemy.run/aws/compute/effect-workflows/)
[eventbridge](https://alchemy.run/aws/messaging/eventbridge/).

**Drizzle 1.0.0-rc.6.** гл. 5:
[indexes-constraints](https://orm.drizzle.team/docs/indexes-constraints)
[migrations](https://orm.drizzle.team/docs/migrations)
[relations](https://orm.drizzle.team/docs/relations)
[sql-schema-declaration](https://orm.drizzle.team/docs/sql-schema-declaration).

**AWS.** гл. 4:
[sqs-dead-letter-queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html)
[sqs-visibility-timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)
[aurora-serverless-v2-auto-pause](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html)
[aurora-serverless-v2.how-it-works](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.how-it-works.html)
[introduction](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)
[gettingstarted-limits](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html)
[lambda-runtime-environment](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html)
[services-sqs-configure](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html)
[services-sqs-errorhandling](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html)
[urls-configuration](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html)
[sns-sqs-as-subscriber](https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html); гл.
17: [welcome](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html).

**Postgres.** гл. 5:
[index-unique-checks](https://www.postgresql.org/docs/current/index-unique-checks.html)
[indexes-partial](https://www.postgresql.org/docs/current/indexes-partial.html)
[queries-table-expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html);
гл. 5, 15: [ddl-constraints](https://www.postgresql.org/docs/current/ddl-constraints.html); гл. 5,
16: [explicit-locking](https://www.postgresql.org/docs/current/explicit-locking.html)
[transaction-iso](https://www.postgresql.org/docs/current/transaction-iso.html).

**HTTP.** гл. 16: [rfc9110](https://www.rfc-editor.org/rfc/rfc9110).

**Послесловие.** [ai-docs](https://github.com/Effect-TS/effect/tree/effect%404.2.0/ai-docs/src)
[what-is-alchemy](https://alchemy.run/what-is-alchemy/)
[Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)
[SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html)
[mvcc](https://www.postgresql.org/docs/current/mvcc.html); гид и EIP — выше.

**Наш репозиторий.** [`docs/knowledge/`](../../knowledge/) — решения, глоссарий, архитектура, база,
AWS; старая книга [`patterns-book.md`][pb] на коммите `fc595fc6ab` — во всех
главах.

<a id="app-d"></a>
## Приложение Г. Чего мы не делаем; где старый текст

**Не применяем**, с причиной из старой книги (приложение Б и глава 25,
[patterns-book.md:4772][pb-L4772]):

- **Microservices** — одна команда, общие транзакции.
- **Space-based** — нагрузка — это минуты работы модели, а не миллисекунды базы.
- **Orchestration-driven** — ответ — пять шагов в одной функции; транзакция только у записи ответа.
- **Pipeline** — ответ — один Run в одной функции; транзакция только у записи ответа.
- **Saga** — одна база, одна локальная транзакция; вернуться с внешним действием, которое надо
  отменять.
- **Event sourcing, CQRS** — история Run есть в логах и в тексте `failure`; чтение одно,
  вложенное.
- **Разделение базы, data mesh** — ни один повод к разделению не срабатывает.
- **Service mesh** — нет трафика между сервисами.
- **Content-Based Router** — один тип на канал.
- **GoF State, Factory Method, Abstract Factory** — таблица переходов; фабрики классов.
- **Mediator, Observer, Visitor, Template Method, Unit of Work** — строятся на наследовании или
  графе объектов; `Transaction.run` пишет явно.
- **Registering layers, Capabilities in metadata** — теряется проверка `tsc`; все возможности
  обязательны.
- **Branching conversations, Dynamic meta-schemas, Iframe RPC** — история в Postgres; схемы
  известны при компиляции; в браузере нет ключей.
- **arc42, процесс и каты** — только сопоставление; процесс — это lab.

**Карта старой книги** (`cuts.md`): ничего не удалено, всё сжато, вынесено в ссылку или в
приложение.

|Старая часть (строки)|Где теперь|
|---|---|
|Вводная, словарь, карта (1–173)|вводная часть; прил. А|
|I. Кольца, порты, корни (184–452)|гл. 11, 19, 20|
|II. Архитектура по гиду (453–1577)|гл. 6, 13, 14, 16, 17|
|III. Обмен сообщениями (1578–2367)|гл. 7, 9, 10, 16|
|IV. Паттерны доклада (2368–3737)|гл. 2, 12, 15; модели и агенты — только по ссылке|
|V. Паттерны кода (3738–4329)|гл. 8, 14, 15, 20|
|VI. Стоит, можно, не применяем (4330–5114)|гл. 10, 18, 20; прил. Б, Г|
|VII. Стили, которых у нас нет (5115–6439)|гл. 13, 17, 18; гл. 31–33 — только по ссылке|
|VIII. Инструменты (6440–7644)|гл. 3, 4, 10, 11, 14, 18, 20|
|Приложения А–В (7645–7983)|прил. А, Б, В|

[pb]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1
[pb-L2282]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L2282
[pb-L4330]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4330
[pb-L4772]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4772
[pb-L5492]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5492
[pb-L5672]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5672
[pb-L5750]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5750
[pb-L5891]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5891
[pb-L5933]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5933
[pb-L6045]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6045
[pb-L6084]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6084
[pb-L6100]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6100
[pb-L6208]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6208
[pb-L6236]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6236
[pb-L6270]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6270
[pb-L6281]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6281
[pb-L6296]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6296
[pb-L6323]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6323
[pb-L6336]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6336
[pb-L6370]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6370
[pb-L6381]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6381
[pb-L6405]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6405
[pb-L7735]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L7735
[pb-L836]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L836
