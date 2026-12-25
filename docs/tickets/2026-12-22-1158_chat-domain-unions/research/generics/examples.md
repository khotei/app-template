# Overloads and generics over unions: the examples gathered

The three example sets of [overloads-and-generics.md](overloads-and-generics.md), as their
`researcher`s returned them: Effect at the pin (`E…`), TypeScript's handbook and
`type-fest` (`TS-…`, `TF-…`), the project itself (`P…`, with the life of the Run-status
generic). A path written `packages/…` is under `repos/effect`.

## effect

### E1 — Data-first and data-last pair through dual; the lookup type S[K] needs no cast

- **source:** packages/effect/src/Struct.ts:157-160 (get); dual itself at packages/effect/src/Function.ts:105-114
- **signature:**

  ```ts
  export const get: {
    <S extends object, const K extends keyof S>(key: K): (self: S) => S[K]
    <S extends object, const K extends keyof S>(self: S, key: K): S[K]
  } = dual(2, <S extends object, const K extends keyof S>(self: S, key: K): S[K] => self[key])
  ```
- **gives:** One name that works as get(self, key) and in a pipe. The answer is the exact property type; the body self[key] is typed S[K] with no cast.
- **costs:** Two signatures to keep in step. dual picks the form by arity (here 2). With an optional last argument arity is ambiguous, so the library passes a predicate instead: dual((args) => isEffect(args[0]), ...) at internal/effect.ts:2650, 3103, 3208. dual does not check the body against every overload: a body that ignored its refinement compiled under a narrowing overload (probe lieDual).
- **fits_when:** A combinator over one main value that callers both call and pipe.
- **does_not_fit_when:** Only one call form is used, or the function has one argument: dual throws RangeError for arity 0 and 1 (Function.ts:116-118). Array.head and Option.isSome are plain functions.
- **compiled:** My own withStatus, written in this form over Run, compiled both ways: withStatus(runs, ['failed']) is Array<FailedRun>; pipe(runs, withStatus(['queued','started'])) is Array<QueuedRun | StartedRun>. effect-tsgo -b exit 0. Both forms also ran in bun and filtered correctly.

### E2 — Refinement overload placed before the predicate overload, so a filter narrows

- **source:** packages/effect/src/Array.ts:3984-4001 (filter); type tests typetest/Array.tst.ts:385-415
- **signature:**

  ```ts
  export const filter: {
    <A, B extends A>(refinement: (a: NoInfer<A>, i: number) => a is B): (self: Iterable<A>) => Array<B>
    <A>(predicate: (a: NoInfer<A>, i: number) => boolean): (self: Iterable<A>) => Array<A>
    <A, B extends A>(self: Iterable<A>, refinement: (a: A, i: number) => a is B): Array<B>
    <A>(self: Iterable<A>, predicate: (a: A, i: number) => boolean): Array<A>
  } = dual(2, <A>(self: Iterable<A>, predicate: (a: A, i: number) => boolean): Array<A> => { ... })
  ```
- **gives:** Array<B> from a type guard, Array<A> from a boolean test, under one name.
- **costs:** Four signatures. The body is typed only as the predicate form (Array<A>), with no visible cast; the narrowing rests on the runtime filter really applying the guard. The type tests assert the types, not the body.
- **fits_when:** The argument is a function that may or may not be a type guard, and the answer holds the elements it accepted.
- **does_not_fit_when:** The function changes the values: filterMap (Array.ts:3941) and partition (4033) take a Result-returning function and infer Pass and Fail with no refinement overload.
- **compiled:** Over the four-status Run, exit 0: Arr.filter(runs, Run.isAnyOf(['queued','started'])) is Array<QueuedRun | StartedRun>, data-last too; a userId test gives Array<Run>; (r) => r.status === 'failed' gives Array<FailedRun>, because TypeScript infers the guard.

### E3 — Refinement overload in the Effect channel, with NoInfer and an optional second argument that changes the error type

- **source:** packages/effect/src/Effect.ts:5658-5691 (filterOrFail); body internal/effect.ts:2650-2659
- **signature:**

  ```ts
  export const filterOrFail: {
    <A, E2, B extends A>(
      refinement: Predicate.Refinement<NoInfer<A>, B>,
      orFailWith: (a: NoInfer<A>) => E2
    ): <E, R>(self: Effect<A, E, R>) => Effect<B, E2 | E, R>
    ...
    <A>(
      predicate: Predicate.Predicate<NoInfer<A>>
    ): <E, R>(self: Effect<A, E, R>) => Effect<A, Cause.NoSuchElementError | E, R>
    ... // 8 signatures in all
  ```
- **gives:** The success narrows to B with a guard. The error is E2 with a factory and NoSuchElementError without one.
- **costs:** 2 x 2 x 2 = 8 signatures. The body is typed Effect<any, ...> and casts: predicate as any, new NoSuchElementError() as E2.
- **fits_when:** A few independent choices each change the answer's type, in a function called in many places.
- **does_not_fit_when:** Each further choice doubles the list. Effect.all and forEach put such a choice in an options type parameter instead (E8, E9).
- **compiled:** filterOrFail(Run.isAnyOf(['completed']), (r) => ({ got: r.status })) has success CompletedRun; with a boolean test the success is Run. Exit 0.

### E4 — Const generic over the tags of a union, answering a guard to Extract of those tags

- **source:** packages/effect/src/Schema.ts:6441-6443 (type), 6510 and 6514 (body); type tests typetest/schema/Union.tst.ts:188-210
- **signature:**

  ```ts
  readonly isAnyOf: <const Keys extends Members[number]["Type"][Tag]>(
    keys: ReadonlyArray<Keys>
  ) => (value: Members[number]["Type"]) => value is Extract<Members[number]["Type"], { readonly [K in Tag]: Keys }>
  ```
- **gives:** A list of tags becomes a guard; both branches narrow. An unknown tag is refused at the call.
- **costs:** The body is an untyped keys.includes(value[tag]) and the whole helper object is returned as any (6514). The type tests assert the narrowing and the refused calls. The false branch is right only when the list's type is exact: with statuses typed ReadonlyArray<'queued' | 'started'> it narrowed to CompletedRun | FailedRun, although at run time the list may hold only one of the two.
- **fits_when:** Callers name the variants as literals and then read variant fields, or pass the guard to filter or filterOrFail.
- **does_not_fit_when:** The list is computed at run time and the false branch is read. For one fixed variant the library also gives guards[tag].
- **compiled:** Over Run, exit 0: true branch QueuedRun | StartedRun, else CompletedRun | FailedRun. With 'stopped': TS2322 Type '"stopped"' is not assignable to type '"completed" | "failed" | "queued" | "started"'. With []: the true branch is never, the else branch is Run.

### E5 — Mapped type over the tags: cases, guards, and an exhaustive match whose answer is the union of the handlers' returns

- **source:** packages/effect/src/Schema.ts:6400-6409 (TaggedUnionMatch), 6440, 6444-6448; body 6546-6562
- **signature:**

  ```ts
  type TaggedUnionMatch<Cases extends Record<PropertyKey, Constraint>, Value> = {
    <Handlers extends { [K in keyof Cases]: (value: Cases[K]["Type"]) => any }>(
      value: Value,
      cases: Handlers
    ): Unify<ReturnType<Handlers[keyof Cases]>>
    <Handlers extends { [K in keyof Cases]: (value: Cases[K]["Type"]) => any }>(
      cases: Handlers
    ): (value: Value) => Unify<ReturnType<Handlers[keyof Cases]>>
  }
  readonly cases: Simplify<{ [M in Flattened[number] as M["Type"][Tag]]: M }>
  readonly guards: { [M in Flattened[number] as M["Type"][Tag]]: (u: unknown) => u is M["Type"] }
  ```
- **gives:** Each handler gets its own variant. A missing one is an error. cases[tag] is the variant's own schema, so typeof Run.cases[S]['Type'] names a variant by its status.
- **costs:** The body reads arguments with any and is returned as any. toTaggedUnion throws at build on a duplicate tag, and its doc says widened member arrays compile but can lose members (Schema.ts:6468-6476).
- **fits_when:** Every variant has its own answer.
- **does_not_fit_when:** Most variants share one answer: matchOrElse (6410) is a second name for that, not an optional case of match.
- **compiled:** Run.match with four handlers answers number | string | null, exit 0. Without started: TS2741 Property 'started' is missing in type ...

### E6 — One or many in ONE signature: a union-constrained const K, with a conditional that reads K or K[number]

- **source:** packages/effect/src/Effect.ts:2918-2942 (catchTag, data-last); body internal/effect.ts:3221-3232; type tests typetest/Effect.tst.ts:581 onward
- **signature:**

  ```ts
  <
    const K extends Tags<E> | Arr.NonEmptyReadonlyArray<Tags<E>>,
    E, A1, E1, R1,
    A2 = unassigned, E2 = never, R2 = never
  >(
    k: K,
    f: (e: ExtractTag<NoInfer<E>, K extends Arr.NonEmptyReadonlyArray<string> ? K[number] : K>) => Effect<A1, E1, R1>,
    orElse?: ((e: ExcludeTag<E, K extends Arr.NonEmptyReadonlyArray<string> ? K[number] : K>) => Effect<A2, E2, R2>) | undefined
  ): <A, R>(self: Effect<A, E, R>) => Effect<A | A1 | Exclude<A2, unassigned>, ..., R | R1 | R2>
  ```
- **gives:** A tag or a non-empty list of tags. The handler sees exactly those errors, and the rest stay in the channel. The default A2 = unassigned lets the type tell whether orElse was passed, without another overload.
- **costs:** The conditional is repeated at each use. The body ends with catchIf(self, pred, f, orElse as any) as any. The data-first signature needs defaults, with a comment on why E defaults to any (Effect.ts:2945).
- **fits_when:** The one form and the list form give the same shape of answer, narrowed by what was named.
- **does_not_fit_when:** Each tag needs its own handler: the library has a second name, catchTags (E7).
- **compiled:** catchTag('A') leaves B | C, catchTag(['A','B']) leaves C, and the handler's e is A, then A | B. Exit 0. An unknown tag: TS2345 Argument of type '"Z"' is not assignable to parameter of type '"A" | readonly ["A", ..."A"[]]'.

### E7 — Record of handlers keyed by tag, unknown keys refused by mapping them to never

- **source:** packages/effect/src/Effect.ts:3025-3055 (catchTags, data-last); body internal/effect.ts:3298-3311; same refusal in Match.tagsExhaustive, Match.ts:1362-1375
- **signature:**

  ```ts
  <
    E,
    Cases extends
      & { [K in Extract<E, { _tag: string }>["_tag"]]+?: ((error: Extract<E, { _tag: K }>) => Effect<any, any, any>) }
      & (unknown extends E ? {} : { [K in Exclude<keyof Cases, Extract<E, { _tag: string }>["_tag"]>]: never }),
    ...
  >(cases: Cases, orElse?: ...): <A, R>(self: Effect<A, E, R>) => Effect<
    | A | Exclude<A2, unassigned>
    | { [K in keyof Cases]: Cases[K] extends (...args: Array<any>) => Effect<infer A, any, any> ? A : never }[keyof Cases],
    ...
  ```
