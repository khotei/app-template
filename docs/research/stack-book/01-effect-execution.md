# Часть I. Свободная база: инструменты и паттерны без нашего приложения

Эта часть даёт модель выполнения каждого инструмента: как запускается Effect (гл. 1–2), что
Alchemy делает при плане и что при выполнении (гл. 3), как живут Lambda, SQS и Aurora (гл. 4), как
Postgres и Drizzle ведут себя под конкурентной нагрузкой (гл. 5). Затем — три словаря паттернов:
архитектура (гл. 6), интеграция (гл. 7), GoF и корпоративные приложения (гл. 8). Часть идёт первой,
потому что именно здесь были Ваши вопросы: «what diff between fn and gen?» (23.11), «I don't
understand what is complexity of config??» (09.12). Наше приложение здесь появляется только
ссылкой `path:line`; разбор — в частях II–V. Общего рисунка у части нет: механизм показывает
рисунок каждой главы.

## Глава 1. Как выполняется Effect: описание, `pipe`, `yield*`, ошибки

### Зачем эта глава

После неё Вы прочтёте любую цепочку Effect в нашем коде и скажете о каждом шаге: держит он
значение или эффект, кто его запускает и когда. Глава отвечает на Ваш вопрос от 27.11, почему
`start()` даёт эффект, а функция внутри цепочки получает значение («Ваш вопрос» в конце), и на
«what diff between fn and gen?» (23.11, раздел 1.4).

<a id="fig-1-1"></a>
![Эффект идёт по pipe, функции получают значение](figures/n01-pipe-value-flow.svg)
*Рис. 1.1 — По цепочке `pipe` идёт эффект; функции внутри `map`, `flatMap` и `tap` получают
значение.*

<a id="c-effect-description"></a>
### 1.1 Effect — описание программы, а не её запуск

#### Определение

`Effect<A, E, R>` — значение, которое описывает программу: при успехе она даёт `A`, при ожидаемой
неудаче — ошибку `E`, а для запуска ей нужны сервисы `R` (гл. 2, сервисы и слои). Создать такое
значение не значит выполнить его: пока описание не запустит runtime, ничего не происходит.

**Зачем.** Раз ничего ещё не выполнилось, описание можно дополнить снаружи: повторить при сбое
(`Effect.retry`), ограничить по времени (`Effect.timeout`), прервать, обернуть в span трассировки.
С работой, которая уже идёт, так не выйдет.

**Как.** Описание запускает runtime на краю программы. У нас край процесса —
`BunRuntime.runMain`, край Lambda — хост Alchemy (гл. 3), край теста — `it.effect`. В примерах
ниже — `Effect.runPromise`. С Promise сравниваем только по одному признаку: Promise начинает работу
в момент создания, Effect — нет.

```ts
const promise = new Promise((resolve) => {
  console.log('promise: работает сразу')
  resolve(1)
})
const effect = Effect.sync(() => {
  console.log('effect: работает при запуске')
  return 1
})
// напечатано пока только: promise: работает сразу

await Effect.runPromise(effect) // effect: работает при запуске
await Effect.runPromise(effect) // ещё раз: описание запускается заново
```
*Набросок, не компилировался.*

**Цена.** Ещё одна модель в голове: где описание, а где запуск. И трассировка стека показывает не
стек вызовов JavaScript, а шаги файбера (fiber — лёгкий поток, в котором runtime выполняет
описание); читать её помогает `Effect.fn` (1.4).

<a id="fig-1-2"></a>
![Построение эффекта и его запуск на краю](figures/n01-description-vs-run.svg)
*Рис. 1.2 — Строка, которая строит эффект, ничего не выполняет; выполняет runtime на краю.*

#### Из источника

