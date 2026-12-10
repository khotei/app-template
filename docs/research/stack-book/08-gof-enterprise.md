## Глава 8. Паттерны GoF и корпоративных приложений, прочитанные функционально

### Зачем эта глава

12-09 Вы спросили: «Maybe … there are desing patterns? Like in GoF». Эта глава даёт имена из двух
каталогов: «банды четырёх» (GoF, *Design Patterns*, 1994; по-русски —
[refactoring.guru](https://refactoring.guru/ru/design-patterns/catalog)) и Фаулера (PoEAA,
[каталог](https://martinfowler.com/eaaCatalog/)). Главное, что нужно унести: паттерн GoF — это
роль и способ взаимодействия, а не форма класса. В языке, где функция — обычное значение, многие
паттерны становятся записью из функций или функцией-обёрткой, а интерфейс — формой сервиса Effect.
После главы Вы узнаете Strategy, State, Command, Adapter, Decorator, Facade и фабрики в
функциональном виде, назовёте корпоративные паттерны в нашем коде и скажете, какие паттерны на
наследовании мы не применяем и почему.

<a id="p-strategy"></a>
### 8.1 Strategy — взаимозаменяемый алгоритм

#### Определение

**Strategy (стратегия)** — семейство взаимозаменяемых вариантов поведения за одним интерфейсом;
вызывающий код выбирает вариант и не ветвится. Зачем: цепочка `if` по виду заставляет при новом
виде искать каждый `if`. В функциональной форме стратегия — строка таблицы, где ключ — закрытое
объединение типов, а значение — функция или значение. `satisfies Record<Key, …>` делает таблицу
полной: новый ключ не пройдёт проверку типов, пока у него нет строки. Цена: все варианты лежат в
одной таблице; таблица простых значений — скорее настройка, чем стратегия, но правило то же.

#### Из источника

«Стратегия — это поведенческий паттерн проектирования, который определяет семейство схожих
алгоритмов…» ([refactoring.guru: Стратегия](https://refactoring.guru/ru/design-patterns/strategy)).

![GoF Strategy: клиент ставит контексту стратегию, контекст вызывает её через интерфейс и не знает,
какая у него.](figures/19-strategy-a-generic.svg)
<a id="fig-8-1"></a>
*Рис. 8.1 — GoF Strategy: клиент ставит контексту стратегию, контекст вызывает её через интерфейс.*

#### У нас

```ts
// runtime/apps/api.app.ts:16-19
const secureCookieByKind = { deploy: true, dev: false } as const satisfies Record<
  StageKind,
  boolean
>
```

Строку по виду стадии выбирает один селектор, `CurrentStage.pick`
([current-stage.ts:12-17](../../../runtime/common/current-stage.ts#L12-L17)); разбор в
[гл. 11, инфраструктура у нас](11-our-infrastructure.md). **Применён.**

Подробнее: [старая книга, Strategy][pb-L3756] — восемь таблиц `*ByKind`.

<a id="p-state"></a>
### 8.2 State против таблицы переходов

#### Определение

**GoF State (состояние)** — объект на каждое состояние; контекст передаёт поведение текущему
объекту, а тот выбирает следующее состояние. Зачем: когда поведение объекта сильно разное в разных
состояниях, `switch` по статусу расползается по всем методам. **Таблица переходов** решает задачу
проще: данные говорят, куда можно перейти из каждого статуса, одна функция это проверяет.

```ts
// application/chat/domain/run-move.ts:13-18
const moveRunRules = {
  queued: ['generating', 'failed'],
  generating: ['done', 'failed'],
  done: [],
  failed: [],
} as const satisfies Record<RunStatus, ReadonlyArray<RunStatus>>
```

Почему у Run таблица (решение 11-09 — 11-13, модель Run). Статус хранится столбцом в Postgres;
поведение Run от статуса не меняется, меняется только список разрешённых переходов; модели у нас без
методов ([model-rules.md:14](../../../.claude/rules/drizzle/model-rules.md#L14)). Цена таблицы:
недопустимый переход виден при запуске — `ensureRunMove` завершает эффект с
`RunStatusInvalidError` ([run-move.ts:21-28](../../../application/chat/domain/run-move.ts#L21-L28)),
а не при компиляции. Цена GoF State: четыре класса с методами, декодирование строки в нужный класс,
таблица, разнесённая по классам.

#### Из источника

«Состояние — это поведенческий паттерн проектирования, который позволяет объектам менять
поведение…» ([refactoring.guru: Состояние](https://refactoring.guru/ru/design-patterns/state)).

![GoF State: документ делегирует publish объекту своего состояния, и каждое состояние ставит
следующее.](figures/19-state-a-generic.svg)
<a id="fig-8-2"></a>
*Рис. 8.2 — GoF State: документ передаёт вызов объекту текущего состояния, а тот задаёт следующее.*

#### У нас

`moveRunRules` и `RunMove`; разбор в [гл. 14, тактическое моделирование](14-tactical-modelling.md).
GoF State — **не применяем (таблица переходов вместо него)**.

Подробнее: [старая книга, State][pb-L3896] — цена и признак, когда переходить.

<a id="p-command"></a>
### 8.3 Command — запрос как объект

**Command (команда)** превращает запрос в отдельное значение со всеми его данными: его можно
сохранить, записать в лог, проверить в тесте и выполнить позже исполнителем, который не знает
содержимого. Цена небольшая: ещё один тип для запроса. «Команда — это поведенческий паттерн
проектирования, который превращает запросы в объекты…»
([refactoring.guru: Команда](https://refactoring.guru/ru/design-patterns/command)). У нас
`StageCommand.buildReset` возвращает список команд Alchemy как данные, исполнитель запускает их по
порядку, тесты проверяют список без процессов
([stage-command.ts:52-56](../../../scripts/stage/stage-command.ts#L52-L56)). В обмене сообщениями
та же идея — Command Message ([гл. 7, паттерны интеграции](07-integration-patterns.md#p-message)).
**Применён.**

<a id="p-adapter-decorator-facade"></a>
### 8.4 Adapter, Decorator, Facade

#### Определение

**Adapter (адаптер)** даёт объект с нужным интерфейсом поверх объекта с другим. В Effect адаптер —
это `Layer`, который строит ожидаемый сервис из другого. Цена: по адаптеру на каждый хост и каждый
внешний клиент.

**Decorator (декоратор)** оборачивает объект в другой с тем же интерфейсом и добавляет поведение
до или после вызова; обёртки складываются. В Effect «объект» — это эффект, а декоратор — функция
`Effect<A, E, R> → Effect<A, E', R'>`, которую ставят в `pipe` после шага. Цена: порядок обёрток
важен, а типы его не всегда показывают; цепочку читают изнутри наружу.

**Facade (фасад)** — один простой вход в сложную подсистему. Цена: фасад легко раздуть до места,
куда складывают всё подряд.

#### Из источника

refactoring.guru: адаптер «позволяет объектам с несовместимыми интерфейсами…»
([Адаптер](https://refactoring.guru/ru/design-patterns/adapter)); декоратор «позволяет динамически
добавлять объектам…» ([Декоратор](https://refactoring.guru/ru/design-patterns/decorator)); фасад
«предоставляет простой интерфейс к сложной…» ([Фасад](https://refactoring.guru/ru/design-patterns/facade)).

![Декоратор: в GoF обёртки с одним интерфейсом; у нас стопки обёрток эффекта, которые читают изнутри
наружу.](figures/20-decorator.svg)
<a id="fig-8-3"></a>
*Рис. 8.3 — Декораторы как вложенные обёртки: вызов модели под `LlmCall.ask` и `Effect.fn`.*

#### У нас

- **Adapter.** `RawQueue.layerSqsBinding` даёт `send(имя, тело)` поверх `SendMessage` из Alchemy
  ([raw-queue.ts:150-167](../../../packages/aws/queue/raw-queue.ts#L150-L167)). **Применён.**
- **Decorator.** `Transaction.run` оборачивает эффект в транзакцию
  ([db-transaction.ts:14-15](../../../packages/db/db-transaction.ts#L14-L15)); `LlmCall.ask`
  добавляет повторы и разбор ошибки
  ([llm-call.ts:45-59](../../../kernel/llm/llm-call.ts#L45-L59)) и стоит в цепочке
  `Effect.fn('ChatAssistant.summarise')(…, LlmCall.ask, …)`
  ([chat-assistant.llm.ts:167-176](../../../application/chat/infrastructure/chat-assistant.llm.ts#L167-L176)).
  Для сервисов Ваше правило «wrap or compose» задаёт обёртку
  ([decisions.md:555](../../../docs/knowledge/decisions.md#L555)), но ни один сервис её пока не
  использует. **Применён (обёртки эффектов; обёртка сервиса — правило, пока не понадобилась).**
- **Facade.** `ChatAssistant` — три метода в словах чата поверх моделей, промптов и повторов
  ([chat-assistant.llm.ts:100](../../../application/chat/infrastructure/chat-assistant.llm.ts#L100)).
  **Применён как Gateway** (8.6).

Разбор в [гл. 20, порты и корни композиции](20-ports-roots.md).

<a id="p-factories"></a>
### 8.5 Фабрики

**Factory Method (фабричный метод)** — метод создания, который подклассы переопределяют, а базовый
класс вызывает, не зная продукта. **Abstract Factory (абстрактная фабрика)** — интерфейс, который
создаёт семейство связанных продуктов; на каждое семейство своя реализация
([Фабричный метод](https://refactoring.guru/ru/design-patterns/factory-method),
[Абстрактная фабрика](https://refactoring.guru/ru/design-patterns/abstract-factory)). У нас другое:
фабрика классов — функция, аргументы на входе, класс на выходе, ничего не переопределяется:
`AuroraDatabase(id, props)`
([aurora-database.template.ts:80](../../../runtime/templates/aurora-database.template.ts#L80)),
`QueueMessage`, фабрики сервисов из [гл. 2, сервисы и Layer](02-effect-services-layers.md).
Factory Method — **не применяем (у нас фабрики классов)**. Abstract Factory, например фабрика
«хоста», — **не применяем**: Lambda api подключает четыре зависимости, Lambda воркера одну, и
интерфейс хоста дал бы воркеру методы, которые нечем заполнить.

Подробнее: [старая книга, фабрики][pb-L4061] — рисунки «до и после».

<a id="p-enterprise"></a>
### 8.6 Корпоративные паттерны (PoEAA): от Service Layer до Unit of Work

**[Service Layer](https://martinfowler.com/eaaCatalog/serviceLayer.html) (слой сервисов)** — «Defines
an application's boundary with a layer of services that establishes a set of available
operations…». Зачем: api и воркер вызывают одни операции, и правило не расходится. Цена: один поток
может идти через сервис и сценарий (use case), читать приходится в двух местах. У нас
`application/*/services/` и `application/use-cases/`. **Применён.**

**[Repository](https://martinfowler.com/eaaCatalog/repository.html) (репозиторий)** — «Mediates
between the domain and data mapping layers using a collection-like interface for accessing domain
objects». Зачем: сервис просит «чат пользователя по id», а не строит SQL. Цена: ещё один тип записи.
У нас `kernel/data/<store>/<entity>.repository.ts`, например
[chat.repository.ts:19](../../../kernel/data/chat/chat.repository.ts#L19). **Применён.**

**[Data Mapper](https://martinfowler.com/eaaCatalog/dataMapper.html) (преобразователь данных)** —
переносит данные между объектами и базой, не связывая их. У нас необычная форма: модель
(`Model.Class`) сама служит кодеком своей строки через `RowCodec`
([schema-row-codec.ts:89](../../../packages/schema/schema-row-codec.ts#L89)), отдельного класса
преобразователя нет; разбор в [гл. 15, модель и строка](15-model-and-row.md). **Применён.** Рядом
**[Query Object](https://martinfowler.com/eaaCatalog/queryObject.html)** — запрос как объект: у нас
типизированные объекты `where` (`Where.encode`,
[data-where.ts:42](../../../kernel/data/data-where.ts#L42)). **Частично (типизированные объекты
`where`).**

![Repository и Data Mapper: where кодируется в запрос, репозиторий возвращает строку как сущность,
RowCodec декодирует её в модель Chat.](figures/21-repository-mapper.svg)
<a id="fig-8-4"></a>
*Рис. 8.4 — `ChatService.getOne` спрашивает `ChatRepository` по `where`, `RowCodec` делает из
строки `Chat`.*

**[Gateway](https://martinfowler.com/eaaCatalog/gateway.html) (шлюз)** — «An object that
encapsulates access to an external system or resource». Зачем: вызывающий не видит клиента,
настроек, повторов. Цена: внешняя система зашита внутрь. У нас `ChatAssistant` и `RawQueue`.
**Применён.**

**[Registry](https://martinfowler.com/eaaCatalog/registry.html) (реестр)** — «A well-known object
that other objects can use to find common objects and services». У нас это константа, а не служба
поиска: `AppQueueMessages`, из которого выводятся очереди и Lambda
([queue-messages.ts:8](../../../application/queue-messages.ts#L8)). **Частично (статический).**

**[Unit of Work](https://martinfowler.com/eaaCatalog/unitOfWork.html) (единица работы)** — хранит
список изменённых объектов и записывает их вместе в конце. У нас этого нет: `Transaction.run` —
транзакция вокруг явных записей, каждая запись уходит в базу, когда выполняется
([db-transaction.ts:4-17](../../../packages/db/db-transaction.ts#L4-L17)). Нужду Unit of Work
(«эти записи вместе или никак») закрывает транзакция на соединении из контекста. **Не применяем.**

Подробнее: [старая книга, гл. 21][pb-L4109] — код каждого паттерна.

<a id="p-gof-not-applied"></a>
### 8.7 Чего мы не применяем

Паттерны, построенные на наследовании или графе объектов, **не применяем**. **Template Method**
вешает шаги на переопределение в подклассах, а мы растём композицией («wrap or compose»).
**Visitor** нужен для двойной диспетчеризации по иерархии классов; у нас закрытые объединения и
таблицы или `Match`, полноту которых проверяет `tsc`. **Mediator** дублировал бы сценарий, который
уже упорядочивает модули. **Observer** в памяти процесса потерял бы событие вместе с процессом;
наши события идут через SQS, который их хранит. Подробнее:
[старая книга][pb-L4934].

### Запомнить

- Паттерн GoF — роль и взаимодействие; с функциями как значениями Strategy становится таблицей
  `satisfies Record<Key, …>`, а Decorator — функцией над эффектом в `pipe`.
- Run — таблица переходов `moveRunRules`, а не GoF State: поведение от статуса не меняется, меняются
  только разрешённые переходы.
- Адаптер в Effect — `Layer`, который строит нужный сервис из другого.
- Наши фабрики — фабрики классов, не Factory Method и не Abstract Factory.
- Service Layer, Repository, Data Mapper (через `RowCodec`) и Gateway применены; Unit of Work нет —
  его нужду закрывает `Transaction.run`.

### Применить

Файл: [run-move.ts](../../../application/chat/domain/run-move.ts).

1. Создайте worktree `book-ch08-state` от `main`.
2. В отдельном файле набросайте те же переходы как GoF State: класс на статус (`QueuedRun`,
   `GeneratingRun`, `DoneRun`, `FailedRun`), у каждого только его методы перехода.
3. Добавьте мысленно статус `cancelled` (из `queued` и `generating`) в обе версии и посчитайте
   места, которые он трогает.
4. Сравните с ответом ниже, затем удалите worktree.

<details>
<summary>Ответ</summary>

Таблица — пять мест:

- `'cancelled'` в `RunStatus`
  ([run.model.ts:11](../../../application/chat/domain/run.model.ts#L11));
- `'cancelled'` в `runStatuses`
  ([run.table.ts:40](../../../kernel/data/chat/run.table.ts#L40)): это перечень Postgres
  `run_status`, значит, нужна миграция;
- строка `cancelled: []` и `'cancelled'` в двух списках `moveRunRules`
  ([run-move.ts:13-18](../../../application/chat/domain/run-move.ts#L13-L18));
- строка в `chatStates` ([chat-state.ts:7-12](../../../application/chat/domain/chat-state.ts#L7-L12));
- новый метод `RunMove.cancel`
  ([run-move.ts:40-52](../../../application/chat/domain/run-move.ts#L40-L52)).

Недостающие строки двух `Record<RunStatus, …>` `tsc` укажет сам. GoF State: новый класс, метод
`cancel` в `QueuedRun` и `GeneratingRun`, ветка в декодировании строки в класс, плюс те же
`RunStatus`, перечень с миграцией и `chatStates`. Разница в числе понятий и мест, а не в числе
строк. Ваш набросок — **набросок, не компилировался**.

</details>

### Проверить себя

1. Чем становится Strategy, когда функция — обычное значение?
2. Почему Run — таблица переходов, а не GoF State?
3. Что у нас играет роль Unit of Work?

<details>
<summary>Ответы</summary>

1. Строкой таблицы, ключ которой — закрытое объединение, а полноту проверяет
   `satisfies Record<Key, …>` (8.1).
2. Поведение Run от статуса не меняется, меняется только список переходов, а статус — столбец в
   таблице (8.2).
3. `Transaction.run` на соединении из контекста: записи внутри коммитятся вместе, но изменения никто
   не отслеживает, так что это не Unit of Work (8.6).

</details>

[pb-L3756]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L3756
[pb-L3896]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L3896
[pb-L4061]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4061
[pb-L4109]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4109
[pb-L4934]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4934