- **gives:** Handlers for some or all tags. The answer collects each handler's success, error and requirement; handled tags leave the error channel.
- **costs:** The most involved type in this list. The body is untyped: cases: Record<string, any> and as any.
- **fits_when:** Several variants, each with its own handler and its own answer.
- **does_not_fit_when:** One handler serves them all (E6). For a plain value rather than an Effect, use a union's match (E5).
- **compiled:** not compiled

### E8 — Same shape out as in (tuple, iterable, record) by one const generic and a conditional return type

- **source:** packages/effect/src/Effect.ts:542-554 (all), 400-410 (All.Return), 329-352 (ReturnTuple); body internal/effect.ts:4806-4847
- **signature:**

  ```ts
  export const all: <
    const Arg extends
      | Iterable<Effect<any, any, any>>
      | Record<PropertyKey, Effect<any, any, any>>,
    O extends {
      readonly concurrency?: Concurrency | undefined
      readonly discard?: boolean | undefined
      readonly mode?: "default" | "result" | undefined
    }
  >(arg: Arg, options?: O) => All.Return<Arg, O>
  
  export type Return<Arg, O> = // constraints cut
    [Arg] extends [ReadonlyArray<EffectAny>] ? ReturnTuple<Arg, IsDiscard<O>, IsResult<O>>
    : [Arg] extends [Iterable<EffectAny>] ? ReturnIterable<Arg, IsDiscard<O>, IsResult<O>>
    : [Arg] extends [Record<PropertyKey, EffectAny>] ? ReturnObject<Arg, IsDiscard<O>, IsResult<O>>
    : never
  ```
- **gives:** A tuple gives a tuple, a struct a struct with the same keys, and discard: true gives void. const keeps [a, b] a tuple with no as const.
- **costs:** Six helper types. The body tests isIterable and casts (forEach as any and a final as any). The brackets in [Arg] extends [...] stop the conditional distributing over a union.
- **fits_when:** A general combinator over a known collection of differently typed parts.
- **does_not_fit_when:** All elements are one type and go through one function: forEach is a separate name.
- **compiled:** [eff, count] is Effect<[Run, number], A | B | C>; { count, run: eff } is Effect<{ count: number; run: Run }, A | B | C>; discard: true is Effect<void, A | B | C>. Exit 0.

### E9 — An option's literal type decides the answer: const Discard extends boolean = false

- **source:** packages/effect/src/Effect.ts:844-856 (forEach); body internal/effect.ts:5091-5117
- **signature:**

  ```ts
  <B, E, R, S extends Iterable<any>, const Discard extends boolean = false>(
    self: S,
    f: (a: Arr.ReadonlyArray.Infer<S>, i: number) => Effect<B, E, R>,
    options?: { readonly concurrency?: Concurrency | undefined; readonly discard?: Discard | undefined } | undefined
  ): Effect<Discard extends false ? Arr.ReadonlyArray.With<S, B> : void, E, R>
  ```
- **gives:** void when the result is thrown away, else an array that stays non-empty for a non-empty input. One signature per call form instead of one per option value.
- **costs:** The body is typed Effect<any, E, R> and casts out as any.
- **fits_when:** A flag written as a literal at the call changes the answer.
- **does_not_fit_when:** The difference is the kind of outcome: runSync (Effect.ts:10038) and runSyncExit (10128) are two names, not one function with a flag.
- **compiled:** not compiled

### E10 — Non-empty in, non-empty out, by a small named conditional type

- **source:** packages/effect/src/Array.ts:3721-3726 (map), 3617-3618 (ReadonlyArray.With)
- **signature:**

  ```ts
  export const map: {
    <S extends ReadonlyArray<any>, B>(
      f: (a: ReadonlyArray.Infer<S>, i: number) => B
    ): (self: S) => ReadonlyArray.With<S, B>
    <S extends ReadonlyArray<any>, B>(self: S, f: (a: ReadonlyArray.Infer<S>, i: number) => B): ReadonlyArray.With<S, B>
  } = dual(2, <A, B>(self: ReadonlyArray<A>, f: (a: A, i: number) => B): Array<B> => self.map(f))
  
  export type With<S extends Iterable<any>, A> = S extends NonEmptyReadonlyArray<any> ? NonEmptyArray<A> : Array<A>
  ```
- **gives:** A caller that proved non-emptiness once keeps it, so headNonEmpty needs no Option afterwards.
- **costs:** The body answers plain Array<B>; the step to With<S, B> passes through dual with no visible cast and no compiler check. Type tests: typetest/Array.tst.ts:125-180.
- **fits_when:** The operation keeps the length, or can only grow it.
- **does_not_fit_when:** The operation can drop elements: filter always answers Array.
- **compiled:** Over NonEmptyReadonlyArray<Run>, map to id gives NonEmptyArray<Run['id']>; over ReadonlyArray<Run>, Array<Run['id']>. Exit 0.

### E11 — Overloads from the most specific input to the widest, for non-emptiness

- **source:** packages/effect/src/Array.ts:2163-2173 (sort); type tests typetest/Array.tst.ts:281-286
- **signature:**

  ```ts
  export const sort: {
    <B>(
      O: Order.Order<B>
    ): <A extends B, S extends Iterable<A>>(self: S) => ReadonlyArray.With<S, ReadonlyArray.Infer<S>>
    <A extends B, B>(self: NonEmptyReadonlyArray<A>, O: Order.Order<B>): NonEmptyArray<A>
    <A extends B, B>(self: Iterable<A>, O: Order.Order<B>): Array<A>
  } = dual(2, <A extends B, B>(self: Iterable<A>, O: Order.Order<B>): Array<A> => { ... })
  ```
- **gives:** The same promise as E10, written as readable overloads for data-first and as the conditional With for data-last, where self is not known yet.
- **costs:** Order matters: TypeScript takes the first overload that matches, so the specific one stands first. The body is typed only as the widest.
- **fits_when:** Two or three input kinds, each with a plain answer type.
- **does_not_fit_when:** The argument at the call is itself a union of the kinds: see E16.
- **compiled:** The specific-first order is used in my own touch (E16), exit 0; sort itself not compiled.

### E12 — Const tuple of keys, answer a Pick or Omit of them

- **source:** packages/effect/src/Struct.ts:226-236 (pick), 268-278 (omit)
- **signature:**

  ```ts
  export const pick: {
    <S extends object, const Keys extends ReadonlyArray<keyof S>>(
      keys: Keys
    ): (self: S) => Simplify<Pick<S, Keys[number]>>
    <S extends object, const Keys extends ReadonlyArray<keyof S>>(self: S, keys: Keys): Simplify<Pick<S, Keys[number]>>
  } = dual(2, (self, keys) => buildStruct(...)) // body cut
  ```
- **gives:** Exactly the named fields, with the list written inline and no as const.
- **costs:** Simplify is there so the type reads as a plain object. The body builds the object untyped through buildStruct.
- **fits_when:** The caller chooses which fields it gets.
- **does_not_fit_when:** Keep and drop are opposite acts: the library has two names, pick and omit, not one function with a mode.
- **compiled:** Struct.pick(run, ['id', 'status']) is { readonly id: Run['id']; readonly status: Run['status'] }, exit 0.

### E13 — Const keys over a closed list of variants, answer a mapped type over the kept ones (Model fields)

- **source:** packages/effect/src/schema/VariantSchema.ts:449-458 (types), 564-583 (bodies)
- **signature:**

  ```ts
  readonly FieldOnly: <const Keys extends ReadonlyArray<Variants[number]>>(
    keys: Keys
  ) => <S extends Schema.Top>(schema: S) => Field<{ readonly [K in Keys[number]]: S }>
  readonly FieldExcept: <const Keys extends ReadonlyArray<Variants[number]>>(
    keys: Keys
  ) => <S extends Schema.Top>(schema: S) => Field<{ readonly [K in Exclude<Variants[number], Keys[number]>]: S }>
  ```
- **gives:** A field that exists in exactly the variants named, or all but those; a variant without it has no such key.
- **costs:** The body fills a Record<string, S>; the exact mapped type is stated only by the declared signature of the surrounding function.
- **fits_when:** A closed set of names is known by type and the answer keeps a subset.
- **does_not_fit_when:** Each variant gets a different schema: Field({...}) and fieldEvolve take a record instead.
- **compiled:** Model.FieldExcept(['update','jsonUpdate']) has the keys insert, json, jsonCreate, select; Model.FieldOnly(['select']) has select. Exit 0.

### E14 — Conditional return by the KIND of the argument (a plain schema or an already varied field)

- **source:** packages/effect/src/schema/Model.ts:387-404 (FieldOption)
- **signature:**

  ```ts
  export const FieldOption: <Field extends VariantSchema.Field<any> | Schema.Top>(
    self: Field
  ) => Field extends Schema.Top ? FieldOption<Field>
    : Field extends VariantSchema.Field<infer S> ? VariantSchema.Field<{
        readonly [K in keyof S]: S[K] extends Schema.Top ? K extends VariantsDatabase ? Schema.OptionFromNullOr<S[K]> :
          optionalOption<S[K]>
          : never
      }> :
    never
  ```
- **gives:** One helper usable on either kind; the answer keeps the exact schema types.
- **costs:** The body needs two casts, ({...} as any) as any. A generic body cannot satisfy such a type: in my probes a body returning a value for S extends 'failed' ? FailedRun : ... failed with TS2322 on both branches, although the if tested s === 'failed'.
- **fits_when:** A library helper whose input kinds need mapped answers an overload could not spell.
- **does_not_fit_when:** Two simple kinds with two simple answers, where overloads read better (E11).
- **compiled:** FieldOption not compiled; the cast-free generic body was compiled over Run and refused (TS2322).

### E15 — A matcher whose type tracks the remaining variants; exhaustive accepts only never

- **source:** packages/effect/src/Match.ts:1195-1212 (tag), 2386-2390 (exhaustive); bodies internal/matcher.ts:454-476, 653 onward
- **signature:**

  ```ts
  export const tag: <
    R,
    P extends Types.Tags<"_tag", R> & string,
    Ret, Args extends Array<any>,
    Fn extends (_: Extract<R, Record<"_tag", P>>, ...args: Args) => Ret
  >(
    ...pattern: [first: P, ...values: Array<P>, f: Fn]
  ) => <I, F, A, Pr>(self: Matcher<I, F, R, A, Pr, Ret, Args>) => Matcher<I, Types.AddWithout<F, Extract<R, Record<"_tag", P>>>, ...>
  
  export const exhaustive: <I, F, A, Pr, Ret, Args extends Array<any>>(
    self: Matcher<I, F, never, A, Pr, Ret, Args>
  ) => ...
  ```
- **gives:** One or several tags before a handler, by a variadic tuple instead of overloads; the answer is the union of the handlers' returns.
- **costs:** The bodies are discriminator("_tag") as any and casts inside exhaustive.
- **fits_when:** Matching mixes tags, predicates and patterns, or several tags share a handler.
- **does_not_fit_when:** One handler per variant of a Schema union: its own match (E5) says it in one call. tag reads _tag; another key goes through discriminator("status") (Match.ts:939).
- **compiled:** not compiled in the probe; the project's run.model.ts uses Match.when with Match.exhaustive and type-checks.

