# chat

- `ChatAssistant`, in `infra/adapters/`, is the module's one adapter to the language model: every
  call the chat makes to it, a method per output (`reply`, `summarise`, `proposeTitle`), its
  prompts the statics of `ChatAssistantPrompt` in the same file; no port in front of it.
- The assistant holds one `LanguageModel` per purpose and rebuilds each request from the database:
  `effect/ai`'s `Chat`, `Model` and `ResponseIdTracker`, and `@effect/ai-anthropic`'s
  `AnthropicConfig`, are left out on purpose.