«`Effect.sync` wraps synchronous side effects that should not throw»
([10_creating-effects.ts:29](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/10_creating-effects.ts#L29)).

#### У нас

Процесс api — один эффект, запущенный на краю:
[`api.main.ts:14-21`](../../../apps/api/api.main.ts#L14-L21); разбор в гл. 11 (инфраструктура у
нас).

Подробнее: [10_creating-effects.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/10_creating-effects.ts)
— `succeed`, `try`, `tryPromise`, `callback`;
[10_run-main.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/06_running/10_run-main.ts)
— `runMain` и остановка по SIGTERM;
[migration/runtime.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/runtime.md)
— чем v4 заменил `Runtime<R>`.

<a id="c-pipe"></a>
### 1.2 `pipe` и граница «значение — эффект»

#### Определение

`pipe(x, f, g)` — это `g(f(x))`, и ничего больше: каждый шаг получает то, что вернул предыдущий.
`x.pipe(f, g)` — то же самое, методом. Сам `pipe` ничего не «разворачивает». Разворачивают
операторы `Effect.*`: каждый принимает эффект и возвращает новый эффект, а функцию, которую Вы
дали ему внутрь, вызовет позже, при запуске, со **значением** успеха.

| Оператор | Ваша функция получает | Ваша функция возвращает | Дальше идёт |
|---|---|---|---|
| `map(f)` | значение `A` | значение `B` | `B` |
| `flatMap(f)` | значение `A` | эффект `Effect<B>` | `B`, когда эффект выполнен |
| `tap(f)` | значение `A` | эффект, ради побочного действия | тот же `A` |
| `andThen(f)` / `andThen(eff)` | значение `A` / ничего | эффект | его успех `B` |

В v4 `andThen` принимает только эффект или функцию, которая возвращает эффект
([Effect.ts:2283](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Effect.ts#L2283)).

```ts
const program = pipe(
  Effect.succeed(2),                            // эффект, его успех 2
  Effect.map((n) => n * 10),                    // n = 2 → значение 20
  Effect.flatMap((n) => Effect.succeed(n + 1)), // n = 20 → эффект; дальше 21
  Effect.tap((n) => Effect.log(`got ${n}`)),    // n = 21 → лог; дальше 21
)
await Effect.runPromise(program) // 21, в логе "got 21"
```
*Набросок, не компилировался.*

**Зачем.** Шаги собираются из готовых функций без вложенных колбэков. **Цена:** легко спутать
`map` и `flatMap`; `map`, чья функция вернула эффект, даёт `Effect<Effect<…>>`, и tsc покажет это
только там, где тип не сойдётся.

#### Из источника

«`tap` works similarly to `flatMap`, but it ignores the result of the function passed to it. The
value from the previous effect remains available for the next part of the chain»
([Effect.ts:2311-2313](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Effect.ts#L2311-L2313)).

#### У нас

Аргументы `Effect.fn` после тела работают как шаги `pipe` (1.4), поэтому `getOne` читается так же:

```ts
// application/chat/services/run.service.ts:46-54
const getOne = Effect.fn('RunService.getOne')(
  (where: RunWhere) => runs.selectOne(Where.encode(where)),
  Effect.flatMap((row) => RowCodec.decodeOne(Run)(row)),
  // The error's schema keeps the key of `where` alone, dropping what narrowed it.
  (found, where) =>
    Effect.flatMap(found, (run) =>
      Effect.fromOption(run, () => new ChatError({ reason: new RunNotFoundError({ where }) })),
    ),
)
```
([run.service.ts:46-54](../../../application/chat/services/run.service.ts#L46-L54))

1. Тело получает значение `where` и возвращает эффект; его успех — `Option` строки.
2. `Effect.flatMap((row) => …)`: `row` — значение, этот `Option` строки; функция возвращает эффект
   декодирования, дальше идёт `Option<Run>`.
3. `(found, where) => …` вызывает сам `Effect.fn`, а не `flatMap`, поэтому `found` — **эффект**, а
   `where` — аргумент метода. Внутри снова `flatMap`, и `run` уже значение; `fromOption` превращает
   `None` в ошибку `ChatError`.

Подробнее: [описания `flatMap`, `andThen`, `tap` с примерами](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Effect.ts#L2164);
[API Effect](https://effect.website/docs/v4/api/effect) — все операторы.

<a id="c-yield"></a>
### 1.3 `yield*` и генераторы

#### Определение

Внутри `Effect.gen(function* () { … })` запись `yield* eff` запускает `eff` и отдаёт его значение
успеха — то же, что `flatMap`, только без вложенности. Генератор читается сверху вниз, как обычный
код. Если `eff` неудачен, генератор останавливается на этой строке, а ошибка уходит в `E` всего
эффекта, без `if` и `try`. Так основной путь пишется, будто ничего не падает, — Ваши «ошибки в
одном хвосте» (1.5). Сам `Effect.gen(…)` — тоже описание: тело начнёт выполняться при запуске.

Тот же `getOne` в форме генератора; каждый `yield*` — один шаг `flatMap` из формы с `pipe`:

```ts
const getOne = Effect.fn('RunService.getOne')(function* (where: RunWhere) {
  const row = yield* runs.selectOne(Where.encode(where)) // Option строки
  const found = yield* RowCodec.decodeOne(Run)(row) // Option<Run>
  return yield* Effect.fromOption(found, () =>
    new ChatError({ reason: new RunNotFoundError({ where }) }),
  ) // Run, или неудача ChatError
})
```
*Набросок, не компилировался.*

**Цена.** Забытый `yield*` оставляет эффект там, где Вы ждали значение
(`const run = runs.getOne(where)` — это эффект, не `Run`), и tsc заметит это только при обращении к
полю. `Option` в v4 не эффект: его не `yield*`, а переводят через `Effect.fromOption`.

#### Из источника

«Use `Effect.gen` to write code in an imperative style similar to async await. You can use
`yield*` to access the result of an effect»
([01_effect-gen.ts:4-5](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/01_effect-gen.ts#L4-L5)).

#### У нас

`start`, где каждый шаг — `yield*`:
[`reply-chat.service.ts:62-69`](../../../application/chat/services/reply-chat.service.ts#L62-L69);
разбор в гл. 12 (Effect у нас).

Подробнее: [migration/generators.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/generators.md)
— `this` в генераторе v4;
[migration/yieldable.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/yieldable.md)
— что можно `yield*` в v4.

<a id="c-fn-vs-gen"></a>
### 1.4 `Effect.fn` против `Effect.gen`

#### Определение

`Effect.gen(function* () {…})` строит **один эффект**. `Effect.fn('Name')(function* (args) {…},
tail1, tail2)` строит **функцию**: каждый её вызов возвращает новый эффект, который при запуске
открывает span трассировки `Name`. Аргументы после тела — хвост: первый получает эффект тела,
следующий — результат предыдущего, и каждый — те же аргументы вызова. `Effect.fnUntraced` — то
же без span'а, для внутренних шагов и горячих путей.

Ответ на «what diff between fn and gen?» (23.11): `gen` — это эффект, `fn` — функция, которая
возвращает эффект, с именем в трассе и хвостом. Метод с аргументами — `fn`; один эффект прямо на
месте, как тело транзакции в
[`ask-chat.service.ts:75-87`](../../../application/chat/services/ask-chat.service.ts#L75-L87), —
`gen`.

**Цена.** Span на каждый вызов и захват стека: «Each call captures its call-site stack, which is
costly on hot paths»
([Effect.ts:15210](https://github.com/Effect-TS/effect/blob/effect%404.2.0/packages/effect/src/Effect.ts#L15210)).
Поэтому внутренние шаги — `fnUntraced`.

#### Из источника

«Add additional functionality by passing in additional arguments. **Do not** use .pipe with
Effect.fn»; «Avoid creating functions that only wrap and return an `Effect.gen`»
([02_effect-fn.ts:11, 31-32](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/02_effect-fn.ts#L11-L32)).

#### У нас

```ts
// application/chat/services/reply-chat.service.ts:114-126
const reply = Effect.fn('ReplyChatService.reply')(
  function* (where: ReplyChatWhere) {
    const started = yield* start(where)

    yield* answer(started).pipe(
      Effect.flatMap((answered) => complete(started, answered)),
      Effect.onError((cause) => failUnanswered(started, cause)),
    )
  },
  // A Run's chat is there while the Run is, so a chat not found is a defect.
  Effect.catchReason('ChatError', 'ChatNotFoundError', (reason) => Effect.die(reason)),
  Effect.uninterruptible,
)
```

Тело — основной путь; хвост делает чат, которого нет, дефектом и запрещает прерывание всего
метода. `fnUntraced` с хвостом `Effect.orDie` —
[`run-move.ts:21-28`](../../../application/chat/domain/run-move.ts#L21-L28) (1.5). Разбор — в
гл. 12.

Подробнее: [02_effect-fn.ts](https://github.com/Effect-TS/effect/blob/effect%404.2.0/ai-docs/src/01_effect/01_basics/02_effect-fn.ts)
— `Effect.fn.Return`; [`functions.md`](../../../.claude/rules/effect/functions.md) — наше правило:
всё, что касается результата целиком, идёт в хвост.

<a id="c-error-channel"></a>
### 1.5 Неудачи, дефекты, прерывания

#### Определение

Эффект кончается одним из четырёх способов. **Успех** — значение `A`. **Неудача** — ожидаемая
ошибка из `E`: класс `Schema.TaggedError` или `Data.TaggedError` с полем `_tag`, поднятый через
`yield* new SomeError(…)`; она видна в типе, и вызывающий обязан решить, что с ней делать.
**Дефект** — ошибка, которой не ждали, то есть баг: `Effect.die(x)` или `Effect.orDie`, который
переводит всё `E` в дефекты; в типе его нет. **Прерывание** — работу остановили снаружи
(остановка процесса, отменённый запрос); `Effect.uninterruptible` откладывает его до конца участка.
Всё, кроме успеха, хранит `Cause` — в v4 плоский список причин `Fail | Die | Interrupt`
([migration/cause.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/cause.md)).

| Оператор | Что видит |
|---|---|
| `catchTag('Tag', f)` | неудачи с этим `_tag` |
| `catchReason` / `catchReasons('Error', {…})` | причины (`reason`) одной ошибки, по их `_tag` |
| `catch(f)` | все неудачи |
| `onError(f)`, `onErrorIf(p, f)` | весь `Cause`: неудачи, дефекты, прерывания; ничего не снимает |

**Ошибка модуля с причинами.** У модуля чата одна ошибка, `ChatError`, а что случилось, говорит
поле `reason`, одна из шести причин
([`chat-error.ts:11-24`](../../../application/chat/domain/chat-error.ts#L11-L24)). Вызывающий
разбирает их через `catchReasons`.

**Ошибки в одном хвосте.** Ваше правило от 20.11: «main code then 'throwing' erros and in the end
we handle it to make main logic more clean» (у нас — правило
[`failures-in-one-tail`](../../../.claude/rules/effect/errors-and-logs.md#failures-in-one-tail)).
Обработчик очереди — основной путь в две строки, каждая неудача решена в хвосте:

```ts
// application/chat/queue-handlers/chat.handler.ts:10-30
export const replyToMessage = Effect.fn('ChatHandler.replyToMessage')(
  function* (event: UserMessageCreated | MessageRetried) {
    const replies = yield* ReplyChatService
    return yield* replies.reply({
      userMessageId: event.messageId,
      chatId: event.chatId,
      userId: event.userId,
    })
  },
  Effect.catchReasons(
    'ChatError',
    {
      RunNotFoundError: () =>
        Effect.logInfo("reply skipped: no active Run for the event's message, chat and user"),
      // The Run holds this failure and the assistant's now, so the handling ends.
      RunStartedError: (reason) => Effect.logWarning('reply failed', Cause.fail(reason)),
    },
    // A reply fails with no other reason of the module's error.
    (reason) => Effect.die(reason),
  ),
  Effect.catchTag('LlmError', (error) => Effect.logWarning('reply failed', Cause.fail(error))),
```

Дальше в хвосте `Effect.onErrorIf` пишет в лог прерывание, которое пропускает каждый `catch*`
([`chat.handler.ts:31-37`](../../../application/chat/queue-handlers/chat.handler.ts#L31-L37)).

**Цена.** Ошибочный `orDie` прячет неудачу, которую вызывающий должен видеть: её нет в типе, и
`catchTag` её не поймает. В `run-move.ts:20-28` это сделано намеренно: недопустимый переход
статуса — баг, потому что каждый вызывающий двигает Run, который только что прочитал.

<a id="fig-1-3"></a>
![Четыре исхода эффекта и что видит хвост](figures/n01-error-channel.svg)
*Рис. 1.3 — Четыре исхода эффекта и операторы хвоста, которые видят каждый из них.*

Подробнее: [04_errors/](https://github.com/Effect-TS/effect/tree/effect%404.2.0/ai-docs/src/01_effect/04_errors)
— `catchTag`, `catchTags`, `catchReason`, `unwrapReason`;
[migration/error-handling.md](https://github.com/Effect-TS/effect/blob/effect%404.2.0/migration/error-handling.md);
[`error-classes.md`](../../../.claude/rules/effect/error-classes.md) — наша ошибка модуля с
причинами.

### Ваш вопрос

27.11, о хвосте ответа, где тогда стоял `Effect.tap(compactOverLimit(started))`: «im still don't
understand … get value and not effect from answer, but when we start() we get effect , but inner
function from comcapt gets value».

Что получает функция, решает **тот, кто её вызывает**:

```ts
start(where)            // Вы вызываете: вернулся Effect<Run>, ничего не выполнено
yield* start(where)     // генератор запускает его и отдаёт значение: Run

answer(started).pipe(
  Effect.flatMap((answered) => complete(started, answered)),
) // flatMap вызывает Вашу функцию со значением успеха answer: answered
```

Так и было с `compactOverLimit(started)`: внешний вызов сделали Вы, со значением `started`; он
вернул функцию, и её вызывал уже `tap` — со значением успеха `answer`.

Обратный случай — функция, которую получает сам `pipe`. Она получает **эффект**:

```ts
// application/chat/services/ask-chat.service.ts:56-58, 93
const failRunOnRefusal =
  (run: Run) =>
  <E>(sent: Effect.Effect<void, E>) =>
// …
const sent = yield* queue.send(event).pipe(failRunOnRefusal(run))
```

`failRunOnRefusal(run)` вызываете Вы, со значением `run`. Вернувшуюся функцию `.pipe` вызывает с
эффектом `queue.send(event)`, и она возвращает новый эффект: отправку, которая при отказе SQS
переводит Run в `failed`
([`ask-chat.service.ts:56-66`](../../../application/chat/services/ask-chat.service.ts#L56-L66)).
Правило одно: шаг `pipe` получает эффект; функция внутри `map`, `flatMap`, `tap` получает значение.

### Запомнить

- Построить эффект не значит выполнить его: выполняет runtime на краю, и каждый запуск начинается
  заново.
- `pipe` только передаёт результат шага следующему шагу; значение достают `map`, `flatMap`, `tap`,
  `yield*`.
- `yield* eff` запускает `eff` и отдаёт его значение; неудача останавливает генератор и уходит
  в `E`.
- `Effect.gen` — эффект; `Effect.fn` — функция, которая возвращает эффект, со span'ом и хвостом.
- Неудача видна в `E` и ловится `catch*`; дефект и прерывание видят только `onError` и `onErrorIf`.

### Применить

Файл: `application/chat/services/run.service.ts`. Около 15 минут.

1. Создайте временный worktree `book-ch01-effect` и работайте в нём.
2. Перепишите `getOne` (`:46-54`) как `Effect.fn` с генератором и без хвоста.
3. Подпишите каждую строку комментарием `// value` или `// effect`: что держит её результат.
4. Запустите `make test-unit`; тесты `run.service.test.ts` остаются зелёными.
5. Ответьте: в какой форме основной путь свободен от обработки ошибок? Удалите worktree.

<details><summary>Ответ к шагу 5</summary>

В исходной: тело — только `selectOne`, а неудача `fromOption` стоит в хвосте (1.2, 1.4).
</details>

### Проверить себя

1. Что `tap` передаёт следующему шагу?
2. Что `Effect.fn` добавляет к `Effect.gen`?
3. Куда попадает `RunStatusInvalidError` — в `E` или в дефекты, и почему?

<details><summary>Ответы</summary>

1. То же значение, что получил; результат своей функции он отбрасывает (1.2).
2. Это функция, а не один эффект; span с именем и хвост, который получает аргументы вызова (1.4).
3. В дефекты: `ensureRunMove` кончается хвостом `Effect.orDie`
   ([`run-move.ts:21-28`](../../../application/chat/domain/run-move.ts#L21-L28)), ведь
   недопустимый переход — баг, а не ожидаемая неудача (1.5).
</details>

### Примечания

- Наброски кода в главе не компилировались; исход шага 4 «Применить» запуском не проверен.
