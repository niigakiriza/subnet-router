import assert from 'node:assert';
import { classify, score, summarize, decide, ADAPTERS } from './router.mjs';

let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log('ok -', name); };

check('three adapters registered', () => assert.equal(ADAPTERS.length, 3));
check('social data task classifies to SN13', () =>
  assert.equal(classify('research reddit trend data').intent, 'data'));
check('gpu task classifies to SN4', () =>
  assert.equal(classify('need gpu compute capacity').intent, 'targon'));
check('llm task classifies to SN64', () =>
  assert.equal(classify('summarize with an llm model').intent, 'chutes'));
check('chutes summary counts models', () =>
  assert.equal(summarize('chutes', { data: [{ id: 'm', price: { input: { usd: 1 }, output: { usd: 2 } } }] }, 'x').metric, 1));
check('intent fit outscores non-fit at equal health', () =>
  assert.ok(score(ADAPTERS[0], 'chutes', { ok: true, latencyMs: 100 }).total >
            score(ADAPTERS[1], 'chutes', { ok: true, latencyMs: 100 }).total));
check('unhealthy probe earns no health or speed points', () => {
  const s = score(ADAPTERS[0], 'chutes', { ok: false, latencyMs: 50 });
  assert.equal(s.health, 0);
  assert.equal(s.speed, 0);
});

// Fallback proof: the decision layer, tested with synthetic probe results.
const probe = (id, name, ok, total) => ({ id, name, ok, score: { total } });

check('healthy winner selected, margin and fallback proof computed', () => {
  const d = decide([probe('chutes', 'Chutes', true, 90), probe('targon', 'Targon', true, 60), probe('data', 'Data Universe', true, 55)]);
  assert.equal(d.selected.id, 'chutes');
  assert.equal(d.margin, 30);
  assert.deepEqual(d.fallback, ['Targon', 'Data Universe']);
  assert.equal(d.fallbackProof.wouldSelect, 'Targon');
  assert.equal(d.fallbackProof.wouldSelectScore, 60);
});
check('unhealthy top scorer is skipped for a healthy subnet', () => {
  const d = decide([probe('chutes', 'Chutes', false, 55), probe('data', 'Data Universe', true, 50)]);
  assert.equal(d.selected.id, 'data');
  assert.equal(d.fallbackProof.wouldSelect, null);
});
check('all probes down: best effort pick, no healthy fallback claimed', () => {
  const d = decide([probe('chutes', 'Chutes', false, 55), probe('targon', 'Targon', false, 18)]);
  assert.equal(d.selected.id, 'chutes');
  assert.deepEqual(d.fallback, []);
  assert.equal(d.margin, null);
  assert.match(d.fallbackProof.basis, /No healthy fallback/);
});

console.log(`${passed}/${passed} tests passed`);
