import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRequest, toRows, fetchRates } from '../src/rates.js';

test('open endpoint without a key, keyed endpoint with one', () => {
    assert.equal(buildRequest(' ECB ').url, 'https://allratestoday.com/api/open/central-bank/ecb');
    const r = buildRequest('hmrc', { source: 'usd', target: 'gbp', apiKey: 'k' });
    assert.equal(r.url, 'https://allratestoday.com/api/v1/central-bank/hmrc/latest?source=USD&target=GBP');
    assert.equal(r.headers.Authorization, 'Bearer k');
});
test('flattens a table and a pair', () => {
    assert.equal(toRows({ bank: 'ecb', rate_date: 'd', rates: [{ base: 'EUR', quote: 'USD', type: 'reference', value: 1 }] })[0].target, 'USD');
    assert.equal(toRows({ bank: 'ecb', rate_date: 'd', source: 'USD', target: 'EUR', rate: 2, derived: true })[0].derived, true);
});
test('error carries status and message', async () => {
    const f = async () => new Response('{"error":"needs a key"}', { status: 401 });
    await assert.rejects(fetchRates('rbi', {}, f), /rbi: HTTP 401 needs a key/);
});
test('live ECB table', async () => { assert.ok((await fetchRates('ecb')).length > 20); });
test('retries once on 429', async () => {
    let n = 0;
    const f = async () => (n++ ? new Response('{"bank":"ecb","rate_date":"d","rates":[]}') : new Response('{}', { status: 429 }));
    await fetchRates('ecb', { retryMs: 1 }, f);
    assert.equal(n, 2);
});
