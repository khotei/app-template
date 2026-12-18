CREATE TYPE "message_author" AS ENUM('user', 'assistant');--> statement-breakpoint
CREATE TYPE "run_status" AS ENUM('queued', 'generating', 'done', 'failed');--> statement-breakpoint
CREATE TYPE "llm_usage_outcome" AS ENUM('end_turn', 'max_tokens', 'stop_sequence', 'tool_use', 'pause_turn', 'refusal', 'model_context_window_exceeded', 'timeout');--> statement-breakpoint
CREATE TYPE "credential_kind" AS ENUM('secret');--> statement-breakpoint
CREATE TABLE "chats" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"title" text,
	"context" jsonb,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "chats_id_user_id_unique" UNIQUE("id","user_id"),
	CONSTRAINT "chats_title_check" CHECK ("title" !~ '^[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]|[\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]$' and "title" <> '' and char_length("title") + char_length(regexp_replace("title", '[^\U00010000-\U0010FFFF]', '', 'g')) <= 120),
	CONSTRAINT "chats_context_check" CHECK ("context" is null or "context" @? 'strict $ ? (@.type() == "object" && @.compacted.type() == "string" && @.headMessageId like_regex "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$")')
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"chat_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"author" "message_author" NOT NULL,
	"text" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "messages_id_chat_id_unique" UNIQUE("id","chat_id"),
	CONSTRAINT "messages_text_check" CHECK ("text" ~ '[^\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]')
);
--> statement-breakpoint
CREATE TABLE "runs" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"chat_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"user_message_id" uuid NOT NULL,
	"status" "run_status" NOT NULL,
	"failure" jsonb,
	"assistant_message_id" uuid CONSTRAINT "runs_assistant_message_id_unique" UNIQUE,
	"usage" jsonb,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "runs_status_failure_check" CHECK (("status" = 'failed') = ("failure" is not null)),
	CONSTRAINT "runs_failure_check" CHECK ("failure" is null or "failure" @? 'strict $ ? (@.type() == "object" && @.cause.type() == "string")'),
	CONSTRAINT "runs_assistant_message_id_check" CHECK (("status" = 'done') = ("assistant_message_id" is not null)),
	CONSTRAINT "runs_status_usage_check" CHECK (("status" = 'done') = ("usage" is not null)),
	CONSTRAINT "runs_usage_check" CHECK ("usage" is null or "usage" @? 'strict $ ? (@.type() == "object" && @.model.type() == "string" && @.promptTokens.type() == "number" && @.promptTokens == @.promptTokens.floor() && @.promptTokens >= -9007199254740991 && @.promptTokens <= 9007199254740991 && @.outputTokens.type() == "number" && @.outputTokens == @.outputTokens.floor() && @.outputTokens >= -9007199254740991 && @.outputTokens <= 9007199254740991 && @.cacheReadTokens.type() == "number" && @.cacheReadTokens == @.cacheReadTokens.floor() && @.cacheReadTokens >= -9007199254740991 && @.cacheReadTokens <= 9007199254740991 && @.cacheWriteTokens.type() == "number" && @.cacheWriteTokens == @.cacheWriteTokens.floor() && @.cacheWriteTokens >= -9007199254740991 && @.cacheWriteTokens <= 9007199254740991)')
);
--> statement-breakpoint
CREATE TABLE "llm_prices" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"model" text NOT NULL,
	"input_nanousd" integer NOT NULL,
	"cache_write_nanousd" integer NOT NULL,
	"cache_read_nanousd" integer NOT NULL,
	"output_nanousd" integer NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "llm_prices_input_nanousd_check" CHECK ("input_nanousd" >= 0),
	CONSTRAINT "llm_prices_cache_write_nanousd_check" CHECK ("cache_write_nanousd" >= 0),
	CONSTRAINT "llm_prices_cache_read_nanousd_check" CHECK ("cache_read_nanousd" >= 0),
	CONSTRAINT "llm_prices_output_nanousd_check" CHECK ("output_nanousd" >= 0),
	CONSTRAINT "llm_prices_model_check" CHECK ("model" in ('claude-sonnet-5-5', 'claude-haiku-5-5'))
);
--> statement-breakpoint
CREATE TABLE "llm_usages" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"purpose" text NOT NULL,
	"outcome" "llm_usage_outcome" NOT NULL,
	"model" text NOT NULL,
	"input_tokens" integer NOT NULL,
	"output_tokens" integer NOT NULL,
	"cache_read_tokens" integer NOT NULL,
	"cache_write_tokens" integer NOT NULL,
	"cost_nanousd" bigint NOT NULL,
	"cost_estimated" boolean NOT NULL,
	"period_started_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "llm_usages_purpose_check" CHECK ("purpose" <> ''),
	CONSTRAINT "llm_usages_model_check" CHECK ("model" in ('claude-sonnet-5-5', 'claude-haiku-5-5')),
	CONSTRAINT "llm_usages_input_tokens_check" CHECK ("input_tokens" >= 0),
	CONSTRAINT "llm_usages_output_tokens_check" CHECK ("output_tokens" >= 0),
	CONSTRAINT "llm_usages_cache_read_tokens_check" CHECK ("cache_read_tokens" >= 0),
	CONSTRAINT "llm_usages_cache_write_tokens_check" CHECK ("cache_write_tokens" >= 0),
	CONSTRAINT "llm_usages_cost_nanousd_check" CHECK ("cost_nanousd" >= 0),
	CONSTRAINT "llm_usages_cost_estimated_check" CHECK ("cost_estimated" = ("outcome" = 'timeout'))
);
--> statement-breakpoint
CREATE TABLE "credentials" (
	"hash" text PRIMARY KEY,
	"kind" "credential_kind" NOT NULL,
	"user_id" uuid NOT NULL,
	CONSTRAINT "credentials_hash_check" CHECK ("hash" ~ '^[0-9a-f]{64}$')
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "chats_user_id_created_at_index" ON "chats" ("user_id","created_at" DESC);--> statement-breakpoint
CREATE INDEX "messages_chat_id_created_at_index" ON "messages" ("chat_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "runs_chat_id_active_index" ON "runs" ("chat_id") WHERE "status" in ('queued', 'generating');--> statement-breakpoint
CREATE INDEX "runs_chat_id_created_at_id_index" ON "runs" ("chat_id","created_at","id");--> statement-breakpoint
CREATE INDEX "runs_user_message_id_created_at_index" ON "runs" ("user_message_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "llm_prices_model_index" ON "llm_prices" ("model");--> statement-breakpoint
CREATE INDEX "llm_usages_user_id_created_at_index" ON "llm_usages" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "llm_usages_created_at_index" ON "llm_usages" ("created_at");--> statement-breakpoint
ALTER TABLE "chats" ADD CONSTRAINT "chats_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_chat_id_user_id_fk" FOREIGN KEY ("chat_id","user_id") REFERENCES "chats"("id","user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "runs" ADD CONSTRAINT "runs_chat_id_user_id_fk" FOREIGN KEY ("chat_id","user_id") REFERENCES "chats"("id","user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "runs" ADD CONSTRAINT "runs_user_message_id_chat_id_fk" FOREIGN KEY ("user_message_id","chat_id") REFERENCES "messages"("id","chat_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "runs" ADD CONSTRAINT "runs_assistant_message_id_chat_id_fk" FOREIGN KEY ("assistant_message_id","chat_id") REFERENCES "messages"("id","chat_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "llm_usages" ADD CONSTRAINT "llm_usages_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "credentials" ADD CONSTRAINT "credentials_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;