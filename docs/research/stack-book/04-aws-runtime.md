## Глава 4. AWS под приложением: Lambda, SQS, Aurora Serverless, IAM

<a id="ch-04"></a>

### Зачем эта глава

Глава 3 (Alchemy) показала, где кончается стек и начинается Lambda. Эта — что AWS делает с нашим
кодом дальше: когда Lambda стартует и сколько живёт, когда сообщение очереди возвращается, сколько
стоит база в простое и кто разрешает вызовы. Она отвечает на Ваши «what is sns?» (11-27), «1 span =
1 connection yes?» и «what is claud front» (оба 12-03). После неё Вы предскажете по `timeout` и
`visibilityTimeout`, что случится с упавшим ответом модели.

<a id="fig-4-1"></a>
![Жизнь среды Lambda: слой и пул](figures/n04-lambda-lifecycle.svg)
*Рис. 4.1 — Жизнь среды выполнения Lambda: слой приложения строится в Init и живёт со средой, пул
базы открывается и закрывается внутри одного вызова.*

### 4.1 Lambda: среда выполнения, холодный старт, init и обработчик

<a id="c-lambda"></a>

#### Определение

**Lambda** — код, который AWS запускает по событию (HTTP-запрос, сообщение очереди); сервера нет,
и в простое платить не за что. Код работает в **средах выполнения** (execution environments) —
изолированных песочницах с одной копией функции; одна среда обрабатывает один вызов за раз, а когда
вызовов больше, AWS запускает новые среды.

Жизнь среды
([AWS: Lambda execution environment lifecycle](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html)):

1. **Init — холодный старт.** AWS загружает код и выполняет всё, что вне обработчика; у нас это
   Construction (гл. 3.3, Alchemy). Лимит — 10 с; длится от «under 100 ms to over 1 second».
2. **Invoke.** Обработчик на один вызов, не дольше `timeout` функции.
3. **Freeze.** После ответа среду замораживают: процесс стоит, сокеты открыты. Следующий вызов
   может её разморозить (тёплый старт, без Init), а может и никогда.
4. **Shutdown.** AWS удаляет среду, когда сочтёт нужным, и как минимум раз в несколько часов.

Память задаёт и процессор: при 1 769 МБ — один полный vCPU. Работы после ответа не бывает: среда
уже заморожена.

