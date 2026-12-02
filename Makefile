# Human interface for the monorepo. Recipes stay GNU Make 3.81 compatible (the macOS default).

.DEFAULT_GOAL := help

.PHONY: help setup reset worktree worktree-remove dev check doc-lint sh-lint link-check review-rules lint fmt \
  typecheck test test-unit test-e2e outdated vendor-effect vendor-drizzle vendor-alchemy \
  migration migration-check api-snapshot api-client-check

DRIZZLE_CONFIG = kernel/data/drizzle.config.ts

# The tree's stage, `<app name>_<tree name>`, which make setup (the main tree's, `main`) and
# make worktree write into .env; every stack of the tree deploys to it, each under its own name.
# reset and test-e2e pass it from here, and without it Alchemy names the stage; dev's `run` reads
# it from .env itself and fails without it.
APP_NAME = app-template
STAGE := $(shell sed -n 's/^STAGE="\{0,1\}\([^"]*\)"\{0,1\}$$/\1/p' .env 2>/dev/null)
STAGE_FLAG = $(if $(STAGE),--stage $(STAGE))

help: ## List all targets
	@echo 'App Template: make <target>'
	@grep -E '^[a-zA-Z0-9_-]+:.*## ' $(MAKEFILE_LIST) \
		| awk 'BEGIN { FS = ":.*## " } { printf "  %-16s %s\n", $$1, $$2 }'

# Claude Code fetches a plugin from an outside source only when user settings enable it, so setup
# installs mattpocock-skills, whose skills /lab calls; a machine without claude skips it.
setup: ## Install dependencies and the Claude Code plugins, create .env from .env.example if missing
	bun install
	@if command -v claude >/dev/null; then \
		claude plugin install mattpocock-skills@claude-plugins-official --scope project; fi
	@test -f .env || (cp .env.example .env && echo "created .env from .env.example")
	@[ "$$(git rev-parse --git-dir)" != "$$(git rev-parse --git-common-dir)" ] || \
		grep -q '^STAGE=' .env || \
		{ echo 'STAGE="$(APP_NAME)_main"' >> .env && echo 'wrote STAGE="$(APP_NAME)_main" into .env'; }

# floci, which every tree shares, stays: a destroy of its container wipes every tree's stage.
# Each stack of the tree's stage goes through the file that declares it.
reset: ## Destroy the tree's stage: its dev and e2e stacks
	$(ALCHEMY) destroy -c deployment/alchemy.run.ts $(STAGE_FLAG) --yes
	$(ALCHEMY) destroy -c deployment/alchemy.e2e.ts $(STAGE_FLAG) --yes

# Run inside the new worktree; what its .env holds: docs/knowledge/tooling.md › Worktrees.
worktree: ## Name a worktree, install it, write its .env: NAME=<name> [KEEP=1, the branch stays]
	@sh .claude/skills/lab/worktree.sh "$$NAME" "$$KEEP" "$(APP_NAME)"

# Run from the main tree; it asks before it destroys the worktree's stage.
worktree-remove: ## Destroy a worktree's stage, remove it and its symlink, keep its branch: DIR=<path>
	@sh .claude/skills/lab/worktree-remove.sh "$(DIR)"

# drizzle-kit is a root devDependency: the isolated linker links a workspace's binary only in that
# workspace. The config's paths resolve against the working directory, the root.
migration: ## Generate a migration from the entities, with no database: NAME=<name>
	@test -n "$(NAME)" || { echo 'usage: make migration NAME=<name>'; exit 1; }
	bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --name $(NAME)

# drizzle-kit's dry run: the JSON status decides, the text run shows the SQL, its stdin closed so a
# rename is reported, not asked. Soft here, strict in CI: docs/knowledge/database.md › Migrations.
migration-check: ## Fail when an entity changed without a migration
	@bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --explain --output json 2>/dev/null | grep -q '"status":"no_changes"' || { \
		bunx drizzle-kit generate --config $(DRIZZLE_CONFIG) --explain </dev/null; \
		echo; echo 'The entities differ from kernel/data/migrations (above). Regenerate the one init:'; \
		echo 'delete that folder and run make migration NAME=init (docs/knowledge/database.md › Migrations).'; \
		exit 1; \
	}

# The web's client, as @effect/openapi-generator's installed command writes it from the api's
# snapshot; --no-install stops bunx from fetching a registry package of that name instead.
API_CLIENT = cd apps/web && bunx --no-install --bun openapigen -s ../api/openapi.json -n Api -f httpapi

api-snapshot: ## Rewrite the api's OpenAPI snapshot from its code, then the web's client from it
	bun --bun vitest run --project unit apps/api/__tests__/openapi.test.ts -u
	$(API_CLIENT) > shared/api.generated.ts

