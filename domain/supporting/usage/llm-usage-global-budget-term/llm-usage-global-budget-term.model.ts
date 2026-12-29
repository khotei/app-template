import { Schema } from 'effect'

/**
 * The global budget's term of spend: a UTC day, from 00:00 to the next; every usage created in it is
 * counted against the budget.
 */
export class LlmUsageGlobalBudgetTerm extends Schema.Class<
  LlmUsageGlobalBudgetTerm,
  { readonly brand: unique symbol }
>('LlmUsageGlobalBudgetTerm')({
  endsAt: Schema.DateTimeUtc,
  startedAt: Schema.DateTimeUtc,
}) {}
