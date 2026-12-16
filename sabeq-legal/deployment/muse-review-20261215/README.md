# Direct Muse review routing — 15 December 2026

The recorded existing review attempt returned configuration. The public reviewer required OpenRouter even though text-providers.ts contains a direct Meta adapter. This repair selects that existing adapter when MODEL_API_KEY or META_API_KEY is configured. Otherwise existing OpenRouter behavior stays unchanged. It does not add keys, turn an invalid response into success, or use a fallback after review failure.

The exact original input, candidate and bound sources remain in the review payload; the existing parsing and independent legal/human approval gates remain required.

Six synthetic routing tests pass. This verifies selection, absence of credential logging, preservation of the payload and no provider change after failure. It does not verify endpoint/model availability, provider billing, legal content or latency.

Live configuration: the environment read did not expose a direct Meta key name. A secret could be managed elsewhere; absence here alone is not proof of no account credit. Existing managed Meta settings in this public source support OpenRouter/Llama, not direct Muse credential entry.

Deployment requires porting the reviewer change to the current hosted source and a correctly configured direct Meta key through the normal secure server settings. Source checkout in this session remains blocked by TLS verification; do not bypass it. No API keys or actual case content in this PR. No further live review was attempted after the configuration failure.