api-client-check: ## Fail when the web's client differs from what the api's snapshot generates
	@$(API_CLIENT) | cmp -s - shared/api.generated.ts || \
		{ echo 'The web client is stale: run make api-snapshot and commit it' >&2; exit 1; }

# The stacks' CLI, run at the root: the state of every stage lands in .alchemy/ here, where the
# e2e run's setup keeps its own; it loads the root .env itself; and `alchemy dev` reloads on a save
# of any file the stack imports under it, apps/ included.
ALCHEMY = bun --bun deployment/node_modules/.bin/alchemy

# The scripts' CLI (scripts/CLAUDE.md), run at the root, where it reads the tree's .env.
SCRIPTS = bun scripts/main.ts

# `run` reads the tree's stage from .env itself; a STAGE given on make's command line wins.
dev: ## Run the tree's stage, or STAGE=<name>: a tree's deploys into floci and watches; prod and pr-<n> deploy to AWS
	$(SCRIPTS) run $(if $(filter command line,$(origin STAGE)),-s $(STAGE))

check: api-client-check typecheck link-check migration-check sh-lint doc-lint lint test ## Run every gate, the cheapest first

# Its scope and rules are .misc/lint/markdownlint-cli2.mjs; a reworded limits line stops it with 2.
doc-lint: ## Lint the Markdown outside docs/tickets: width, paths, rule filters, file limits
	@bunx markdownlint-cli2 --config .misc/lint/markdownlint-cli2.mjs

# Each image by version and by the digest of its multi-arch index, so a moved tag changes nothing.
SHELLCHECK_IMAGE = koalaman/shellcheck:v0.11.0@sha256:61862eba1fcf09a484ebcc6feea46f1782532571a34ed51fedf90dd25f925a8d
LYCHEE_IMAGE = lycheeverse/lychee:0.24.2@sha256:eaff3e0a13603c9a701accfcc84f44158bb77bf36ecfa4622b626056c3463892

sh-lint: ## Lint the shell scripts outside repos/ and docs/tickets/ with ShellCheck (Docker running)
	@git ls-files -z -co --exclude-standard -- '*.sh' ':!:repos/' ':!:docs/tickets/' | xargs -0 -r \
		docker run --rm -v "$(CURDIR):/mnt" -w /mnt $(SHELLCHECK_IMAGE) --rcfile .misc/lint/shellcheckrc

link-check: ## Check the relative links of README.md, docs/ and .claude/ with lychee (Docker running)
	@docker run --rm -v "$(CURDIR):/input:ro" -w /input $(LYCHEE_IMAGE) --offline --no-progress \
		--exclude-path '^\.claude/worktrees/' README.md 'docs/**/*.md' '.claude/**/*.md'

# /lab passes the parent of the step's first round as BASE and hands the list to the Rules
# reviewer.
BASE = HEAD

review-rules: ## List the rules that bind the diff from BASE (default HEAD): no paths: filter, or one it matches
	@bun .misc/lint/rule-filters.mjs '$(BASE)'

# A plugin that errors on a file is skipped there with a notice, `  i <plugin> errored: <reason>`,
# and Biome still exits 0: that line stops the lint with 2. The pattern is anchored, as the output
# also quotes source lines. CI runs `make lint BIOME=ci`.
BIOME = check

lint: ## Lint and format-check with Biome and its plugins, failing on a plugin that errored
	@out=$$(bunx biome $(BIOME) --colors=off --error-on-warnings 2>&1); status=$$?; \
	printf '%s\n' "$$out"; \
	if printf '%s\n' "$$out" | grep -qE '^  i [^ ]+ errored: '; then \
		echo 'lint: a Biome plugin errored and checked nothing in that file: fix the plugin.' >&2; \
		exit 2; \
	fi; \
	exit $$status

fmt: ## Apply Biome formatting and safe fixes
	bunx biome check --write

# The Effect compiler by its own path, so the gate holds on an install whose prepare did not patch
# tsc; not bun check, which ignores tsconfig plugins and so misses every Effect diagnostic.
typecheck: ## Typecheck every workspace with Effect diagnostics
	"$$(bunx effect-tsgo get-exe-path)" -b

test: test-unit test-e2e ## Run the unit and the e2e tests

test-unit: ## Run the unit tests under __tests__/ (no Docker)
	bun --bun vitest run --project unit

# The run's setup deploys the e2e stack to the tree's stage, where it stays up between runs; the
# repair, as in dev, recreates what a floci restart lost. One run per tree at a time.
test-e2e: ## Run the e2e tests under __e2e__/ and apps/e2e/ on the tree's stage in floci (Docker running)
	$(ALCHEMY) drift --repair -c deployment/alchemy.e2e.ts $(STAGE_FLAG)
	$(if $(STAGE),STAGE=$(STAGE)) bun --bun vitest run --project e2e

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
