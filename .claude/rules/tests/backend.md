---
paths:
  - "application/**/__tests__/**"
  - "apps/**/__tests__/**"
  - "kernel/**/__tests__/**"
  - "packages/**/__tests__/**"
  - "runtime/**/__tests__/**"
  - "scripts/**/__tests__/**"
  - "application/**/__e2e__/**"
  - "kernel/**/__e2e__/**"
  - "packages/**/__e2e__/**"
  - "apps/e2e/**"
  - "packages/testing/**"
  - "kernel/data/**"
  - "application/*/*/data/**"
  - "application/*/*/infra/data/**"
  - "packages/db/**"
  - "packages/aws/**"
---

# Tests over a backend: what only the real backend proves

### backend-behaviour-proven-on-the-backend
- **Subject:** code whose outcome a backend decides, and its test. A backend is what decides
  storage or delivery outside the running code (a database, an object store, a queue); an emulator
  is the local stand-in a project runs for one. Such code: a repository, a storage or queue client,
  a transaction's atomicity, a guard against rival writers, a constraint the schema adds.
- **Requirement:** a test proves that outcome over a real instance of the backend, or over the
  emulator the project runs for it, entering at code that talks to the backend (the test's own
  statements included) or at the public API, never at a unit between them and never over a
  double:
  - each constraint the schema adds (a check, a unique or partial index, a foreign key and its
    delete action) has its case, writing its rows by a statement of the test's own or through the
    repository that writes them;
  - a repository's round trip of its rows is the code's own and has its case;
  - a race: rival requests sent at once, asserting an outcome that holds whichever wins, red once
    the guard is removed;
  - atomicity: the backend made to refuse one write, then nothing of the flow found kept.
- **Applicability:** code a backend answers. A unit over a library's client that talks to no
  storage or delivery backend (a language model's API, a payment provider's) is not covered here.
  - A foreign key's case shows what its parent's delete does, whether or not anything deletes that
    parent today: a delete action the schema declares (a cascade, a set to null) by a case that
    deletes the parent and finds the children's outcome; a foreign key with no delete action whose
    child rows a total sums (the refused delete is what keeps them counted) by a case whose delete
    of the parent is refused. Any other foreign key has its case in the insert it refuses.
  - The unit that runs transactions, whose contract is a rollback on any failure of the work
    handed to it, shows its atomicity by a failure the case raises inside that work: a backend's
    refusal is one such failure, and no flow's write exists there to refuse.
- **Purpose:** only the real backend refuses, races and rolls back, so a double that imitates it
  proves only the double; a constraint with no case can be dropped unseen, and a delete action
  nothing runs today is the one a later delete meets first.
- **Tier:** strict.
