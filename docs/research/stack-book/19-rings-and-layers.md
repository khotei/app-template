# Часть V. Паттерны в коде: кольца и слои

Части I–IV дали словарь, наше приложение и его стиль. Эта часть показывает собственные паттерны
кода:
куда кладётся файл и что ему можно импортировать (гл. 19), где порт, где адаптер и какой корень что
подставляет (гл. 20), и как по этим правилам приложение растёт (гл. 21): ещё одно сообщение, ещё
одна сущность, ещё одно хранилище. Обзорной картинки у части нет: в каждой главе своя.

## Глава 19. Кольца, слои и правила импорта

### Зачем эта глава

Слои Вы знаете; глава не объясняет их заново, а показывает наши и называет их паттерны. После неё Вы
скажете, куда идёт новый файл, что ему можно импортировать и какой инструмент откажет в неверном
импорте, не открывая полную таблицу зависимостей
([architecture.md:71-142](../../../docs/knowledge/architecture.md#L71-L142)).

<a id="fig-19-1"></a>
![Три кольца](figures/01-rings.svg)
*Рис. 19.1 — Три кольца: граница, поведение и данные; каждая зависимость направлена внутрь.*

### 19.1 Три кольца

<a id="p-rings"></a>

#### Определение

Код разложен по трём кольцам, и каждая зависимость направлена внутрь: граница → поведение → данные
([architecture.md:13-36](../../../docs/knowledge/architecture.md#L13-L36)).

| Кольцо | Папки | Что держит |
|---|---|---|
| Данные | `kernel/data` | все хранилища: таблицы, связи, миграции, репозиторий на хранилище, `DatabaseClient` |
| Поведение | `application/` | модули по возможностям и use cases над ними |
| Граница | `apps/*`, `infrastructure/` модуля, клиенты ядра (`kernel/config`, `/aws`, `/llm`) | всё, что касается мира вне процесса |

Вне колец: `packages/*` — общие инструменты, которые не знают ни одного приложения; `runtime/` —
стек
Alchemy, где приложения запускаются; `scripts/` — слой задач, один CLI на Effect, который зовёт
`Makefile`.

Это три известных паттерна сразу. **Layered** (гл. 17.2): кольца — слои уровня репозитория, вызов
идёт только вниз. **Ports and Adapters** на границе (гл. 20): приложение говорит с миром через
сервисы, которые подставляет корень. **Dependency rule** из Clean и Onion Architecture: зависимости
в
исходном коде направлены только внутрь
([Robert C. Martin › The Clean
Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)).

Где мы отличаемся: в центре у Clean стоит домен, у нас — **данные**. `kernel/data` не импортирует
ничего, кроме `packages/*`, а `domain/` модуля не импортирует ядро вовсе и объявляет свои значения
сам. Это Ваше решение «The data at the centre»
([decisions.md:1121-1147](../../../docs/knowledge/decisions.md#L1121-L1147)). Выигрыш: одно место
объявляет все хранилища, соединения и внешние ключи, и каждый модуль читает то, что ему нужно.
Цена: большинство фич меняют `kernel/data`; значение таблицы объявлено и в модели; модуль можно
выделить в сервис, только вырезав его хранилища из слоя данных.

#### Из источника

> Allow an application to equally be driven by users, programs, automated test or batch scripts

— начало «Intent» у [Alistair Cockburn › Hexagonal
Architecture](https://alistair.cockburn.us/hexagonal-architecture/).

Подробнее: [старая книга, «The rings»][pb-L190] — проблема и решение на трёх
хостах.

### 19.2 Слои модуля

<a id="p-module-layers"></a>

#### Определение

Модуль — папка `application/<module>/` с одной точкой входа `index.ts`. Внутри четыре слоя, и они
тоже направлены внутрь:

```text
application/chat/
  domain/           модели, чистые правила (классы статиков), util с id, ошибки, порты
  services/         <Model>Service над репозиториями; сервисы, собранные поверх
  infrastructure/   всё, что выходит наружу: ассистент (.llm), сообщения очередей
  queue-handlers/   обработчики сообщений; над сервисами, как use case
  contract/         то, что можно брать другим модулям, со своей точкой входа
  index.ts          реэкспорт слоёв, кроме contract
```

- **`domain/`** импортирует только `effect`, `packages/schema` (схема id) и контракт другого модуля
  ([architecture.md:118-127](../../../docs/knowledge/architecture.md#L118-L127)). Ни ядра, ни
  своих `services/` или `infrastructure/`; даже часы: `Date.now` отклоняет `make typecheck`.
- **`services/`** — `<Model>Service` над репозиториями слоя данных и сервисы, собранные поверх него
  (`AskChatService`). Наружу сервис выходит только через порт, объявленный в `domain/`, через
  отправку
  своей очереди или, в сервисах worker, через ассистента.
- **`infrastructure/`** — адаптеры, ассистент модели, классы сообщений очередей.
- **`contract/`** — по имени, из файлов `domain/`: id, модели, ошибки, которые читает внешний
  модуль.

Это урок «чистых моделей» (25–26 ноября, PR #63): модели не импортируют ядро, правила — чистые
статические методы, а то, что можно брать снаружи, лежит в своей папке. Почему: точка входа модуля
тянет за собой сервисы, слой данных и Drizzle; `bun build` точки входа chat читает 636 файлов, из
них
123 файла Drizzle, а точка входа контракта — 74 и ни одного
([decisions.md:192-197](../../../docs/knowledge/decisions.md#L192-L197)). Цена: модель объявляет
значение (лимит, перечисление) сама, хотя таблица объявляет его тоже.

Подробнее: [decisions.md › A module's layers](../../../docs/knowledge/decisions.md#L235-L303);
[Module contracts](../../../docs/knowledge/decisions.md#L179-L234);
[.claude/rules/design/layering.md](../../../.claude/rules/design/layering.md).

### 19.3 `guard` — это настройка

<a id="p-fitness-function"></a>

#### Определение

Каждое правило импорта держит **один** инструмент — тот, который может его увидеть. В словаре
главы 6 это статическая fitness function (проверка архитектурной характеристики, которая запускается
как часть сборки, [гл. 6, словарь архитектуры](06-architecture-vocabulary.md)); у нас она —
**настройка
инструментов, а не код тестов**.

| `guard` | Что ловит | Где видно |
|---|---|---|
| Biome `noRestrictedImports`, одно `overrides` на слой ([biome.base.json:74](../../../.misc/lint/biome.base.json#L74) и далее) | запрещённый импорт слоя, по пути и по имени | `make lint`, сообщение называет решение |
| плагин GritQL [`biome-imports.grit`](../../../.misc/lint/biome-imports.grit) | чужой `#<part>/…`, относительный путь, запрещённое рабочее пространство; часть и кольцо читает из пути файла | `make lint` |
| Biome `noImportCycles` | цикл импортов значений | `make lint` |
| изолированный линкер + `tsc -b` | импорт рабочего пространства, которого нет в `package.json` | `make typecheck`, TS2307 |

Вот как звучит отказ: сообщение Biome объясняет, почему, и называет решение.

```jsonc
// .misc/lint/biome.base.json:162 (сокращено)
"message": "a module's domain is pure: it imports no workspace but another module's contract, …
  never the kernel, whose data layer would bring the backend into every importer of a model, …
  (decisions.md › A module's layers; Checks kept in the tables; Module contracts; …)"
```

Чего не видит ни один инструмент, отклоняет ревью: в «Known gaps»
([architecture.md:491-517](../../../docs/knowledge/architecture.md#L491-L517)) пять форм импорта,
которые проходят все `guard`. Пример — импорт пространства имён:
`import * as Data from '@app-template/kernel/data'` там, где разрешены только хранилища. Запрет по
имени (`importNamePattern`) не видит имени, и `Data.DatabaseClient` проходит.

Рукописных архитектурных тестов нет: это Ваше решение «Guards are configuration»
([decisions.md:2137-2182](../../../docs/knowledge/decisions.md#L2137-L2182)). Выигрыш: правило не
дрейфует отдельно от кода, и сообщение Biome называет своё решение, чего TS2307 не умеет. Цена: то,
что держит только ревью, проходит `make check`, если ревью пропустит. Статус: **применён как
настройка**.

<a id="fig-19-2"></a>
![Цепочка guard](figures/08-fitness-toolchain.svg)
*Рис. 19.2 — Каждое правило у одного инструмента: Biome, плагин, цикл, линкер с `tsc -b`; остаток
ловит ревью.*

Подробнее: [architecture.md › Boundary guards](../../../docs/knowledge/architecture.md#L465-L490);
[старая книга, «Fitness functions»][pb-L1451].

### 19.4 Импорт говорит, где живёт код

<a id="p-import-paths"></a>

Строка импорта сама говорит, откуда код: чужая часть — через `@app-template/<folder>` и её точку
входа, своя часть — через `#<part>/<path>`, относительные пути запрещены плагином.

```ts
// docs/knowledge/architecture.md:149-155
import { readFileSync } from 'node:fs'                      // Bun and Node built-ins

import { Effect } from 'effect'                             // external packages

import { ChatService } from '@app-template/application/chat'  // another part

import { buildApiChat } from '#api/chat/chat.mapper'          // this part
```

Слой виден в пути (`#chat/services/…`), поэтому одно правило Biome на слой ловит все модули сразу
(`#*/services/**`). Одно рабочее пространство на папку: `kernel/`, `packages/`, `application/`.

Подробнее: [architecture.md › Imports](../../../docs/knowledge/architecture.md#L144-L177).

### Запомнить

- Зависимости направлены внутрь: граница → поведение → данные; в центре у нас данные, а не домен, и
  это решение с ценой.
- `domain/` модуля импортирует только `effect`, `packages/schema` и контракты других модулей; ни
  ядра, ни своих сервисов.
- Каждое правило импорта держит один инструмент: Biome по слою, плагин по пути, `noImportCycles`,
  линкер с `tsc -b`.
- Чего не видит ни один инструмент, ловит ревью; «Known gaps» перечисляет эти формы.
- По строке импорта видно, где живёт код: `@app-template/…` — другая часть, `#…` — своя.

### Применить

20 минут, в worktree `book-ch19-guards` (как в «Как читать»).

1. В `application/chat/domain/run-state.ts` добавьте
   `import { DatabaseClient } from '@app-template/kernel/data'` и строку
   `export const leak = DatabaseClient`.
2. Предскажите, какой `guard` откажет и с каким сообщением.
3. Запустите `make lint` и `make typecheck`.
4. Откатите шаг 1. В `application/chat/services/run.service.ts` добавьте
   `import * as Data from '@app-template/kernel/data'` и `export const leak = Data.DatabaseClient`;
   снова
   `make lint` и `make typecheck`.
5. Удалите worktree: отбросьте правки (`git restore .`), затем `make worktree-remove DIR=<путь>` и
   `git branch -D wt/book-ch19-guards`.

<details>
<summary>Ожидаемое</summary>

Шаг 3: `make lint` отклоняет импорт правилом `noRestrictedImports` слоя `domain/` с сообщением «a
module's domain is pure: … never the kernel …»; `make typecheck` молчит, потому что
`application/package.json` объявляет ядро. Шаг 4 проходит все `guard`: имени нет, и запрет по имени
его не видит. Это работа ревью (architecture.md, «Known gaps»).

</details>

### Проверить себя

1. Какое кольцо может импортировать `kernel/data`, а какое нет?
2. Какой инструмент отклоняет импорт необъявленного рабочего пространства и с какой ошибкой?
3. Назовите один импорт, который проходит все `guard`.

<details>
<summary>Ответы</summary>

1. `services/` и `infrastructure/` модуля, use cases в тестах и приложения в `<app>.layer.ts` — да;
   `domain/`, контракт и web — нет (19.1, 19.2).
2. Изолированный линкер с `tsc -b`: TS2307 в `make typecheck` (19.3).
3. Импорт пространства имён точки входа, `import * as Data from '@app-template/kernel/data'` (19.3).

</details>

[pb-L1451]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L1451
[pb-L190]: https://github.com/khotei/app-template/blob/974753401e0fdd090b15b6236389259a19875b4e/docs/research/patterns-book.md?plain=1#L190