### E16 — The forms above copied over Run: own overloads for one record or a list, beside a single conditional signature

- **source:** my probes, not Effect code: /private/tmp/claude-501/s/081770698815/scratchpad/generics-effect/copy/application/core/chat/domain/run/zz-probe-ok.ts and zz-probe-two.ts
- **signature:**

  ```ts
  export function touch<R extends Run>(one: R): R
  export function touch<R extends Run>(many: Arr.NonEmptyReadonlyArray<R>): Arr.NonEmptyArray<R>
  export function touch<R extends Run>(many: ReadonlyArray<R>): Array<R>
  
  type Touched<I> = I extends ReadonlyArray<infer R> ? Array<R> : I
  declare const touchOne: <const I extends Run | ReadonlyArray<Run>>(input: I) => Touched<I>
  
  // no cast in the body, since the guard carries the type
  export const withStatus: { ...data-last; ...data-first } = Function.dual(2,
    <const S extends Run['status']>(self: ReadonlyArray<Run>, statuses: ReadonlyArray<S>): Array<RunOf<S>> =>
      Arr.filter(self, Run.isAnyOf(statuses)))
  ```
- **gives:** R extends Run keeps the caller's own variant: touch(failed) is FailedRun, touch([failed]) is NonEmptyArray<FailedRun>, touch(runs) is Array<Run>.
- **costs:** The overloads refuse an argument typed Run | ReadonlyArray<Run>: TS2769 No overload matches this call, and the message explains only the last overload. The conditional signature takes it and answers Run | Array<Run>, but it was only declared here, so its body was not tried. The compiler checks an overload only loosely against the body: a function declared to answer string for 'list' and returning 1 compiled, and returned a number when run.
- **fits_when:** Callers always know which form they pass (overloads), or may hold either (one conditional signature). A body made of a library guard needs no cast.
- **does_not_fit_when:** The answer does not depend on the form: a plain union parameter is enough (E17).
- **compiled:** effect-tsgo -b exit 0 for all of the above; withStatus and touch also ran in bun with the expected values.

### E17 — Counter-examples: a plain union parameter, or two named functions

- **source:** packages/effect/src/Array.ts:349 (ensure), 1139 and 1164 (head, headNonEmpty); Duration.ts:203-211 and 275; SchemaGetter.ts:517-519, 552, 586
- **signature:**

  ```ts
  export const ensure = <A>(self: ReadonlyArray<A> | A): Array<A> => Array.isArray(self) ? self : [self as A]
  
  export const fromInputUnsafe = (input: Input): Duration => {
  
  export const head: <A>(self: ReadonlyArray<A>) => Option.Option<A> = get(0)
  export const headNonEmpty: <A>(self: NonEmptyReadonlyArray<A>) => A = getUnsafe(0)
  
  export function passthrough<T, E>(options: { readonly strict: false }): Getter<T, E>
  export function passthrough<T>(): Getter<T, T>
  export function passthroughSupertype<T extends E, E>(): Getter<T, E>
  ```
- **gives:** ensure and fromInputUnsafe take many forms and always answer one type, so a union is enough. head and headNonEmpty differ in contract (may be absent, or never), so each has a name that says so.
- **costs:** Two names to learn; the docs link them by @see (Array.ts:1132, 1158).
- **fits_when:** Union: the answer's type is the same for every form. Two names: the contract or the act differs, not only the type.
- **does_not_fit_when:** The caller would have to narrow the answer again after the call.
- **compiled:** Arr.headNonEmpty(some) is Run and Arr.head(runs) is Option<Run>, exit 0. headNonEmpty(runs) on a maybe-empty list: TS2345, Source provides no match for required element at position 0 in target.

### E18 — NoInfer: one argument sets the type parameter, the other is only checked against it

- **source:** packages/effect/src/Effect.ts:3645-3658 (catchIf); also catchTag 2930, filterOrFail 5660, Array.filter 3985. These files use the name with no import of the library's own Types.NoInfer (Types.ts:596) that I saw, so I read it as TypeScript's built-in
- **signature:**

  ```ts
  <E, EB extends E, A2, E2, R2, A3 = unassigned, E3 = never, R3 = never>(
    refinement: Predicate.Refinement<NoInfer<E>, EB>,
    f: (e: EB) => Effect<A2, E2, R2>,
    orElse?: ((e: Exclude<E, EB>) => Effect<A3, E3, R3>) | undefined
  ): <A, R>(self: Effect<A, E, R>) => Effect<...>
  ```
- **gives:** A callback is checked against the type the data sets, instead of widening it.
- **costs:** One more wrapper in the signature. The body still casts (error.success as any, internal/effect.ts:3114-3116).
- **fits_when:** The same type parameter appears in the data and in a callback or a default.
- **does_not_fit_when:** The parameter appears in one argument only.
- **compiled:** My own pair, exit 0: (all: ReadonlyArray<S>, first: NoInfer<S>) refuses 'z' for ['a','b']; without NoInfer the call passes and S becomes 'a' | 'b' | 'z'.

**guidance of effect:**

