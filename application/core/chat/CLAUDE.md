# chat

- The module has one adapter to the language model, in `infra/adapters/`: every call the chat
  makes to it, a method per output that takes a whole `Prompt` of `effect/ai`; no port in
  front of it. All it is sent is built in `domain/chat-llm/`, a folder of no model: the system
  prompts, a context's messages, and each whole prompt by `ChatPromptBuilder`.
- The assistant holds one `LanguageModel` per purpose and rebuilds each request from the database:
  `effect/ai`'s `Chat`, `Model` and `ResponseIdTracker`, and `@effect/ai-anthropic`'s
  `AnthropicConfig`, are left out on purpose.
