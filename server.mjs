import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ADAPTERS, classify, summarize, score, decide } from './router.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const history = [];

// Probe one free public subnet endpoint and time it. Failures are data, not
// exceptions: an unhealthy subnet scores 0 on health and speed.
async function probe(adapter, task) {
  const started = Date.now();
  const probedAt = new Date().toISOString();
  try {
    const r = await fetch(adapter.url, { signal: AbortSignal.timeout(12000) });
    const data = await r.json();
    const latencyMs = Date.now() - started;
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return {
      ...adapter, ok: true, status: r.status, latencyMs, probedAt, costUsd: 0,
      result: summarize(adapter.id, data, task),
    };
  } catch (e) {
    return {
      ...adapter, ok: false, status: null, latencyMs: Date.now() - started, probedAt,
      costUsd: 0, error: String(e.message || e),
      result: { headline: 'Unavailable', lines: [], metric: 0, unit: '' },
    };
  }
}

const server = http.createServer(async (req, res) => {
  if (req.url === '/api/route' && req.method === 'POST') {
    let body = '';
    for await (const c of req) body += c;
    const task = (JSON.parse(body || '{}').task || '').slice(0, 500) || 'Find a fast LLM model';

    const cls = classify(task);
    const probes = await Promise.all(ADAPTERS.map((a) => probe(a, task)));
    const ranked = probes
      .map((p) => ({ ...p, score: score(p, cls.intent, p, history) }))
      .sort((a, b) => b.score.total - a.score.total);
    const { selected, fallback, margin, fallbackProof } = decide(ranked);

    history.unshift({
      at: new Date().toISOString(), task, intent: cls.intent,
      selected: selected.id, ok: selected.ok,
      latencyMs: selected.latencyMs, score: selected.score.total,
    });
    history.splice(20);

    const leaderboard = ADAPTERS.map((a) => {
      const h = history.filter((x) => x.selected === a.id);
      return {
        name: a.name, netuid: a.netuid,
        wins: h.filter((x) => x.ok).length, runs: h.length,
        avgLatencyMs: h.length ? Math.round(h.reduce((s, x) => s + x.latencyMs, 0) / h.length) : null,
      };
    }).sort((a, b) => b.wins - a.wins);

    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      task, classification: cls, ranked, selectedId: selected.id,
      reason: `${selected.name} scored ${selected.score.total}/100: intent fit ${selected.score.fit}, live health ${selected.score.health}, speed ${selected.score.speed}, learned wins ${selected.score.learned}.`,
      margin, fallback, fallbackProof, history, leaderboard,
      note: 'Free public subnet surfaces. Paid inference execution is not called; no key, card, or capital used.',
    }));
    return;
  }
  if (req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(fs.readFileSync(path.join(root, 'public/index.html')));
    return;
  }
  res.writeHead(404);
  res.end('not found');
});

server.listen(process.env.PORT || 8791, () =>
  console.log('Subnet Router http://127.0.0.1:' + (process.env.PORT || 8791)));
