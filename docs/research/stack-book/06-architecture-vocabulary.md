## Глава 6. Словарь архитектуры: стили, модульность, связанность, характеристики, решения

### Зачем эта глава

Многое из этой главы Вы уже делаете по вкусу: режете модули, держите сообщения узкими, пишете у
каждого решения цену. Глава даёт этому имена из
[руководства Software Architecture Guild](https://software-architecture-guild.com/guide/architecture/)
и отвечает на Ваш вопрос «Is there term in progamming for such thigs?» (11-21). После неё Вы
отличите стиль, компонент, модуль и сервис, оцените связь по трём осям, запишете требование к
качеству как сценарий и найдёте у нас записи решений и функции пригодности (fitness functions).

<a id="fig-6-1"></a>
![Сила связи против расстояния](figures/04-coupling-balance.svg)

*Рис. 6.1 — Сила связи против расстояния: сильная связь держится близко, дальняя — слабая.*

<a id="p-style-component"></a>
### 6.1 Style, component, module, service — четыре единицы деления

#### Определение

- **Стиль архитектуры** (architecture style) — именованная форма всей системы: сколько единиц
  развёртывания, как делятся данные, как части общаются. Стиль заранее сужает выбор, чтобы нужные
  качества давались легче, и заранее назначает цену
  ([Foundations](https://software-architecture-guild.com/guide/architecture/styles/foundations/#what-an-architecture-style-is-and-isnt)).
  Здесь стили только названы — layered, modular monolith, service-based, microservices,
  event-driven; определения в гл. 17, стили.
- **Компонент** (component) — единица с одной ответственностью, контрактом (как её видят другие) и
  реализацией (как она держит обещание). Это логическое понятие: оно не говорит, как компонент
  развёрнут
  ([What is Component?](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/#what-exactly-is-a-component)).
- **Модуль** (module) — граница знания: наружу видна функция, внутри спрятаны логика и допущения
  ([What is Modularity?](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/#what-exactly-is-a-module)).
  У нас модуль — компонент внутри одного развёртываемого кода: папка `application/<module>/`.
- **Сервис** (service) — граница выполнения и развёртывания вокруг одного или нескольких
  компонентов: свой конвейер сборки, свой масштаб, своя команда
  ([What is a Service?](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-a-service/#definition-of-a-service)).

Цена: никакой, это словарь. Он нужен, чтобы «давайте выделим сервис» и «давайте выделим модуль»
перестали значить одно и то же.

#### Из источника

«A modular monolith – many components, one service»
([Components vs Services](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-a-service/#components-vs-services)).

#### У нас

Модули `chat`, `identity`, `user` в `application/`; процессы `api`, `worker`, `web` в `apps/`. Как
это раскладывается по стилям — гл. 18, наше приложение в каждом стиле.

<a id="p-modularity"></a>
### 6.2 Deep module и data ownership — что прятать и кто пишет

#### Определение

**Глубокий модуль** (deep module) прячет много работы за маленьким интерфейсом: вызывающему нужно
знать мало понятий. **Мелкий** (shallow) пересказывает нижний слой один к одному: добавляет имена,
не абстракцию. Цена глубокого: всё сложное лежит в одном месте, и это место надо уметь читать
([Deep vs Shallow Modules](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-modularity/#deep-vs-shallow-modules)).

**Владение данными** (data ownership) — правило «один пишет, многие читают»: у каждого важного
набора данных один компонент, который его пишет; остальные читают через API, события или модели для
чтения. Зачем: общий набор, в который пишут все, связывает развёртывания и миграции и рождает вопрос
«чьё это?»
([Data Ownership](https://software-architecture-guild.com/guide/architecture/boundaries/what-is-component/#data-ownership-one-writer-many-readers)).

#### Из источника

«Shared write models are a direct attack on modularity.» (там же).

#### У нас

Мы отступаем от этого правила намеренно: записи открыты, правила вызываются. Любой модуль пишет
любые записи через репозитории `kernel/data`, а чужое правило вызывает через use case, не копирует
([decisions.md › Records open, rules
called](../../../docs/knowledge/decisions.md#L533-L554)). Цена записана там же: запись в обход
чужого правила не остановит ни один инструмент. Разбор — гл. 13, стратегическое моделирование.

Подробнее: [старая книга, гл. 4][pb-L653] — модули, связанность, контракты.

<a id="p-coupling"></a>
### 6.3 Coupling — сила, расстояние, изменчивость

#### Определение

**Связанность** (coupling) — знание, которое одна часть должна иметь о другой, чтобы работать.
Без неё система не работает; больно становится, когда сильная связь идёт на большое расстояние между
частями, которые часто меняются. Руководство мерит связь по трём осям
([Balancing Coupling](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#understanding-the-three-axes)):

- **Сила** (strength) — сколько знания пересекает границу. От слабой к сильной
  ([Integration Strength](https://software-architecture-guild.com/guide/architecture/boundaries/dimensions-of-coupling/#how-strong-the-integration-is-integration-strength)):
  *contract* (узкая модель именно для обмена), *model* (общая доменная модель), *functional* (части
  одного правила в разных местах), *intrusive* (чтение чужих таблиц и внутренностей).
- **Расстояние** (distance) — сколько согласования нужно, чтобы поменять обе стороны: тот же модуль,
  другой модуль, другой сервис или другая команда.
- **Изменчивость** (volatility) — как часто сторона меняется.

Три правила binary lens, где каждая ось — «высоко» или «низко»:

- **Устойчивость:** `STABILITY = NOT (VOLATILITY AND STRENGTH)` — сильная связь с тем, что часто
  меняется, ломается
  ([Stability](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#stability-volatility-vs-strength)).
- **Цена изменения:** `CHANGES COST = VOLATILITY AND DISTANCE` — частые изменения далеко друг от
  друга дороги
  ([Change Cost](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#change-cost-volatility-vs-distance)).
- **Модульность:** сильно и близко или слабо и далеко — хорошо; сильно и далеко или слабо и близко —
  сложность
  ([Modularity vs Complexity](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#modularity-vs-complexity-strength-vs-distance)).

**Связность** (cohesion) — насколько части одного модуля служат одной задаче и меняются вместе.
Зачем: то, что меняется вместе, лежит рядом, и правка не расходится по модулям. Как: руководство
выводит её из двух осей: «High strength + low distance → high cohesion», то есть сильная связь
внутри одного модуля. Цена: такой модуль крупнее, и делить его дорого; а слабая связь везде
разрушает связность: «You can’t make everything loosely coupled without losing cohesion»
([Why Balancing Coupling Matters](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/#why-balancing-coupling-matters)).

**Контракт** (contract) — то, что сторона обещает наружу. Строгий (каждое поле и ошибка заданы
типом) ловит ошибки при сборке, но тяжело меняется; свободный (лишние поля допустимы) легко
меняется, но ошибки всплывают при работе
([Strict–Loose Spectrum](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/#the-strictloose-contract-spectrum)).
**Stamp coupling** — отдать целую структуру, когда получателю нужны два поля: он начинает зависеть
от её внутреннего вида
([What is Stamp Coupling?](https://software-architecture-guild.com/guide/architecture/boundaries/contracts/#what-is-stamp-coupling)).

#### Из источника

«Coupling is unavoidable, but pain from coupling is not.»
([Balancing Coupling](https://software-architecture-guild.com/guide/architecture/boundaries/balancing-coupling/)).

#### У нас

Сообщения очереди идут далеко (api → SQS → worker), поэтому несут только идентификаторы:

```ts
// application/chat/infrastructure/chat-queue.messages.ts:9-10
/** The ids every chat message carries: its chat, the chat's user and the message it is about. */
const ids = { chatId: ChatId, userId: UserId, messageId: MessageId }
```

([код](../../../application/chat/infrastructure/chat-queue.messages.ts#L9-L10)). Use cases —
наоборот: сильная связь (одна транзакция над модулями), но в одном процессе. Разбор — гл. 10, обмен
сообщениями у нас.

<a id="p-characteristics"></a>
### 6.4 Characteristics и trade-off — что система должна делать хорошо и чем платит

#### Определение

**Характеристика архитектуры** (architecture characteristic, quality attribute) — нефункциональное
свойство, которое устройство системы обязано держать: производительность, доступность,
изменяемость, стоимость. Функция может работать верно, а система — провалиться, потому что медленная
или дорогая
([What is an Architecture Characteristic?](https://software-architecture-guild.com/guide/architecture/characteristics/what-is-an-architecture-characteristic/)).
Слова «быстро» и «дёшево» не проверить, поэтому характеристику записывают **сценарием** из шести
частей
([Specifying Availability with Scenarios](https://software-architecture-guild.com/guide/architecture/characteristics/availability/#specifying-availability-with-scenarios)):
источник (кто вызвал), стимул (что случилось), артефакт (что задето), окружение (при каких
условиях), отклик (что делает система), мера отклика (число, по которому проверяют).

Наш пример — стоимость, в [каталоге](https://software-architecture-guild.com/guide/architecture/characteristics/catalog/#cost)
она «The financial footprint of designing, building, running, and evolving the system»:

| Часть | Сценарий «стадия ночью без пользователей» |
|---|---|
| Источник | никто: ни пользователей, ни CI |
| Стимул | нет запросов дольше пяти минут |
| Артефакт | стадия на AWS: кластер Aurora, Lambda, очереди SQS |
| Окружение | развёрнутая стадия, обычная ночь |
| Отклик | Aurora уходит в паузу через 300 с простоя, Lambda не вызываются |
| Мера | вычисления около $0, платим только за хранение (Ваша цель от 12-01) |

Пауза и 0–4 ACU (единицы мощности Aurora) заданы в
[`database.resource.ts:16-19`](../../../runtime/resources/database.resource.ts#L16-L19); почему
пустой кластер стоит только хранения — гл. 4, AWS под приложением. «$2 on real user» (11-28) —
другой сценарий той же характеристики: бюджет на пользователя.

**Анализ компромиссов** (trade-off analysis) — выписать варианты и для каждой важной характеристики
сказать, что вариант выигрывает и что теряет. Цена: нужно сначала назвать характеристики, иначе
сравнивать не по чему.

#### Из источника

Пример руководства — разослать событие многим потребителям
([Messaging Style for Fan-Out](https://software-architecture-guild.com/guide/architecture/boundaries/trade-off-analysis/#worked-example-messaging-style-for-fan-out)):

| Характеристика | Один topic pub/sub | Очередь на потребителя |
|---|---|---|
| Расширяемость | ✓ подписаться дёшево | ✗ новая связка руками |
| Управление контрактом | ✗ одна схема на всех | ✓ своя схема |
| Безопасность/PII | ✗ все видят все поля | ✓ минимум прав |
| Настройка эксплуатации | ✗ общие настройки | ✓ у каждой свои |

<a id="fig-6-2"></a>
![Матрица компромиссов рядом с полями наших решений](figures/07-trade-off.svg)

*Рис. 6.2 — Матрица руководства и наши поля решения: варианты в **Rejected**, цена в **Cost**.*

#### У нас

Матриц нет; у каждого решения есть поля **Rejected** и **Cost**
([`decisions.md:10-11`](../../../docs/knowledge/decisions.md#L10-L11)). Наш выбор «одна очередь на
сообщение» — гл. 10, обмен сообщениями у нас.

Подробнее: [старая книга, гл. 7][pb-L1285] — сценарии и компромиссы.

<a id="p-adr-fitness"></a>
### 6.5 ADR и fitness function — запись решения и его проверка

#### Определение

**Запись архитектурного решения** (architecture decision record, ADR) — короткий документ об одном
решении: почему его приняли, что выбрали и чем за него платят. Нужна, чтобы через месяц не спорить
заново и не сломать решение, не зная его причин. Типичные части
([Typical structure of an ADR](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/#typical-structure-of-an-adr)):
Title, Status, Context, Decision, Consequences, Governance, Notes / Alternatives.

**Функция пригодности** (fitness function) — автоматическая проверка, которая держит характеристику
или правило: статическая смотрит код (правила импорта), динамическая — работающую систему
(задержку под нагрузкой)
([Fitness Functions](https://software-architecture-guild.com/guide/architecture/characteristics/measuring-and-governing/#fitness-functions)).
Цена: проверку надо поддерживать, иначе она отстаёт от правила.

#### Из источника

«This structure forces you to think through not just "what" but "why", "so what", and "how we keep
it true".» ([ADR](https://software-architecture-guild.com/guide/architecture/documentation/architectural-decision-records/#typical-structure-of-an-adr)).

#### У нас

Наши ADR — записи `### …` в одном файле
[`decisions.md`](../../../docs/knowledge/decisions.md), по Вашему решению: одна страница, а не папка
`docs/adr/` ([Decisions recorded in one
page](../../../docs/knowledge/decisions.md#L2363-L2379)). Поля: Why и первый абзац — Context и
Decision; Rejected и Sources — Alternatives; Cost и If reversed — Consequences; Guarded by —
Governance; Status нет, есть Revisit when. Цена: решение пишется дважды, в тикете как история и
здесь как действующее правило.

Наши функции пригодности — статические и только конфигурация: `tsc -b`, изолированный линкер,
Biome с плагином GritQL; что не выражается настройкой, ловит ревью
([Guards are configuration](../../../docs/knowledge/decisions.md#L2137-L2182)). Это Ваше решение:
тесты архитектуры — код, который надо держать и который отстаёт от правил. Цена, записанная там же:
нарушение, которое видит только ревью, проходит `make check`, если ревью его пропустило. Разбор —
гл. 19, кольца и слои.

Подробнее: [старая книга, гл. 8][pb-L1393] — решения и управление;
[Architecture Governance](https://software-architecture-guild.com/guide/architecture/validation/architecture-governance/)
— управление архитектурой целиком.

### Запомнить

- Компонент — логическая единица ответственности; модуль — граница знания внутри одного
  развёртывания; сервис — отдельно развёртываемая граница вокруг компонентов.
- Связь оценивают по силе, расстоянию и изменчивости: сильная связь допустима близко, на расстоянии
  связь должна быть слабой, как наши сообщения только с идентификаторами.
- Характеристику записывают сценарием из шести частей, иначе её не проверить.
- Компромисс — это выигрыш и проигрыш каждого варианта по каждой важной характеристике; у нас они в
  полях Rejected и Cost.
- Наши ADR — записи `decisions.md`, наши функции пригодности — настройки `tsc -b`, линкера и Biome.

### Применить

Файл: `docs/knowledge/decisions.md`, только чтение.

1. Откройте «Jobs as queue messages» (`decisions.md:1750-1936`).
2. Разметьте абзацы частями ADR: Context, Decision, Consequences, Governance, Alternatives.
3. Запишите сценарий «ответ не теряется, когда worker умирает» из шести частей.
4. Сравните с ответом ниже.

<details>
Источник — платформа; стимул — процесс worker убит посреди ответа; артефакт — Run и его сообщение
в очереди; окружение — обычная работа; отклик — следующая доставка после visibility timeout находит
начатый Run и переводит его в `failed`, чат снова принимает вопрос; мера — в пределах 15 минут
(`visibilityTimeout` очереди ответа,
[`database.md:314-325`](../../../docs/knowledge/database.md#L314-L325)).
</details>

### Проверить себя

1. Какая ось делает сильную связь внутри одного модуля допустимой?
   <details>Расстояние: сильно и близко — это высокая связность, а не сложность (6.3).</details>
2. Из каких шести частей состоит сценарий качества?
   <details>Источник, стимул, артефакт, окружение, отклик, мера отклика (6.4).</details>
3. Где наши функции пригодности и почему это конфигурация?
   <details>`tsc -b`, изолированный линкер, Biome и GritQL в `make check`; Вы решили не держать
   код тестов архитектуры, который отстаёт от правил, ценой того, что часть правил держит только
   ревью (6.5).</details>

[pb-L1285]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1285
[pb-L1393]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1393
[pb-L653]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L653
