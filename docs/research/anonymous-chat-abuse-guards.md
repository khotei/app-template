# Anonymous chat: abuse and cost guards

**What products that give free chat to users nobody knows do against abuse and cost blow-up,
and how in-flight replies are limited exactly; researched 2026-12-16 for roadmap entry 33
(`security-hardening`), not built in `spend-limits`.** It was asked after a run against the
local stand (2026-12-16, `USER_ACTIVE_RUNS_LIMIT=10`): 20 asks sent at once by one user all got
202 and left 20 Runs `queued`, and `POST /identity` gave a new user with a fresh limit. Each
claim below is marked documented or inferred, with its source.

**Answer:** No one keys anonymous free chat on the cookie alone. The products I could check pair a
weak per-browser or per-IP cap with bot checks before the chat. These include Turnstile, a silent
JavaScript challenge, and sign-in walls that depend on location or network. Limits are cost-weighted
or cut the model and features. In-flight replies are made exact with an atomic check-and-acquire
plus a lease with an expiry. For a small AWS app, the cheapest fixes are a one-statement admission
in Postgres, a global budget, and AWS WAF rate and Challenge rules on `POST /identity`.

## 1. Anonymous free chat: what products do

- **ChatGPT logged out (documented):** "you can only have one conversation at a time". Also: "Access
  may vary by location or network… some users may be required to sign in before they can send a
  message". https://help.openai.com/en/articles/9125172-how-can-i-use-chatgpt-without-an-account
  - The help page gives no message count or model. Sign-in when the network looks risky is a gate
    (inferred).
- **ChatGPT bot defence (third-party reverse engineering, not confirmed by OpenAI or Cloudflare):**
  a "Sentinel" bundle sends a token in the `OpenAI-Sentinel-Turnstile-Token` header. It has three
  parts:
  - Cloudflare Turnstile, which fingerprints the browser and the app's React state;
  - behavioural signals;
  - SHA-256 proof-of-work over fingerprint fields.
  Source: https://gigazine.net/gsc_news/en/20260502-chatgpt-cloudflare/
- **Duck.ai (documented):** a daily limit that resets at midnight UTC. It is weighted by model cost
  ("Lower cost models use your limits more efficiently"). It is applied while staying "completely
  anonymous", and the method is kept secret against misuse.
  https://duckduckgo.com/duckduckgo-help-pages/duckai/usage-limits
- **Gemini signed out (documented):** depends on location and device; no history and no "advanced
  capabilities". https://support.google.com/gemini/answer/13275745
  - Default model only (press, inferred): https://9to5google.com/2025/03/18/gemini-no-sign-in/
- **Microsoft Copilot (documented):** sign-in gives "longer conversations", so guests get shorter
  ones. https://support.microsoft.com/topic/cfff4791-694a-4d90-9c9c-1eb3fb28e842
  - The only turn counts (5 for guests, 20 signed in) come from 2023 Bing press, so treat them as
    stale.
- **HuggingChat (documented in code):** the open-source chat-ui has these settings:
  - `MESSAGES_BEFORE_LOGIN` (the old template used 5);
  - `USAGE_LIMITS.messagesPerMinute` and a conversation cap that returns 429.
  Source: https://huggingface.co/spaces/mishig/chat-ui/blob/main/src/lib/server/usageLimits.ts
  - Per-IP limits that vary with load are a community report only:
    https://huggingface.co/spaces/huggingchat/chat-ui/discussions/382
- **Vercel's guide (documented):** limit at the edge by IP or JA4 (a TLS client fingerprint). Use
  the SDK to limit by user ID. Actions are 429, 403 or Challenge. Counters are per region, so the
  sum across regions can go over the limit.
  https://vercel.com/kb/guide/securing-ai-app-rate-limiting
- **Privacy Pass / Private Access Tokens (documented):** a token proves a client passed a check
  without identifying it. Rate limiting by anonymous credentials is "still in development".
  https://developers.cloudflare.com/privacy-pass/ and
  https://blog.cloudflare.com/eliminating-captchas-on-iphones-and-macs-using-new-standard
- **Global circuit breaker (documented, Cloudflare AI Gateway):** spend rules apply gateway-wide or
  per `user_id`. When over budget they return 429 or fall back to a cheaper model. They are
  "eventually consistent", so a burst of concurrent requests "can briefly exceed the limit".
  https://developers.cloudflare.com/ai-gateway/features/spend-limits/
  - None of the consumer products above documents a service-wide budget or kill switch.

## 2. Concurrency: limiting in-flight replies