- I found no passage in LLMS.md, migration/*.md or .agents/skills that says when to choose an overload, a generic or a plain union (git grep for overload, data-first, data-last, generic, type parameter over repos/effect/*.md, CHANGELOG and .changeset left out; its output was cut at 70 lines). The lines below are what the source does say nearby.
- repos/effect/.agents/skills/effect-development/SKILL.md, API conventions: "Write option types inline in the signature by default." A named options type only when "A substantial set of options is shared across several APIs" or "The options type needs complex conditional logic, such as conditional or mapped types driven by type parameters."
- repos/effect/.agents/skills/test-development/types.md: "Enter this branch when the acceptance criterion is compiler behavior: inference, assignability, rejection, overload selection, generic constraints, or a displayed public type." The typetest/*.tst.ts files assert exact types and refused calls (toBe, not.toBeCallableWith), which checks the signatures the bodies cast to.
- repos/effect/.agents/skills/port-base-ui-component/references/conventions.md:305, for UI parts only: "Each part has one form, with no overloads. A part whose extra arguments are all optional takes the object every time".
- repos/effect/.agents/skills/changesets/SKILL.md:56-57 and 68-69: overload resolution and generic parameters are part of the contract; "Verify representative existing calls when overload ordering, structural assignability, or inference makes compatibility uncertain."
- repos/effect/migration/services.md:74-79, on why v4 dropped service accessors: "generic methods lost their type parameters ... For the same reason, overloaded signatures were not preserved." A mapped type over a service's shape erases both.
- packages/effect/src/ui/Component.ts:5551-5552, a comment for ONE overload: "One overload whether or not the Layer can fail: a failed candidate would fix `onFailure`'s parameter type before the next one is tried."
- packages/effect/src/ui/Component.ts:5520, a comment for a SEPARATE overload: "A list whose providers all take optional props is its own overload, so a union of lists is still inferred."
- packages/effect/src/ui/html/Html.ts:2394-2396, on the error a caller reads: "A wrong value for one of those reports \"No overload matches this call\", with the declared signature as the first overload."
- packages/effect/src/crypto/Kdf.ts:12-14, an overload refused on purpose: "The secret is bytes, with no string overload. Encode passwords yourself, and normalize their Unicode form first if users type them on different platforms."
- packages/effect/src/Match.ts:29-31, on inference: "The conditional must stay deferred until P is inferred. Replacing it with an intersection loses contextual typing for nested generic calls (microsoft/TypeScript#52864)."
- packages/effect/src/Array.ts:329-331, for the plain union: ensure "is useful for APIs that accept `A | Array<A>`."
- packages/effect/src/Effect.ts:421-422, for the shape-keeping generic: "Use to run a known collection of effects and collect results in the same tuple, iterable, or record shape."

**unverified of effect:**

- Paths written packages/... are relative to /Users/v/lab/app-template/repos/effect. Its package.json says 4.2.1, the same as the catalog and the installed package. The installed copies of internal/effect.ts, internal/matcher.ts, Types.ts, schema/Model.ts and schema/VariantSchema.ts are identical to the vendored ones. Schema, Effect, Array, Match, Struct, Predicate, Function, Option, Duration, SchemaGetter and ui/Component differ; I read only the first 30 lines of the Schema diff (a semicolon and doc comments), so line numbers are the vendored ones and I did not confirm that every declaration is the same.
- Not compiled in a probe: catchTags (E7), forEach with discard (E9), Array.sort (E11), Model.FieldOption (E14), Match.tag (E15).
- How the library keeps a cast honest is my reading from its typetest folder and test-development skill. I did not run its tests or look for a runtime test per function.
- The scratch copy is git archive HEAD without repos/. HEAD read 1f858508ac shortly after the copy was made, while the session's status showed 3ddaf4023a, so the branch moved around that time; I did not confirm which commit the copy holds.
- Compiler: effect-tsgo -b with the project's tsconfig (TypeScript 7.0.2 and @effect/tsgo 0.77.1 in the catalog). The copy type-checked with no output before the probes and with exit 0 with the two probe files left in it. The error messages come from a third probe file, since removed.
- A slip against the limits: one command redirected to /tmp/null instead of /dev/null and created that file. I checked that it held my own diff output and removed it.
- Not looked at: compile-time cost of these types. The library measures it in packages/effect/typeperf; I ran no measurement.

## typescript

### TS-1 — Union in, union out (one signature, no generic)

- **source:** https://www.typescriptlang.org/docs/handbook/2/functions.html#writing-good-overloads (the handbook's `len(x: any[] | string)`), applied to a four-status union in the probe status-ok.ts
- **signature:**

  ```ts
  function findA(list: ReadonlyArray<Run>, status: Status): Run | undefined
  ```
- **gives:** One signature. Accepts a literal, a wide `Status` or a part of the union. The caller always gets `Run | undefined` and narrows by `run.status`.
- **costs:** No cast in the body: `list.find((run) => run.status === status)`. The link between the argument and the answer is lost: `findA(runs, 'completed')?.reply` is TS2339, "Property 'reply' does not exist on type 'Run'", so a caller who named the status must narrow again.
- **fits_when:** The answer's type does not depend on the argument, or callers read only the shared fields, or every caller switches over all variants anyway.
- **does_not_fit_when:** Callers name one variant and then read that variant's own fields.
- **compiled:** Compiled in the scratch copy; the answer was asserted equal to `Run | undefined` by type-fest `IsEqual`.

### TS-2 — Overloads by status, one per variant

- **source:** https://www.typescriptlang.org/docs/handbook/2/functions.html#function-overloads (form); probe status-ok.ts
- **signature:**

  ```ts
  function findB(list: ReadonlyArray<Run>, status: 'queued'): Queued | undefined
  function findB(list: ReadonlyArray<Run>, status: 'started'): Started | undefined
  function findB(list: ReadonlyArray<Run>, status: 'completed'): Completed | undefined
  function findB(list: ReadonlyArray<Run>, status: 'failed'): Failed | undefined
  function findB(list: ReadonlyArray<Run>, status: Status): Run | undefined { /* body */ }
  ```
- **gives:** The exact variant for a literal status, one name, plain types on hover, no cast in the body.
- **costs:** Four signatures to keep in step with the union. A status held in a variable of type `Status`, or of type `'queued' | 'started'`, is refused (TS2769 "No overload matches this call"; the message details only the last overload). A fifth overload `(status: Status): Run | undefined` accepts it, but `'queued' | 'started'` then gets the whole `Run`. `ReturnType<typeof findB>` sees only the last overload (`Failed | undefined`). The missing cast is not a proof: a body answering a `Failed` for `'queued'` and a `Queued` for `'failed'` compiled, because the body is checked only against the union.
- **fits_when:** Few and stable cases whose answers are unrelated types, or whose argument counts differ; callers always pass a literal.
- **does_not_fit_when:** The union grows, callers pass a status they hold in a variable, or the answer can be computed from the argument by one rule (TS-3).
- **compiled:** The four overloads compiled with a literal. With a wide status and with `'queued' | 'started'`: TS2769 each. `(['queued','failed'] as const).map((status) => findB(runs, status))`: TS2769.

### TS-3 — One generic over the discriminant, answering Extract of the union

- **source:** Probe status-ok.ts. type-fest's readme recommends the same `Extract`: readme.md:459, "Use `Extract<Shape, {kind: 'circle'}>` to keep union members"
- **signature:**

  ```ts
  type RunOf<S extends Status> = Extract<Run, { readonly status: S }>
  function findC<S extends Status>(list: ReadonlyArray<Run>, status: S): RunOf<S> | undefined
  ```
- **gives:** The exact variant for a literal; `Queued | Started | undefined` for `'queued' | 'started'`; `Run | undefined` for a wide `Status`. One signature, and a new variant in the union needs no edit here. It works inside `.map((status) => findC(runs, status))`.
- **costs:** The body needs an assertion. Plain `list.find((run) => run.status === status)` is TS2322, "Type 'Run | undefined' is not assignable to type 'RunOf<S> | undefined'". Two forms compile: `as RunOf<S> | undefined`, or a written predicate `(run): run is RunOf<S> => run.status === status`. Neither is checked: the same predicate with `!==` compiled. The error text names `Extract<Started, { readonly status: S; }>`, harder to read than an overload's.
- **fits_when:** A real caller passes the status and reads the variant's own fields; the answer is the matching member of one tagged union.
- **does_not_fit_when:** No caller passes a status, or none reads the narrowed fields: the generic then relates nothing anyone uses.
- **compiled:** Compiled for a literal, a two-status union and the wide status, each answer asserted by `IsEqual`. `findC(runs, 'done')`: TS2345. The body without an assertion: TS2322.

### TS-4 — Generic plus a lookup table typed by a mapped type: each branch checked, no cast

- **source:** https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-6.html#indexed-access-inference-improvements (`TypeMap`, `UnionRecord<P>`); probe status-ok.ts
- **signature:**

  ```ts
  interface ByStatus { queued: Queued; started: Started; completed: Completed; failed: Failed }
  const make: { readonly [S in Status]: (id: string) => ByStatus[S] } = { /* one entry per status */ }
  const makeRun = <S extends Status>(status: S, id: string): ByStatus[S] => make[status](id)
  ```
- **gives:** The caller's side of TS-3 (exact variant, or the matching part of the union). The body has no assertion and the compiler checks each entry against its own variant.
- **costs:** A table entry for every status. The function must be expressible as `table[status]\(...)`; a body that branches with `if` or `?:` does not get this check.
- **fits_when:** Each variant is made or handled by its own function and one entry point picks it by status.
- **does_not_fit_when:** One body serves all variants (a query, a find), so the entries would be copies.
- **compiled:** Compiled; `makeRun('failed', '1')` is `Failed`, and `'queued' | 'started'` gives `Queued | Started`. An entry `failed` returning a queued value: TS2322, "Type '"queued"' is not assignable to type '"failed"'". The same table answering `RunOf<S>` (the Extract form) also compiled without a cast.

### TS-5 — Conditional return type for a variant (`S extends 'queued' ? Queued : Failed`)

- **source:** https://www.typescriptlang.org/docs/handbook/2/conditional-types.html (createLabel); probe status-fail.ts
- **signature:**

  ```ts
  function e7<S extends 'failed' | 'queued'>(status: S): S extends 'queued' ? Queued : Failed
  ```
- **gives:** To the caller, the same as TS-3.
- **costs:** At 7.0.2 a body that narrows `status` by `if` and returns the right variant in each branch is still refused, so it needs a cast per branch or a wider implementation signature (TS-7). The handbook's own createLabel body is `throw "unimplemented"`, so it does not show this cost.
- **fits_when:** The answers are not members of one tagged union, so `Extract` cannot pick them, and the same choice repeats over several functions.
- **does_not_fit_when:** The answers are members of a tagged union: `Extract` by the tag says it without a branch per member.
- **compiled:** Refused on both branches: TS2322, "Type '{ id: string; status: "queued"; }' is not assignable to type 'S extends "queued" ? Queued : Failed'". A `?:` body answering `RunOf<S>` was refused the same way.

### TS-6 — One record or a list, by two overloads

- **source:** https://www.typescriptlang.org/docs/handbook/2/functions.html#overload-signatures-and-the-implementation-signature (form); probe list-ok.ts
- **signature:**

  ```ts
  function rowsB(input: Run): Row
  function rowsB(input: ReadonlyArray<Run>): ReadonlyArray<Row>
  function rowsB(input: Run | ReadonlyArray<Run>): Row | ReadonlyArray<Row> { /* body */ }
  
  // the element's variant kept as well
  function touch<R extends Run>(input: R): R
  function touch<R extends Run>(input: ReadonlyArray<R>): ReadonlyArray<R>
  ```
- **gives:** A record in, a record out; a list in, a list out. With a generic element, `touch([queued])` is `ReadonlyArray<Queued>`. No cast in the body.
- **costs:** Two signatures plus the implementation's. A value typed `Queued | ReadonlyArray<Queued>` is refused (TS2769). The body is checked only against the union. `Array.isArray(input) ? ... : toRow(input)` does not narrow a `ReadonlyArray` out of the false branch (TS2345); `'status' in input` did. An arrow function cannot implement the two call signatures without a cast (TS2322); a `function` declaration with overloads, passed as the value, did.
- **fits_when:** Exactly two shapes, and each caller knows which one it holds.
- **does_not_fit_when:** Callers pass through a value that may be either: add a third, union overload or use TS-7. Not where the answer is the same type for both shapes: one union parameter is enough.
- **compiled:** Compiled; `rowsB(queued)` is `Row`, `rowsB([queued])` is `ReadonlyArray<Row>`, `touch(queued)` is `Queued`. The refusals are quoted under costs.

### TS-7 — One record or a list, by a conditional return type

- **source:** https://www.typescriptlang.org/docs/handbook/2/conditional-types.html (createLabel); probe list-ok.ts
- **signature:**

  ```ts
  function rowsC<I extends Run | ReadonlyArray<Run>>(input: I): I extends ReadonlyArray<Run> ? ReadonlyArray<Row> : Row
  function rowsC(input: Run | ReadonlyArray<Run>): Row | ReadonlyArray<Row> { /* body */ }
  ```
- **gives:** The same exact answers as TS-6, and a value typed `Queued | ReadonlyArray<Queued>` is accepted and answers `Row | ReadonlyArray<Row>`.
- **costs:** With the body directly under the conditional signature each branch is TS2322, "Type 'Row' is not assignable to type 'I extends readonly Run[] ? readonly Row[] : Row'", so a cast is needed. One visible signature above a wider implementation, as shown, compiled with no cast, but the handbook advises two or more signatures above an implementation. The signature is harder to read than two overloads.
- **fits_when:** Callers do pass either shape through, or the same record-or-list choice repeats over many functions and can be one named conditional type.
- **does_not_fit_when:** One or two functions whose callers always know the shape: two overloads read more plainly.
- **compiled:** Compiled in the form shown, three calls asserted by `IsEqual`. The form without the wider implementation signature: TS2322 on both branches.

### TS-8 — A draft in, the same variant with its stored fields out (intersection, no cast)

- **source:** Probe list-ok.ts; the principle is https://www.typescriptlang.org/docs/handbook/2/functions.html#type-parameters-should-appear-twice
- **signature:**

  ```ts
  const store = <D extends Draft>(draft: D): D & Stored => ({ ...draft, createdAt: 0, id: '1' })
  const rename = <R extends Run>(run: R, id: string): R => ({ ...run, id })
  ```
- **gives:** `store({ reply: 'hi', status: 'completed' }).reply` is a `string`; `rename(queued, '2')` is `Queued`. No cast, one signature.
- **costs:** The answer is an intersection of what the caller passed, not the named class or variant.
- **fits_when:** The function adds fields to, or changes shared fields of, whatever variant it was given.
- **does_not_fit_when:** The answer must be the named stored variant: `{ ...fields, id }` is not assignable to `RunOf<S>` (TS2322), so that form needs a cast or a decode.
- **compiled:** Compiled. `store({ status: 'queued' }).reply`: TS2339. `store({ status: 'completed' })`: TS2345, "Property 'reply' is missing".

### TS-9 — Generic over the whole argument, answering by its own tag (`F['status']`), where inferring the status fails

- **source:** Probe insert-ok.ts, over the project's RunFields (application/core/chat/domain/run/run.model.ts:128) in the scratch copy
- **signature:**

  ```ts
  declare const insertF: <F extends RunFields>(fields: F) => (typeof Run.cases)[F['status']]['Type']
  // against
  declare const insertRun: <S extends Run['status']>(fields: RunFields<S>) => (typeof Run.cases)[S]['Type']
  ```
- **gives:** The first gives the exact stored variant from the fields passed.
- **costs:** In the second, S is not inferred through `Types.Simplify<Omit<...>>`: it falls back to every status and the caller silently gets the whole `Run`, with no error. S is inferred when the tag stands in the mapped type as the key itself: `{ [K in S]: { readonly status: K } & Omit<...> }[S]`.
- **fits_when:** The argument is an object that carries its own tag and its type is computed.
- **does_not_fit_when:** The tag is a plain argument of its own: TS-3 infers it directly.
- **compiled:** Compiled: given a `RunFields<'completed'>`, `insertF` answers the completed variant and `insertRun` answers the whole `Run`, both asserted by `IsEqual`. Same result on a plain-interface model.

### TS-10 — A generic type predicate over a list of tags

- **source:** https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates ; probe tools-ok.ts
- **signature:**

  ```ts
  const isAnyOf = <S extends Status>(statuses: ReadonlyArray<S>) => (run: Run): run is RunOf<S> => statuses.some((status) => status === run.status)
  ```
- **gives:** `runs.filter(isAnyOf(['queued', 'started']))` is `Array<Queued | Started>`. The literals are inferred without `as const`, since S is constrained to string literals.
- **costs:** The predicate is trusted, not checked. The false branch can lie: with a list typed `ReadonlyArray<'queued' | 'started'>` holding only `'queued'`, a started Run reached the branch typed `Completed | Failed`.
- **fits_when:** The same narrowing by several tags is used in more than one place, mostly for its true branch.
- **does_not_fit_when:** One comparison in one place: `(run: Run) => run.status === 'queued'` gets an inferred, checked predicate.
- **compiled:** Compiled. Run under Bun, the probe printed "typed Completed | Failed, is started". `runs.filter(isQueued)` with no written predicate is `Array<Queued>`.

### TS-11 — satisfies Record<Tag, ...>: a complete table that keeps its literals

- **source:** https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator ; probe tools-ok.ts
- **signature:**

  ```ts
  const label = { completed: 'Done', failed: 'Failed', queued: 'Queued', started: 'Running' } as const satisfies Record<Status, string>
  ```
- **gives:** Every status must be present, and `label.failed` stays `'Failed'`.
- **costs:** None in the body. Without `as const` the literals may widen (not probed).
- **fits_when:** A value per variant, known where it is written; often it replaces a function with a switch.
- **does_not_fit_when:** The table's values must be called with a generic key: the mapped-type annotation of TS-4 is the form compiled for that.
- **compiled:** Compiled; without `started`: TS2741, "Property 'started' is missing".

### TS-12 — NoInfer: one argument decides the type parameter, the other is checked against it

- **source:** https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html#the-noinfer-utility-type ; probe tools-ok.ts
- **signature:**

  ```ts
  const firstOf = <S extends Status>(statuses: ReadonlyArray<S>, fallback: NoInfer<S>): S
  ```
- **gives:** `firstOf(['queued', 'started'], 'failed')` is refused. Without `NoInfer` it compiles and S grows to include `'failed'`.
- **costs:** One more word in the signature.
- **fits_when:** Two arguments mention the same type parameter and only one is the source of truth.
- **does_not_fit_when:** Both arguments should widen the type together.
- **compiled:** Compiled; the wrong fallback: TS2345, "Argument of type '"failed"' is not assignable to parameter of type '"queued" | "started"'".

### TS-13 — const type parameter: keep the literal or tuple the caller wrote

- **source:** https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters ; probe tools-ok.ts
- **signature:**

  ```ts
  const kept = <const S extends ReadonlyArray<string>>(names: S): S
  ```
- **gives:** `kept(['a', 'b'])` is `readonly ['a', 'b']`; without `const` it is `string[]`.
- **costs:** It acts only on values written within the call, and a mutable constraint (`string[]`) makes inference fall back (both from the release note).
- **fits_when:** The answer is built from the exact list or object written at the call.
- **does_not_fit_when:** The constraint is already a union of string literals and only the elements matter (TS-10 needed no `const`).
- **compiled:** Compiled, both results asserted by `IsEqual`.

### TS-14 — Overload order

- **source:** https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html#ordering ; probe insert-ok.ts
- **signature:**

  ```ts
  declare function recordFirst(run: Completed): 'completed'
  declare function recordFirst(run: { readonly id: string }): 'any'
  ```
- **gives:** The specific signature first: a `Completed` gets `'completed'`.
- **costs:** In the reverse order the general signature wins silently: the same call answered `'any'` with no error.
- **fits_when:** Any overloads where one parameter type is assignable to another's.
- **does_not_fit_when:** Observed exception: with a parameter written as a string literal (`status: 'completed'`), the literal signature was chosen even when declared after `status: Status`. The documentation pages read do not mention it, so specific-first is still the documented form.
- **compiled:** Compiled, all three orders asserted by `IsEqual`.

### TF-1 — type-fest ExtractStrict: Extract that refuses a tag the union does not have

- **source:** type-fest 6.0.3 source/extract-strict.d.ts:41-49; readme.md:441
- **signature:**

  ```ts
  export type ExtractStrict<T, U extends [U] extends [U extends unknown ? (Extract<T, U> extends never ? never : U) : never] ? unknown : never> = Extract<T, U>
  ```
- **gives:** The same member as `Extract`, with an error at a misspelt or removed tag.
- **costs:** A dependency for one check. The error is indirect: "does not satisfy the constraint 'never'".
- **fits_when:** A type alias names one variant by a literal: `ExtractStrict<Run, { readonly status: 'completed' }>`.
- **does_not_fit_when:** The tag is already a parameter constrained to the union's tags (`S extends Status`): the constraint refuses the wrong tag.
- **compiled:** Compiled for `'completed'`. For `'done'`: TS2344; plain `Extract` with `'done'` is silently `never`.

### TF-2 — type-fest DistributedOmit: Omit per variant of a union

- **source:** type-fest 6.0.3 source/distributed-omit.d.ts:100-103; readme.md:214
- **signature:**

  ```ts
  export type DistributedOmit<ObjectType, KeyType extends LiteralUnion<KeysOfUnion<ObjectType>, PropertyKey>> = ObjectType extends unknown ? Omit<ObjectType, KeyType> : never
  ```
- **gives:** A draft type for a tagged union that still narrows by its tag.
- **costs:** It accepts a key the type does not have, so a typo passes (stated in its doc, distributed-omit.d.ts:42, which points to `Except` for that).
- **fits_when:** A draft is the stored union without its minted fields, for all variants at once.
- **does_not_fit_when:** One object type, not a union: built-in `Omit` is enough.
- **compiled:** Compiled: a `DistributedOmit<Run, 'id'>` narrows by `status` to read `reply`; `keyof Omit<Run, 'id'>` is only `'status'`.

### TF-3 — type-fest TaggedUnion: a union written as a map from tag to fields

- **source:** type-fest 6.0.3 source/tagged-union.d.ts:46-52; readme.md:200
- **signature:**

  ```ts
  export type TaggedUnion<TagKey extends string, UnionMembers extends Record<string, Record<string, unknown>>> = { [Name in keyof UnionMembers]-?: {[Key in TagKey]: Name} & UnionMembers[Name] }[keyof UnionMembers]
  ```
- **gives:** All variants in one map, each narrowed by its tag.
- **costs:** A type only: no constructor, no decoding.
- **fits_when:** A small internal union with no schema behind it.
- **does_not_fit_when:** The union is already derived from a schema or a class.
- **compiled:** Compiled; `Extract<Tagged, { status: 'failed' }>['cause']` is `string`.

### TF-4 — type-fest Arrayable: one or many as a parameter type

- **source:** type-fest 6.0.3 source/arrayable.d.ts:28-31; readme.md:336
- **signature:**

  ```ts
  export type Arrayable<T> = T | T[]
  ```
- **gives:** A named union parameter for one or a list where the answer does not depend on which.
- **costs:** The list is a mutable `T[]`, so a `ReadonlyArray` is refused. The source keeps this as a TODO on TypeScript issue 17002.
- **fits_when:** Input only, one answer type, callers hold mutable arrays.
- **does_not_fit_when:** The answer follows the shape (TS-6, TS-7), or the code passes `ReadonlyArray`.
- **compiled:** Compiled for a value and an array. With a `ReadonlyArray<string>`: TS2345, "is 'readonly' and cannot be assigned to the mutable type 'string[]'".

### TF-5 — type-fest SetReturnType: the same parameters, another answer

- **source:** type-fest 6.0.3 source/set-return-type.d.ts:23-32; readme.md:294
- **signature:**

  ```ts
  export type SetReturnType<Function_ extends (...arguments_: any[]) => any, TypeToReturn> = /* same parameters */ => TypeToReturn
  ```
- **gives:** A wrapper's type derived from the function it wraps.
- **costs:** An overloaded function collapses to its last signature (its own note, line 9).
- **fits_when:** Wrapping a function with one signature.
- **does_not_fit_when:** The wrapped function is overloaded.
- **compiled:** Compiled for one signature. On `findB` it kept only `(list, status: 'failed') => number`: returning its `status` was TS2322.

### TF-6 — type-fest Overloads and OverloadReturnType: read every signature of an overloaded function

- **source:** type-fest 6.0.3 source/overloads.d.ts:52-56; source/overload-return-type.d.ts:23; readme.md:289, 292
- **signature:**

  ```ts
  export type OverloadReturnType<FunctionType extends (...arguments_: any) => any> = ReturnType<Overloads<FunctionType>[number]>
  ```
- **gives:** What built-in `ReturnType` loses: the answers of all overloads as a union, or the signatures as a tuple.
- **costs:** Generic overloads lose their type parameters, and with four or more generic overloads the earlier ones are omitted (overloads.d.ts:20-26).
- **fits_when:** Deriving a type from an overloaded function that cannot be changed.
- **does_not_fit_when:** The function is your own: exporting the named answer type is simpler.
- **compiled:** Compiled: on `findB`, all four variants or `undefined`, and a tuple of length 4.

### TF-7 — type-fest ConditionalKeys: the keys whose value has a given type

- **source:** type-fest 6.0.3 source/conditional-keys.d.ts:134-139; readme.md:153
- **signature:**

  ```ts
  export type ConditionalKeys<Base, Condition, Options extends ConditionalKeysOptions = {}>
  ```
- **gives:** A key parameter limited to the fields of one kind, with no list kept by hand.
- **costs:** An optional field needs `| undefined` in the condition or `{strict: false}`. The source warns that in a generic function the options must be concrete.
- **fits_when:** A generic function takes a field's name and works only on, say, text fields.
- **does_not_fit_when:** Two or three keys that rarely change: a literal union is plainer.
- **compiled:** Compiled: over `{ id: string; at: number; cause: string }` with `string` it is `'id' | 'cause'`.

### TF-8 — type-fest Simplify and IsEqual: flatten an intersection; assert a type exactly

- **source:** type-fest 6.0.3 source/simplify.d.ts:116-120, source/is-equal.d.ts:35-40; readme.md:174, 197. Effect's Types has its own `Simplify` (repos/effect/packages/effect/src/Types.ts:270) and `Equals` (:303)
- **signature:**

  ```ts
  export type Simplify<T> = [/* function or branded primitive */] extends [never] ? {[KeyType in keyof T]: T[KeyType]} & {} : T
  export type IsEqual<A, B> = [A] extends [B] ? [B] extends [A] ? _IsEqual<A, B> : false : false
  ```
- **gives:** `Simplify`: a readable hover type and a plain object type. `IsEqual`: a compile-time check of what a caller gets.
- **costs:** `IsEqual` says `false` for `A & B` against the same object written flat (its own note, line 28). `Simplify` can block inference of a type parameter, as TS-9 shows.
- **fits_when:** `Simplify` on an exported, computed object type; `IsEqual` in a probe of a signature.
- **does_not_fit_when:** `Simplify` around a type through which a tag must be inferred.
- **compiled:** Compiled; all `*-ok` probes assert their results by `IsEqual`.

### TF-9 — type-fest UnionToIntersection

- **source:** type-fest 6.0.3 source/union-to-intersection.d.ts:18-33; readme.md:160. Effect's Types has one too (repos/effect/packages/effect/src/Types.ts:236)
- **signature:**

  ```ts
  export type UnionToIntersection<Union> = (Union extends unknown ? (distributedUnion: Union) => void : never) extends ((mergedIntersection: infer Intersection) => void) ? Intersection & Union : never
  ```
- **gives:** One type with the members of every union part.
- **costs:** Hard to read. Parts with different literal tags cannot be satisfied together (reasoned, not compiled).
- **fits_when:** Merging a list of independent option or service shapes.
- **does_not_fit_when:** A tagged union such as Run: use `Extract` for one member.
- **compiled:** Compiled: `{ a: 1 } | { b: 2 }` gives `{ a: 1 } & { b: 2 }`.

**guidance of typescript:**

- Union before overloads: "Always prefer parameters with union types instead of overloads when possible" (typescriptlang.org/docs/handbook/2/functions.html#writing-good-overloads). The stated ground is "Because both overloads have the same argument count and same return type, we can instead write a non-overloaded version", so the advice covers overloads with the SAME answer.
- Why: "TypeScript can only resolve a function call to a single overload" (same section).
- "Don't write overloads that differ by type in only one argument position"; "Do use union types whenever possible"; "This is important for people who are 'passing through' a value to your function". Its corrected example still keeps two signatures: "we didn't make b optional here because the return types of the signatures differ" (docs/handbook/declaration-files/do-s-and-don-ts.html#use-union-types).
- Optional parameters: "Don't write several overloads that differ only in trailing parameters"; "this collapsing should only occur when all overloads have the same return type" (do-s-and-don-ts.html#use-optional-parameters).
- Order: "Do sort overloads by putting the more general signatures after more specific signatures"; "TypeScript chooses the first matching overload when resolving function calls" (do-s-and-don-ts.html#ordering).
- Implementation signature: "The signature of the implementation is not visible from the outside. When writing an overloaded function, you should always have two or more signatures above the implementation of the function." And: "The implementation signature must also be compatible with the overload signatures." (functions.html#overload-signatures-and-the-implementation-signature)
- When an overload: "we can specify a function that can be called in different ways by writing overload signatures", for functions "called in a variety of argument counts and types" (functions.html#function-overloads).
- When a generic: "type parameters are for relating the types of multiple values. If a type parameter is only used once in the function signature, it's not relating anything." "Rule: If a type parameter only appears in one location, strongly reconsider if you actually need it". The inferred return type counts as a use (functions.html#type-parameters-should-appear-twice).
- "Rule: Always use as few type parameters as possible" (functions.html#use-fewer-type-parameters); "Rule: When possible, use the type parameter itself rather than constraining it" (functions.html#push-type-parameters-down).
- "Don't ever have a generic type which doesn't use its type parameter" (do-s-and-don-ts.html#generics).
- A generic default can replace overloads: "Previously you would have to define the function as" three create() overloads; "With generic parameter defaults we can reduce it to" one signature (docs/handbook/2/generics.html#generic-parameter-defaults).
- When a conditional return type: "If a library has to make the same sort of choice over and over throughout its API, this becomes cumbersome"; "For every new type createLabel can handle, the number of overloads grows exponentially. Instead, we can encode that logic in a conditional type"; "simplify our overloads down to a single function with no overloads" (docs/handbook/2/conditional-types.html, the createLabel example).
- Conditional types over a union: "When conditional types act on a generic type, they become distributive when given a union type"; "To avoid that behavior, you can surround each side of the extends keyword with square brackets" (conditional-types.html#distributive-conditional-types).
- Inferring from an overloaded function: "inferences are made from the last signature (which, presumably, is the most permissive catch-all case)" (conditional-types.html#inferring-within-conditional-types).
- Type predicates: "Explicit type predicates ('is') are no safer than a type assertion ('as')"; "Type predicates have 'if and only if' semantics" (docs/handbook/release-notes/typescript-5-5.html#inferred-type-predicates).
- Discriminated unions: "When every type in a union contains a common property with literal types, TypeScript considers that to be a discriminated union, and can narrow out the members of the union" (docs/handbook/2/narrowing.html). "you can use narrowing and rely on never turning up to do exhaustive checking in a switch statement" (narrowing.html#exhaustiveness-checking).
- const type parameters: "the const modifier only affects inference of object, array and primitive expressions that were written within the call"; "Using a mutable type constraint might give surprising results" (docs/handbook/release-notes/typescript-5-0.html#const-type-parameters).
- satisfies: "lets us validate that the type of an expression matches some type, without changing the resulting type of that expression" (docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator).
- NoInfer: "using a type parameter only once in a signature is often a code smell. That's why TypeScript 5.4 introduces a new NoInfer<T> utility type" (docs/handbook/release-notes/typescript-5-4.html#the-noinfer-utility-type).
- type-fest 6.0.3 on picking a union's member: it declined `NarrowBy` and `DiscriminateUnion` and says "Use `Extract<Shape, {kind: 'circle'}>` to keep union members" (readme.md:459).
- type-fest 6.0.3 on use: "Either add this package as a dependency or copy-paste the needed types." It "Requires TypeScript >=6" (readme.md:34) and says `exactOptionalPropertyTypes: true` is required; the project's tsconfig.base.json sets it. The readme lines I read give no advice on choosing between overloads and generics.
- Version: root package.json:42 pins `typescript` 7.0.2. In the copy, `$(bunx effect-tsgo get-exe-path) --version` prints `Version 7.0.2+effect-tsgo.0.77.1`, so the compiler is TypeScript 7.0.2 (the Go port) with @effect/tsgo 0.77.1 on top; its README.md:12 lists 7.0.2 as supported and :299 calls it a superset of TypeScript-Go.
- How the examples were compiled: `$(bunx effect-tsgo get-exe-path) -b application --pretty false` in an installed archive of commit 3ddaf4023a, probes under application/probe. The first set of passing probes alone exited 0; the refused calls sit in separate files. `bun lint` over five passing probe files reported only `no-unused-vars` in the part of its output I read; a later run over the full probe folder also hit `consistent-type-imports`, `no-restricted-imports` and `sort-type-constituents`, and no rule about overloads.
- Probe files: /private/tmp/claude-501/s/081770698815/scratchpad/generics-ts-docs/copy/application/probe/ (passing, plus arrow.ts, which is refused by design) and /private/tmp/claude-501/s/081770698815/scratchpad/generics-ts-docs/fail/ (refused).

**unverified of typescript:**

- The handbook pages carry no version; the site's What's New list tops out at TypeScript 6.0, with no 7.0 page in it. Behaviour at 7.0.2 is confirmed only for what the examples say was compiled.
- Why a signature with a string-literal parameter is chosen even when declared later (TS-14) is an observation from one probe; I did not look for the reason in the compiler's source.
- The probes for TS-1 to TS-8 and TS-10 to TS-14 use plain interfaces. Only TS-9 was also compiled against the project's Schema-built Run. None was tried inside a Context.Service member or an Effect.fn body.
- That an arrow function cannot implement two call signatures was compiled for a plain function type, not for a service's method.
- No effect on compile time or editor speed was measured for any pattern.
- The checked-out tree's HEAD moved from 3ddaf4023a to 1f858508ac during this work, by someone else's commit; my copy is of 3ddaf4023a and I did not compare the two.

## project

### P1 — A write answers the variant its argument is: a type parameter bound by the union, the answer looked up in the union's `cases` by the argument's own discriminant

- **source:** /Users/v/lab/app-template/application/core/chat/infra/data/run.repository.ts:32-34 (insert), :40-43 (update), body :86-103; code identical at 1f858508ac and 3d32f1ec6b
- **signature:**

  ```ts
  readonly insert: <F extends RunFields>(
    fields: F,
  ) => Effect.Effect<(typeof Run.cases)[F['status']]['Type']>
  readonly update: <T extends Run>(
    set: T,
    where: RunUpdateWhere,
  ) => Effect.Effect<(typeof Run.cases)[T['status']]['Type']>
  ```
- **gives:** `runs.update(RunFactory.start(queued), …)` is a `StartedRun` and `runs.insert(RunFactory.queue(message))` a `QueuedRun`, inferred, with no cast in the caller and one method name. A fifth status needs no new signature.
- **costs:** No `as` in the body, but insert carries one WORKAROUND (:78-80): a constructor picked by a generic status does not compile (TS2351 for `new`, TS2684 for `.make`, both reproduced), so the stored row is decoded again. The compiler does NOT hold the body to the answer: with the codec swapped to `Run.cases.queued`, update and insert still type check (exit 0), also with `Effect.fn.Return<…>` stated on the generator. The cause is the second index, `[…]['Type']`.
- **fits_when:** The answer is the same variant as the argument, and at least one caller reads the narrowed answer.
- **does_not_fit_when:** No caller uses the variant (then the plain union, as `getOne` is today), or the answer is one type whatever the variant.
- **compiled:** Yes, @effect/tsgo 0.77.1 over TypeScript 7.0.2, baseline exit 0. With update returning plain `Run`: errors at reply-to-message.use-case.ts:84 and :86. With insert returning plain `Run`: the shown errors are in the e2e files (output cut at 30 lines, so the use cases were not all seen).

### P2 — A write answers its own argument plus what it minted: the type parameter intersected with a pick

- **source:** /Users/v/lab/app-template/application/core/chat/infra/data/message.repository.ts:83-85, body :123-128
- **signature:**

  ```ts
  readonly insert: <F extends MessageFields>(
    fields: F,
  ) => Effect.Effect<F & Pick<Message, 'createdAt' | 'id'>>
  ```
- **gives:** The caller keeps the exact author and fields it passed, with `id` and `createdAt` added; `new AskedMessage({ ...stored, run })` compiles with no check.
- **costs:** No cast. The body must really spread `fields`: returning only the minted keys is refused (TS2322, "'F' could be instantiated with an arbitrary type"). This is the one generic form of the three repositories whose body the compiler was seen to hold.
- **fits_when:** The answer is literally the input with fields added.
- **does_not_fit_when:** The answer is another shape than the input (a class decoded from a row): then P1.
- **compiled:** Yes, exit 0. Made plain (`MessageFields & Pick<…>`) it breaks ask-message.use-case.ts:61, reply-to-message.use-case.ts:141 and three e2e lines.

### P3 — A read narrows by the discriminant its where names; the key is optional for the whole union and required once the type names fewer

- **source:** /Users/v/lab/app-template/application/core/chat/infra/data/message.repository.ts:37-49 and :87-89
- **signature:**

  ```ts
  type MessageAuthorWhere<A extends Message['author']> = [Message['author']] extends [A]
    ? { readonly author?: A }
    : { readonly author: A }
  export type MessageWhere<A extends Message['author'] = Message['author']> = MessageAuthorWhere<A> &
    Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>
  readonly getOne: <A extends Message['author'] = Message['author']>(
    where: MessageWhere<A>,
  ) => Effect.Effect<(typeof Message.cases)[A]['Type'], MessageNotFoundError>
  ```
- **gives:** `getOne({ author: 'user', … })` is a `UserMessage`, `getOne({ … })` a `Message`. The conditional stops the lie `getOne<'user'>({ …no author })`.
- **costs:** A helper type, a refinement (`hasAuthor`, a type predicate) at decode, and a WORKAROUND (:106-108) that widens the where, as Drizzle's filter type does not resolve over the generic. No `as`. Dropping the refinement still compiles (exit 0), so only a test holds it.
- **fits_when:** A caller names a variant in the question and goes on with that variant (the reply, reply-to-message.use-case.ts:153-158).
- **does_not_fit_when:** No caller names a variant: that is what `RunRepository.getOne<S>` had become when it was removed.
- **compiled:** Yes, exit 0. Made plain, exactly one error: reply-to-message.use-case.ts:160.

### P4 — An input shape per variant: a mapped type over the discriminants, indexed by the same parameter, defaulting to the whole union

- **source:** /Users/v/lab/app-template/application/core/chat/domain/run/run.model.ts:128-136; the same form at /Users/v/lab/app-template/application/core/chat/domain/message/message.model.ts:68-73
- **signature:**

  ```ts
  export type RunFields<S extends Run['status'] = Run['status']> = {
    readonly [K in S]: Types.Simplify<
      Omit<(typeof Run.cases)[K]['insert']['~type.make.in'],
        'createdAt' | 'id' | 'status' | 'updatedAt'> &
        Pick<(typeof Run.cases)[K]['Type'], 'status'>
    >
  }[S]
  ```
- **gives:** One name for one variant's fields (`RunFields<'queued'>`), for several, and for the union of all (`RunFields`), each variant keeping its own required fields.
- **costs:** Six lines of type to read; the minted keys are listed by hand (the L11 draft derives them by `MintedKeys`). No body, no cast.
- **fits_when:** The variants need different fields and one generic function takes any of them.
- **does_not_fit_when:** The variants take the same fields: a plain `Pick` serves.
- **compiled:** Yes, exit 0. In the copy with both drafts, a user's draft given as `MessageFields<'assistant'>` is refused (a `@ts-expect-error` that held).

### P5 — One or a list: two call signatures of one object type, the body as overload declarations (DRAFTED, not in the tree)

- **source:** /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/research/l4/usage-shape-v10-no-history.diff:3732-3746 (the shape), :3773-3783 (the body)
- **signature:**

  ```ts
  readonly insert: {
    (fields: LlmPriceFields): Effect.Effect<LlmPrice>
    (fields: ReadonlyArray<LlmPriceFields>): Effect.Effect<ReadonlyArray<LlmPrice>>
  }
  function insert(fields: LlmPriceFields): Effect.Effect<LlmPrice>
  function insert(fields: ReadonlyArray<LlmPriceFields>): Effect.Effect<ReadonlyArray<LlmPrice>>
  function insert(
    fields: LlmPriceFields | ReadonlyArray<LlmPriceFields>,
  ): Effect.Effect<LlmPrice | ReadonlyArray<LlmPrice>> {
  ```
- **gives:** One name; one record in answers one, a list in answers a list; no cast.
- **costs:** The signatures are written twice in the repository and again in the test's recorder. The body is not held: answering the list for one record compiled (exit 0). A value typed `one | list` meets no overload (TS2769) unless a third signature takes the union. A double that answers one record from a single lambda is refused (TS2322).
- **fits_when:** The two shapes of argument are not variants of one tagged union, and callers know which they hold.
- **does_not_fit_when:** The answer varies by a union's variant (P1: `generic-carries-the-variant` forbids an overload per variant), or no caller passes the second shape.
- **compiled:** Yes: this diff and the L11 v2 diff applied together on 1f858508ac, type check exit 0; `bun lint` on the two data folders, no problems.

**guidance of project:**

- The project already has the rule for a generic over a union, /Users/v/lab/app-template/.claude/rules/typescript/typescript.md:83-85: "it carries that variant by a type parameter bound by the union (`insert<F extends OrderFields>(fields: F): F & Pick<Order, 'id'>`), never by an overload per variant or by a wide answer the caller narrows."
- And when not to, typescript.md:86-87: "A function whose answer's type is one whatever variant it is given, or none of whose callers names a variant, takes the union itself."
- The form of an overload, typescript.md:68-71: "it is the call signatures of one object type, or a function's overload declarations; never an intersection of function types". No rule says when to write one.
- The owner on generics, /Users/v/lab/app-template/docs/tickets/2026-12-22-1158_chat-domain-unions/request.md part 109: "Yes, Generics is our power! We should use it where we could for things like this. To make types flexible"
- The owner on overloads, request.md part 324: "So, let's pick overload insert/update/delete and use it any where where we need to deal with \"many\""; part 332: "add overload for insert/update"
- Commit 553660e3b2 on what stays generic: "`insert`, `update` and `MessageRepository.getOne` keep theirs, as their callers read the narrowed variant."
- Effect's own helper at the vendored source, /Users/v/lab/app-template/repos/effect/packages/effect/src/Schema.ts:6441-6443: `isAnyOf` is generic over the keys and answers a type predicate, `value is Extract<Members[number]["Type"], { readonly [K in Tag]: Keys }>`; its implementation ends in `as any` (:6514).

**in_the_project of project:**

**Short answer.** The tree holds no overload today. Its generics over a union are three repository methods of the chat (`insert`, `update`, `getOne` by author) and their field types. The generic he means, `RunRepository.getOne<S>`, can be rebuilt with no `as`, but no caller narrows by it today. A rule for the generic exists since `499eb18f6d` (L3.22): `generic-carries-the-variant`. What no rule covers is one record or a list.

**A finding for whoever writes the rule.** For the answer type the code uses, `(typeof Run.cases)[T['status']]['Type']`, the compiler does not check the body: a body that always decodes a queued Run compiles.

Code read at `1f858508ac`; HEAD moved to `3d32f1ec6b` while I worked, with no change under the code folders or `.claude`. Probes ran in `/private/tmp/claude-501/s/081770698815/scratchpad/generics-project/` (`copy`, `copy2`, `copy3`); I wrote nothing in the working tree.

## 1. Overloads and generics in the tree

Overloads: **none** in 363 tracked TypeScript files (searched: repeated function names at any indent, call signatures, intersections of function types). The one call signature is `EncodeWhereValue`'s.

### Over a union or a model

| Place | Signature | Caller gets | Body casts |
|---|---|---|---|
| `application/core/chat/infra/data/run.repository.ts:32` | `insert<F extends RunFields>(fields: F) => Effect<(typeof Run.cases)[F['status']]['Type']>` | the variant its fields name | no; WORKAROUND `:78` |
| same `:40` | `update<T extends Run>(set: T, where) => Effect<(typeof Run.cases)[T['status']]['Type']>` | the variant written | no |
| `application/core/chat/infra/data/message.repository.ts:83` | `insert<F extends MessageFields>(fields: F) => Effect<F & Pick<Message, 'createdAt' \| 'id'>>` | its fields and the minted ones | no |
| same `:87` | `getOne<A extends Message['author'] = …>(where: MessageWhere<A>) => Effect<(typeof Message.cases)[A]['Type'], …>` | the author's variant | no; WORKAROUND `:106` |
| same `:37`, `:42` | `MessageAuthorWhere<A>` (conditional), `MessageWhere<A>` | `author` required once narrowed | type only |
| same `:46` | `hasAuthor<A>(author: A \| undefined) => (message) => message is …` | a type predicate | no, but a predicate is trusted |
| `application/core/chat/domain/run/run.model.ts:128` | `RunFields<S extends Run['status'] = …>` | one variant's fields, or the union | type only |
| `application/core/chat/domain/message/message.model.ts:68` | `MessageFields<A …>` | the same by author | type only |
| `application/core/chat/domain/chat-context/chat-context-builder.ts:17` | `build<M extends ContextMessage>(context, messages: ReadonlyArray<M>) => ReadonlyArray<ContextMessage \| M>` | the messages' own type kept. **No caller needs it:** with `M` dropped the type check passes | no |
| `packages/schema/schema-union.ts:12` | `toTagged<const Tag>(tag) => <const Members, U extends Schema.Union<Members>>(union: Schema.Union<Members> & U) => Schema.toTaggedUnion<Tag, Members> & U` | the union's own type and the helpers | no |
| `application/core/chat/infra/adapters/chat-assistant.llm.ts:198`, `:206` | `ChatAssistantAnswer<K>`, `ChatAssistantError<K>` | one method's answer or failure | type only |
| `runtime/common/current-stage.ts:13` | `pick<ByKind extends Record<StageKind, unknown>>(byKind) => ByKind[StageKind]` | the union of the rows | no |

### Over a schema, a table or a list

| Place | Signature, cut | Caller gets | Body casts |
|---|---|---|---|
| `packages/schema/schema-row-codec.ts:97-118` | `decodeOne<M>`, `decodeMany<M>`, `decodeUnknownOne<S>`, `decodeUnknownMany<S>`, `makeInsert<M>` | the model's type | no |
| same `:126`, `:79` | `makeUpdate<M extends UpdatableModel>(model)`, over `keepWritten<K>` | the input's keys and the renewed ones | **yes** `:87` |
| `packages/schema/schema-codec.ts:5`, `:10` | `encode<Codec>`, `decode<Codec>` | typed by the codec | no |
| `packages/schema/schema-id.ts:5` | `build<const B extends string>(brand)` | the brand as a literal | no |
| `packages/config/config-fields.ts:42`, `:48`, `:55` | `build<F>`, `buildKeys<F>`, `encode<F>` | a record keyed by the declaration | **yes** `:43`, `:49`, `:63`, `:66` |
| `packages/db/db-filter.ts:27` | `encode<TTable extends Table>(table, filter: TableFilter<TTable>) => SQL` | the filter checked by its table | **yes** `:35` |
| `kernel/data/data-where.ts:11`, `:33`, `:79` | `EncodedWhereValue<Value>` (nested conditional), `encode<TWhere extends object>(where)` | each field's storage type | no (`Struct.lambda`) |
| `kernel/data/relations.ts:35`, `:41` | `FilterOf<Name>`, `SelectOptionsOf<Name>` | one table's options | type only |
| `packages/aws/queue/message-queue.ts:79`, `:113`, `:124`, `:145` | `Class<Self>()<const Name, S>`, `layerSends<const Q, E, R>`, `buildSend<K>`, `buildConsume<K, R>` | the queue's own message | no `as`; `Context.makeUnsafe<…>` in `layerSends` |
| `packages/aws/queue/queues.ts:58-99`, `:209`, `:291` | `Admitted<Q, H, K>`, `Complete<…>`, `OneQueueEach<Q>`; `handle<K, RH>(queue: Admitted<Q, H, K> & K, …)` | a wrong queue refused, the reason in the error | **yes, five**: `:108`, `:185`, `:194`, `:227`, `:297` |

Generic over an effect's `A`, `E`, `R` alone, with no cast in the search: `LlmCall.*` (`kernel/llm/llm-call.ts:66-104`), `LlmUsageMeter.*`, `DbQuery.orDie`, `withRun` (`reply-to-message.use-case.ts:71`), `FileRepository.insert<E>`, `S3Bucket.put<E>`, `cutParts<E>`, `pollProcess`, `layerClientFromAurora`, `EffectClass`, `AuroraDatabase`, `runAsRequestRoot`, `ensureSuccess`, and test support.

## 2. The generic by a Run's status

### Its life

| Commit | What happened |
|---|---|
| `bba0f3c631` (L2.38) | added; the reply called `runs.getOne({ ...where, status: activeRunStatuses })`: **one narrowing caller** |
| L2.46 | the reply reads its message with its newest Run (told by the next commit's message) |
| `b1147ef896` (L2.47) | the read by a user message removed; only `getRun` and the e2e's `keyOf` still called `getOne`, both by id |
| `553660e3b2` (L3.8) | the generic removed on part 212, answer 1 ("ok" to D9) |

So it went because its one narrowing caller had gone, not because the form failed. `research/l3/shape.md:1353` had recommended keeping it (B); `verify.md:190` answered that no production path read it.

### Before and after `553660e3b2`

```diff
-type RunStatusWhere<S extends Run['status']> = [Run['status']] extends [S]
-  ? { readonly status?: ReadonlyArray<S> }
-  : { readonly status: ReadonlyArray<S> }
-export type RunWhere<S extends Run['status'] = Run['status']> = RunStatusWhere<S> &
-  Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>
+export type RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>
-const hasStatusIn =
-  <S extends Run['status']>(statuses: ReadonlyArray<S> | undefined) =>
-  (run: Run): run is (typeof Run.cases)[S]['Type'] =>
-    Predicate.isUndefined(statuses) || Run.isAnyOf(statuses)(run)
-readonly getOne: <S extends Run['status'] = Run['status']>(
-  where: RunWhere<S>,
-) => Effect.Effect<(typeof Run.cases)[S]['Type'], RunNotFoundError>
+readonly getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>
```

"What existed only for it": `RunStatusWhere`, `hasStatusIn`, the refined decode and a WORKAROUND that widened the where. The same commit made `status` required in `RunUpdateWhere`. `insert` and `update` kept their generics.

`update` was not generic in L2.38 (it answered `updatedAt`); its answer became the stored Run in `1ac60b524e` (L2.41).

### Rebuilt as a probe

| Probe | Result |
|---|---|
| `getOne<S>` restored | exit 0, **no `as`** |
| `{…}` / `['failed']` / `activeRunStatuses` / a wide list | `Run` / `FailedRun` / `ActiveRun` / `Run` |
| `status: []` | `never`: such a read can only fail |
| `getOne<'failed'>` with no status | refused |
| the where not widened | TS2379 from Drizzle's filter type, so the WORKAROUND returns |
| the refinement dropped, or its predicate always true | **exit 0: only a test would catch it** |
| as two overloads | repository compiles; the controller test's double fails (TS7006, `where` implicitly `any`) |
| as a conditional over the where | the body and the double are refused (TS2322); a body needs a cast |

**Callers that would use the narrowed `getOne` today: none.** `user-chat-controller.ts:152` is the one production call and passes ids alone.

**Callers of the live generics,** each made a plain union in turn:

| Made plain | What breaks |
|---|---|
| `RunRepository.update` | `reply-to-message.use-case.ts:84`, `:86` |
| `MessageRepository.getOne` | `reply-to-message.use-case.ts:160` |
| `MessageRepository.insert` | `ask-message.use-case.ts:61`, `reply-to-message.use-case.ts:141`, three e2e lines |
| `RunRepository.insert` | e2e files in the part of the output I kept; `ask-message.use-case.ts:61` and `retry-message.use-case.ts:71` read it as queued, not seen failing |

### How far the compiler holds a body

| Answer's spelling | A body that returns a wrong variant |
|---|---|
| `F & Pick<…>` | refused |
| `Cases[K]`, one index into a map of the variants | refused; so is the right body, unless cast |
| `Cases[K]['Type']`, two indexes (the code's form) | **accepted**, also with the return type stated on the generator |
| `Extract<Union, { status: S }>` | refused; so is the right body, unless cast |
| overload declarations | accepted |

With one index in `RunRepository.update` and the cast it needs, the repository compiles, a wrong codec compiles again, and 39 errors appear in the three use-case test files whose recorder answers the whole union. So the stricter spelling gains nothing there.

## 3. What the drafts add

Both diffs applied together on `1f858508ac`: exit 0. A third L11 draft landed while I worked (`research/l11/domain-acts-shape-v3.diff`); its added lines of this kind match v2's.

| Draft | Adds | Caller gets | Cost seen |
|---|---|---|---|
| L4 v10 | `LlmPriceRepository.insert`, `update`: one or a list | one for one, a list for a list | swapped answers compile; `one \| list` is TS2769; signatures repeated in the recorder; its `.md` says only tests call the one-record form |
| L11 v2 | `MessageFields<A>` moved to the repository, over `MessageDraft.cases` | the same, from drafts | none |
| L11 v2 | `RunFields<S>` moved to the repository, minted keys by `MintedKeys<…>` | the same, no key list by hand | none |
| L11 v2 | `SchemaField.omitMinted<M extends InsertableModel>(model)` and `MintedKeys<M>` | a draft class's fields | no `as`; a type predicate joins the run-time keys to the type |
| L11 v2 | `RunPolicy.isActive = Run.isAnyOf(activeRunStatuses)`, `isRetryable = Run.isAnyOf(['failed'])` | `Option.filter(chat.run, RunPolicy.isRetryable)` is `Option<FailedRun>` | none in types; the predicate is passed by name (section 4, `callback-is-a-lambda`) |

`MessageFields`, `RunFields` and `isAnyOf` are already in the tree; the draft moves or reuses them. The new kinds are the overloads and `omitMinted`.

## 4. The home search

`paths:` scope A is every `*.ts` under `application`, `apps`, `kernel`, `packages`, `runtime`, `scripts`. The limit is 120 lines a file.

| Rule file | Lines | Left | Scope |
|---|---|---|---|
| `typescript/typescript.md` | 114 | 6 | A |
| `principles/choices.md` | 58 | 62 | A |
| `principles/arguments.md` | 57 | 63 | A |
| `principles/functions.md` | 79 | 41 | A |
| `principles/units.md` | 83 | 37 | A |
| `principles/names.md` | 107 | 13 | A |
| `principles/business-rules.md` | 93 | 27 | A |
| `principles/simplicity.md` | 95 | 25 | A |
| `effect/functions.md` | 119 | 1 | A |
| `effect/modules.md` | 109 | 11 | A |
| `effect/schemas.md` | 89 | 31 | A |
| `data/models.md` | 120 | 0 | data, domain, services, use-cases and controllers of a module; `kernel/data`, `packages/db`, `packages/schema`, `apps/rest-api` |
| `data/repositories.md` | 112 | 8 | as `models.md`, without `domain` and `apps/rest-api` |
| `tests/doubles.md` | 87 | 33 | tests |

Lines that already speak of it, and what a new rule on overloads and generics would do:

| Line | Quote | A new rule would |
|---|---|---|
| `typescript.md:80-90` `generic-carries-the-variant` | "carries that variant by a type parameter bound by the union … never by an overload per variant or by a wide answer the caller narrows" | **repeat it** for a variant by status or kind; the natural home to extend |
| `typescript.md:86-87` | "or none of whose callers names a variant, takes the union itself" | **contradict it** if it brought `getOne<S>` back with no caller |
| `typescript.md:66-78` `overloads-are-call-signatures` | "the call signatures of one object type, or a function's overload declarations" | **meet it**: this fixes the form, not when |
| `units.md:71-73` `variation-is-a-value` | "A write that sets other values on each record is one call per record" | **contradict it** for a list `update` (form) |
| `units.md:65-67` | "the variant is a value the method takes … never a method name per variant" | meet it: one name for one or many |
| `repositories.md:78` `write-opens-no-transaction` | "a write is one statement and opens no transaction" | **contradict it** for the drafted list `update`, one statement a record (strict); the L4 draft says so itself |
| `repositories.md:20-23` | "answers in the model's one shape, decoded: one method per kind of statement" | meet it; whether a list is the "one shape" is not said |
| `repositories.md:59-63` `write-names-its-rows` | "returns the record as stored … (`OrderRepository.update` → `ShippedOrder`)" | meet it |
| `choices.md:20-28`, `:30-32` | "one choice names every case"; "a branch on one case" is a choice | **meet it** in an overload's body: `'model' in fields ? … : …` picks between one and a list |
| `choices.md:45-48` | "a refinement that narrows a decoded value to the variants its caller named (`Order.isAnyOf(statuses)`) … choose nothing" | meet it: written for this read |
| `arguments.md:30-32`, `:44-47` | "The fields a repository's insert takes are `<Model>Fields`"; where such a type is declared | meet it: names and places the type |
| `functions.md:50-58` `composed-function-states-its-type` | "stated in full in its declaration" | meet it. Stating it does not hold the body (section 2) |
| `functions.md:31-32` | "No two positional parameters share a type" | untouched |
| `effect/functions.md:29-30` | "Where its type is stated, it is `Effect.fn.Return<A, E, R>` on its generator" | meet it: an overloaded method is a `function` over an `Effect.fn`, a form this rule does not name |
| `effect/functions.md:86-93`, `:113-116` | "never a function passed by the name it is declared under elsewhere"; "an overloaded or generic one can lose its type parameters" | meet it at the call; the L11 draft's `Option.filter(RunPolicy.isRetryable)` departs from it |
| `effect/modules.md:67-71` | "a generic helper's own mapped or conditional type … take none" (of `Types.Simplify`) | meet it |
| `schemas.md:66-69` | "A cast that only restores keys a generic type loses … is outside this rule" | meet it: the one line that admits a generic's cast |
| `schemas.md:26-29` | a subset of a union's variants is "outside this clause"; a list passed on is typed `as const satisfies` | meet it |
| `models.md:78-81` | the union is tagged by "the function the project's instructions name" | meet it: what gives `cases` and `isAnyOf` |
| `business-rules.md:58-64`, `:68-69` | "returns the variant it reaches"; "Where the write's type accepts any variant, review holds …" | meet it: the one line that already leaves a generic write to review |
| `simplicity.md:24-26` | "a type that no production path … reads" is dead code | meet it: a type parameter no caller narrows |
| `names.md:103-105` | "a cast the type checker needs … is named `to<Result>`" | meet it |
| `application/CLAUDE.md:88` | "A union of `Model.Class`es is tagged by `SchemaUnion.toTagged(<tag>)`" | untouched, a fact |
| `kernel/CLAUDE.md:21` | "`LlmUsageMeter.Class` is the generic meter a module extends" | untouched, a fact |

Not said by any rule or `CLAUDE.md` I read: when one record or a list is an overload; that a body is not checked against such an answer, and what holds it instead; what a call with an undecided `one | list` does.

**unverified of project:**

- Whether `RunRepository.insert` made a plain union breaks the use cases: my output was cut at 30 lines and showed e2e files only. By reading, `ask-message.use-case.ts:61` and `retry-message.use-case.ts:71` need a queued Run.
- Why TypeScript accepts any variant for a two-index answer (`Cases[K]['Type']`): I isolated the spelling by a minimal probe (`ts/b.ts` in the scratch folder) but did not read the compiler's source.
- No probe was run against a database: `getOne<S>`'s run-time behaviour, the not-found on an empty status list included, is read from the code and types only.
- The generics-over-`A, E, R` line and the test-support generics were found by search and listed without opening each body; a pattern search can miss a signature broken over lines in an unusual way.
- The third L11 draft was only compared by a search of its added lines, not applied or type checked.
- The CLAUDE.md files were searched by words (variant, union, overload, generic, cast, narrow, tagged), not all read whole; the same holds for rule files outside those named in the task.