Цена: холодный старт на первом вызове каждой новой среды; потолок времени на вызов; состояние между
вызовами не гарантировано. AWS и Alchemy называют разный потолок: страница квот AWS — 1 800 с
(30 минут) ([AWS: Lambda quotas](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html)),
а Alchemy beta.88 при ненулевом `timeoutMargin` отказывает в плане, если `timeout` плюс
`timeoutMargin` больше 900 с
([`InvocationDeadline.ts:138`](../../../repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts#L138),
`:169-187`). Для нас потолок — 15 минут.

**Где живут слой и пул.** Слой приложения строится в Construction и живёт со средой. Пул базы — нет:
открытый в Init пул пережил бы заморозку с открытыми сокетами. Тогда Aurora видит подключения и не
засыпает (4.5), а после разморозки сокет может оказаться мёртвым. Поэтому пул открывается на первом
SQL-выражении вызова и закрывается, когда вызов завершён
([`database.client.ts:49-56`](../../../kernel/data/database.client.ts#L49-L56); у Alchemy —
[`Postgres.ts:46-50`](../../../repos/alchemy/packages/sql/src/Postgres.ts#L46-L50)). AWS
советует обратное — открывать соединение при инициализации и переиспользовать; наш выбор платит
новым подключением на каждый вызов (сколько это миллисекунд, не измерено) за то, что база может
уснуть.

**Ваш вопрос от 12-03: «1 span = 1 connection yes?»** Нет: один вызов Lambda — один пул. Он
открывается на первом запросе к базе, все запросы этого вызова (и их спаны) идут через него, и он
закрывается вместе с вызовом.

#### Из источника

[Alchemy: Lambda](https://alchemy.run/aws/compute/lambda/): "An environment handles one invocation
at a time." И: "AWS freezes the environment once the invocation returns, and a frozen environment
may never run again."

#### У нас

api: 256 МБ, `timeout` 60 с ([`api.app.ts:77-78`](../../../runtime/apps/api.app.ts#L77-L78)); worker
строит свой слой один раз на среду
([`message-queue.ts:262`](../../../packages/aws/queue/message-queue.ts#L262)). Разбор — гл. 11,
инфраструктура у нас.

Подробнее: [Alchemy: Lambda › Clean up inside the
invocation](https://alchemy.run/aws/compute/lambda/) — финализаторы и таймауты; [AWS: Optimizing
static
initialization](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html#static-initialization)
— совет AWS про соединения.

### 4.2 Function URL, CloudFront, CORS

<a id="c-function-url"></a>

#### Определение

**Function URL** — HTTPS-адрес прямо на Lambda, вида `https://<url-id>.lambda-url.<region>.on.aws`,
публичный (`NONE`) или только для подписанных IAM запросов (`AWS_IAM`)
([AWS: Lambda function URLs](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html)).
**CloudFront** — сеть доставки (CDN) AWS: серверы на краю сети принимают запрос браузера рядом с
пользователем и отправляют его в источник (origin): бакет S3, Function URL. **CORS** — правило
браузера: страница с одного origin (схема, хост, порт), вызывающая другой, получает ответ, только
если тот разрешил это заголовками, часто после предварительного запроса `OPTIONS`. Один origin для
страницы и api — и CORS не нужен вовсе. Цена CloudFront: ещё один участок пути со своими таймаутами.

#### У нас

CloudFront `Router` отправляет `/api/*` на Function URL api, остальное — на web
([`web.app.ts:41-59`](../../../runtime/apps/web.app.ts#L41-L59)); ждёт ответа api 60 с, а не 20 с,
как `Router` Alchemy по умолчанию ([`:29-34`](../../../runtime/apps/web.app.ts#L29-L34)). Разбор —
гл. 11, инфраструктура у нас.

Подробнее: [Alchemy: Lambda Web Functions](https://alchemy.run/aws/compute/web-functions/) —
CloudFront перед функцией.

### 4.3 SQS: очередь, visibility timeout, удаление, DLQ

<a id="c-sqs"></a>

#### Определение

**SQS** — очередь сообщений: отправитель кладёт сообщение и идёт дальше, получатель забирает позже.
Стандартная очередь доставляет **хотя бы один раз и в любом порядке**. Механика одного сообщения:

1. Получатель делает `ReceiveMessage`. Сообщение не удаляется, а прячется от остальных на
   **visibility timeout** (по умолчанию 30 с, максимум 12 ч)
   ([AWS: Visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)).
2. Успех — получатель удаляет сообщение (`DeleteMessage`).
3. Сбой, падение, таймаут — сообщение не удалено и после visibility timeout видно снова.
4. Каждое получение увеличивает счётчик. После `maxReceiveCount` получений **redrive policy**
   переносит сообщение в **DLQ** (dead-letter queue, очередь «мёртвых писем»)
   ([AWS: Dead-letter queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html)).

Lambda читает очередь сама, через **event source mapping**: получает пачку (batch), вызывает функцию
и при успехе удаляет всю пачку; при ошибке вся пачка вернётся после visibility timeout. С
**partial batch response** функция возвращает `batchItemFailures` — id упавших сообщений, — и Lambda
удаляет остальные
([AWS: Handling errors for an SQS event source](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html)).

Цена: дубликаты — норма, поэтому получатель должен быть идемпотентным (гл. 7, паттерны интеграции;
гл. 16, согласованность); повтор приходит не раньше, чем истечёт visibility timeout.

<a id="fig-4-2"></a>
![Три получения по 15 минут, затем DLQ](figures/n04-sqs-visibility.svg)
*Рис. 4.2 — Сообщение ответа в очереди: три получения по 15 минут, затем DLQ.*

#### Из источника

[Alchemy: SQS](https://alchemy.run/aws/messaging/sqs/): "If the consumer crashes or times out, the
message becomes visible again and another consumer receives it. So a message is never lost to a
failure, but it can be delivered more than once."

```typescript
const deadLetters = yield* AWS.SQS.Queue("JobsDeadLetters", { messageRetentionPeriod: "14 days" });
const jobs = yield* AWS.SQS.Queue("Jobs", {
  redrivePolicy: { deadLetterTargetArn: deadLetters.queueArn, maxReceiveCount: 5 },
});
```

#### У нас

Ответ модели: visibility 15 минут, 3 получения; заголовок чата: 2 минуты, 3 получения
([`chat-queue.messages.ts:17`](../../../application/chat/infrastructure/chat-queue.messages.ts#L17),
[`:36-40`](../../../application/chat/infrastructure/chat-queue.messages.ts#L36-L40)). `timeout`
worker Lambda — на минуту меньше visibility, плюс 10 с запаса
([`worker.app.ts:40-41`](../../../runtime/apps/worker.app.ts#L40-L41)): вызов кончается раньше,
чем сообщение снова станет видно, и вторая Lambda не возьмёт то, что ещё обрабатывает первая.
Пачка — одно сообщение, так как таймаут повторяет всю пачку
([`message-queue.ts:239-241`](../../../packages/aws/queue/message-queue.ts#L239-L241), `:266`).
Разбор — гл. 10, обмен сообщениями у нас.

**Как делают другие.** AWS советует visibility не меньше шести `timeout` функции — запас на
повтор, если Lambda упрётся в ограничение частоты вызовов (throttling), — и `maxReceiveCount` не
меньше 5
([AWS: Configuring a queue to use with Lambda](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-configure.html)).
Наш выбор возвращает упавший ответ через 15 минут, а не через полтора часа; цена — при throttling
сообщение быстрее дойдёт до DLQ (предполагаю, не проверяли).

Подробнее: [`patterns-book.md` › Dead Letter Channel][pb-L2282] — DLQ как
паттерн, статус «применён (его никто не читает)».

### 4.4 SNS и fan-out

<a id="c-sns"></a>

#### Определение

**SNS** — публикация-подписка: отправитель публикует сообщение в **topic** один раз, и SNS
рассылает копию каждой **подписке** — Lambda, очереди SQS, HTTPS-адресу. Отправитель не знает
подписчиков, так что новый подписчик не меняет код отправителя. SNS хранит сообщение, пока
повторяет доставку, но у него нет запаса, который подписчик забирает в своём темпе. Поэтому
подписчик, которому нужен свой темп, подписывается через свою очередь: SNS → SQS на каждого
слушателя. Это и есть fan-out (веер). Отличие от SQS: очередь отдаёт сообщение **одному**
получателю, topic — **всем** подписчикам.

#### Из источника

[AWS: Fanout to Amazon SQS queues](https://docs.aws.amazon.com/sns/latest/dg/sns-sqs-as-subscriber.html):
"When you subscribe an Amazon SQS queue to an Amazon SNS topic, you can publish a message to the
topic and Amazon SNS sends an Amazon SQS message to the subscribed queue."

#### Если бы

SNS у нас нет: у сообщения один обработчик. Он понадобится, когда два модуля захотят слушать одно
событие. Publish-Subscribe Channel (канал «публикация-подписка») — «стоит применить (со вторым
слушателем)»; разбор — гл. 10, обмен сообщениями у нас.

Подробнее: [Alchemy: SNS](https://alchemy.run/aws/messaging/sns/);
[`patterns-book.md` › Publish-Subscribe Channel][pb-L4408].

### 4.5 Aurora Serverless v2

<a id="c-aurora-serverless"></a>

#### Определение

**Aurora Serverless v2** — управляемая база, совместимая с Postgres, у которой вычислительная
мощность не фиксирована, а меняется между минимумом и максимумом. Единица — **ACU** (Aurora capacity
unit): "approximately 2 gibibytes (GiB) of memory, corresponding CPU, and networking"; шаг — от 0,5
ACU, оплата — по ACU-часам
([AWS: How Aurora Serverless works](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.how-it-works.html)).

С минимумом 0 ACU кластер **засыпает** (auto-pause), если `SecondsUntilAutoPause` секунд (от 300 до
86 400) к нему нет пользовательских подключений. Просыпается от первого подключения, и оно ждёт:
обычно около 15 с, а после суток сна — 30 с и больше. Пока спит, мощность не оплачивается; хранение
и всё, что не привязано к экземпляру, — оплачивается
([AWS: Auto-pause](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2-auto-pause.html)).
Открытое подключение не даёт уснуть — поэтому пул живёт один вызов (4.1).

<a id="fig-4-3"></a>
![Мощность Aurora за сутки, схема](figures/n04-aurora-scale.svg)
*Рис. 4.3 — Мощность нашей базы за сутки: ноль во сне, пробуждение на первом подключении, до 4
ACU под нагрузкой.*

#### У нас

На AWS 0–4 ACU и сон после 300 с простоя; на floci 0,5–4, без сна
([`database.resource.ts:16-19`](../../../runtime/resources/database.resource.ts#L16-L19)).
Подключение ждёт до 45 с ([`database.client.ts:67`](../../../kernel/data/database.client.ts#L67)),
`timeout` api — 60 с, CloudFront ждёт api 60 с: первый запрос после сна успевает. Цена — медленный
первый запрос после тихой ночи; спящий кластер — это «$0 в простое» (переезд на Alchemy),
кроме хранения. Разбор — гл. 11, инфраструктура у нас.

Подробнее: [Alchemy: RDS](https://alchemy.run/aws/data/rds/),
[Alchemy: Drizzle on Aurora](https://alchemy.run/aws/data/drizzle-aurora/).

### 4.6 IAM в одном абзаце

<a id="c-iam"></a>

**IAM** решает для каждого вызова API AWS: может ли это удостоверение сделать это действие с этим
ресурсом. Lambda работает от **роли** (role); её политики перечисляют разрешённое
(`sqs:SendMessage` на ARN очереди), а всё остальное запрещено по умолчанию. Минимальные права (least
privilege) — ровно те действия, что вызывает код, на ровно тех ресурсах
([AWS: What is IAM?](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html);
[Alchemy: IAM and bindings](https://alchemy.run/aws/iam/)). У нас политики пишут привязки (гл. 3.4,
Alchemy), руками — ни одной. IAM охраняет вызовы API, а не протокол Postgres: порт базы открыт
любому адресу, её охраняет пароль из секрета
([`aurora-database.template.ts:85-91`](../../../runtime/templates/aurora-database.template.ts#L85-L91)).

### Запомнить

- Одна среда Lambda — один вызов за раз; Init выполняется один раз на среду, обработчик — на каждый
  вызов, а после ответа среда замораживается.
- Наш пул базы живёт один вызов: открывается на первом запросе, закрывается с вызовом, поэтому
  замороженная Lambda не держит сокетов и база может уснуть.
- SQS прячет полученное сообщение на visibility timeout; не удалённое возвращается, а после
  `maxReceiveCount` получений уходит в DLQ.
- SNS рассылает копию всем подписчикам; у нас его нет, пока у события один обработчик.
- Aurora Serverless v2 с минимумом 0 ACU спит без подключений, во сне мощность не оплачивается, а
  первое подключение после сна ждёт около 15 с.

### Применить

Только чтение. Файлы:
[`chat-queue.messages.ts`](../../../application/chat/infrastructure/chat-queue.messages.ts),
[`worker.app.ts`](../../../runtime/apps/worker.app.ts#L31-L53).

1. Пусть visibility заголовка станет 30 с. Каким будет `timeout` Lambda заголовка и что сломается?
2. Какая visibility нужна ответу, который идёт 20 минут, и почему у нас её не дать?

<details>
<summary>Ответ</summary>

1. `Duration.subtract(30 с, 1 мин)` даёт −30 с: "The result can be negative"
   ([`Duration.ts:1562`](../../../repos/effect/packages/effect/src/Duration.ts#L1562)),
   а тип `Duration` знака не различает, так что проверка типов промолчит. План не упадёт: Alchemy
   сведёт отрицательный `timeout` к нулю
   ([`InvocationDeadline.ts:134`](../../../repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts#L134))
   и прибавит запас: Lambda получит `timeout` 10 с
   ([`:179`](../../../repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts#L179)), а среда
   выполнения Alchemy прервёт обработчик сразу, на нулевой секунде. Заголовку нужны секунды
   (`chat-queue.messages.ts:33-34`), поэтому каждый вызов прервётся, сообщение вернётся через
   30 с, а после трёх получений уйдёт в DLQ: новые чаты останутся без заголовка. Вывод по
   исходнику, не запускалось.
2. Для ответа длиной 20 минут нужна visibility больше 20 минут (21: `timeout` = visibility − 1 мин).
   Тогда `timeout` + запас = 20 мин 10 с — больше 900 с, и план упадёт с `FunctionTimeoutTooLong`
   ([`InvocationDeadline.ts:180-181`](../../../repos/alchemy/packages/aws/src/Lambda/InvocationDeadline.ts#L180-L181)).
   AWS теперь пускает до 30 минут, но Alchemy beta.88 — нет; иначе работу делить на части.
</details>

### Проверить себя

1. Что будет с сообщением очереди ответа, если обработчик упал три раза?
2. Почему первый запрос после тихой ночи идёт дольше?
3. Где в Lambda живёт наш пул и как долго?

<details>
<summary>Ответы</summary>

1. После каждого сбоя оно возвращается через 15 минут; после трёх получений SQS переносит его в DLQ
   (4.3).
2. Aurora уснула через 300 с без подключений; первое подключение будит её и ждёт около 15 с, после
   суток сна — 30 с и больше (4.5).
3. Внутри вызова: открывается на первом SQL-выражении, закрывается, когда вызов завершён (4.1).
</details>

### Примечания

- Цена нового подключения на каждый вызов не измерена — не проверено.
- Ускорит ли throttling путь сообщения в DLQ при visibility = `timeout` + 1 мин — не проверено.
- Ответ к «Применить» (1) выведен из исходников Effect и Alchemy, Lambda не запускалась.

[pb-L2282]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L2282
[pb-L4408]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4408
