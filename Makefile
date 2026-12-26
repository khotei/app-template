# Human interface for the monorepo. Recipes stay GNU Make 3.81 compatible (the macOS default).

# A pipe fails when any command in it does: a gate whose list of files failed has checked nothing.
# The option sits in SHELL, as Make 3.81 reads no .SHELLFLAGS.
SHELL = /bin/bash -o pipefail

.DEFAULT_GOAL := help

.PHONY: help setup reset worktree worktree-remove app-start app-deploy api-dev workers-dev llm-prices \
  web-dev check doc-lint sh-lint link-check review-rules lint fmt \
  typecheck test test-unit test-e2e outdated vendor-effect vendor-drizzle vendor-alchemy \
  migration migration-check api-snapshot api-client-check

DRIZZLE_CONFIG = kernel/data/drizzle.config.ts

# The tree's stage, `<app name>_<tree name>`, which make setup (the main tree's, `main`) and
# make worktree write into .env; every stack of the tree deploys to it, each under its own name.
# The scripts read it from .env themselves and fail without it; a STAGE on make's command line is
# passed as -s and wins. One from the environment is not: a shell that loaded another tree's .env
# would reset, or run, that tree's stage.
APP_NAME = app-template
# The main tree's first port under make app-start, which make setup writes into its .env; make
# worktree reads it there and gives each worktree one, by steps of 10 past it, whose 10 ports no
# other tree's .env base overlaps (scripts/worktree/worktree-setup.ts).
MAIN_PORT_BASE = 3000
STAGE_ARG = $(if $(filter command line,$(origin STAGE)),$(if $(STAGE),-s $(STAGE)))

help: ## List all targets
	@echo 'App Template: make <target>'
	@grep -E '^[a-zA-Z0-9_-]+:.*## ' $(MAKEFILE_LIST) \
		| awk 'BEGIN { FS = ":.*## " } { printf "  %-16s %s\n", $$1, $$2 }'

# Claude Code fetches a plugin from an outside source only when user settings enable it, so setup
# installs mattpocock-skills, whose skills /lab calls; a machine without claude skips it. An empty
# PORT_BASE= or PORT_BASE="" reads as absent to make worktree, so the base is appended after it: the
# dotenv reader of Effect keeps a key's last line.
setup: ## Install dependencies and the Claude Code plugins, create .env from .env.example if missing, with the main tree's stage and port base
	bun install
	@if command -v claude >/dev/null; then \
		claude plugin install mattpocock-skills@claude-plugins-official --scope project; fi
	@test -f .env || (cp .env.example .env && echo "created .env from .env.example")
	@[ "$$(git rev-parse --git-dir)" != "$$(git rev-parse --git-common-dir)" ] || \
		grep -q '^STAGE=' .env || \
		{ echo 'STAGE="$(APP_NAME)_main"' >> .env && echo 'wrote STAGE="$(APP_NAME)_main" into .env'; }
	@[ "$$(git rev-parse --git-dir)" != "$$(git rev-parse --git-common-dir)" ] || \
		grep -qE '^PORT_BASE="?[^"#[:space:]]' .env || \
		{ echo 'PORT_BASE=$(MAIN_PORT_BASE)' >> .env && echo 'wrote PORT_BASE=$(MAIN_PORT_BASE) into .env'; }

# floci, which every tree shares, stays: a destroy of its container wipes every tree's stage.
reset: ## Destroy the tree's stage, or STAGE=<name>: its app and e2e stacks; prod and pr-<n> refused
	$(SCRIPTS) reset $(STAGE_ARG)

# The database is the tree's stage's, at the DATABASE_URL make app-start writes into
# .alchemy/app.env; it runs no Alchemy.
llm-prices: ## Store the prices Anthropic's pricing page lists in the tree's stage's llm_prices
	$(SCRIPTS) refresh-llm-price

