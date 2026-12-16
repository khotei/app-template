# Probe P4: which combinator sees an interrupt (effect 4.2.1)

**Answer.** `Effect.tapCauseIf` exists, but it does not run on an interrupt, and neither do `tapCause` or `catchCause`: they are recovery handlers, and an interrupt skips them while the fiber is interruptible. `onError`, `onInterrupt`, `ensuring` and `onExit` do run, uninterruptibly. So "a failed record keeps its text" and "a send is undone on failure" must use `onError` (or `onExit`) to cover an interrupt; `onInterrupt` covers the interrupt alone.

## Evidence
- The vendored version is `repos/effect/packages/effect/package.json:4` `"version": "4.2.1"`, the same as the installed `node_modules/.bun/effect@4.2.1`.
- `tapCause` is `catchCauseUnary(self, (cause) => andThen(f(cause), failCause(cause)))` (`repos/effect/packages/effect/src/internal/effect.ts:2927`). `tapCauseIf` is `catchCauseIf(...)` (`:2948`). Both build an `OnFailure` frame, `new OnFailureImpl(self, f)` (`:2800`).
- On failure, `exitFailCause`'s evaluate (`internal/core.ts:642-650`) runs this loop: `if (interruptedCause && fiber.interruptible) { ... while (cont && fiber.interruptible) { skippedHandler ||= identifier in cont; cont = fiber.getCont(contE) }`. The comment says "Drop typed failures only when interruption skips a recovery handler".
- `onError` is `onExitFilter(self, exitFilterCause, f)` (`effect.ts:4456`), and `onExitFilter` calls `onExit` (`:4436`). `ensuring` is `onExit(self, (_) => finalizer)` (`:4389`). `onInterrupt` is `onErrorFilter(causeFilterInterruptors, finalizer)` (`:4530`), so it runs only for a cause with `Interrupt` reasons (`:243-252`).
- `onExit` is an `OnExit` primitive with `contAll`: it sets `fiber.interruptible = false` before its handler runs (`:4309-4313`). Its frame has no recovery `identifier`, so the skip loop stops on it once interruptibility is off.
- I ran `bun probe.ts` in `scratchpad/audit/tmp-P4/` on `Effect.never`, piped through every combinator and then interrupted. The output was `onError-async interrupt=true`, `onInterrupt`, `ensuring`, `onExit Failure`, `exit=Failure`, then `onError-on-fail` for a plain `Effect.fail`. No line from `tapCause`, `tapCauseIf(hasInterrupts)` or `catchCause` was printed, and `onInterrupt` did not run on the plain fail. `onError`'s async step (`sleep`) completed, so it ran uninterruptibly.

## Unverified
- Inside an uninterruptible region, `tapCause` and `catchCause` would see the interrupt, because the skip loop needs `fiber.interruptible`. I read this from the source and did not run it.
