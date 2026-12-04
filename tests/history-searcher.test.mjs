import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { test } from 'node:test';

const source = await readFile(new URL('../scripts/market-history-searcher.user.js', import.meta.url), 'utf8');
const response = (data, status = 200) => ({ ok: status === 200, status, json: async () => data });

function event(id, { name = 'Needle', buy = false, amount = '329', currency = 2029 } = {}) {
    return {
        listing: { listingid: String(id) },
        description: { name },
        event_type: buy ? 4 : 3,
        time_event: new Date('2026-12-04T00:00:00Z').getTime() - id * 1000,
        purchase: buy ? { paid_amount: amount, paid_fee: '42', added_tax: '8', currencyid: currency } : { received_amount: amount, received_currencyid: currency }
    };
}

function boot(t, handler) {
    const calls = [];
    const messages = [];
    const delays = [];
    const window = {};
    vm.runInNewContext(source, {
        window,
        navigator: { language: 'en-US' },
        URLSearchParams,
        AbortController,
        AbortSignal,
        console: Object.fromEntries(['log', 'warn', 'error'].map(level => [level, (...args) => messages.push({ level, text: args.join(' ') })])),
        setTimeout: (fn, ms) => {
            delays.push(ms);
            return setTimeout(fn, 0);
        },
        clearTimeout,
        fetch: async (url, options) => {
            const parsed = new URL(url, 'https://steamcommunity.com');
            assert.equal(parsed.pathname, '/market/actions');
            assert.equal(parsed.searchParams.get('q'), 'QueryMyHistory');
            assert.equal(options.method, undefined);
            assert.equal(options.credentials, 'same-origin');
            assert.equal(options.headers['x-valve-request-type'], 'queryAction');
            const [start, count] = JSON.parse(parsed.searchParams.get('qp'));
            assert.equal(count, start === 0 ? 50 : 25);
            calls.push({ start, count });
            return handler(start, count, options);
        }
    });
    t.after(() => window.stopMarketHistorySearch());
    return { window, calls, messages, delays };
}

test('standalone history search advances by actual batches and totals only matched sales by currency', async t => {
    const events = Array.from({ length: 51 }, (_, i) => event(i, { name: 'Other' }));
    events[0] = event(0, { name: 'Needle sale', amount: '10' });
    events[1] = event(1, { name: 'Needle purchase', buy: true, amount: '300' });
    events[25] = event(25, { name: 'Needle second sale', amount: '20' });
    events[50] = event(50, { name: 'Needle USD sale', amount: '329', currency: 2001 });
    const app = boot(t, start => {
        const end = start + 25; // Even the first request can be clamped.
        return response({ data: { eResult: 1, rgEvents: events.slice(start, end), bMore: end < events.length } });
    });
    const result = await app.window.searchMarketHistory('ＮＥＥＤＬＥ');
    assert.deepEqual(app.calls.map(call => call.start), [0, 25, 50]);
    assert.equal(result.scanned, 51);
    assert.equal(result.matchedCount, 4);
    assert.equal(result.soldCount, 3);
    assert.equal(result.sales[29].cents, 30);
    assert.equal(result.sales[1].cents, 329);
    assert.equal(result.stopped, false);
    const matches = app.messages.filter(message => message.text.includes('[匹配成功]'));
    assert.equal(matches.length, 4);
    assert.match(matches[1].text, /买入.*HK\$3.50/);
    assert.match(matches.at(-1).text, /累计卖出数量: 3/);
    assert.match(matches.at(-1).text, /2026/);
});

test('missing sale amounts and currencies remain unavailable rather than counting as zero', async t => {
    const events = [event(0, { amount: null }), event(1, { currency: null })];
    const app = boot(t, () => response({ data: { eResult: 1, rgEvents: events, bMore: false } }));
    const result = await app.window.searchMarketHistory('needle');
    assert.equal(result.soldCount, 2);
    assert.equal(result.sales[29].unavailable, true);
    assert.equal(result.sales.unknown.unavailable, true);
    assert.ok(app.messages.some(message => message.text.includes('无法计算')));
});

test('empty history completes once and invalid responses stop without an endless retry', async t => {
    for (const [data, status, stopped] of [
        [{ data: { eResult: 1, rgEvents: [], bMore: false } }, 200, false],
        [{ data: { eResult: 1, rgEvents: [], bMore: true } }, 200, true],
        [{ data: { eResult: 1, bMore: false } }, 200, true],
        [{}, 404, true],
        [{}, 403, true]
    ]) {
        const app = boot(t, () => response(data, status));
        const result = await app.window.searchMarketHistory('needle');
        assert.equal(app.calls.length, 1);
        assert.equal(result.stopped, stopped);
        assert.equal(result.matchedCount, 0);
    }
});

test('rate limits retry the same offset with a bounded cooldown, then stop', async t => {
    const app = boot(t, () => response({}, 429));
    const result = await app.window.searchMarketHistory('needle');
    assert.equal(result.stopped, true);
    assert.deepEqual(app.calls.map(call => call.start), [0, 0, 0, 0]);
    assert.deepEqual(app.delays, [60000, 60000, 60000]);
});

test('stop cancels an in-flight request while retaining already processed matches', async t => {
    let pending;
    const app = boot(t, (start, count, options) => {
        if (start === 0) {
            return response({ data: { eResult: 1, rgEvents: Array.from({ length: 50 }, (_, i) => event(i)), bMore: true } });
        }
        pending = options.signal;
        return new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true }));
    });
    const result = app.window.searchMarketHistory('needle');
    while (!pending) {
        await new Promise(resolve => setTimeout(resolve, 5));
    }
    app.window.stopMarketHistorySearch();
    const summary = await result;
    assert.equal(pending.aborted, true);
    assert.equal(summary.scanned, 50);
    assert.equal(summary.matchedCount, 50);
    assert.equal(summary.stopped, true);
});

test('a stop during rate-limit cooldown prevents a retry', async t => {
    const app = boot(t, () => {
        queueMicrotask(() => app.window.stopMarketHistorySearch());
        return response({}, 429);
    });
    const summary = await app.window.searchMarketHistory('needle');
    assert.equal(summary.stopped, true);
    assert.equal(app.calls.length, 1);
});

test('repeated pages stop without double-counting and empty keywords send no requests', async t => {
    const events = Array.from({ length: 25 }, (_, i) => event(i));
    const app = boot(t, () => response({ data: { eResult: 1, rgEvents: events, bMore: true } }));
    await app.window.searchMarketHistory(' ');
    assert.equal(app.calls.length, 0);
    const result = await app.window.searchMarketHistory('needle');
    assert.equal(result.stopped, true);
    assert.equal(result.scanned, 25);
    assert.equal(result.matchedCount, 25);
    assert.equal(app.calls.length, 2);
});