# Run inside the new worktree; what its .env holds: docs/knowledge/tooling.md › Worktrees. bun install
# comes first, as a fresh worktree has no node_modules to run the scripts with; without NAME the
# command asks for it on a terminal, else it fails.
worktree: ## Name a worktree, install it, write its .env: NAME=<name> [KEEP=1, the branch stays]
	bun install
	@$(SCRIPTS) create-worktree --app $(APP_NAME) $(if $(NAME),--name "$(NAME)") $(if $(KEEP),--keep)

# Without DIR it offers a pick of the worktrees, and without YES=1 (YES=0 counts as none) it asks
# before it destroys the stage: both on a terminal only, else it fails. YES counts only on make's
# command line, as STAGE does: one exported in the shell would destroy a stage unasked.
worktree-remove: ## Destroy a worktree's stage, remove it and its symlink, keep its branch: DIR=<path> [YES=1]
	@$(SCRIPTS) remove-worktree $(if $(DIR),--dir "$(DIR)") \
		$(if $(filter command line,$(origin YES)),$(if $(filter 1,$(YES)),--yes))

# drizzle-kit is a root devDependency: the isolated linker links a workspace's binary only in that
# workspace. The config's paths resolve against the working directory, the root.
migration: ## Generate a migration from the entities, with no database: NAME=<name>
	@test -n "$(NAME)" || { echo 'usage: make migration NAME=<name>'; exit 1; }
	bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --name $(NAME)

# drizzle-kit's dry run: the JSON status decides, the text run shows the SQL, its stdin closed so a
# rename is reported, not asked. Soft here, strict in CI: docs/knowledge/database.md › Migrations.
# Not grep -q, which closes the pipe at its match: a writer cut short fails the pipe (141).
migration-check: ## Fail when an entity changed without a migration
	@bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --explain --output json 2>/dev/null | grep '"status":"no_changes"' >/dev/null || { \
		bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --explain </dev/null; \
		echo; echo 'The entities differ from kernel/data/migrations (above). Regenerate the one init:'; \
		echo 'delete that folder and run make migration NAME=init (docs/knowledge/database.md › Migrations).'; \
		exit 1; \
	}

# The web's client, as @effect/openapi-generator's installed command writes it from the API
# contract's snapshot; --no-install stops bunx from fetching a registry package of that name instead.
API_CLIENT = cd apps/web && bunx --no-install --bun openapigen -s ../rest-api/openapi.json -n Api -f httpapi

api-snapshot: ## Rewrite the API contract's OpenAPI snapshot from its code, then the web's client from it
	bun --bun vitest run --project unit apps/rest-api/__tests__/openapi.test.ts -u
	$(API_CLIENT) > shared/api.generated.ts

api-client-check: ## Fail when the web's client differs from what the API contract's snapshot generates
	@$(API_CLIENT) | cmp -s - shared/api.generated.ts || \
		{ echo 'The web client is stale: run make api-snapshot and commit it' >&2; exit 1; }

# The scripts' CLI (scripts/CLAUDE.md), run at the root, where it reads the tree's .env.
SCRIPTS = bun scripts/main.ts

# MODE picks how the stage runs the apps (scripts/stage/start-app.command.ts): dev, the default,
# the api and the worker as processes the stack starts, the web as its Vite; local, the resources
# alone, which the apps started by hand (make api-dev, workers-dev, web-dev) read from
# .alchemy/app.env; stack, the api and the worker as Lambdas in floci, the web as its Vite.
app-start: ## Deploy the tree's stage, or STAGE=<name>, into floci and watch: [MODE=dev|local|stack]; prod and pr-<n> refused
	$(SCRIPTS) start-app $(STAGE_ARG) $(if $(MODE),--mode $(MODE))

