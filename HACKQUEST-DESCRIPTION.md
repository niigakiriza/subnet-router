# HackQuest project description draft: Subnet Router

Paste-ready draft for the HackQuest project page. Written 17 Dec 2026.
Project name stays "Subnet Router". Track 2: Developer Tools and
Infrastructure. Nothing here has been submitted.

---

## Short description (one or two lines, for summary fields)

Subnet Router picks the right Bittensor subnet for a task using live
measurements, not claims. It probes SN64 Chutes, SN4 Targon, and SN13 Data
Universe in parallel, scores fit, health, latency, and learned wins, and
shows the evidence, the winning margin, and who takes over if the winner
fails.

## Full description

### The problem

Bittensor has dozens of subnets, each good at something different: LLM
inference, confidential GPU compute, social data, and more. A developer who
wants to use the network faces a routing problem before they write a single
line of integration code. Which subnet fits this task? Is it healthy right
now? How fast does it answer? What does it cost? And if it goes down
mid-request, where does the task go next?

Most tools answer the first question with a static list of adapters and
leave the rest unanswered. A list tells you what exists. It does not tell
you what should take your task right now, and it gives you no evidence to
trust the choice.

### The solution

Subnet Router is a measured routing layer for Bittensor. You describe a task
in plain language. The router then:

1. Classifies the task intent (LLM inference, GPU compute, or social data),
   and returns the matched keywords so the classification is auditable.
2. Probes three live subnet endpoints in parallel: the SN64 Chutes model
   catalog with live per-token prices, SN4 Targon miner and GPU capacity,
   and SN13 Data Universe demand labels.
3. Scores every subnet out of 100 on intent fit (55), live health (25),
   measured probe latency (up to 15), and learned wins from earlier real
   runs in the session (up to 5).
4. Selects one subnet and explains the decision in one sentence, with the
   full score breakdown per subnet.
5. States the winning margin over the runner-up, the fallback order, and a
   fallback proof: if the winner failed right now, which healthy subnet
   takes over and at what score, computed from the same run's probe results
   with no extra network call.
6. Records the run in a history and leaderboard built only from real runs,
   so routing quality is visible over time, not asserted.

Every number on screen comes from the current run: HTTP status, latency in
milliseconds, probe timestamp, live model counts and prices, miner and GPU
counts, data-demand weights. An unhealthy subnet is never selected while a
healthy one exists, whatever its fit score.

### How it is different

Other routers compete on how many subnet adapters they list. Subnet Router
competes on routing quality you can check:

- Measured, not claimed: health and speed points come from a probe made
  seconds ago, timestamped on the card.
- Cost evidence: Chutes model prices are shown from the live catalog, so a
  routing decision can weigh price, not just availability.
- Fallback proof, not fallback promises: the takeover subnet and its score
  are computed and displayed on every run, and the decision logic is unit
  tested, including the all-subnets-down case.
- Learned routing: past successful selections feed the score, and the
  leaderboard shows win rates and average latency from real runs.
- Honest scope: the dashboard labels exactly what it does and does not do,
  on every run.

### Honest limitations

Paid inference execution on Chutes and Targon requires an API key and
per-token billing. This prototype does not call it. It routes on live
public subnet evidence at $0.00, with no key, card, or capital, and says so
in the UI. The intent classifier is keyword based, which is transparent and
testable but simpler than a model-based classifier. History is kept in
memory for the session. These are deliberate prototype choices: the routing
decision, evidence, and fallback logic are the product, and they do not
change when execution adapters and persistence are added behind them.

### Tech stack

Node.js with zero dependencies. The routing core (adapters, classifier,
scoring, fallback decision) is pure functions with a 10-test offline suite.
A small HTTP server probes the subnet endpoints in parallel and returns the
full evidence payload as JSON from `POST /api/route`. The dashboard is a
single HTML page: task input with presets, selected subnet with reason,
margin and fallback proof, per-subnet score cards, leaderboard, and history.

### Roadmap

1. Execution adapters behind the same scoring, Chutes inference first, once
   a key is approved, with real per-request cost inside the score.
2. More subnets, added only where a measurable public surface exists, so
   every adapter carries evidence instead of a logo.
3. Persistent routing history and a public routing-quality report: win
   rates, latency percentiles, fallback frequency per subnet.
4. A small SDK and hosted API so any Bittensor app can ask "which subnet,
   and why" in one call.

### Why it matters for Bittensor

Every new subnet makes the network more capable and the routing problem
harder. Developers will not hand-pick subnets per task forever. A routing
layer that measures health, latency, and cost in real time, proves its
fallback, and learns from outcomes is infrastructure the whole network can
build on, and it rewards subnets that are actually fast and reliable, not
just well described.
