# Часть IV. Монолит и микросервисы

Эта часть отвечает на Ваш вопрос от 10 декабря: «Monolith vs Micro services and different
realisations of it». Глава 17 ставит стили рядом: как каждый режет систему, где держит данные и чем
платит. Глава 18 переносит в каждый стиль наше приложение: что изменится в коде, в стеке и в счёте и
какой сигнал оправдал бы переход. Обзорной картинки у части нет: её роль играет сетка стилей
(рис. 17.1).

## Глава 17. Стили и их реализации: от слоистого монолита до бессерверных функций

### Зачем эта глава

Вы спросили, чем монолит отличается от микросервисов и какие у них бывают реализации. Здесь у
каждого стиля определение, одна цитата из
[Software Architecture Guild](https://software-architecture-guild.com/guide/architecture/styles/)
и статус у нас. После главы Вы отличите стиль (как разрезана система) от развёртывания (процессы,
контейнеры, функции) и поставите любой стиль в сетку из трёх осей.

<a id="fig-17-1"></a>
![Девять стилей в одной сетке](figures/n17-styles-matrix.svg)
*Рис. 17.1 — Девять стилей в одной сетке: сколько единиц развёртывания, чьи данные и как части
говорят друг с другом.*

### 17.1 Оси, по которым различаются стили

<a id="p-architecture-style"></a>

#### Определение

**Стиль архитектуры** (architecture style) — именованная крупная форма системы: из каких частей она
состоит, за что отвечает каждая и как им разрешено взаимодействовать. Стиль нужен, чтобы заранее
выбрать, чем платить: он сужает выбор так, что одни характеристики даются легко, а другие дорого.
Паттерн мельче стиля: один паттерн (CQRS, Outbox) ставят в разные стили.

Стили различаются по трём осям:

| Ось | Вопрос | Значения |
|---|---|---|
| Развёртывание | сколько частей выкатывают отдельно | одна; несколько крупных; много мелких |
| Данные | кто владеет записями | одна база; база на сервис; данные в памяти |
| Связь | как часть зовёт часть | вызов в процессе; HTTP; сообщения через брокер |

Выбирают стиль по характеристикам, которые системе важнее всего; у нас это цена в простое, задержка
ответа и то, что систему ведёт один человек
([гл. 6, словарь архитектуры](06-architecture-vocabulary.md)). Стиль не бывает «лучше» вообще,
только лучше для выбранных характеристик.

#### Из источника

> Styles set the city grid; patterns are building types (such as a school or a firehouse) that you
> place on it.

— [guide › Foundations › What an Architecture Style
Is](https://software-architecture-guild.com/guide/architecture/styles/foundations/#what-an-architecture-style-is-and-isnt).
Гид называет две оси, разрез кода и развёртывание
([Where Styles
Apply](https://software-architecture-guild.com/guide/architecture/styles/foundations/#where-styles-apply));
данные мы вынесли в третью, потому что на ней расходятся наши решения.

Подробнее:
[guide › Selecting a
Style](https://software-architecture-guild.com/guide/architecture/styles/selecting-a-style/#what-different-styles-optimize-and-sacrifice)
— что каждый стиль выигрывает и чем жертвует; там же звёзды Марка Ричардса (картинкой).

### 17.2 Монолиты: слоистый, модульный, микроядро, конвейер

Монолит — одна единица развёртывания: интерфейс, логика и доступ к данным выкатываются вместе.
Выигрыш: быстрая разработка, вызовы в процессе, одно место отладки. Цена: масштаб только целиком,
широкий радиус поломки, команды мешают друг другу по мере роста кода.

<a id="p-layered-monolith"></a>
**Layered monolith — слоистый монолит.** Код разложен по горизонтальным техническим слоям
(представление, приложение, домен, хранение), зависимость идёт только вниз, слой не знает о тех,
что выше. Это нужно для простого локального рассуждения: изменение хранения не задевает
представление. Цена: бизнес-правило легко размазать по слоям, а при росте страдают независимые
выкатки и точечный масштаб.

> The dependency direction runs downward only: each higher layer depends on the next lower one, and
> lower layers remain unaware of higher layers.

— [guide › Layered Monolith ›
Definition](https://software-architecture-guild.com/guide/architecture/styles/layered-monolith/#definition).
У нас: гл. 19. Статус: **применён** (внутри каждого модуля и как кольца).

<a id="p-modular-monolith"></a>
**Modular monolith — модульный монолит.** Одна единица развёртывания, разрезанная на модули по
бизнес-возможностям (capability), у каждого модуля своё поведение, свои данные и контракт, через
который его зовут другие. Зачем: порядок и свобода развития, как у сервисов, без налога
распределённой системы. Границы держат инструменты (линтер, компилятор), а не сеть. Цена: один
процесс падает целиком, и дисциплина границ стоит настройки и ревью.

> A modular monolith is one deployable application split into real modules aligned to the domain.

— [guide › Modular Monolith ›
Definition](https://software-architecture-guild.com/guide/architecture/styles/modular-monolith/#definition).
У нас: гл. 18. Статус: **применён, с четырьмя записанными отступлениями**: один слой данных на все
модули, любой модуль пишет любую запись, HTTP вне модулей и транзакция через модули
([decisions.md:21-25](../../../docs/knowledge/decisions.md#L21-L25)).

<a id="p-microkernel"></a>
**Microkernel — микроядро.** Маленькое устойчивое ядро и плагины, которые добавляют или меняют
поведение через объявленные точки расширения. Нужно, где поведение варьируется (по клиенту,
поставщику), а ядро неизменно. Цена: точки расширения надо спроектировать
и версионировать, а компилятор перестаёт видеть, какие плагины подключены.

> A microkernel monolith is one deployable application with a small, stable core and a set of
> plugins that add or vary behavior through explicit extension points.

— [guide › Microkernel
Monolith](https://software-architecture-guild.com/guide/architecture/styles/microkernel-monolith/#definition).
У нас: гл. 20.3. Статус: **можно** (модель как плагин); целиком — **не применяем**.

<a id="p-pipeline"></a>
**Pipeline — конвейер (pipes and filters).** Цепочка этапов: каждый принимает вход, делает одну
работу и передаёт результат следующему. Подходит для по природе последовательной работы, где этап
масштабируют и повторяют отдельно. Цена: состояние едет между этапами, общей транзакции у этапов
нет.

> Each stage performs one job, passes its results to the next, and can be tuned or parallelized
> without compromising the system’s integrity.

— [guide › Pipeline
Monolith](https://software-architecture-guild.com/guide/architecture/styles/pipeline-monolith/#definition).
Статус: **не применяем**: ответ модели — один Run в одной функции, и транзакция у него только у
записи ответа.

<a id="fig-17-2"></a>
![Модульный монолит](figures/03-modular-monolith.svg)
*Рис. 17.2 — Модульный монолит гида: одна единица развёртывания, модули по возможностям, у каждого
свои таблицы и контракт.*

Подробнее: [старая книга, гл. 3][pb-L491] — пример гида и наши отступления;
[гл. 28][pb-L5574] — микроядро и конвейер на нашем коде.

### 17.3 Распределённые стили: сервисы, микросервисы, пространство, оркестратор

Распределённый стиль — несколько единиц развёртывания, которые работают вместе через сеть. Выигрыш:
точечный масштаб, изоляция сбоев, автономия команд. Цена общая для всех четырёх: сеть (таймауты,
повторы, частичная доступность), рассинхрон версий и отладка, которая собирает след через сервисы
([guide › The Distributed
Family](https://software-architecture-guild.com/guide/architecture/styles/foundations/#the-distributed-family)).

<a id="p-service-based"></a>
**Service-based — сервисная архитектура.** Несколько крупных сервисов по бизнес-возможностям, каждый
выкатывается сам, часто все над одной базой с договорённостью, кто владеет какими таблицами. Это
шаг, когда у монолита проявились швы, а флот микросервисов избыточен. Цена:
общая база ослабляет автономию и делает изменение схемы общим делом.

> Data may be owned per service or shared through a common store; both approaches are used in this
> style.

— [guide ›
Service-Based](https://software-architecture-guild.com/guide/architecture/styles/service-based/#definition).
У нас: гл. 18.2. Статус: **частично (по ролям); по возможностям — можно**. Наши `api`, `worker` и
`web` — уже три сервиса над одним Postgres, но разрезаны по роли, а не по возможности.

<a id="p-microservices"></a>
**Microservices — микросервисы.** Много небольших сервисов; каждый выкатывается независимо, владеет
своими данными и обычно своей командой. Нужны, когда команды должны выпускать изменения без
согласования друг с другом и масштабировать части по отдельности. Цена: данные дублируются,
транзакция через сервисы становится сагой (saga: цепочка локальных транзакций, у каждой
компенсирующее действие на случай сбоя дальше,
[guide › What is a
Saga?](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/#what-is-a-saga)),
эксплуатация и наблюдаемость дорожают.

> The payoff is team autonomy and selective scale; the price is distributed complexity across
> networking, data, and operations.

— [guide ›
Microservices-Based](https://software-architecture-guild.com/guide/architecture/styles/microservices-based/#definition).
У нас: гл. 18.3. Статус: **не применяем**: одна команда, общие транзакции.

<a id="fig-17-3"></a>
![Сервисная архитектура](figures/26-service-based-a-generic.svg)
![Микросервисы](figures/26-microservices-a-generic.svg)
*Рис. 17.3 — Слева несколько крупных сервисов над одной базой, справа много мелких, у каждого
своя база. Граница между стилями проходит по данным.*

<a id="p-space-based"></a>
**Space-based — архитектура на пространстве данных.** Горячие данные и работа живут в кластере
памяти (in-memory data grid), разбитом на части с репликами; база получает записи позже, вне
горячего пути. Это ответ на всплески нагрузки, которые не выдерживает одна база. Цена: итоговая
согласованность (eventual consistency) каждого чтения и второй экземпляр данных.

> Space-based architecture removes the single-database bottleneck by pushing hot state and work into
> a cluster that holds data in memory.

— [guide ›
Space-Based](https://software-architecture-guild.com/guide/architecture/styles/space-based/#definition).
Статус: **не применяем**: наше узкое место — минуты работы модели, а не миллисекунды базы.

<a id="p-orchestration-driven"></a>
**Orchestration-driven — архитектура с оркестратором.** Центральный компонент ведёт процесс: зовёт
сервисы по порядку, ветвится, повторяет, хранит, где процесс сейчас. Выигрыш: процесс виден целиком,
ошибки обработаны явно. Цена: оркестратор становится новой горячей точкой.

> It provides visibility, control, and explicit error handling for complex business processes—at
> the cost of creating a new operational hotspot.

— [guide ›
Orchestration-Driven](https://software-architecture-guild.com/guide/architecture/styles/orchestration-driven/#definition).
У нас: гл. 18.5. Статус: **не применяем**: ответ модели — пять шагов в одной функции (запуск Run,
ответ модели, сокращение контекста сверх лимита, запись ответа, перевод Run в `failed` при сбое) и
одна транзакция для его записей
([reply-chat.service.ts:114-126](../../../application/chat/services/reply-chat.service.ts#L114-L126));
оркестратору там нечего вести.

Подробнее: [старая книга, гл. 26][pb-L5145] — каждый стиль на нашем чате;
[гл. 27][pb-L5401] — API gateway, BFF, service mesh; [акторы как сущности Effect
Cluster][pb-L6674] —
ближайшая к space-based форма в Effect.

### 17.4 Event-driven — архитектура на событиях

<a id="p-event-driven"></a>

#### Определение

**Архитектура на событиях** строит систему вокруг фактов, которые уже произошли (`OrderPlaced`), и
компонентов, которые на них реагируют. Производитель публикует событие после своего коммита и не
ждёт потребителей; потребители сами решают, что делать. Зачем: слабая связанность и независимое
масштабирование. Координация бывает двух видов. Хореография (choreography):
центра нет, каждый сервис слушает события и публикует свои
([guide › How Choreography
Works](https://software-architecture-guild.com/guide/architecture/boundaries/managing-distributed-workflows/#how-choreography-works)).
Оркестрация: процесс ведёт один компонент (17.3). Цена: итоговая согласованность, след запроса
приходится собирать по сервисам, а каждый потребитель должен быть идемпотентным, то есть выдерживать
повторную доставку того же события.

#### Из источника

> An event is a record of something that already happened, not a request to do something.

— [guide › Event-Driven ›
Definition](https://software-architecture-guild.com/guide/architecture/styles/event-driven/#definition).

У нас: гл. 10 и 18.4. Статус: **частично** (события и идемпотентные потребители; без outbox).

<a id="fig-17-4"></a>
![События и команды](figures/03-event-driven.svg)
*Рис. 17.4 — Событие сообщает факт и не знает слушателей; команда приказывает одному получателю.*

Подробнее: [старая книга, «Event-driven»][pb-L604] — предупреждения гида и какие
мы соблюдаем; [«Orchestration and choreography»][pb-L927] — оба вида координации у
нас.

### 17.5 Бессерверные функции: развёртывание, а не стиль

<a id="p-serverless"></a>

#### Определение

**Functions as a Service (FaaS)** — модель запуска: облако выполняет Ваш код на каждое событие
(HTTP-запрос, пачку сообщений очереди), само поднимает и гасит окружения и берёт плату за вызовы и
время. Зачем: ни одного сервера на Вашей стороне и почти нулевая цена в простое (гл. 4,
[AWS под приложением](04-aws-runtime.md)). Это ответ на вопрос «как запускать», а не «как
резать», поэтому serverless — модель развёртывания, а не стиль: любой стиль ложится на функции.
Модульный монолит — одной функцией или функцией на точку входа; микросервисы — функцией на сервис.
Цена: холодный старт нового окружения, потолок вызова (у AWS 30 минут, у Alchemy beta.88 — 15),
соединение с базой на вызов, а не на процесс, и привязка к поставщику.

#### Из источника

> Serverless architectures are application designs that incorporate third-party “Backend as a
> Service” (BaaS) services

— [Mike Roberts, martinfowler.com › Serverless
Architectures](https://martinfowler.com/articles/serverless.html);
дальше фраза добавляет свой код в «managed, ephemeral containers» на FaaS.

У нас: модульный монолит, развёрнутый как одна функция api и по функции worker на каждое сообщение
очереди (гл. 18.1). Статус: «—» (у развёртывания в каталоге старой книги статуса нет).

Подробнее:
[Alchemy › Choosing a
runtime](https://alchemy.run/aws/compute/choosing-a-runtime/#lambda-functions-run-per-invocation)
— потолок в 15 минут, холодный старт, Lambda рядом с ECS и EC2;
[AWS › What is Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) — модель вызова.

### 17.6 Strangler fig — переход между стилями по маршруту

<a id="p-strangler-fig"></a>

**Strangler fig** («фикус-душитель») — способ сменить стиль постепенно: перед старой системой стоит
маршрутизатор, новая система забирает маршрут за маршрутом, пока старую не выключат. Зачем: каждый
шаг маленький и обратимый. Цена: пока идёт переход, две реализации одной области и маршруты, которые
надо держать в согласии. Мартин Фаулер: «a gradual approach to legacy modernization»
([martinfowler.com › Strangler Fig](https://martinfowler.com/bliki/StranglerFigApplication.html)).
Статус: **можно, при разделении**; наш маршрутизатор перед api уже есть (гл. 18.6).

### Запомнить

- Стиль отвечает, как разрезана система; serverless отвечает, как её запускать, и поэтому стилем
  не является.
- Любой стиль ставится в сетку из трёх осей: сколько единиц развёртывания, кто владеет данными, как
  части говорят друг с другом.
- Сервисную архитектуру от микросервисов отделяют данные и размер: несколько крупных сервисов над
  общей базой против многих мелких, у каждого своя.
- Модульный монолит держит границы инструментами, а не сетью: он сохраняет общую транзакцию и
  дешёвую эксплуатацию и отказывается от независимых выкаток.
- Стили не ранжируются вообще, только по характеристикам, которые важны системе.

### Применить

Без кода, 15 минут. Заполните для нашего приложения таблицу из пяти столбцов: стиль · единицы
развёртывания · данные · связь · какая из трёх наших характеристик (цена в простое, задержка, один
человек ведёт систему) выигрывает или проигрывает. Строки: наш модульный монолит, сервисная по
возможностям, микросервисы, event-driven. Опора: `runtime/apps/*.app.ts`,
`kernel/data/database.client.ts`, `application/chat/infrastructure/chat-queue.messages.ts`.

<details>
<summary>Сравнить</summary>

| Стиль | Единицы | Данные | Связь | Характеристики |
|---|---|---|---|---|
| Наш | api, worker на очередь, web | один Postgres | в процессе; SQS | простой ≈ $0; один человек |
| Сервисная | chat, identity, web | один Postgres | HTTP, Router | ещё холодный старт |
| Микросервисы | то же, раздельно | база на сервис | события | две базы; сага; не для одного |
| Event-driven | как сейчас + topic | один Postgres | SNS → очереди | след сложнее |

</details>

### Проверить себя

1. Почему serverless — не стиль?
2. Что отделяет сервисную архитектуру от микросервисов?
3. Чем модульный монолит жертвует по сравнению с микросервисами и что сохраняет?

<details>
<summary>Ответы</summary>

1. Он отвечает на вопрос, как запускать код (функция на событие), а не как резать систему; любой
   стиль можно развернуть функциями (17.5).
2. Размер и данные: несколько крупных сервисов, часто над общей базой, против многих мелких, каждый
   со своей базой и своей командой (17.3).
3. Жертвует независимыми выкатками и масштабом по частям; сохраняет одну транзакцию, вызовы в
   процессе и дешёвую эксплуатацию (17.2).

</details>

[pb-L491]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L491
[pb-L5145]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5145
[pb-L5401]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5401
[pb-L5574]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L5574
[pb-L604]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L604
[pb-L6674]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L6674
[pb-L927]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L927