# Without YES=1 (YES=0 counts as none) Alchemy asks a terminal to approve the plan, and fails
# without one. YES counts only on make's command line, as STAGE does: one exported in the shell
# would approve a deploy unasked.
app-deploy: ## Deploy STAGE=prod or STAGE=pr-<n> to AWS, never a tree's stage: [YES=1, the plan approved]
	$(SCRIPTS) deploy-app $(STAGE_ARG) $(if $(filter command line,$(origin YES)),$(if $(filter 1,$(YES)),--yes))

# An app started by hand, over the root .env and .alchemy/app.env, which make app-start MODE=local
# writes, under bun --watch; the web on the port past the base, /api to the api. Bun takes its
# own flags from BUN_OPTIONS: one after the script's name reaches the app, not Bun. The api's and
# the workers' inspectors listen on the base's port plus 2 and plus 3, INSPECT_PORT, as make
# app-start's processes do (AppEnvResource.buildPorts): without it, as without a PORT_BASE in
# .env, a dev script takes a free port Bun picks again on each restart, so a debugger's address
# would not hold across a save.
TREE_PORT_BASE = $(shell sed -n 's/^PORT_BASE=//p' .env 2>/dev/null)

api-dev: ## Run the api as a process by hand, on the settings make app-start MODE=local writes, its inspector on the tree's port base + 2
	cd apps/api && $(if $(TREE_PORT_BASE),INSPECT_PORT=$$(( $(TREE_PORT_BASE) + 2 )) )bun run dev

workers-dev: ## Run the workers as a process by hand, on the settings make app-start MODE=local writes, its inspector on the tree's port base + 3
	cd apps/workers && $(if $(TREE_PORT_BASE),INSPECT_PORT=$$(( $(TREE_PORT_BASE) + 3 )) )bun run dev

web-dev: ## Run the web's Vite by hand on the port past the tree's base, /api to the api's process
	cd apps/web && bun run dev

check: api-client-check lint typecheck link-check migration-check sh-lint doc-lint test ## Run every gate, the cheapest first

# Its scope and rules are .misc/lint/markdownlint-cli2.mjs; a reworded limits line stops it with 2.
doc-lint: ## Lint the Markdown outside docs/tickets: width, paths, rule filters, file limits
	@bunx markdownlint-cli2 --config .misc/lint/markdownlint-cli2.mjs

# Each image by version and by the digest of its multi-arch index, so a moved tag changes nothing.
SHELLCHECK_IMAGE = koalaman/shellcheck:v0.11.0@sha256:61862eba1fcf09a484ebcc6feea46f1782532571a34ed51fedf90dd25f925a8d
LYCHEE_IMAGE = lycheeverse/lychee:0.24.2@sha256:eaff3e0a13603c9a701accfcc84f44158bb77bf36ecfa4622b626056c3463892

sh-lint: ## Lint the git hooks and the shell scripts outside repos/ and docs/tickets/ with ShellCheck (Docker running)
	@git ls-files -z -co --exclude-standard -- '*.sh' '.husky/*' ':!:repos/' ':!:docs/tickets/' | xargs -0 \
		docker run --rm -v "$(CURDIR):/mnt" -w /mnt $(SHELLCHECK_IMAGE) --rcfile .misc/lint/shellcheckrc

LYCHEE = docker run --rm -v "$(CURDIR):/input:ro" -w /input $(LYCHEE_IMAGE) --offline --no-progress

# git lists the files, as a glob walks node_modules/ and .claude/worktrees/ before any exclude
# applies. .github/ stays out: the PR template's links are placeholders. A ticket is a record, and
# its links to a heading that has since gone stay as they were written, so its anchors go unread.
link-check: ## Check the Markdown's relative links and, outside docs/tickets/, their anchors with lychee (Docker running)
	@git ls-files -z -co --exclude-standard -- '*.md' ':!:.github/' ':!:repos/' ':!:docs/tickets/' | \
		xargs -0 $(LYCHEE) --include-fragments
	@$(LYCHEE) 'docs/tickets/**/*.md'

# /lab passes the parent of the step's first round as BASE and hands the list to the Rules
# reviewer.
BASE = HEAD

