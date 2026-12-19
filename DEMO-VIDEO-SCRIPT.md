# Demo video script and storyboard: Subnet Router

Format: screen recording with voiceover, no face on camera, same style as the
Long Tail and QNX demos. Target length 2 minutes 30 seconds. Record at
1920x1080, browser zoom 100 percent, dashboard already open at
http://127.0.0.1:8791 with one warm-up run done so the leaderboard is not
empty. Narration in English. Numbers spoken must match what is on screen in
the take that is used; if a probe is slow, say the real number, that is the
point of the product.

Before recording: start the server (`node server.mjs`), open the dashboard,
run each preset once, then reload the page. Keep the terminal ready in a
second window for Scene 6.

---

## Scene 1: The problem (0:00 to 0:20)

On screen: dashboard at rest, title and task box visible. Slow zoom or
cursor resting on the title. No clicking yet.

Narration: "Bittensor has a subnet for almost everything: language models,
GPU compute, social data. But which subnet should take your task right now?
Is it healthy? How fast is it? What happens if it fails? Subnet Router
answers with measurements, not claims."

## Scene 2: First route, LLM task (0:20 to 0:55)

On screen: click the "LLM model" preset. Let the probe finish. Move the
cursor to the Selected panel, then across the three score cards. Pause on
the Chutes card so the live model list and prices are readable.

Narration: "I describe a task: find a fast, cheap LLM model for summarizing
research. The router probes three live subnets in parallel: Chutes on SN64,
Targon on SN4, and Data Universe on SN13. Each one is scored on intent fit,
live health, measured latency, and wins from earlier runs. Chutes wins, and
the card shows why: the live model catalog, with real per-token prices,
probed seconds ago."

Note: if a different subnet wins in the take, narrate the actual winner and
its score. Do not force the script over the screen.

## Scene 3: Margin and fallback proof (0:55 to 1:25)

On screen: cursor on the winning margin line, then the fallback proof line.
Hold still for three seconds so both lines can be read.

Narration: "Two lines matter most. The winning margin tells me how close
this decision was. And the fallback proof tells me exactly who takes over
if the winner fails right now, at what score, computed from this same run.
No extra call, no promise. Proof."

## Scene 4: Second route, social data (1:25 to 1:55)

On screen: click the "Social data" preset. When results land, cursor to the
selected panel, then the Data Universe card with the demand labels.

Narration: "A different task routes differently. Research Reddit and X trend
data goes to Data Universe on SN13, with the live demand labels and weights
as evidence. Same router, same scoring, different winner, because the
measurements changed."

## Scene 5: Third route, GPU compute, plus leaderboard (1:55 to 2:15)

On screen: click the "GPU compute" preset. Then scroll down to the
leaderboard and history. Cursor traces one leaderboard line and one history
line.

Narration: "GPU capacity routes to Targon, with live miner and GPU counts.
Every run is recorded. The leaderboard and history come only from real runs,
and past wins feed back into the score. The router learns from outcomes."

## Scene 6: Tests and honest scope (2:15 to 2:30)

On screen: switch to the terminal, run `node test.mjs`, hold on the
"10/10 tests passed" line. Then back to the dashboard, cursor on the note
line under the result.

Narration: "The decision logic is unit tested, including the case where
every subnet is down. And the scope is honest: paid inference needs an API
key, so this prototype routes on live public evidence at zero dollars, and
says so on every run. Subnet Router: measured routing for Bittensor."

End card (2 seconds, optional): logo `assets/subnet-router-logo-route.png`
on the dashboard background colour, text "Subnet Router" and "Bittensor
Global Hackathon 2026, Track 2".

---

## Recording checklist

- Server running, dashboard loaded, one warm-up run per preset done.
- Notifications off, no other tabs or personal windows visible.
- Browser zoom 100 percent, window maximised, cursor visible.
- One clean take per scene is fine; scenes can be cut together.
- Check every spoken number against the screen before export.
- Export MP4, 1080p. Upload channel and account to be confirmed by Riza
  before anything is uploaded.
