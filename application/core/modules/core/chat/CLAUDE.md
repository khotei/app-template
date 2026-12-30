# chat

- The module has one adapter to the language model, in `infra/adapters/`: every call the chat
  makes to it, a method per output that takes a whole `Prompt` of `effect/ai`; no port in
  front of it. All it is sent is built in `domain/core/chat/chat-llm/`, a folder of no model: the system
  prompts, a context's messages, each whole prompt by `ChatPromptBuilder`, and what a compaction
  summarises and keeps by `ChatCompactionBuilder`.
- The assistant holds one `LanguageModel` per purpose and rebuilds each request from the database:
  `effect/ai`'s `Chat`, `Model` and `ResponseIdTracker`, and `@effect/ai-anthropic`'s
  `AnthropicConfig`, are left out on purpose.
