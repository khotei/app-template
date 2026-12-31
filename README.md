# App Template

A working enterprise project to start new ones from, together with the process, run with AI agents,
that builds it. It is written in TypeScript with [Effect](https://effect.website), runs on Bun, and
keeps its data in Postgres and its queues in AWS SQS.

The example app is a small chat: a user asks a question in the browser, and an assistant, a language
model of Anthropic, replies. The chat is there to be replaced. A new project keeps what is around
it: the structure of the code, the local copy of AWS, the tests, and the agents' rules and skills.
There is no framework of our own and no code generator, only plain code to read and change.

What is not there yet:

- The page can ask questions and show the replies. Listing, renaming and deleting chats, and
  cancelling or retrying a reply, work only through the api.
- A user is an anonymous browser with a secret in a cookie. There is no sign-in.
- The code that deploys to AWS is written, but nobody has run it on a real account.

## What happens to one question

![A question goes from the browser to the api, which stores it in Postgres and sends an event to a
queue; a worker takes the event, asks the language model and stores the reply, which the browser
then reads](ai-docs/images/one-question.png)

The app runs as three processes. `web` serves the page, `server` is the api, and `workers` do the
slow work.

1. The page sends the question to the api.
2. The api stores it in Postgres with a *Run*, the record of the work of answering it. Only then it
   sends an event to a queue, and it answers the page at once.
3. A worker takes the event, asks the language model and stores the reply. If the model fails, the
   Run is marked `failed`, and the user can ask again.
4. The page asks the api for the messages every two seconds until the reply is there.

[architecture.md](ai-docs/knowledge/architecture.md) follows the same question through the code.

## Start it

You need [Bun](https://bun.sh) at the version `packageManager` names in
[`package.json`](package.json), GNU Make, Git, a running Docker, and an Anthropic API key. You need
no AWS account: an emulator, floci, plays AWS in a Docker container.

1. Run `make setup`. It installs the packages and the git hooks, and creates `.env`.
2. Write your key into `.env`, as `ANTHROPIC_API_KEY`. The workers do not start without it.
3. Run `make app-start`. It creates the database and the queues, then starts the three processes.
4. Open <http://localhost:3001> and ask a question.

The api listens on <http://localhost:3000>. To hold a chat from the shell instead of the page:

```sh
curl -s -c jar -X POST localhost:3000/identity             # become a user, the cookie kept in `jar`
curl -s -b jar -X POST localhost:3000/chats \
  -H 'content-type: application/json' -d '{"message":{"text":"Hello"}}'    # answers the chat's id
curl -s -b jar localhost:3000/chats/<id>/messages          # repeat until the reply is there
```

Ctrl-C stops the app and keeps your data. If the start fails, look in
[aws.md › When the stand fails](ai-docs/knowledge/aws.md#when-the-stand-fails).

## Everyday commands

`make help` lists them all.

| To | Run |
|---|---|
| run the app, restarted on each save | `make app-start` |
| start and debug each process by hand | `make app-start MODE=local`, then `make server-dev`, `make workers-dev`, `make web-dev` |
| run the api and the workers as AWS Lambdas, locally | `make app-start MODE=stack` |
| fix the format and the simple lint findings | `make fmt` |
| run the unit tests, without Docker | `make test-unit` |
| run every check before a commit, with Docker running | `make check` |
| delete the local data and resources | `make reset` |
| set up a second working tree, inside it | `make worktree NAME=<name>` |

In `MODE=stack` the page cannot reach the api. Call the api with `curl`, at the `apps.api.url` that
the start prints.

## The folders

```text
apps/               the three processes, which only connect the parts and start
  server/  workers/  web/
application/
  core/             the backend: use cases, tables, queues, the language model's client
  ui/               what any interface shares: calls to the api, the queries, commands and texts of a screen
api/                the HTTP contract between the web and the server
domain/             models, errors and business rules, with no input or output
packages/           generic tools that know nothing of this app
runtime/            the cloud resources, declared in TypeScript with Alchemy
e2e/                tests of the whole backend
scripts/            the code behind the make commands

ai-docs/
  knowledge/        how the system works, a page for each part
  roadmap.md        what is built next
  regression.md     what to try by hand before a merge
  tickets/          the working notes of each large change
.claude/            the agents' instructions: rules, skills, agents and hooks
repos/              the sources of Effect, Drizzle and Alchemy at our versions, to read only
```

![The top folders as layers, with arrows for the imports: all of them point down, from runtime and
apps through application and api to domain and packages](ai-docs/images/folders.png)

Imports go one way, down to `domain/`, so a business rule can be tested without a database. The two
sides of `application/` never import each other: the web reaches the backend only over HTTP. The
compiler and the lint refuse a wrong import where they can, and review catches the rest.

A folder's `CLAUDE.md` holds the rules of that layer. They are written for the agents, and short
enough to read yourself.

## How work gets done

Most code here is written by [Claude Code](https://code.claude.com/docs/en) agents, and a person
decides what it should be. You ask for a change with `/lab`. Agents find the facts and draft a
design, and you correct it before any code exists. Then one agent writes a failing test and the code
that passes it, and fresh ones review the result. You read each commit and decide on the merge. The
reasons stay in the commit messages, so a later reader learns why the code is as it is.

A typo, a version bump or a doc fix needs none of this. The app itself runs without Claude Code.
[lab.md](ai-docs/knowledge/lab.md) tells the whole process with an example.

## Starting a new project

Press *Use this template* on GitHub, then start the copy as above. No command renames the project
yet, and no list says what to delete. Both are planned as
[`template-handoff`](ai-docs/roadmap.md#12-template-handoff).

## Where to read next

| Question | Page |
|---|---|
| Where does my code belong, and how do I add an entity or a module? | [architecture.md](ai-docs/knowledge/architecture.md) |
| How do I run, debug and check, or add a dependency? Why did a check fail? | [tooling.md](ai-docs/knowledge/tooling.md) |
| Which test do I write, and where? | [testing.md](ai-docs/knowledge/testing.md) |
| How is data stored, kept correct and migrated? | [database.md](ai-docs/knowledge/database.md) |
| How do the queues and the local AWS work, and how do I deploy? | [aws.md](ai-docs/knowledge/aws.md) |
| What is the language model asked, and what does it cost? | [ai.md](ai-docs/knowledge/ai.md) |
| Why is a reply slow, wrong or missing? | [observability.md](ai-docs/knowledge/observability.md) |
| What does a word such as Run mean here? | [glossary.md](ai-docs/knowledge/glossary.md) |
| How does a change get built? | [lab.md](ai-docs/knowledge/lab.md) |
| Why is this code the way it is? | [lab.md › Roadmap and history](ai-docs/knowledge/lab.md#roadmap-and-history), and the `Purpose` of each rule in `.claude/rules/` |
| What do I try by hand before a merge? | [regression.md](ai-docs/regression.md) |
| What is built next? | [roadmap.md](ai-docs/roadmap.md) |
| How do I make a first change and commit it? | [tooling.md › A first change](ai-docs/knowledge/tooling.md#a-first-change), [commits.md](.claude/rules/workflow/commits.md), [pull-requests.md](.claude/rules/workflow/pull-requests.md) |

The patterns behind the code are taught in a book in Russian,
[«Паттерны на нашем коде»](https://claude.ai/artifact/8hnheFjAiaRXLRR41foSVj). It describes the code
at commit `b0b1782daf`, so some folders have moved since.
