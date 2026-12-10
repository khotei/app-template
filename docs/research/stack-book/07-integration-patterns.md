## Глава 7. Паттерны интеграции (EIP): сообщение, канал, отправка, приём, сбои

### Зачем эта глава

Когда два процесса обмениваются данными через очередь, каждая часть этой системы уже имеет имя в
каталоге *Enterprise Integration Patterns* (EIP) Хоупа и Вульфа
([каталог](https://www.enterpriseintegrationpatterns.com/patterns/messaging/)). Вы спрашивали:
«Is there term in progamming for such thigs?» (11-21). Эта глава отвечает на этот вопрос для обмена
сообщениями: что едет по очереди, какой бывает канал, кто отправляет, кто принимает и что делать,
когда доставка сломалась. После неё Вы назовёте каждую часть по имени EIP, скажете, что она решает
и чего стоит, и решите, событие перед Вами или команда. Наш код здесь только упомянут одной строкой;
целиком он разобран в [гл. 10, обмен сообщениями у нас](10-our-messaging.md).

![Слева одна очередь chat-events на все события модуля с одной видимостью и одним DLQ; справа у
каждого класса своя очередь, свои настройки и свой
обработчик.](figures/10-datatype-channel-full.svg)
<a id="fig-7-1"></a>
*Рис. 7.1 — Слева один канал на все типы: получатель смотрит внутрь, все типы делят одни настройки;
справа канал на каждый тип: тип ясен по каналу, у каждого свои настройки.*

<a id="p-message"></a>
### 7.1 Message, Event Message, Command Message — сообщение, событие, команда

#### Определение

**Message (сообщение)** — запись данных с заголовком и телом, которую система обмена сообщениями
переносит по каналу. Оно нужно, потому что два процесса не делят ни память, ни стек вызовов:
передать можно только данные в формате, который читают оба.

EIP различает сообщения по намерению. **Event Message (событие)** сообщает факт, который уже стал
правдой: «сообщение пользователя сохранено». Отправитель не знает, кто слушает; слушателей может
быть сколько угодно, и ни один не обязателен. **Command Message (команда)** просит одного получателя
выполнить работу: «ответь на это сообщение». Отправителю нужно, чтобы работу сделали.

Как отличить на практике, сказано в нашем решении
([decisions.md:1767](../../../docs/knowledge/decisions.md#L1767)): «Unheard, does the system break,
and does the sender settle a refused send? Yes to either makes it a job». То есть: если никто не
услышит, сломается ли система, и обрабатывает ли отправитель отказ очереди принять сообщение? «Да»
хотя бы на один вопрос делает сообщение работой (*job*), то есть командой.

Цена выбора. Событие освобождает отправителя: новый слушатель не меняет его код. Но имя события
обещает больше свободы, чем есть, если система без слушателя ломается. Команда честно связывает
отправителя с получателем.

#### Из источника

EIP: «Package the information into a Message, a data record that the messaging system can transmit
through a message channel»
([Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/Message.html));
«Use an Event Message for reliable, asynchronous event notification between applications»
([Event Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventMessage.html));
«Use a Command Message to reliably invoke a procedure in another application»
([Command Message](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CommandMessage.html)).

![Тест «работа или событие»: UserMessageCreated ведёт себя как команда, ChatInitialized — настоящее
событие.](figures/10-event-or-command.svg)
<a id="fig-7-2"></a>
*Рис. 7.2 — Тест «работа или событие» на двух сообщениях: ответ без слушателя ломает систему
(команда по поведению), заголовок чата — нет (настоящее событие).*

#### У нас

Три события из одних идентификаторов
([chat-queue.messages.ts:9-40](../../../application/chat/infrastructure/chat-queue.messages.ts#L9-L40)).
Два события ответа ведут себя как команды: их отправитель переводит Run в `failed`, если очередь
отказала ([ask-chat.service.ts:93](../../../application/chat/services/ask-chat.service.ts#L93));
отказ для заголовка просто пропускается
([ask-chat.use-case.ts:41](../../../application/use-cases/chat/ask-chat.use-case.ts#L41)). Разбор в
гл. 10. Message — **применён**; Event Message — **применён (у ответа два события с поведением
команды)**; Command Message — **частично (по поведению, не по имени)**.

Подробнее: [старая книга, гл. 10][pb-L1632] — тест на трёх наших сообщениях.

<a id="p-point-to-point"></a>
### 7.2 Point-to-Point и Publish-Subscribe Channel — канал одному и канал всем

#### Определение

**Point-to-Point Channel (канал «точка — точка»)** отдаёт каждое сообщение ровно одному из
получателей, которые его слушают. Слушать могут многие, но конкретное сообщение достанется одному.
Это нужно для работы, которую делают один раз: ответ пишется один раз, а не столько раз, сколько
запущено воркеров.

**Publish-Subscribe Channel (канал публикации и подписки)** отдаёт копию каждого сообщения каждому
подписчику. Это нужно, когда на один факт реагируют несколько независимых слушателей. В AWS обычная
форма — тема SNS и по очереди SQS на каждого подписчика (*fan-out*, «веер»).

Цена каждого. У «точка — точка» второй слушатель требует второй отправки, нового канала или запуска
внутри первого обработчика; в последнем случае сбой одного заставит повторить обоих. У публикации и
подписки на каждого подписчика нужны своя очередь, своя очередь недоставленных и свой потребитель, а
сбой каждого обрабатывается отдельно. Учтите: стандартная очередь SQS доставляет «хотя бы один
раз», поэтому «одному получателю» верно для одной доставки, но сообщение может прийти дважды (7.6).

#### Из источника

«Send the message on a Point-to-Point Channel, which ensures that only one receiver will receive a
particular message»
([Point-to-Point Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PointToPointChannel.html));
«Send the event on a Publish-Subscribe Channel, which delivers a copy of a particular event to each
receiver»
([Publish-Subscribe Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PublishSubscribeChannel.html)).

![Point-to-Point: сообщение m1 берёт один получатель, на время видимости оно скрыто от остальных;
после успеха получатель его удаляет.](figures/10-point-to-point.svg)
<a id="fig-7-3"></a>
*Рис. 7.3 — «Точка — точка»: сообщение берёт один получатель, другие его не видят.*

![Publish-Subscribe: сервис заказов публикует OrderPlaced в топик один раз, у каждого подписчика
своя очередь со своими повторами и DLQ.](figures/23-pubsub-a-generic.svg)
<a id="fig-7-4"></a>
*Рис. 7.4 — Публикация и подписка: одна публикация, у каждого подписчика своя очередь.*

#### У нас

Каждая очередь — стандартная SQS, то есть «точка — точка»
([sqs-queue.template.ts:24-37](../../../runtime/templates/sqs-queue.template.ts#L24-L37)).
Point-to-Point — **применён**. Publish-Subscribe — **стоит применить**, когда у одного события
появится второй слушатель: сегодня он работал бы внутри первого обработчика, и сбой любого
доставил бы сообщение обоим снова
([decisions.md:1917-1919](../../../docs/knowledge/decisions.md#L1917-L1919)). Разбор в гл. 10.

Подробнее: [гид: fan-out](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/#worked-example-messaging-style-for-fan-out)
— разбор выбора между двумя каналами; [старая книга, Publish-Subscribe][pb-L4408] —
набросок темы SNS у нас.

<a id="p-datatype-channel"></a>
### 7.3 Datatype Channel — канал на тип данных

#### Определение

**Datatype Channel (канал типа данных)** несёт данные одного типа. Получатель знает тип по каналу и
не заглядывает внутрь сообщения, чтобы решить, что с ним делать: нет `switch` по тегу. Зачем: если
один канал несёт несколько типов, получатель обязан их различать, а все типы делят одни настройки
доставки — время скрытия, число попыток, очередь недоставленных. Медленный ответ и быстрый заголовок
пришлось бы настраивать одинаково (рис. 7.1).

Цена: на каждый тип — очередь, очередь недоставленных, потребитель и права IAM. Переименовать
очередь значит создать новую и потерять то, что лежало в старой.

**Как мы к этому пришли.** 12-05 у нас была одна очередь и одна Lambda для всех событий. 12-09
Вы написали: «one message -> one queue -> multiple handlers in workders». Решение закрепило одну
очередь на класс сообщения: класс сам называет свою очередь и её настройки, а очереди, их URL и
Lambda выводятся из одного списка классов
([decisions.md:1750](../../../docs/knowledge/decisions.md#L1750),
[queue-messages.ts:3-8](../../../application/queue-messages.ts#L3-L8)). Поэтому новое сообщение —
это новый класс в списке, а остальное стек выводит сам.

#### Из источника

«Use a separate Datatype Channel for each data type, so that all data on a particular channel is of
the same type»
([Datatype Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DatatypeChannel.html)).

#### У нас

Тип `OneQueueEach` не даёт двум классам одну очередь
([message-queue.ts:69-73](../../../packages/aws/queue/message-queue.ts#L69-L73)). Разбор в гл. 10.
**Применён.**

Подробнее: [старая книга, Datatype Channel][pb-L1754] — отвергнутая очередь на
модуль.

<a id="p-sending"></a>
### 7.4 Отправка: Messaging Gateway, Message Translator, Channel Adapter

Отправку EIP делит на три роли, от бизнес-кода вниз к брокеру.

#### Определение

**Messaging Gateway (шлюз обмена сообщениями)** — интерфейс в словах предметной области, который
прячет систему сообщений. Сервис вызывает `send(событие)` и не знает про URL очередей, формат
запроса и ошибки брокера. Зачем: иначе каждый сервис знает SQS и не тестируется без него. Цена:
ещё один слой; его ключ и имена надо держать в согласии с очередями.

**Message Translator (переводчик сообщений)** переводит сообщение из одного формата в другой:
класс с типизированными идентификаторами — в строку JSON и обратно, с отказом на теле, которое не
подходит. Зачем: отправитель и получатель не обязаны делить формат передачи. Цена: формат передачи
становится контрактом; переименование класса оставляет уже отправленные сообщения без декодера.

**Channel Adapter (адаптер канала)** подключает приложение к конкретной системе сообщений: на одной
стороне простой `send(имя очереди, тело)`, на другой — SDK или привязка платформы. Зачем: один и тот
же код отправки работает на разных хостах. Цена: ниже шлюза имена очередей —
строки, и ошибка в имени видна только при запуске.

#### Из источника

«Use a Messaging Gateway, a class than wraps messaging-specific method calls and exposes
domain-specific methods…»
([Messaging Gateway](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingGateway.html);
опечатка «than» — в источнике); «…a Message Translator, between other filters or applications to
translate one data format into another»
([Message Translator](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageTranslator.html));
«Use a Channel Adapter that can access the application's API or data and publish messages on a
channel…»
([Channel Adapter](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ChannelAdapter.html)).

#### У нас

Шлюз — `ChatMessageQueue.send`
([chat-queue.messages.ts:46](../../../application/chat/infrastructure/chat-queue.messages.ts#L46),
[message-queue.ts:145-181](../../../packages/aws/queue/message-queue.ts#L145-L181)); переводчик —
кодек схемы класса `buildCodec`
([message-queue.ts:102-104](../../../packages/aws/queue/message-queue.ts#L102-L104)); адаптер —
слои `RawQueue` над SDK и над привязкой Alchemy
([raw-queue.ts:122-167](../../../packages/aws/queue/raw-queue.ts#L122-L167)). Разбор в гл. 10.
Все три — **применён**.

Подробнее: [старая книга, гл. 11][pb-L1804] — слои отправки и их стоимость.

<a id="p-receiving"></a>
### 7.5 Приём: Polling и Event-Driven Consumer, Competing Consumers, Service Activator

#### Определение

**Polling Consumer (опрашивающий потребитель)** сам спрашивает канал о сообщениях, когда готов.
Зачем: там, где платформа никого не вызывает, например в обычном процессе. Цена: цикл опроса,
повторы и удаление после успеха пишем и поддерживаем сами.

**Event-Driven Consumer (потребитель по событию)** вызывается системой, когда сообщение пришло.
Зачем: не нужен свой цикл, платформа сама будит код. Цена: правила платформы (размер пачки,
тайм-аут, повтор всей пачки) диктуют форму обработчика.

**Competing Consumers (конкурирующие потребители)** — несколько потребителей на одном канале «точка
— точка»; каждое сообщение достаётся одному, и нагрузка делится. Зачем: ответ идёт минуты, и второй
пользователь не должен ждать первого. Цена: две доставки одного сообщения могут выполняться в один
момент, и гонку за одну запись должен решать кто-то ещё (7.6).

**Service Activator (активатор сервиса)** соединяет канал с сервисом, который ничего не знает о
сообщениях: принимает сообщение, достаёт запрос, вызывает сервис, сообщает исход. Зачем: иначе
каждый обработчик повторяет разбор записей и отчёт о сбоях. Цена: форма отчёта привязана к брокеру.

#### Из источника

«…a Polling Consumer, one that explicitly makes a call when it wants to receive a message»
([Polling Consumer](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PollingConsumer.html));
«…an Event-Driven Consumer, one that is automatically handed messages as they're delivered…»
([Event-Driven Consumer](https://www.enterpriseintegrationpatterns.com/patterns/messaging/EventDrivenConsumer.html));
«Create multiple Competing Consumers on a single channel so that the consumers can process multiple
messages concurrently»
([Competing Consumers](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CompetingConsumers.html));
«Design a Service Activator that connects the messages on the channel to the service being accessed»
([Service Activator](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessagingAdapter.html)).

#### У нас

Процесс опрашивает (`RawQueue.poll`,
[raw-queue.ts:192](../../../packages/aws/queue/raw-queue.ts#L192)); Lambda вызывается по событию
(`RawQueue.subscribe`, [raw-queue.ts:175-179](../../../packages/aws/queue/raw-queue.ts#L175-L179));
окружения Lambda конкурируют, а в процессе одновременно идут до 10 пачек
([raw-queue.ts:78](../../../packages/aws/queue/raw-queue.ts#L78)); активатор — `buildConsumer`
([message-queue.ts:107-132](../../../packages/aws/queue/message-queue.ts#L107-L132)) над
обработчиком, который вызывает `ReplyChatService`. Разбор в гл. 10. Polling, Event-Driven Consumer и
Service Activator — **применён**; Competing Consumers — **применён (масштабированием Lambda; 10
файберов в процессе)**; файбер — лёгкий поток Effect.

Подробнее: [старая книга, гл. 12][pb-L1983] — повторное скрытие пачки и диспетчер.

<a id="p-delivery-failures"></a>
### 7.6 Сбои доставки: Idempotent Receiver, Dead Letter Channel, Claim Check, Outbox

#### Определение

**Idempotent Receiver (идемпотентный получатель)** безопасно получает одно сообщение несколько раз:
дубль не делает вреда. Зачем: SQS доставляет «хотя бы один раз», Lambda может упасть по тайм-ауту
после записи. Как: либо помнить id обработанных сообщений, либо сделать саму операцию повторяемой,
например писать только при ожидаемом статусе. Цена: идемпотентен результат, а не расход — дубль
может снова позвать модель, прежде чем запись откажет.

**Dead Letter Channel (канал недоставленных)** — место, куда система переносит сообщение, которое
не может доставить. В SQS это вторая очередь (DLQ) и политика: после `maxReceiveCount` неудачных
доставок сообщение уходит туда. Зачем: сообщение с ошибкой не крутится вечно и не прячет другие.
Цена: очередь недоставленных бесполезна, если её никто не читает.

**Claim Check (квитанция)**: данные кладутся в хранилище, а по каналу едет только ссылка на них.
Зачем: сообщение маленькое, а чувствительные данные не попадают в очередь и в логи. Цена: получатель
должен прочитать данные из хранилища, а хранилище — их там держать.

**Transactional Outbox (исходящий ящик в транзакции)** записывает сообщение в таблицу в той же
транзакции, что и данные, а отдельный ретранслятор потом отправляет строки брокеру. Зачем: при
«отправить после коммита» процесс может умереть между коммитом и отправкой, и сообщение пропадёт.
Цена: таблица, ретранслятор, задержка до одного его периода и повторы, которые получатель должен
переносить.

#### Из источника

«Design a receiver to be an Idempotent Receiver—one that can safely receive the same message
multiple times»
([Idempotent Receiver](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html));
«What will the messaging system do with a message it cannot deliver?»
([Dead Letter Channel](https://www.enterpriseintegrationpatterns.com/patterns/messaging/DeadLetterChannel.html));
«Store message data in a persistent store and pass a Claim Check to subsequent components»
([Claim Check](https://www.enterpriseintegrationpatterns.com/patterns/messaging/StoreInLibrary.html)).
Outbox нет в EIP; гид: «When you change an aggregate, you also store the new domain events in an
outbox table or field in the same transaction»
([гид: Outbox](https://software-architecture-guild.com/guide/architecture/domains/integration-of-bounded-contexts/#making-messaging-reliable-outbox)).

![Три случая, которые встречает дубль: Run завершён — пропуск; Run в generating — провал; две
доставки queued — гонку решает запись с условием.](figures/13-idempotent.svg)
<a id="fig-7-5"></a>
*Рис. 7.5 — Идемпотентный получатель: что встречает вторая доставка; гонку решает запись с условием
на статус.*

![Outbox в общем виде: без него commit и публикация — две записи, и падение между ними теряет
событие; с ним строка outbox коммитится вместе с заказом, а relay её
публикует.](figures/05-outbox-a-generic.svg)
<a id="fig-7-6"></a>
*Рис. 7.6 — Transactional Outbox: строка исходящего ящика коммитится вместе с данными, ретранслятор
отправляет её позже.*

#### У нас

- **Idempotent Receiver.** Run обновляется только при статусе, который был прочитан
  ([run.service.ts:56-60](../../../application/chat/services/run.service.ts#L56-L60)), поэтому
  дубль ничего не делает или проигрывает гонку; разбор в
  [гл. 16, согласованность](16-consistency.md). **Применён (по статусу, без таблицы обработанных
  id).**
- **Dead Letter Channel.** У каждой очереди своя DLQ после 3 неудачных доставок
  ([sqs-queue.template.ts:26-32](../../../runtime/templates/sqs-queue.template.ts#L26-L32)).
  **Применён (его никто не читает).**
- **Claim Check.** Сообщение несёт только `chatId`, `userId`, `messageId`; текст остаётся в Postgres
  ([chat-queue.messages.ts:10](../../../application/chat/infrastructure/chat-queue.messages.ts#L10),
  [queue-message.ts:27](../../../packages/aws/queue/queue-message.ts#L27)). С вложениями (11-16
  — 11-19) Вы так же отвергли копии байтов в пользу ссылок. **Применён (только идентификаторы).**
- **Transactional Outbox.** Сегодня отправка идёт после коммита
  ([ask-chat.service.ts:75-93](../../../application/chat/services/ask-chat.service.ts#L75-L93)), и
  смерть процесса между ними оставляет Run в `queued`
  ([decisions.md:1897](../../../docs/knowledge/decisions.md#L1897)). **Стоит применить**, когда логи
  покажут ответы, застрявшие из-за процесса, умершего до отправки
  ([decisions.md:1933](../../../docs/knowledge/decisions.md#L1933)).

Разбор всех четырёх — в гл. 10.

Подробнее: [старая книга, гл. 13][pb-L2202] — таблица случаев дубля;
[старая книга, Transactional Outbox][pb-L4500] — «до и после» на нашем коде.

<a id="p-integration-others"></a>
### 7.7 Остальные паттерны, коротко

- **Request-Reply и Correlation Identifier** — ответ отдельным сообщением, связанным с запросом по
  id; у нас клиент читает Run через api. **Можно (для потоковой передачи)**
  ([Request-Reply](https://www.enterpriseintegrationpatterns.com/patterns/messaging/RequestReply.html),
  [Correlation Identifier](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CorrelationIdentifier.html)).
- **Content-Based Router** — выбор получателя по содержимому; у нас один тип на канал, выбирать
  нечего. **Не применяем**
  ([EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ContentBasedRouter.html)).
- **Message Dispatcher** — один потребитель раздаёт сообщения исполнителям; у нас потребитель
  выбирается по имени очереди. **Частично (по каналу, не по содержимому)**
  ([EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageDispatcher.html)).
- **Saga** — цепочка локальных транзакций с отменяющими шагами; у нас одна база и одна локальная
  транзакция. **Не применяем (вернуться, когда появится внешнее действие, которое надо отменять)**
  ([microservices.io](https://microservices.io/patterns/data/saga.html)).
- **Process Manager** — центральный узел, который хранит состояние цепочки шагов и выбирает
  следующий; у нас эту роль играет статус Run. **Частично (статус Run); как компонент — не
  применяем** ([EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/ProcessManager.html)).

Все статусы с местом в коде собраны в Прил. Б, указатель паттернов.

### Запомнить

- Событие сообщает факт и не требует слушателя; команда просит работу; тест: «не услышали —
  ломается ли система, и обрабатывает ли отправитель отказ очереди?».
- «Точка — точка» отдаёт сообщение одному получателю, публикация и подписка — копию каждому; у нас
  везде первое, второе — со вторым слушателем одного события.
- Datatype Channel — одна очередь на класс сообщения: тип известен по каналу, у каждого типа свои
  настройки, а очереди и Lambda выводятся из списка классов.
- Отправка проходит шлюз, переводчик и адаптер канала; приём — потребителя (опрос или событие),
  конкурентов и активатор сервиса.
- Дубль гасит статус Run, ошибку ловит DLQ, по очереди едут только id, а дыру между коммитом и
  отправкой закрыл бы Transactional Outbox.

### Применить

Без кода. Для трёх воображаемых сообщений — `InvoiceRequested`, `UserDeleted`, `TitleGenerated` —
скажите: (1) событие это или команда по тесту из 7.1; (2) какой канал: «точка — точка», публикация и
подписка; (3) нужен ли канал недоставленных и кто его читает. Сверьтесь с
[decisions.md:1750-1790](../../../docs/knowledge/decisions.md#L1750-L1790).

<details>
<summary>Ответы и рассуждение</summary>

- **`InvoiceRequested`.** Без слушателя счёт не выставлен — система ломается, значит, это команда
  (работа), хоть имя и похоже на событие; по нашему правилу её назвали бы `<Verb><Object>`, например
  `CreateInvoice`. Канал «точка — точка», своя очередь (Datatype Channel). DLQ нужна, и её должен
  кто-то читать: потерянный счёт — потерянные деньги.
- **`UserDeleted`.** Факт, у которого могут быть несколько слушателей (удалить чаты, отозвать
  сессии): событие и публикация с подпиской, по очереди и DLQ на слушателя. Если обязательная
  зачистка всего одна и отправитель обрабатывает её отказ, это уже
  команда, например `DeleteUserData`.
- **`TitleGenerated`.** Без слушателя ничего не ломается: событие. Один слушатель — «точка — точка»;
  второй — публикация и подписка. DLQ шаблон даёт каждой очереди, но потерю здесь можно терпеть, и
  читать её не обязательно.

</details>

### Проверить себя

1. Почему Datatype Channel избавляет воркер от `switch` по типу сообщения?
2. Что отправляет Claim Check и где лежат сами данные?
3. Какую дыру закрывает Transactional Outbox, которую оставляет «отправить после коммита»?

<details>
<summary>Ответы</summary>

1. Канал несёт один тип, поэтому тип известен по каналу: потребитель очереди декодирует одной схемой
   и вызывает один обработчик (7.3).
2. Только ссылку, у нас `chatId`, `userId`, `messageId`; текст остаётся в Postgres, получатель
   читает его по id (7.6).
3. Процесс может умереть между коммитом и отправкой: данные есть, сообщения нет, Run висит в
   `queued`. С outbox сообщение коммитится вместе с данными, и ретранслятор отправит его позже
   (7.6).

</details>

### Примечания

- Доставляет ли floci сообщения из SNS в SQS для публикации и подписки — не проверено.

[pb-L1632]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1632
[pb-L1754]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1754
[pb-L1804]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1804
[pb-L1983]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1983
[pb-L2202]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L2202
[pb-L4408]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4408
[pb-L4500]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L4500
