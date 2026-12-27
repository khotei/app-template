# Agents: what goes to one, the model and effort of each spawn, and what none destroys or shows

### agent-model-fits-the-task
- **Subject:** the model and effort of each agent a session spawns: an implementer, a shaper, a
  reviewer of any pass (a review against rules or an audit too), a researcher, a workflow's
  `agent()`; and the main session, which orchestrates them on `opus`.
- **Requirement:** `opus`, never `sonnet`; `fable` only on the owner's word, below; both passed on
  every spawn, as a typed agent's frontmatter wins otherwise, and named with a one-line reason at
  launch. The pick answers three questions of the task: does a check (a test, the type checker,
  the lint, the command that runs every gate) catch its error; how wide is its context (a file, a
  module, several modules); is it subtle (interruption, concurrency, a retry, money, security, a
  loss of data, a contract that cannot change once deployed). Then:

  | Task | Model and effort |
  |---|---|
  | A move, rename, config, a doc line, a glossary entry | `opus low` |
  | Code to a settled plan that a test catches | `opus medium` |
  | The same, wide or subtle | `opus high` |
  | A review against written lines (rules, an intent), a lookup | `opus medium` |
  | The same, over a range that is subtle | `opus high` |
  | Research whose answer settles a design | `opus high` |
  | A bug hunt, a design review, a plan across modules | `opus high` |
  | The same, fixing a schema or a deployed contract | `opus xhigh` |

  A run that fails or falls short runs again one notch higher; past `opus xhigh` the notch is
  `fable high`, and the session may also propose `fable` where it pays over `opus`. A spawn at
  `opus xhigh` or on `fable` is first put to the owner, with its effort and why the notch below
  falls short for the task, and runs only on the owner's word. A step's report lists each
  agent's model, effort and tokens.
- **Purpose:** a model and effort copied by habit spend tokens where a check already catches the
  error and save them where nothing does; at medium effort a review against written lines
  matched high; `opus xhigh` spends more than `high` where the table's notch already fits, and
  `fable` spends the subscription's limits fastest, so the owner weighs each against its gain.
- **Tier:** strict: `opus` or `fable`, never `sonnet`, and `opus xhigh` or `fable` only on the
  owner's word; form: the notch the table gives.

### review-and-research-go-to-an-agent
- **Subject:** a review (of a change, a plan or a text) and a research question (one of fact, about
  the code, a library or a tool), in a planned change or outside one.
- **Requirement:** a spawned agent does it, not the main session by its own reading or commands.
- **Applicability:**
  - The main session itself runs the command or reads the lines that check a claim an agent
    returned, and answers what one command or the read of one file settles (a branch's state, a
    setting's value), but no survey (the places a rename would change), however few its commands.
  - It binds the main session alone: a spawned agent reads what its own brief needs.
- **Purpose:** an author rereads own work with the blind spots that wrote it, and wide reading
  fills the context the main session needs for its decisions and its talk with the owner.
- **Tier:** strict.

### destroy-or-expose-only-on-the-owners-word
- **Subject:** what a session, and each agent it spawns, may destroy or expose, and the brief that
  starts an agent.
- **Requirement:** nothing the session did not create is destroyed, recreated or wiped, and no
  secret is shown, unless the owner's word allows it for that change:
  - no `git clean`, `git reset --hard` or `git stash`, and no `git checkout` or `git restore` over
    work another author made; an own edit is undone by restoring its file by name or editing it
    back;
  - no deletion of a branch the project's instructions name as kept, in any cleanup;
  - no command that removes or recreates a stage, a worktree, a container or a database the
    session did not create; a scenario that would destroy one is shown by a unit test, or left
    claimed;
  - no secret or environment value printed or copied, not even part of one: a file of secrets is
    read by key name alone, a search runs over tracked files (`git ls-files | xargs grep`), never a
    recursive one that reaches such a file, and a cloud API's output is filtered to key names;
  - no edit of the permission lists by which a command asks the owner first;
  - every brief that starts an agent, a workflow's prompt included, carries these limits.
- **Applicability:** what the session created itself and nobody else has seen (a scratch file, a
  probe's container, a temporary directory) it removes freely.
- **Purpose:** a removed tree, a dropped stage or a printed key cannot be taken back; every agent
  holds a shell whatever its role, and a brief without these limits leaves it none.
- **Tier:** strict.