- **LiteLLM (documented):** `max_parallel_requests` means "requests in flight at once".
  https://docs.litellm.ai/docs/proxy/rate_limits
  - It is enforced only on keys. Users, organizations, projects, customers and tags "accept the
    field but never enforce it".
  - With Redis, every request increments the counter before it is admitted. Without Redis, each
    worker counts alone.
  - `fail_closed_rate_limit_enforcement: true` returns 503 when Redis is down.
- **LiteLLM v3 limiter (secondary summary):** a Redis script does check-and-acquire atomically, and
  sorted sets prune leaked entries.
  https://deepwiki.com/BerriAI/litellm/3.4-rate-limiting-and-throttling
- **Cloudflare AI Gateway rate limiting (documented):** fixed or sliding window per gateway. It has
  no concurrency limit. https://developers.cloudflare.com/ai-gateway/features/rate-limiting
- **Redis semaphore with expiry (documented):** a sorted set scored by acquire time. Expired holders
  are dropped with `ZREMRANGEBYSCORE`, so a crashed client's slot frees itself. Clock skew is the
  known weakness, which is why some versions use Redis `TIME`.
  https://redis.io/ebook/part-2-core-concepts/chapter-6-application-components-in-redis/6-3-counting-semaphores/6-3-2-fair-semaphores
- **Postgres equivalent (inferred, no source fetched):** one statement does the check and the write,
  so parallel requests cannot all pass the check. Admit while the count of live lease rows
  (`expires_at > now()`) is under N.
  ```sql
  INSERT … SELECT … WHERE (SELECT count(*) … FOR UPDATE) < N
  ```
  Alternatives are `pg_advisory_xact_lock(user)` around the read and the write, or a single counter
  row updated with `UPDATE … WHERE active < N RETURNING`.

## 3. Small AWS app: cheapest effective measures, in order

1. **Atomic admission in Postgres, with a lease that expires** (inferred design; pattern from the
   Redis and LiteLLM sources above).
   - Stops: (b), parallel requests all passing the check.
   - Cost: code only, no new service.
2. **Service-wide daily USD budget, checked before each reply** (pattern documented by Cloudflare AI
   Gateway).
   - Stops: total spend, including spend from minted identities.
   - Limit: the overshoot can be as large as the cost of all replies in flight.
3. **AWS WAF rate-based rule on `POST /identity`, keyed by IP** (documented).
   https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based-high-level-settings.html
   - Settings: minimum limit 10, window of 60, 120, 300 or 600 s. AWS applies it "near the limit…
     does not guarantee an exact limit match".
   - Stops: (a), a fresh identity for every request from one IP.
4. **WAF Challenge action on `/identity`, CAPTCHA only on escalation** (documented).
   https://docs.aws.amazon.com/waf/latest/developerguide/waf-captcha-and-challenge.html
   - Challenge is a silent browser check and needs HTTPS and a browser.
   - Stops: scripted identity minting from many IPs.
   - **Cognito unauthenticated identities are no defence:** "Your identity pool ID isn't
     confidential information", so anyone can mint guest credentials. AWS recommends leaving guest
     access off.
     https://docs.aws.amazon.com/cognito/latest/developerguide/identity-pools-security-best-practices.html
5. **Bot Control common** (documented). Optional, for known bot signatures.

**WAF pricing (documented):** https://aws.amazon.com/waf/pricing/

| Item | Through 31 Jan 2027 | From 1 Feb 2027 |
|---|---|---|
| Web ACL | $5/month | removed |
| Rule | $1/month | removed |
| Requests | $0.60/M | $0.60/M |
| CAPTCHA | $0.40 per 1,000 attempts | included |
| Challenge | $0.40/M responses | included |
| Bot Control common | $10/month + $1/M after the first 10M | included |
| Protected resource | – | $0.01/hour (about $7.30/month) |

From 1 Feb 2027 rate-based rules are also included.

| Measure | Stops | Cost | Source |
|---|---|---|---|
| Atomic admission + lease (Postgres) | parallel bypass (b) | code only | inferred; redis.io, LiteLLM docs |
| Global daily USD budget | total blow-up | code; overshoot = in-flight replies | Cloudflare spend-limits docs |
| WAF rate rule on `/identity` | identity minting from one IP (a) | ~$6/month + $0.60/M now, ~$7.30/month from Feb 2027 | AWS WAF docs and pricing |
| WAF Challenge on `/identity` | scripted minting | $0.40/M now, included from Feb 2027 | AWS WAF docs and pricing |
| Bot Control common | known bots | $10/month now, included from Feb 2027 | AWS WAF pricing |

**Unverified:**
- Perplexity's signed-out caps: only blog figures, which disagree.
- Character.ai, Poe and Le Chat: I did not reach their help pages.
- Whether ChatGPT keys limits on IP, device or cookie.
- Copilot's current guest turn count.
- Whether LiteLLM v3 is the default limiter.
- The Postgres admission pattern: a design, not tested here.
