# chat

- The module has one adapter to the language model, in `infra/adapters/`: every call the chat
  makes to it, a method per output that takes a whole `Prompt` of `effect/ai`; no port in
  front of it. Every prompt is assembled by `ChatPromptBuilder` in `domain/chat/`, a reply's over
  the messages `domain/chat-context/` gives.
- The assistant holds one `LanguageModel` per purpose and rebuilds each request from the database:
  `effect/ai`'s `Chat`, `Model` and `ResponseIdTracker`, and `@effect/ai-anthropic`'s
  `AnthropicConfig`, are left out on purpose.
