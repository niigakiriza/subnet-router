// Subnet Router core logic. Pure functions, no network calls, so every
// routing decision can be unit tested offline. server.mjs does the probing.

export const ADAPTERS = [
  {
    id: 'chutes', netuid: 64, name: 'Chutes', role: 'LLM inference models',
    url: 'https://llm.chutes.ai/v1/models',
    tags: ['chat', 'code', 'write', 'model', 'llm', 'inference', 'summarize'],
  },
  {
    id: 'targon', netuid: 4, name: 'Targon', role: 'Confidential compute capacity',
    url: 'https://stats.targon.com/api/miners',
    tags: ['compute', 'gpu', 'fast', 'latency', 'capacity', 'confidential', 'throughput'],
  },
  {
    id: 'data', netuid: 13, name: 'Data Universe', role: 'Social data demand',
    url: 'https://raw.githubusercontent.com/macrocosm-os/data-universe/main/dynamic_desirability/default.json',
    tags: ['data', 'reddit', 'x', 'twitter', 'trend', 'social', 'research', 'label'],
  },
];

// Keyword intent classifier. Returns the best-matching adapter id plus the
// matched tags per adapter, so the classification itself is auditable.
export function classify(task) {
  const t = task.toLowerCase();
  const hits = ADAPTERS.map((a) => ({ id: a.id, hits: a.tags.filter((x) => t.includes(x)) }));
  const best = [...hits].sort((a, b) => b.hits.length - a.hits.length)[0];
  return { intent: best.hits.length ? best.id : 'chutes', hits };
}

// Turn a raw endpoint payload into a short, human-readable evidence summary.
export function summarize(id, data, task) {
  if (id === 'chutes') {
    const m = (data.data || []).slice()
      .sort((a, b) => (a.price?.input?.usd ?? 9) - (b.price?.input?.usd ?? 9));
    return {
      headline: `${m.length} live models on Chutes SN64`,
      lines: m.slice(0, 5).map((x) =>
        `${x.id}: input $${x.price?.input?.usd ?? '?'}/M, output $${x.price?.output?.usd ?? '?'}/M`),
      metric: m.length, unit: 'models',
    };
  }
  if (id === 'targon') {
    const rows = data.data || [];
    const cards = rows.reduce((s, x) => s + (x.cards || 0), 0);
    const types = [...new Set(rows.map((x) => x.compute_type))];
    return {
      headline: `${rows.length} active Targon miners, ${cards} GPU cards`,
      lines: types.slice(0, 5).map((x) => `Compute type: ${x}`),
      metric: cards, unit: 'GPU cards',
    };
  }
  const rows = Array.isArray(data) ? data : [];
  const top = rows.slice().sort((a, b) => (b.weight || 0) - (a.weight || 0)).slice(0, 5);
  return {
    headline: `${rows.length} live data-demand labels on SN13`,
    lines: top.map((x) => `${x.params?.platform || ''} ${x.params?.label || x.id}: weight ${x.weight}`),
    metric: rows.length, unit: 'labels',
  };
}

// Score out of 100: intent fit 55, live health 25, measured speed up to 15,
// learned wins from this session's real history up to 5.
export function score(adapter, intent, probe, history = []) {
  const fit = adapter.id === intent ? 55 : 18;
  const health = probe.ok ? 25 : 0;
  const speed = probe.ok ? Math.max(0, 15 - Math.round(probe.latencyMs / 200)) : 0;
  const wins = history.filter((h) => h.selected === adapter.id && h.ok).length;
  const learned = Math.min(5, wins);
  return { total: fit + health + speed + learned, fit, health, speed, learned };
}

// Decide from scored probes (already sorted by total, descending).
// Returns the selected subnet, the healthy fallback order, the winning
// margin over the runner-up, and a fallback proof: who would take over if
// the winner failed right now, computed from this same run's probe results
// with no extra network call. An unhealthy subnet is never selected while a
// healthy one exists, whatever its fit score.
export function decide(ranked) {
  const selected = ranked.find((x) => x.ok) || ranked[0];
  const fallbacks = ranked.filter((x) => x.id !== selected.id && x.ok);
  const runnerUp = fallbacks[0] || null;
  return {
    selected,
    fallback: fallbacks.map((x) => x.name),
    margin: runnerUp ? selected.score.total - runnerUp.score.total : null,
    fallbackProof: {
      simulatedFailureOf: selected.name,
      wouldSelect: runnerUp ? runnerUp.name : null,
      wouldSelectScore: runnerUp ? runnerUp.score.total : null,
      basis: runnerUp
        ? 'Winner removed from this run\'s live probe results. No extra network call.'
        : 'No healthy fallback in this run. Every other probe failed or none exists.',
    },
  };
}
