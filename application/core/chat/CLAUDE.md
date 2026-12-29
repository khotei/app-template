# chat

- The module has one adapter to the language model, in `infra/adapters/`: every call the chat
  makes to it, a method per output, its prompts the statics of a class in the same file; no port
  in front of it.
- The assistant holds one `LanguageModel` per purpose and rebuilds each request from the database:
  `effect/ai`'s `Chat`, `Model` and `ResponseIdTracker`, and `@effect/ai-anthropic`'s
  `AnthropicConfig`, are left out on purpose.
