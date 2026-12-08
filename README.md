# Fragile Republic

A single-file political survival game about domestic power, coups, multi-faction civil wars, democratization, and foreign proxy interference. Hold the fictional Republic of Valdoria together through the first hundred days: **20 turns, six indicators, three policies per crisis**.

## Play

Open `index.html` in a modern browser. No dependencies, build step, external fonts, or backend are required. For a local web preview:

```sh
python -m http.server 3000 --bind 0.0.0.0
```

Then open `http://localhost:3000`. The game starts offline and saves progress in this browser when local storage is available. **New Republic** resets the campaign. The **Field Manual** explains the rules.

## AI game master

1. Open **Settings** and choose Groq, OpenAI, Custom OpenAI-compatible, Google Gemini, or Anthropic.
2. Paste your own API key. Confirm the API endpoint and a model ID available to your account. Defaults are suggestions, not guarantees of model availability.
3. Confirm you trust that endpoint with the key and fictional game state.
4. Select **Replace the current unplayed briefing** to generate an AI crisis immediately, or leave it unchecked to start AI generation after your next decision.
5. Save the channel. Each new turn sends all six indicators, current regime, collapse thresholds, and the last five decisions and their applied effects.

### API adapters

| Provider | Request format | Default base URL |
| --- | --- | --- |
| Groq | OpenAI-compatible chat completions | `https://api.groq.com/openai/v1` |
| OpenAI | Chat completions | `https://api.openai.com/v1` |
| Custom | OpenAI-compatible chat completions | Your own HTTPS endpoint |
| Gemini | Native `generateContent` | `https://generativelanguage.googleapis.com/v1beta` |
| Anthropic | Native Messages | `https://api.anthropic.com/v1` |

Full `/chat/completions`, `/messages`, and `:generateContent` URLs are also accepted. Gemini and Anthropic use their native authentication and message formats, rather than assuming their APIs are OpenAI-compatible. Compatible models must accept JSON-object response mode. Gemini uses JSON MIME type and a response JSON schema; Anthropic receives the schema in its system prompt. **Every provider's output is strictly validated locally before it becomes playable.**

AI output must be a single JSON object containing `title`, `category`, `context`, two `cabinet` objections, and exactly three `choices`. Each choice includes `title`, `description`, `consequence`, and an `effects` object with all six integer keys:

```json
{"military":5,"oligarchs":-8,"security":-3,"unrest":-10,"democracy":12,"proxy":-2}
```

Each delta must be between -25 and +25 and each choice must change at least two indicators. The engine previews capped effects and collapse warnings. It applies the selected policy exactly once, records the actual changes, then checks thresholds. Models cannot directly overwrite the state or bypass these rules. Model-authored text is escaped before rendering.

### Failure and privacy behaviour

- **No key:** the state-aware offline game master supplies crises, cabinet objections, and policy effects without network access.
- **Invalid JSON, API errors, quota exhaustion, timeout, or CORS failure:** a visible notice explains the issue and supplies a playable offline crisis. No choice is made automatically.
- **Slow request:** cancel to an offline crisis at any time. Automatic timeout is 45 seconds. Stale responses cannot overwrite a newer game or briefing.
- **Reload:** the unplayed crisis and campaign restore; no extra API request is made. Provider configuration and key reset to offline. Re-enter the key to generate future AI crises.
- **Keys remain in memory only:** no local/session storage, URLs, game saves, logs, or repository files. Requests send the key only in the selected endpoint's authentication header. The endpoint must be trusted; requests do not follow redirects.
- **Browser-only limitation:** some APIs do not allow direct browser access. Anthropic's adapter explicitly sets its direct-browser-access header. Browser support still depends on provider policy and your account. A static file cannot bypass CORS. Use a trusted, CORS-enabled compatible gateway if needed.
- Use a restricted, low-limit key on a trusted device. Browser keys remain visible to the browser and its extensions. **For public deployment, use a server-side authentication proxy instead of shared or production keys in a client.** Request charges and quotas are your provider's responsibility.

## Political rules

All indicators are clamped to 0–100. Higher Military Loyalty, Oligarchs, and Security Services represent stronger backing for the regime. Higher Public Unrest and Foreign Proxy Interference are dangerous. A higher Democracy Index represents genuine institutional accountability, which can conflict with personal political survival.

- **Military coup:** Military Loyalty ≤ 15.
- **Multi-faction civil war:** Public Unrest ≥ 85 **and** at least one of Military Loyalty ≤ 40, Security Services ≤ 35, or Foreign Proxy Interference ≥ 70. This takes precedence over a coup. The ending describes capital loyalists, military dissidents, a provincial popular front, and patron-backed militias; high interference makes it a proxy war. Civil war is a campaign-ending outcome, not a separate tactical war simulator.
- **Democratic transition:** Democracy Index ≥ 75, Military Loyalty ≥ 40, Security Services ≥ 35, Public Unrest < 60, and Foreign Proxy Interference < 70. This status can be lost before turn 20.
- **Final report:** survive turn 20 for either a consolidated democratic transition or a regime-survival ending.

Oligarch backing shapes state-aware crises, capital flight, and elite bargains; it has no independent instant-loss threshold. Offline crises prioritise immediate risks, avoid the last two crises when alternatives exist, and include strikes, military conspiracies, capital flight, detention scandals, elections, land conflict, constitutional reform, and proxy arms networks.

## Tests

No test dependencies are required (Node.js 18+):

```sh
node --test tests/game.test.cjs
```

The suite checks the offline campaign, exact/capped effects, collapse boundaries and precedence, all endings, strict model-output validation, all provider request/response adapters, mocked successful AI turns, network/HTTP/JSON fallback, cancellation and stale-response guards, HTML escaping, save/reload, and key non-persistence.

Desktop and mobile browser checks were also run with mocked AI responses. Live paid provider requests are not part of the test suite and require your own account and key.
