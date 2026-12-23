# Subnet Router

Measured routing across live Bittensor subnets. Describe a task, and Subnet
Router probes three subnet endpoints in parallel, scores each one on intent
fit, live health, measured latency, and learned wins from real runs, then
selects one subnet and shows the evidence behind the decision: score
breakdown, winning margin, fallback order, and a fallback proof (who takes
over if the winner fails, computed from the same run's probe results).

Built for the Bittensor Global Hackathon 2026, Track 2: Developer Tools and
Infrastructure.

![Subnet Router dashboard](screenshots/v5-typography-full.png)

## Why measured routing

A list of subnet adapters tells you what exists. It does not tell you which
subnet should take your task right now, whether it is healthy, how fast it
answered, what it costs, or what happens when it fails. Subnet Router answers
those questions with measurements from the current run, not static claims:

- Every probe is timed and timestamped, with its HTTP status shown.
- The score breakdown is printed per subnet (fit, health, speed, learned).
- The winning margin over the runner-up is stated, so a close call looks
  like a close call.
- The fallback proof removes the winner from the same probe results and
  names the subnet that would take over, at what score.
- An unhealthy subnet is never selected while a healthy one exists.
- History and a leaderboard accumulate from real runs in the session, and
  past wins feed a small learned component of the score.

## Subnets probed (free, no-auth public surfaces)

| Subnet | Surface | Evidence used |
| --- | --- | --- |
| SN64 Chutes | `https://llm.chutes.ai/v1/models` | Live model catalog with per-token prices |
| SN4 Targon | `https://stats.targon.com/api/miners` | Active miners and GPU card capacity |
| SN13 Data Universe | `dynamic_desirability/default.json` (macrocosm-os/data-universe) | Live social data demand labels and weights |

## Scoring (out of 100)

- Intent fit: 55 points when the task matches the subnet's role, else 18.
  Classification is keyword based and its matched tags are returned in the
  API response, so the classification itself is auditable.
- Live health: 25 points when the endpoint answers HTTP 200.
- Measured speed: up to 15 points, decaying with the probe latency of this
  run.
- Learned wins: up to 5 points from successful selections earlier in the
  session.

## Honest scope

Paid inference execution on Chutes and Targon requires an API key and
per-token billing. This prototype does not call it, and the UI says so on
every run. It routes on live public subnet evidence at $0.00, with no key,
card, or capital. Execution adapters belong behind the same scoring layer
once a free or approved key exists; the routing decision, evidence, and
fallback logic do not change when they are added.

## Run it

Requires Node.js 18 or newer (uses the built-in `fetch`). No dependencies,
nothing to install.

```bash
node server.mjs
# open http://127.0.0.1:8791
```

Port can be changed with `PORT=9000 node server.mjs`.

## Test it

```bash
node test.mjs
# 10/10 tests passed
```

Tests cover classification, scoring, unhealthy-probe handling, and the
fallback decision (winner selection, margin, unhealthy top scorer skipped,
all-probes-down behaviour). The decision layer is pure functions in
`router.mjs`, so it is fully testable offline.

## Architecture

- `router.mjs`: adapters, intent classifier, evidence summaries, scoring,
  and the `decide()` fallback logic. No network calls.
- `server.mjs`: zero-dependency HTTP server. `POST /api/route` probes all
  three endpoints in parallel, ranks them, records history, and returns the
  full evidence payload as JSON.
- `public/index.html`: single-page dashboard. Task input with presets,
  selected subnet with reason, margin and fallback proof, per-subnet score
  cards, leaderboard, and run history.

## Roadmap

1. Execution adapters behind the same scoring (Chutes inference first) once
   a key is approved, with real per-request cost in the score.
2. More subnets, added only where a measurable public surface exists.
3. Persistent routing history so learned wins survive restarts, plus a
   public routing-quality report (win rates, latency percentiles, fallback
   frequency).
4. A small SDK and API so other Bittensor apps can ask "which subnet, and
   why" in one call.

## Licence

MIT. See `LICENSE`.
