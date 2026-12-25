# Form (h) over the ninth: a reusable group value. Unfinished, held

Nothing was built or run for it. It serves only a table that keeps versions.

- **The idea:** kernel names `EntityGroup.latest` and `EntityGroup.oldest`, plain values with no
  column (`'latest' | 'oldest'`), passed as
  `prices.selectMany({ model: llmModels }, { groupBy: { model: EntityGroup.latest } })`. Each
  repository maps them to its own sequence, for prices `{ latest: desc(version), oldest: asc(version) }`,
  which `getOne` reads too.
- **Why no column in the kernel's value:** a kernel "latest" by `createdAt` can disagree with
  `version` when a clock steps back or two machines' clocks differ (form (g)'s clock case stores
  such rows).
- **Options left to weigh:** (1) the kernel's value ordering by `createdAt` or the id; (2)
  `groupBy: ['model']` with an order named in the module, `LlmPriceOrder.latestFirst`; (3) the
  module's own group value over a kernel type.

The overload of `insert` over the ninth is `usage-shape-v9-insert-overload-unfinished.diff`, a patch
over the ninth. It does not pass the type check (TS2394, the implementation's return needs one
annotated `Effect`), and its tests are not adapted. The working overload is in the tenth.