review-rules: ## List the rules that bind the diff from BASE (default HEAD), or the files of PATHS: no paths: filter, or one they match
	@bun .misc/lint/rule-filters.mjs $(if $(PATHS),--paths $(PATHS),'$(BASE)')

lint: ## Lint with bun lint, GitHub's annotations in CI, then check the format with bun fmt
	@bun lint $(if $(GITHUB_ACTIONS),-f github); status=$$?; bun fmt --check && exit $$status

# A finding of these rules has more than one fix, and the one suggested changes what the code does:
# make lint reports it and a person chooses. `x == undefined` made `===` no longer matches null,
# `x!.y` made `x?.y` hands on an undefined where it threw, `||` made `??` keeps a 0 and an empty
# text, and `x?.y` made `x.y` throws where the type is wrong.
FMT_LEAVES = eqeqeq @typescript-eslint/no-non-null-assertion \
  @typescript-eslint/no-unnecessary-condition @typescript-eslint/prefer-nullish-coalescing

fmt: ## Format with bun fmt, apply bun lint's fixes and suggestions, then format again; the findings of sort-keys and of FMT_LEAVES are fixed by hand
	bun fmt; bun lint --fix --fix-suggestions $(FMT_LEAVES:%=--rule '%: off'); status=$$?; \
		bun fmt && exit $$status

# The Effect compiler by its own path, so the gate holds on an install whose prepare did not patch
# tsc; not bun check, which ignores tsconfig plugins and so misses every Effect diagnostic.
typecheck: ## Typecheck every workspace with Effect diagnostics
	"$$(bunx effect-tsgo get-exe-path)" -b

test: test-unit test-e2e ## Run the unit and the e2e tests

test-unit: ## Run the unit tests under __tests__/ (no Docker)
	bun --bun vitest run --project unit

# The run's setup deploys the e2e stack to the tree's stage, where it stays up between runs. One
# run per tree at a time.
test-e2e: ## Run the e2e tests under __e2e__/ and apps/e2e/ on the tree's stage in floci (Docker running); prod and pr-<n> refused
	$(SCRIPTS) test-e2e $(STAGE_ARG)

outdated: ## List outdated dependencies in every workspace
	bun outdated --recursive

vendor-effect: EFFECT_TAG = effect@$(shell bun pm pkg get catalogs.effect.effect 2>/dev/null | tr -d '"')
vendor-effect: ## Pull Effect-TS/effect at the catalog pin into repos/effect (commits)
	git subtree pull --squash --prefix repos/effect https://github.com/Effect-TS/effect.git \
		$(EFFECT_TAG) -m ':wrench: chore(deps): Vendor effect at $(EFFECT_TAG)'

# The first call adds the subtree, later calls pull it.
vendor-drizzle: DRIZZLE_TAG = v$(shell bun pm pkg get catalogs.drizzle.drizzle-orm 2>/dev/null | tr -d '"')
vendor-drizzle: ## Pull drizzle-team/drizzle-orm at the catalog pin into repos/drizzle (commits)
	git subtree $(if $(wildcard repos/drizzle),pull,add) --squash --prefix repos/drizzle \
		https://github.com/drizzle-team/drizzle-orm.git $(DRIZZLE_TAG) \
		-m ':wrench: chore(deps): Vendor drizzle-orm at $(DRIZZLE_TAG)'

vendor-alchemy: ALCHEMY_TAG = v$(shell bun pm pkg get catalogs.alchemy.alchemy 2>/dev/null | tr -d '"')
vendor-alchemy: ## Pull alchemy-run/alchemy at the catalog pin into repos/alchemy (commits)
	git subtree $(if $(wildcard repos/alchemy),pull,add) --squash --prefix repos/alchemy \
		https://github.com/alchemy-run/alchemy.git $(ALCHEMY_TAG) \
		-m ':wrench: chore(deps): Vendor alchemy at $(ALCHEMY_TAG)'
