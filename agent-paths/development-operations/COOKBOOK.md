# Implementation recipes (adapted guidance, not upstream code)

Reference: https://github.com/anthropics/claude-cookbooks

1. Document intake: validate type and size; extract in isolated temporary storage; retain source spans; use structured output with a schema and reject invalid or unsupported fields; test scanned, empty, malformed and mixed-language files; delete temporary artifacts.
2. Retrieval: index only authorized sources, namespace by project/case, retrieve exact passages, verify citations independently and return unknown when unsupported. Legal outputs require qualified approval.
3. Media: produce structured script/shot/caption manifests; validate duration, rights, pronunciation and output paths; require editorial approval before publishing.
4. Tool calls: validate arguments and use least-privilege scopes; timeouts, idempotency, bounded retries and redacted logs; require authorization for payments, publication and external data transfer.
5. Evaluation: maintain synthetic regression fixtures, record pass/fail and token usage separately by project; compare against baseline; never claim savings without measurements.
