import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const source = await readFile(new URL('../code.user.js', import.meta.url), 'utf8');
const navigation = '<nav><a href="activelistings">Sell</a><a href="buyorders">Buy</a><a href="history">History</a></nav><div id="native">Steam list</div>';

function nativeListGrid(kind) {
    const columns = kind === 'history' ? '[plusminus-start] max-content [nameblock-start] 6fr [acted-start] 2fr'
        : kind === 'buyorders' ? '[nameblock-start] 1fr [quantity-start] max-content [bid-start] max-content'
            : '[nameblock-start] 1fr [date-start] max-content [price-start] max-content [modify-start] max-content';
    return `<div class="new-unreadable-class" style="--grid-columns:${columns}"><div>Native ${kind} rows</div></div>`;
}

function homeOrdersHTML() {
    return `<div id="account-summary"><div id="summary"><a href="/market/activelistings">Sell count</a><a href="/market/buyorders">Buy count</a><a href="/market/history">History</a></div>
        <div id="native-sell-panel"><div><span><a href="https://steamcommunity.com/market/activelistings">My listings</a></span><a href="/market/activelistings">View all</a></div>${nativeListGrid('activelistings')}<div>Show 5 / 10 / 15</div></div>
        <div id="native-buy-panel"><div><span><a href="https://steamcommunity.com/market/buyorders">My buy orders</a></span><a href="/market/buyorders">View all</a></div>${nativeListGrid('buyorders')}<div>Show 5 / 10 / 15</div></div></div>
        <section id="trending">Steam trending items and search</section>`;
}

function panelClick(panel, text) {
    const button = [...panel.querySelectorAll('button')].find(node => node.textContent === text);
    assert.ok(button, `Missing panel button: ${text}`);
    button.click();
    return button;
}

function toggleOrderSelection(root) {
    root.querySelector('.see-orders thead input[type=checkbox]').click();
}

function entry(id, price = 329, options = {}) {
    return {
        listing: {
            listingid: id,
            time_created: options.time || 1795500000,
            price: String(price - 42),
            steam_fee: '14',
            publisher_fee: '28',
            currencyid: '2029',
            asset: { amount: '1' }
        },
        order: { buy_orderid: id, wallet_currency: 29, price, quantity: String(options.total ?? options.quantity ?? 1), quantity_remaining: String(options.quantity ?? 1) },
        description: {
            appid: 753,
            name: options.name || `Item ${id}`,
            market_hash_name: `123-${options.name || `Item ${id}`}`,
            ...(options.icon ? { icon_url: options.icon } : {}),
            type: options.type || 'Trading Card',
            tags: [{ category: 'Game', localized_tag_name: options.game || 'Test Game' }]
        },
        ...(options.typical == null ? {} : { recent_price: options.typical, recent_price_currency: 29 })
    };
}

function individualEntry(id, price = 400, options = {}) {
    const name = options.name || 'Bloodfeather Feast';
    const item = entry(id, price, { type: 'Immortal', ...options, name });
    Object.assign(item.description, { appid: options.appid || 570, commodity: false, market_hash_name: name });
    return item;
}

function query(kind, entries, more = false) {
    return {
        queryKey: kind === 'buyorders' ? ['buy_orders', true] : ['listings', { category: 'active', bGetAllData: true }],
        state: { data: { pages: [{ [kind === 'buyorders' ? 'buy_orders' : 'listings']: entries, more }] } }
    };
}

function pagedQuery(kind, entries, total = entries.length, page = 0, count = 50) {
    return {
        queryKey: [kind === 'activelistings' ? 'listings' : kind, kind === 'buyorders' ? { bCountOnly: false } : kind === 'history' ? null : { category: 'active', bGetAllData: true }, page, count],
        state: { data: { eResult: 1, rgItems: entries, cTotal: total } }
    };
}

function pagedService(kind, entries) {
    return (url, options) => {
        assert.equal(url.pathname, '/market/actions');
        assert.equal(url.searchParams.get('q'), { activelistings: 'QueryMyListings', buyorders: 'QueryMyBuyOrders', history: 'QueryMyHistory' }[kind]);
        assert.equal(options.headers['x-valve-request-type'], 'queryAction');
        assert.notEqual(options.method, 'POST');
        const [start, count, filter] = JSON.parse(url.searchParams.get('qp'));
        const pageSize = kind === 'history' ? 100 : 50;
        assert.equal(count, pageSize);
        assert.equal(start % pageSize, 0);
        if (kind === 'buyorders') {
            assert.equal(filter, true);
        } else if (kind === 'activelistings') {
            assert.deepEqual(filter, { bGetAllData: true, category: 'active' });
        }
        return response({ data: { eResult: 1, rgItems: entries.slice(start, start + count), cTotal: entries.length } });
    };
}

function legacyRow(id, name = `Item ${id}`, options = {}) {
    const prefix = options.history ? 'history_row' : options.buy ? 'mybuyorder' : 'mylisting';
    return `<div class="market_listing_row" id="${prefix}_${id}">
        ${options.image ? `<img class="market_listing_item_img" src="${options.image}" alt="">` : ''}
        <span class="market_listing_item_name"><a class="market_listing_item_name_link" href="/market/listings/753/123-${id}">${name}</a></span>
        <span class="market_listing_game_name">Steam Trading Card</span>
        <span class="market_listing_price">${options.buy ? '<span class="market_listing_inline_buyorder_qty">99 @</span>' : ''}${options.price || 'HK$ 3.29'}</span>
        ${options.buy ? `<span class="market_listing_buyorder_qty">${options.quantity ?? 99}</span>` : ''}
        <span class="market_listing_listed_date can_combine">19 Nov</span>
        <span class="market_listing_listed_date can_combine">20 Nov</span>
        <span class="market_listing_gainorloss">+</span></div>`;
}

function response(data, status = 200) {
    return { ok: status === 200, status, json: async () => data, clone: () => response(data, status) };
}

function historyEvent(id, time, name = `History item ${id}`) {
    return {
        listing: { listingid: String(id) },
        description: { appid: 753, name, market_hash_name: `123-${name}`, type: 'Trading Card', icon_url: 'test-icon' },
        purchase: { paid_amount: '300', paid_fee: '42', added_tax: '8', currencyid: '2029' },
        event_type: 4,
        time_event: time,
        time_listing: time - 3600000
    };
}

function gameItem(id, appid, feeApp) {
    const item = entry(String(id));
    Object.assign(item.description, { appid, tags: [], ...(feeApp ? { market_fee_app: feeApp } : {}) });
    return item;
}

function appQuery(appid, name) {
    return { queryKey: ['StoreItem', `app_${appid}`, 'default_info'], state: { data: { appid, name } } };
}

function appResponse(names) {
    return response({ response: { store_items: Object.entries(names).map(([appid, name]) => ({ appid: Number(appid), name, success: 1 })) } });
}

function historyService(events, limit = 100) {
    return url => {
        assert.equal(url.pathname, '/market/actions');
        assert.equal(url.searchParams.get('q'), 'QueryMyHistory');
        const [start, count] = JSON.parse(url.searchParams.get('qp'));
        assert.equal(count, 100 - start % 100);
        const end = start + Math.min(count, limit);
        return response({ data: { eResult: 1, rgEvents: events.slice(start, end), bMore: end < events.length } });
    };
}

async function searchHistory(app, { name = '', from = '', to = '' } = {}) {
    await waitFor(() => !app.document.querySelector('[aria-label="Search history by item or game name"]').disabled);
    for (const [label, value] of [['Search history by item or game name', name], ['From date', from], ['To date', to]]) {
        app.document.querySelector(`[aria-label="${label}"]`).value = value;
    }
    app.click('Start search');
}

const searchComplete = app => app.document.querySelector('[role=status]').textContent.startsWith('Search complete.');

async function waitFor(check, attempts = 200) {
    for (let tries = 0; tries < attempts; tries++) {
        if (check()) {
            return;
        }
        await new Promise(resolve => setTimeout(resolve, 5));
    }
    assert.fail('UI did not settle');
}

function boot(t, kind = 'activelistings', queries = [], handler = () => assert.fail('Unexpected request'), language = 'en-US', config = {}) {
    const header = config.header === false || /<header\b|id="global_header"/.test(config.html || '') ? '' : '<header><div><a id="default-install" href="https://store.steampowered.com/about/">Install Steam</a></div></header>';
    const dom = new JSDOM(`<!doctype html><html lang="${language}"><head></head><body>${header}<main>${config.html ?? navigation}</main></body></html>`, {
        url: `https://steamcommunity.com/market/${kind}`,
        runScripts: 'outside-only'
    });
    const { window } = dom;
    Object.defineProperty(window.document, 'readyState', { configurable: true, value: config.readyState || 'complete' });
    const calls = [];
    window.SSR = { renderContext: { queryData: JSON.stringify({ queries }) }, loaderData: config.loaderData || [] };
    if (config.ssrLanguage) {
        window.SSR.Config = { LANGUAGE: config.ssrLanguage };
    }
    if (config.localizationLanguages) {
        window.SSR.renderContext.localizationSettings = { languages: config.localizationLanguages };
    }
    if (config.steamLanguage) {
        window.g_strLanguage = config.steamLanguage;
    }
    if (config.cookieLanguage) {
        window.document.cookie = `Steam_Language=${encodeURIComponent(config.cookieLanguage)}`;
    }
    if (config.ssrElement) {
        const payload = window.document.createElement('script');
        payload.id = 'valve-ssr-data';
        payload.type = 'application/json';
        payload.textContent = JSON.stringify(window.SSR);
        window.document.head.append(payload);
        delete window.SSR;
    }
    window.unsafeWindow = config.navigate ? new Proxy(window, { get: (target, key) => key === 'location' ? { assign: config.navigate } : Reflect.get(target, key, target) }) : window;
    for (const [key, value] of Object.entries(config.session || {})) {
        window.sessionStorage.setItem(key, value);
    }
    window.localStorage.setItem('SETTING_MARKET_PRICE_COLORS', config.pricing ? '1' : '0');
    for (const [key, value] of Object.entries(config.settings || {})) {
        window.localStorage.setItem(key, value);
    }
    window.jQuery = { noConflict() {} };
    window.async = {};
    window.AbortSignal = config.abortSignal || AbortSignal;
    window.AbortController = AbortController;
    window.confirm = () => true;
    if (config.sessionCookie !== false) {
        window.document.cookie = 'sessionid=test-session';
    }
    window.HTMLDialogElement.prototype.showModal = function () {
 this.open = true; 
};
    window.HTMLDialogElement.prototype.close = function () {
 this.open = false; this.dispatchEvent(new window.Event('close')); 
};
    const setTimer = window.setTimeout.bind(window);
    window.setTimeout = (fn, delay, ...args) => setTimer(fn, delay === 1000 ? 0 : delay, ...args);
    window.fetch = async (url, options) => {
        calls.push({ url, options });
        return handler(new URL(url, window.location.origin), options, calls.length);
    };
    window.eval(source);
    t.after(() => {
        window.dispatchEvent(new window.Event('pagehide'));
        dom.window.close();
    });
    const document = window.document;
    const click = text => {
        const node = [...document.querySelectorAll('#see-modern-market button, #see-market-settings button, .see-settings-dialog button')].find(button => button.textContent === text || button.getAttribute('aria-label') === text);
        assert.ok(node, `Missing button: ${text}`);
        node.click();
        return node;
    };
    const search = text => {
        const input = document.querySelector('input[type=search]');
        input.value = text;
        input.dispatchEvent(new window.Event('input'));
    };
    return { window, document, calls, click, search, rows: () => [...document.querySelectorAll('tbody tr[data-id]')] };
}

function nativeModifyButton(app, id, pager = null) {
    const button = app.document.createElement('button');
    button.title = 'Изменить'; // Native labels can differ from the script's language.
    button.textContent = 'Native edit';
    button.__reactFiber$fixture = {
        memoizedProps: { title: button.title },
        return: { memoizedProps: { activeListing: { listing: { listingid: id } } }, return: pager ? { memoizedProps: pager, return: null } : null }
    };
    const opened = [];
    button.addEventListener('click', () => {
        opened.push(id);
        const dialog = app.document.createElement('dialog');
        dialog.setAttribute('role', 'dialog');
        dialog.className = 'native-modify-dialog';
        dialog.dataset.listingid = id;
        dialog.open = true;
        button.parentElement.append(dialog);
    });
    (app.document.querySelector('#native') || app.document.body).append(button);
    return { button, opened };
}

test('SSR pages initialize without legacy Steam globals; compact rows retain all columns and actions', t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('9007199254740993123')])]);
    assert.equal(app.rows().length, 1);
    assert.equal(app.document.querySelectorAll('#see-modern-market img').length, 0);
    assert.equal(app.document.querySelectorAll('thead th').length, 6);
    assert.equal(app.rows()[0].dataset.id, '9007199254740993123');
    assert.ok(app.document.querySelector('#native').hasAttribute('data-see-native-market'));
    const native = nativeModifyButton(app, '9007199254740993123');
    app.click('Modify');
    assert.deepEqual(native.opened, ['9007199254740993123']);
    assert.equal(app.document.querySelector('#see-modern-market dialog'), null);
});

test('all three tables use native app metadata without Game tags and filter by the displayed game name', async t => {
    const names = { 570: 'Dota 2', 730: 'Counter-Strike 2', 322330: 'Don\'t Starve Together', 1256670: 'Library Of Ruina' };
    const items = [gameItem(1, 570), gameItem(2, 730), gameItem(3, 322330), gameItem(4, 753, 1256670)];
    for (const kind of ['activelistings', 'buyorders', 'history']) {
        const records = kind === 'history' ? items.map((item, i) => ({ ...historyEvent(i, Date.now()), description: item.description })) : items;
        const app = boot(t, kind, [pagedQuery(kind, records), ...Object.entries(names).map(([id, name]) => appQuery(id, name))]);
        await waitFor(() => app.document.querySelectorAll('tbody a').length === 4);
        assert.deepEqual([...app.document.querySelectorAll('tbody .see-item small')].map(node => node.textContent.split(' · ')[0]), [
            'Dota 2', 'Counter-Strike 2', 'Don\'t Starve Together', 'Library Of Ruina (Steam Community Items)'
        ]);
        if (kind === 'history') {
            await searchHistory(app, { name: 'don\'t starve together' });
            await waitFor(() => searchComplete(app));
            assert.equal(app.document.querySelector('tbody a').textContent, 'Item 3');
        } else {
            for (const [name, id] of [['Dota 2', '1'], ['counter-strike 2', '2'], ['don\'t starve together', '3'], ['Library Of Ruina', '4']]) {
                app.search(name);
                assert.deepEqual(app.rows().map(row => row.dataset.id), [id]);
            }
        }
        assert.equal(app.calls.length, 0, 'Seeded names must not require additional network requests');
    }
});

test('public game metadata is batched and shared by home tables; late names refresh active filters and preserve selection', async t => {
    let finish;
    const items = [gameItem(1, 322330), gameItem(2, 322330), gameItem(3, 730)];
    const app = boot(t, '', [pagedQuery('activelistings', items), pagedQuery('buyorders', items)], (url, options) => {
        assert.equal(url.origin, 'https://api.steampowered.com');
        assert.equal(url.pathname, '/IStoreBrowseService/GetItems/v1/');
        const payload = JSON.parse(url.searchParams.get('input_json'));
        assert.deepEqual(payload, { ids: [{ appid: 322330 }, { appid: 730 }], context: { language: 'english', country_code: 'HK' }, data_request: {} });
        assert.equal(options.credentials, 'omit');
        assert.equal(options.headers, undefined);
        return new Promise(resolve => {
            finish = resolve;
        });
    }, 'en-US', { html: homeOrdersHTML(), loaderData: [{ storeBrowseContext: { language: 'english', country_code: 'HK' } }] });
    await waitFor(() => finish);
    const sell = app.document.querySelector('[data-see-order-kind=activelistings]');
    toggleOrderSelection(sell);
    const input = sell.querySelector('input[type=search]');
    input.value = 'Don\'t Starve Together';
    input.dispatchEvent(new app.window.Event('input'));
    assert.equal(sell.querySelectorAll('tbody tr[data-id]').length, 0);
    finish(appResponse({ 322330: 'Don\'t Starve Together', 730: 'Counter-Strike 2' }));
    await waitFor(() => sell.querySelectorAll('tbody tr[data-id]').length === 2);
    assert.equal(sell.querySelectorAll('tbody input:checked').length, 2);
    assert.match(app.document.querySelector('[data-see-order-kind=buyorders] tbody small').textContent, /Don't Starve Together/);
    assert.equal(app.calls.length, 1);
});

test('unseeded game metadata uses sequential batches of at most fifty and falls back to the detected language', async t => {
    const items = Array.from({ length: 55 }, (_, i) => gameItem(i, 1000 + i));
    let pending = 0;
    const app = boot(t, 'activelistings', [query('activelistings', items)], async (url, options) => {
        assert.equal(++pending, 1);
        const payload = JSON.parse(url.searchParams.get('input_json'));
        assert.ok(payload.ids.length <= 50);
        assert.deepEqual(payload.context, { language: 'schinese', country_code: 'US' });
        assert.equal(options.credentials, 'omit');
        await new Promise(resolve => setTimeout(resolve, 5));
        pending--;
        return appResponse(Object.fromEntries(payload.ids.map(({ appid }) => [appid, `Game ${appid}`])));
    }, 'en-US', { ssrLanguage: 'schinese' });
    await waitFor(() => app.rows().every(row => row.querySelector('small').textContent.startsWith('Game ')));
    assert.deepEqual(app.calls.map(call => JSON.parse(new URL(call.url).searchParams.get('input_json')).ids.length), [50, 5]);
});

test('history game search resolves missing metadata for later pages before matching records', async t => {
    const events = Array.from({ length: 101 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    events[100].description = gameItem(101, 322330).description;
    const service = pagedService('history', events);
    const app = boot(t, 'history', [pagedQuery('history', events.slice(0, 100), events.length, 0, 100)], (url, options) =>
        url.origin === 'https://api.steampowered.com' ? appResponse({ 322330: 'Don\'t Starve Together' }) : service(url, options));
    await searchHistory(app, { name: 'starve together' });
    await waitFor(() => searchComplete(app));
    assert.equal(app.document.querySelectorAll('tbody a').length, 1);
    assert.equal(app.document.querySelector('tbody a').textContent, 'Item 101');
    assert.match(app.document.querySelector('tbody small').textContent, /Don't Starve Together/);
    assert.equal(app.calls.filter(call => call.url.startsWith('https://api.steampowered.com')).length, 1);
});

test('history metadata arriving after navigation cannot replace the currently selected page', async t => {
    const events = Array.from({ length: 101 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    events[0].description = gameItem(1, 322330).description;
    let finish;
    const service = pagedService('history', events);
    const app = boot(t, 'history', [pagedQuery('history', events.slice(0, 100), events.length, 0, 100)], (url, options) =>
        url.origin === 'https://api.steampowered.com' ? new Promise(resolve => {
            finish = resolve;
        }) : service(url, options));
    await waitFor(() => finish);
    app.click('2');
    await waitFor(() => app.document.querySelector('tbody a')?.textContent === 'History item 100');
    finish(appResponse({ 322330: 'Don\'t Starve Together' }));
    await new Promise(resolve => setTimeout(resolve, 20));
    assert.equal(app.document.querySelectorAll('tbody a').length, 1);
    assert.equal(app.document.querySelector('tbody a').textContent, 'History item 100');
    assert.equal(app.document.querySelector('[aria-current=page]').textContent, '2');
});

test('history search stops immediately while shared game metadata remains pending', async t => {
    let finish;
    const event = { ...historyEvent(1, Date.now()), description: gameItem(1, 322330).description };
    const app = boot(t, 'history', [pagedQuery('history', [event])], () => new Promise(resolve => {
        finish = resolve;
    }));
    await waitFor(() => finish);
    await searchHistory(app, { name: 'starve' });
    await waitFor(() => [...app.document.querySelectorAll('button')].some(button => button.textContent === 'Stop search'));
    app.click('Stop search');
    await waitFor(() => app.document.querySelector('[role=status]').textContent.startsWith('Search stopped.'));
    assert.ok(!app.document.querySelector('[aria-label="Search history by item or game name"]').disabled);
    finish(appResponse({ 322330: 'Don\'t Starve Together' }));
    await new Promise(resolve => setTimeout(resolve, 20));
    assert.equal(app.document.querySelectorAll('tbody a').length, 0);
    assert.equal(app.calls.length, 1);
});

test('metadata failures preserve usable order tables and do not trigger a request loop', async t => {
    for (const failure of [() => response({}, 429), () => response({ response: {} }), () => {
        throw new Error('network unavailable');
    }]) {
        const app = boot(t, 'activelistings', [pagedQuery('activelistings', [gameItem(1, 322330)])], failure);
        await waitFor(() => app.calls.length === 1);
        toggleOrderSelection(app.document);
        app.search('Item');
        app.search('');
        await new Promise(resolve => setTimeout(resolve, 20));
        assert.equal(app.rows().length, 1);
        assert.match(app.rows()[0].querySelector('small').textContent, /App 322330/);
        assert.ok(app.rows()[0].querySelector('input').checked);
        assert.equal(app.calls.length, 1);
        assert.equal([...app.document.querySelectorAll('button')].find(button => button.textContent === 'Remove selected').disabled, false);
    }
});

test('community game labels use the detected UI language while preserving official game names', t => {
    for (const [language, suffix] of [['english', 'Library Of Ruina (Steam Community Items)'], ['schinese', 'Library Of Ruina（Steam 社区物品）'], ['russian', 'Library Of Ruina (предметы сообщества Steam)']]) {
        const app = boot(t, 'activelistings', [pagedQuery('activelistings', [gameItem(1, 753, 1256670)]), appQuery(1256670, 'Library Of Ruina')], undefined, 'en-US', { ssrLanguage: language });
        assert.match(app.document.querySelector('tbody small').textContent, new RegExp(suffix.replace(/[()]/g, '\\$&')));
        assert.equal(app.calls.length, 0);
    }
});

test('current paginated SSR and rgItems/cTotal load complete sell listings and buy orders', async t => {
    for (const kind of ['activelistings', 'buyorders']) {
        const entries = Array.from({ length: 120 }, (_, i) => entry(String(i + 1)));
        const seed = pagedQuery(kind, entries.slice(0, 50), entries.length);
        const countOnly = structuredClone(seed);
        if (kind === 'buyorders') {
            countOnly.queryKey[1].bCountOnly = true;
        } else {
            countOnly.queryKey[1].bGetAllData = false;
        }
        countOnly.state.data.rgItems = [];
        const app = boot(t, kind, [countOnly, seed], pagedService(kind, entries));
        await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
        assert.equal(app.rows().length, 120);
        assert.deepEqual(app.calls.map(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp')).slice(0, 2)), [[50, 50], [100, 50]]);
        toggleOrderSelection(app.document);
        assert.equal(app.document.querySelectorAll('tbody input:checked').length, 120);
    }
});

test('current history SSR and API provide total counts and aligned pages for browsing and date search', async t => {
    const base = new Date('2026-12-08T12:00:00').getTime();
    const events = Array.from({ length: 1500 }, (_, i) => historyEvent(i, base - i * 3600000));
    const app = boot(t, 'history', [pagedQuery('history', events.slice(0, 100), events.length, 0, 100)], pagedService('history', events));
    await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
    assert.equal(app.document.querySelectorAll('tbody a').length, 100);
    assert.equal(app.document.querySelector('[aria-label="Page number"]').max, '15');
    assert.match(app.document.querySelector('.see-history-pagination').textContent, /1,500 records \/ 15 pages/);
    assert.equal(app.calls.length, 0); // A complete native 100-row page is reused.
    app.click('2');
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '2');
    assert.equal(app.document.querySelector('tbody a').textContent, 'History item 100');
    await searchHistory(app, { from: '2026-11-10', to: '2026-11-10' });
    await waitFor(() => searchComplete(app));
    assert.equal(app.document.querySelectorAll('tbody a').length, 24);
    for (const row of app.document.querySelectorAll('tbody tr')) {
        assert.match(row.children[2].textContent, /11\/10\/2026/);
    }
});

test('current endpoints load all three tables without SSR snapshots', async t => {
    for (const kind of ['activelistings', 'buyorders', 'history']) {
        const entries = Array.from({ length: 120 }, (_, i) => kind === 'history' ? historyEvent(i, Date.now() - i * 1000) : entry(String(i + 1)));
        const app = boot(t, kind, [], pagedService(kind, entries));
        await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
        assert.equal(app.document.querySelectorAll('tbody a').length, kind === 'history' ? 100 : 120);
        assert.deepEqual(app.calls.map(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp')).slice(0, 2)), kind === 'history' ? [[0, 100]] : [[0, 50], [50, 50], [100, 50]]);
    }
});

test('all standalone pages mount with absolute URLs and nested tabs despite surrounding account and language links', async t => {
    const tabs = '<aside><a href="https://steamcommunity.com/market/activelistings?l=schinese">简体中文</a></aside><div id="market-tabs"><div><a href="https://steamcommunity.com/market/activelistings/">Продажа</a></div><div><a href="https://steamcommunity.com/market/buyorders">求购</a></div><div><a href="https://steamcommunity.com/market/history?p=1">История</a></div></div><div id="native">Steam data</div><div id="native-pager">Native pager</div>';
    for (const kind of ['activelistings', 'buyorders', 'history']) {
        const entries = Array.from({ length: 70 }, (_, i) => kind === 'history' ? historyEvent(i, Date.now() - i * 1000) : entry(String(i + 1)));
        const app = boot(t, kind, [pagedQuery(kind, entries.slice(0, 50), 70)], pagedService(kind, entries), 'en-US', { html: `<div id="page-wrapper">${tabs}</div><div id="unrelated">Other content</div>` });
        await waitFor(() => !app.document.querySelector('#see-modern-market [role=status]')?.textContent.startsWith('Loading'));
        assert.ok(app.document.querySelector('#see-modern-market'));
        assert.equal(app.document.querySelectorAll('#see-modern-market tbody tr').length, 70);
        assert.equal(app.document.querySelector('#market-tabs').nextElementSibling.id, 'see-modern-market');
        assert.equal(app.document.querySelector('#native').hasAttribute('data-see-native-market'), true);
        assert.equal(app.document.querySelector('#native-pager').hasAttribute('data-see-native-market'), true);
        assert.equal(app.document.querySelector('#page-wrapper').hasAttribute('data-see-native-market'), false);
        assert.equal(app.document.querySelector('#unrelated').hasAttribute('data-see-native-market'), false);
    }
});

test('standalone pages can mount from named grid columns when the old tab group is absent', async t => {
    for (const kind of ['activelistings', 'buyorders', 'history']) {
        const items = [kind === 'history' ? historyEvent('1', Date.now()) : entry('1')];
        const app = boot(t, kind, [pagedQuery(kind, items)], undefined, 'en-US', { html: `<div id="market-heading">Market</div>${nativeListGrid(kind)}` });
        await waitFor(() => app.document.querySelectorAll('#see-modern-market tbody tr').length === 1);
        assert.equal(app.document.querySelectorAll('#see-modern-market tbody tr').length, 1);
        assert.equal(app.document.querySelector('.new-unreadable-class').hasAttribute('data-see-native-market'), true);
        assert.equal(app.document.querySelector('#market-heading').hasAttribute('data-see-native-market'), false);
        assert.equal(app.calls.length, 0);
    }
});

test('market home mounts independent sell and buy tables and continues both 15-item SSR previews', async t => {
    const sell = Array.from({ length: 35 }, (_, i) => entry(String(i + 1)));
    const buy = Array.from({ length: 80 }, (_, i) => entry(String(i + 101)));
    const sellSeed = pagedQuery('activelistings', sell.slice(0, 15), sell.length);
    const buySeed = pagedQuery('buyorders', buy.slice(0, 15), buy.length);
    sellSeed.queryKey[3] = buySeed.queryKey[3] = 15;
    let finishBuy;
    const app = boot(t, '', [sellSeed, buySeed], (url, options) => {
        const name = url.searchParams.get('q');
        const [start, count] = JSON.parse(url.searchParams.get('qp'));
        assert.equal(count, 50);
        assert.equal(start % 50, 0);
        const rows = name === 'QueryMyBuyOrders' ? buy : sell;
        assert.ok(['QueryMyListings', 'QueryMyBuyOrders'].includes(name));
        const result = response({ data: { eResult: 1, rgItems: rows.slice(start, start + count), cTotal: rows.length } });
        if (name === 'QueryMyBuyOrders' && start === 0) {
            return new Promise(resolve => {
                finishBuy = () => resolve(result);
            });
        }
        return result;
    }, 'en-US', { html: homeOrdersHTML() });
    const sellPanel = app.document.querySelector('[data-see-order-kind=activelistings]');
    const buyPanel = app.document.querySelector('[data-see-order-kind=buyorders]');
    assert.ok(sellPanel && buyPanel);
    await waitFor(() => finishBuy && sellPanel.querySelectorAll('tbody tr').length === 35);
    assert.equal(buyPanel.querySelectorAll('tbody tr').length, 15);
    finishBuy();
    await waitFor(() => buyPanel.querySelectorAll('tbody tr').length === 80);
    assert.deepEqual(app.calls.map(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp'))[0]), [0, 0, 50]);
    assert.equal(app.document.querySelectorAll('#see-modern-market').length, 1);
    assert.equal(app.document.querySelector('#native-sell-panel').hasAttribute('data-see-native-market'), true);
    assert.equal(app.document.querySelector('#native-buy-panel').hasAttribute('data-see-native-market'), true);
    assert.equal(app.document.querySelector('#account-summary').hasAttribute('data-see-native-market'), false);
    assert.equal(app.document.querySelector('#summary').hasAttribute('data-see-native-market'), false);
    assert.equal(app.document.querySelector('#trending').hasAttribute('data-see-native-market'), false);
});

test('home searches, selections and native cancellations remain scoped to their own table', async t => {
    const app = boot(t, '', [pagedQuery('activelistings', [entry('1'), entry('2')]), pagedQuery('buyorders', [entry('3', 329, { name: 'BuyNeedle' }), entry('4', 329, { name: 'BuyOther' })])], (url, options) => {
        assert.equal(url.pathname, '/market/actions');
        assert.deepEqual(JSON.parse(options.body), { m: 'CancelBuyOrder', mp: ['3'] });
        return response({ data: 1 });
    }, 'en-US', { html: homeOrdersHTML(), sessionCookie: false });
    const sell = app.document.querySelector('[data-see-order-kind=activelistings]');
    const buy = app.document.querySelector('[data-see-order-kind=buyorders]');
    toggleOrderSelection(sell);
    const input = buy.querySelector('input[type=search]');
    input.value = 'BuyNeedle';
    input.dispatchEvent(new app.window.Event('input'));
    toggleOrderSelection(buy);
    assert.equal(sell.querySelectorAll('tbody input:checked').length, 2);
    assert.equal(buy.querySelectorAll('tbody input:checked').length, 1);
    panelClick(buy, 'Cancel selected');
    await waitFor(() => buy.querySelector('[role=status]').textContent.includes('Successfully cancelled'));
    input.value = '';
    input.dispatchEvent(new app.window.Event('input'));
    assert.deepEqual([...buy.querySelectorAll('tbody tr')].map(row => row.dataset.id), ['4']);
    assert.equal(sell.querySelectorAll('tbody input:checked').length, 2);
    assert.match(sell.querySelector('.see-totals').textContent, /Sell listing total/);
    assert.match(buy.querySelector('.see-totals').textContent, /Buy order commitment/);
    assert.equal(app.calls.length, 1);
});

test('collapsing and expanding Steam’s home panels hides and restores the enhanced lists without losing state', async t => {
    const app = boot(t, '', [pagedQuery('activelistings', [entry('1', 329, { name: 'Alpha' }), entry('2')]), pagedQuery('buyorders', [entry('3')])], undefined, 'en-US', { html: homeOrdersHTML() });
    const host = app.document.querySelector('#see-modern-market');
    const sell = host.querySelector('[data-see-order-kind=activelistings]');
    const buy = host.querySelector('[data-see-order-kind=buyorders]');
    const summary = app.document.querySelector('#summary');
    const panels = [...app.document.querySelectorAll('[data-see-native-market]')];
    assert.equal(panels.length, 2);
    for (const section of [sell, buy]) {
        assert.equal([...section.querySelectorAll('button')].some(button => /^(Select All|Deselect All)$/.test(button.textContent)), false);
    }
    app.search('Alpha');
    toggleOrderSelection(sell);
    toggleOrderSelection(buy);
    // Steam removes the panels on collapse, then creates fresh nodes on expansion.
    panels.forEach(panel => panel.remove());
    await waitFor(() => host.hidden);
    assert.ok(host.isConnected);
    assert.ok(!summary.closest('[hidden]'));
    assert.ok(!app.document.querySelector('#trending').closest('[hidden]'));
    const replacement = app.document.createElement('div');
    replacement.innerHTML = homeOrdersHTML();
    summary.parentElement.append(...replacement.querySelectorAll('#native-sell-panel, #native-buy-panel'));
    await waitFor(() => !host.hidden);
    assert.equal(app.document.querySelector('#see-modern-market'), host);
    assert.equal(app.document.querySelectorAll('[data-see-native-market]').length, 2);
    assert.equal(sell.querySelector('input[type=search]').value, 'Alpha');
    assert.equal(sell.querySelectorAll('tbody input:checked').length, 1);
    assert.equal(buy.querySelectorAll('tbody input:checked').length, 1);
    assert.equal(app.calls.length, 0);
});

test('home supports late native panels, preserves state on native replacement, and restores the original lists', async t => {
    const app = boot(t, '', [pagedQuery('activelistings', [entry('1')]), pagedQuery('buyorders', [entry('2')])], undefined, 'en-US', { html: '<div id="placeholder">Loading Steam panels</div>' });
    assert.equal(app.document.querySelector('#see-modern-market'), null);
    app.document.querySelector('#placeholder').outerHTML = homeOrdersHTML();
    await waitFor(() => app.document.querySelector('[data-see-order-kind=activelistings]'));
    const host = app.document.querySelector('#see-modern-market');
    const sell = host.querySelector('[data-see-order-kind=activelistings]');
    toggleOrderSelection(sell);
    const native = app.document.querySelector('#native-sell-panel');
    const replacement = native.cloneNode(true);
    replacement.removeAttribute('data-see-native-market');
    native.replaceWith(replacement);
    await waitFor(() => replacement.hasAttribute('data-see-native-market'));
    assert.equal(app.document.querySelector('#see-modern-market'), host);
    assert.equal(sell.querySelectorAll('tbody input:checked').length, 1);
    assert.equal(app.calls.length, 0);
    app.click('Show original Steam list');
    assert.equal(app.document.querySelector('#see-modern-market'), null);
    assert.equal(app.document.querySelector('[data-see-native-market]'), null);
    assert.equal(app.document.querySelector('#trending').textContent, 'Steam trending items and search');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    assert.equal(app.document.querySelector('#see-modern-market'), null);
});

test('home reuses pricing settings and cached snapshots while keeping buy-order colors and settings state separate', async t => {
    const app = boot(t, '', [pagedQuery('activelistings', [entry('1', 400, { type: 'Other' })]), pagedQuery('buyorders', [entry('2')])], pricingService(), 'en-US', {
        html: homeOrdersHTML(), pricing: true, settings: { SETTING_PRICE_OFFSET: -0.01 }
    });
    await waitFor(() => pricingDone(app));
    const sell = app.document.querySelector('[data-see-order-kind=activelistings]');
    const buy = app.document.querySelector('[data-see-order-kind=buyorders]');
    assert.equal(sell.querySelector('[data-see-price-rating]').dataset.seePriceRating, 'overpriced');
    assert.equal(buy.querySelector('[data-see-price-rating]'), null);
    const reads = app.calls.length;
    toggleOrderSelection(sell);
    toggleOrderSelection(buy);
    panelClick(sell, 'Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog tbody tr')?.cells[3].textContent === 'HK$2.99');
    assert.equal(app.calls.length, reads);
    assert.equal(app.click('SEE settings').disabled, true);
    app.click('Close');
    assert.equal(app.click('SEE settings').disabled, false);
    assert.ok(app.document.querySelector('.see-settings-dialog').open);
    assert.equal(buy.querySelectorAll('tbody input:checked').length, 1);
});

test('home Modify uses Steam directly when present and resumes an off-preview item on the full native list', async t => {
    let destination;
    const app = boot(t, '', [pagedQuery('activelistings', [entry('1'), entry('9007199254740993123')]), pagedQuery('buyorders', [])], undefined, 'en-US', { html: homeOrdersHTML(), navigate: url => {
        destination = url;
    } });
    const native = nativeModifyButton(app, '1');
    app.rows()[0].querySelector('button').click();
    await waitFor(() => native.opened.length === 1);
    assert.equal(destination, undefined);
    app.document.querySelector('.native-modify-dialog').remove();
    app.rows()[1].querySelector('button').click();
    await waitFor(() => destination);
    assert.equal(destination, 'https://steamcommunity.com/market/activelistings');
    const pending = app.window.sessionStorage.getItem('see-market-pending-modify');
    assert.equal(JSON.parse(pending).id, '9007199254740993123');
    const full = boot(t, 'activelistings', [pagedQuery('activelistings', [entry('9007199254740993123')])], undefined, 'en-US', { session: { 'see-market-pending-modify': pending } });
    const opened = nativeModifyButton(full, '9007199254740993123');
    await waitFor(() => opened.opened.length === 1);
    assert.equal(full.window.sessionStorage.getItem('see-market-pending-modify'), null);
    assert.equal(full.document.querySelector('.see-market-dialog'), null);
    assert.equal(full.calls.length, 0);
});

test('Modify recognizes the new queryResult pager and ignores stale home navigation requests', async t => {
    const id = '9007199254740993123';
    const app = boot(t, 'activelistings', [pagedQuery('activelistings', [entry(id)])], undefined, 'en-US', { session: { 'see-market-pending-modify': JSON.stringify({ id, createdAt: Date.now() - 600000 }) } });
    assert.equal(app.window.sessionStorage.getItem('see-market-pending-modify'), null);
    assert.equal(app.document.querySelector('dialog'), null);
    const pages = [];
    const pager = { queryResult: { data: { rgItems: [entry('1')] } }, cPerPage: 1, onChangePage: page => {
        pages.push(page);
        nativeModifyButton(app, id);
    } };
    const unrelated = nativeModifyButton(app, '1', pager);
    app.rows()[0].querySelector('button').click();
    await waitFor(() => app.document.querySelector('.native-modify-dialog'));
    assert.deepEqual(pages, [0]);
    assert.equal(unrelated.opened.length, 0);
});

test('replacing a standalone native grid keeps the script state and hides the new native copy', async t => {
    const app = boot(t, 'activelistings', [pagedQuery('activelistings', [entry('1')])]);
    toggleOrderSelection(app.document);
    const host = app.document.querySelector('#see-modern-market');
    app.document.querySelector('#native').outerHTML = `<div id="replacement">${nativeListGrid('activelistings')}</div>`;
    await waitFor(() => app.document.querySelector('#replacement').hasAttribute('data-see-native-market'));
    assert.equal(app.document.querySelector('#see-modern-market'), host);
    assert.equal(host.hasAttribute('data-see-native-market'), false);
    assert.equal(host.querySelectorAll('tbody input:checked').length, 1);
    assert.equal(app.calls.length, 0);
});

test('home-to-history navigation aborts both home tables and ignores late responses before remounting once', async t => {
    const buys = Array.from({ length: 70 }, (_, i) => entry(String(i + 1)));
    const buySeed = pagedQuery('buyorders', buys.slice(0, 15), buys.length);
    buySeed.queryKey[3] = 15;
    let pending, oldSignal, held = false;
    const app = boot(t, '', [pagedQuery('activelistings', [entry('1')]), buySeed], (url, options) => {
        const q = url.searchParams.get('q');
        if (q === 'QueryMyHistory') {
            return response({ data: { eResult: 1, rgItems: [historyEvent('1', Date.now())], cTotal: 1 } });
        }
        assert.equal(q, 'QueryMyBuyOrders');
        const [start, count] = JSON.parse(url.searchParams.get('qp'));
        const result = response({ data: { eResult: 1, rgItems: buys.slice(start, start + count), cTotal: buys.length } });
        if (!held) {
            held = true;
            oldSignal = options.signal;
            return new Promise(resolve => {
                pending = () => resolve(result);
            });
        }
        return result;
    }, 'en-US', { html: homeOrdersHTML() });
    await waitFor(() => pending);
    app.document.querySelector('main').innerHTML = navigation;
    app.window.history.pushState({}, '', '/market/history');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    await waitFor(() => app.document.querySelector('#see-modern-market tbody a'));
    assert.ok(oldSignal.aborted);
    pending();
    await new Promise(resolve => setTimeout(resolve, 30));
    assert.equal(app.document.querySelectorAll('#see-modern-market').length, 1);
    assert.equal(app.document.querySelector('[data-see-order-kind]'), null);
    app.document.querySelector('main').innerHTML = homeOrdersHTML();
    app.window.history.pushState({}, '', '/market/');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    await waitFor(() => app.document.querySelectorAll('[data-see-order-kind=buyorders] tbody tr').length === 70);
    assert.equal(app.document.querySelectorAll('#see-modern-market').length, 1);
    assert.equal(app.document.querySelectorAll('#see-market-settings').length, 1);
});

test('nonzero SSR pages cannot skip earlier orders and can seed history at their actual offset', async t => {
    const entries = Array.from({ length: 120 }, (_, i) => entry(String(i + 1)));
    const app = boot(t, 'buyorders', [pagedQuery('buyorders', entries.slice(50, 100), 120, 1)], pagedService('buyorders', entries));
    await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
    assert.equal(app.rows().length, 120);
    assert.equal(new Set(app.rows().map(row => row.dataset.id)).size, 120);
    assert.deepEqual(app.calls.map(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp'))[0]), [0, 100]);

    const events = Array.from({ length: 220 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    const history = boot(t, 'history', [pagedQuery('history', events.slice(100, 200), 220, 1, 100)], pagedService('history', events));
    await waitFor(() => !history.document.querySelector('[role=status]').textContent.startsWith('Loading'));
    assert.equal(history.document.querySelectorAll('tbody a').length, 100);
    assert.equal(history.document.querySelector('tbody a').textContent, 'History item 0');
    assert.equal(history.calls.length, 1);
    history.click('Next');
    await waitFor(() => history.document.querySelector('[aria-current=page]')?.textContent === '2');
    assert.equal(history.document.querySelector('tbody a').textContent, 'History item 100');
    assert.equal(history.calls.length, 1); // The nonzero SSR page is reused at its true offset.
    history.click('Next');
    await waitFor(() => history.document.querySelector('[aria-current=page]')?.textContent === '3');
    assert.equal(history.document.querySelectorAll('tbody a').length, 20);
    assert.deepEqual(history.calls.map(call => JSON.parse(new URL(call.url, history.window.location.origin).searchParams.get('qp'))[0]), [0, 200]);
});

test('sell listings and buy orders match Steam’s 44px lazy-loaded thumbnails', t => {
    for (const kind of ['activelistings', 'buyorders']) {
        const app = boot(t, kind, [query(kind, [entry('1', 329, { icon: 'test-icon' })])]);
        const image = app.document.querySelector('tbody .see-item-image');
        assert.ok(image);
        assert.equal(image.src, 'https://community.steamstatic.com/economy/image/test-icon/64fx64f');
        assert.equal(image.width, 44);
        assert.equal(image.height, 44);
        assert.equal(app.window.getComputedStyle(image).width, '44px');
        assert.equal(app.window.getComputedStyle(image).height, '44px');
        assert.equal(image.loading, 'lazy');
        assert.equal(image.alt, '');
        image.dispatchEvent(new app.window.Event('error'));
        assert.equal(app.document.querySelector('.see-item-image'), null);
        assert.ok(app.rows()[0].textContent.includes('Item 1'));
    }
});

test('orders use only Steam hex colors and retain localized labels for compact controls', t => {
    const good = entry('1');
    const invalid = entry('2');
    Object.assign(good.description, { name_color: 'b0C3D9', background_color: '393b3e' });
    Object.assign(invalid.description, { name_color: 'inherit', background_color: 'red; display:none' });
    for (const [kind, action, column] of [['activelistings', '修改', '上架时间'], ['buyorders', '取消', '数量']]) {
        const app = boot(t, kind, [query(kind, [good, invalid])], undefined, 'zh-CN');
        const [first, second] = app.rows();
        assert.equal(first.querySelector('a').style.color, 'rgb(176, 195, 217)');
        assert.equal(first.style.getPropertyValue('--see-item-color'), '#393b3e');
        assert.equal(second.querySelector('a').style.color, '');
        assert.equal(second.style.getPropertyValue('--see-item-color'), '');
        assert.equal(first.cells[2].dataset.label, column);
        const actionButton = first.querySelector('button');
        assert.equal(actionButton.title, action);
        assert.equal(actionButton.getAttribute('aria-label'), action);
    }
});

test('compatibility buy orders retain their existing Steam images', async t => {
    const imageURL = 'https://community.akamai.steamstatic.com/economy/image/test-icon/38fx38f';
    for (const kind of ['buyorders']) {
        const app = boot(t, kind, [], url => url.pathname === '/market/actions'
            ? response({}, 429)
            : response({ success: true, start: 0, total_count: 1, results_html: legacyRow('1', 'Item', { buy: kind === 'buyorders', history: kind === 'history', image: imageURL }) }));
        await waitFor(() => app.document.querySelector('.see-item-image'));
        const image = app.document.querySelector('.see-item-image');
        assert.equal(image.src, imageURL);
        assert.equal(image.width, 44);
        assert.equal(image.height, 44);
    }
});

test('untrusted compatibility image URLs are ignored', async t => {
    const app = boot(t, 'buyorders', [], url => url.pathname === '/market/actions' ? response({}, 429) : response({ success: true, total_count: 1, results_html: legacyRow('1', 'Item', { buy: true, image: 'https://untrusted.example/image.png' }) }));
    await waitFor(() => app.document.querySelector('tbody a'));
    assert.equal(app.document.querySelector('tbody img'), null);
});

test('unsupported Steam languages fall back to English', async t => {
    for (const kind of ['activelistings', 'buyorders', 'history']) {
        const app = boot(t, kind, [query(kind, [entry('1')])], historyService([historyEvent('1', Date.now())]), 'de-DE');
        if (kind === 'history') {
            await waitFor(() => app.document.querySelector('tbody a'));
        }
        const host = app.document.querySelector('#see-modern-market');
        assert.doesNotMatch(host.textContent, /\p{Script=Han}|\p{Script=Cyrillic}/u);
        for (const node of host.querySelectorAll('[aria-label], [title], [placeholder]')) {
            assert.doesNotMatch([node.getAttribute('aria-label'), node.getAttribute('title'), node.getAttribute('placeholder')].join(' '), /\p{Script=Han}/u);
        }
    }
});

test('name, dates and numeric prices toggle ascending/descending; missing typical prices stay last', t => {
    const app = boot(t, 'activelistings', [query('activelistings', [
        entry('1', 1050, { name: 'Zebra', time: 1795000000, typical: 100 }),
        entry('2', 329, { name: 'Alpha', time: 1795500000, typical: 200 }),
        entry('3', 900, { name: 'Beta', time: 1795200000 })
    ])]);
    for (const [label, ascending, descending] of [
        ['Name', ['2', '3', '1'], ['1', '3', '2']],
        ['Listed on', ['1', '3', '2'], ['2', '3', '1']],
        ['Asking price', ['2', '3', '1'], ['1', '3', '2']],
        ['Typical price', ['1', '2', '3'], ['2', '1', '3']]
    ]) {
        app.click(label);
        assert.deepEqual(app.rows().map(row => row.dataset.id), ascending);
        app.click(label);
        assert.deepEqual(app.rows().map(row => row.dataset.id), descending);
    }
    assert.equal(app.document.querySelector('th[aria-sort=descending] button').textContent, 'Typical price');
});

test('search covers types, games, localized and decimal prices; selection survives filtering and sorting', t => {
    const app = boot(t, 'activelistings', [query('activelistings', [
        entry('1', 329, { game: 'Steam', type: 'Trading Card' }),
        entry('2', 1050, { game: 'Other', type: 'Booster Pack' })
    ])]);
    for (const term of ['Trading Card', 'Steam', '3.29', '３．２９']) {
        app.search(term);
        assert.deepEqual(app.rows().map(row => row.dataset.id), ['1']);
    }
    toggleOrderSelection(app.document);
    app.search('Booster Pack');
    toggleOrderSelection(app.document);
    app.search('');
    app.click('Asking price');
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 2);
    toggleOrderSelection(app.document);
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 0);
});

test('buy orders load complete compatibility results when the new endpoint is rate limited', async t => {
    const app = boot(t, 'buyorders', [query('buyorders', [entry('1')], true)], url => {
        if (url.pathname === '/market/actions') {
            return response({}, 429);
        }
        assert.equal(url.pathname, '/market/mylistings');
        return response({ success: true, total_count: 1, results_html: legacyRow('1', 'First', { buy: true }) + legacyRow('2', 'Second', { buy: true }) + legacyRow('3', 'Third', { buy: true }) });
    });
    await waitFor(() => app.rows().length === 3);
    assert.equal(app.calls.length, 2);
    app.search('Second');
    assert.equal(app.rows()[0].querySelectorAll('td')[3].textContent, 'HK$ 3.29');
    assert.equal(app.rows()[0].querySelectorAll('td')[2].textContent, '0/99');
});

test('new queries advance by actual returned count when Steam clamps page sizes', async t => {
    const app = boot(t, 'buyorders', [], (url, options, number) => {
        const args = JSON.parse(url.searchParams.get('qp'));
        assert.equal(args[0], number === 1 ? 0 : 2);
        assert.equal(args[1], number === 1 ? 50 : 25);
        return response({ data: { eResult: 1, rgBuyOrders: number === 1 ? [entry('1'), entry('2')] : [entry('3')], bMore: number === 1 } });
    });
    await waitFor(() => app.rows().length === 3);
    assert.equal(app.calls.length, 2);
});

test('buy-order batches appear before loading completes and preserve search, sorting and selection', async t => {
    const makeEntries = (start, count) => Array.from({ length: count }, (_, i) => {
        const id = start + i;
        return entry(String(id), 329, { name: `${id % 2 === 0 ? 'Group' : 'Other'} ${id}`, quantity: id });
    });
    const pending = new Map();
    const app = boot(t, 'buyorders', [query('buyorders', makeEntries(1, 50), true)], url => {
        const [offset, count] = JSON.parse(url.searchParams.get('qp'));
        assert.equal(count, 25);
        return new Promise(resolve => pending.set(offset, resolve));
    });
    assert.equal(app.rows().length, 50);
    assert.ok(pending.has(50));
    app.search('Group');
    app.click('Quantity');
    toggleOrderSelection(app.document);
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 25);
    assert.ok([...app.document.querySelectorAll('button')].find(node => node.textContent === 'Cancel selected').disabled);

    pending.get(50)(response({ data: { eResult: 1, rgBuyOrders: makeEntries(51, 25), bMore: true } }));
    await waitFor(() => pending.has(75));
    assert.equal(app.rows().length, 37);
    assert.equal(app.document.querySelector('input[type=search]').value, 'Group');
    assert.equal(app.document.querySelector('th[aria-sort=ascending] button').textContent, 'Quantity');
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 25);
    assert.ok(app.document.querySelector('thead input').indeterminate);
    assert.match(app.document.querySelector('[role=status]').textContent, /75 loaded/);

    pending.get(75)(response({ data: { eResult: 1, rgBuyOrders: makeEntries(76, 5), bMore: false } }));
    await waitFor(() => ![...app.document.querySelectorAll('button')].find(node => node.textContent === 'Cancel selected').disabled);
    assert.equal(app.rows().length, 40);
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 25);
    assert.deepEqual(app.rows().map(row => Number(row.dataset.id)), Array.from({ length: 40 }, (_, i) => (i + 1) * 2));
    app.search('');
    assert.equal(app.rows().length, 80);
    assert.equal(new Set(app.rows().map(row => row.dataset.id)).size, 80);
});

test('already displayed buy orders survive failure of both remaining queries and compatibility fallback', async t => {
    const app = boot(t, 'buyorders', [query('buyorders', [entry('1'), entry('2')], true)], url => response({}, url.pathname === '/market/actions' ? 429 : 503));
    assert.equal(app.rows().length, 2);
    toggleOrderSelection(app.document);
    await waitFor(() => [...app.document.querySelectorAll('button')].some(node => node.textContent === 'Retry'));
    assert.equal(app.rows().length, 2);
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 2);
    assert.match(app.document.querySelector('[role=status]').textContent, /503/);
});

test('compatibility refresh uses current prices instead of stale SSR prices', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 329, { typical: 350 })])], url => {
        if (url.pathname === '/market/actions') {
            return response({}, 429);
        }
        return response({ success: true, total_count: 1, results_html: legacyRow('1', 'Item 1', { price: 'HK$ 4.29 (HK$ 3.73)' }) });
    });
    app.click('Refresh');
    await waitFor(() => app.rows()[0]?.querySelectorAll('td')[3].textContent.includes('4.29'));
    assert.equal(app.rows()[0].querySelectorAll('td')[4].textContent, 'HK$3.50');
});

test('Modify delegates to Steam even when script wallet metadata is missing', async t => {
    const app = boot(t, 'activelistings', [], url => url.pathname === '/market/actions'
        ? response({}, 429)
        : response({ success: true, total_count: 1, results_html: legacyRow('1', 'Item', { price: 'HK$ 3.29 (HK$ 2.87)' }) }));
    await waitFor(() => app.rows().length === 1);
    const native = nativeModifyButton(app, '1');
    app.click('Modify');
    assert.equal(app.document.querySelector('#see-modern-market dialog'), null);
    assert.deepEqual(native.opened, ['1']);
    assert.equal(app.calls.filter(call => call.options.method === 'POST').length, 0);
});

test('header selection is scoped to filtered rows and indicates partial selections', t => {
    const app = boot(t, 'buyorders', [query('buyorders', [entry('1', 329, { quantity: 20 }), entry('2', 329, { quantity: 3 })])]);
    app.click('Quantity');
    assert.deepEqual(app.rows().map(row => row.dataset.id), ['2', '1']);
    app.rows()[0].querySelector('input').click();
    assert.ok(app.document.querySelector('thead input').indeterminate);
    app.search('Item 1');
    app.document.querySelector('thead input').click();
    app.search('');
    assert.ok(app.document.querySelector('thead input').checked);
});

test('buy quantities show purchased/total on home and standalone tables while commitment uses remaining units', t => {
    const items = [entry('1', 100, { quantity: 1, total: 5 }), entry('2', 100, { quantity: 3, total: 3 }), entry('3', 100, { quantity: 0, total: 5 })];
    for (const route of ['', 'buyorders']) {
        const queries = [pagedQuery('buyorders', items), ...(route ? [] : [pagedQuery('activelistings', [])])];
        const app = boot(t, route, queries, undefined, 'en-US', route ? {} : { html: homeOrdersHTML() });
        const panel = app.document.querySelector(route ? '#see-modern-market' : '[data-see-order-kind=buyorders]');
        const quantities = () => [...panel.querySelectorAll('tbody tr[data-id]')].map(row => row.children[2].textContent);
        assert.deepEqual(quantities(), ['4/5', '0/3', '5/5']);
        assert.match(panel.querySelector('.see-totals').textContent, /Buy order commitment: HK\$4.00/);
        const search = panel.querySelector('input[type=search]');
        search.value = '4/5';
        search.dispatchEvent(new app.window.Event('input'));
        assert.deepEqual(quantities(), ['4/5']);
        assert.equal(app.calls.length, 0);
    }
});

test('buy quantities localize numbers and retain a usable total when older descriptions omit the original quantity', t => {
    for (const [language, locale] of [['english', 'en-US'], ['schinese', 'zh-CN'], ['russian', 'ru-RU']]) {
        const old = entry('2', 100, { quantity: 2 });
        delete old.order.quantity;
        const app = boot(t, 'buyorders', [pagedQuery('buyorders', [entry('1', 100, { quantity: 1, total: 5000 }), old])], undefined, 'en-US', { ssrLanguage: language });
        const format = value => value.toLocaleString(locale);
        assert.equal(app.rows()[0].children[2].textContent, `${format(4999)}/${format(5000)}`);
        assert.equal(app.rows()[1].children[2].textContent, '0/2');
    }
});

test('compatibility buy quantities parse purchased/total or combine fresh remaining units with the seeded original total', async t => {
    for (const quantity of ['4 / 5', '1']) {
        const app = boot(t, 'buyorders', [query('buyorders', [entry('1', 100, { quantity: 2, total: 5 })], true)], url => url.pathname === '/market/actions'
            ? response({}, 429)
            : response({ success: true, start: 0, total_count: 1, results_html: legacyRow('1', 'Item', { buy: true, quantity, price: 'HK$ 1.00' }) }));
        await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
        assert.equal(app.rows()[0].children[2].textContent, '4/5');
        assert.match(app.document.querySelector('.see-totals').textContent, /Buy order commitment: HK\$1.00/);
    }
});

test('native cancellations do not require a readable session cookie for sell listings or buy orders', async t => {
    const ids = ['9007199254740993123', '9007199254740993124'];
    for (const kind of ['activelistings', 'buyorders']) {
        const submitted = [];
        const app = boot(t, kind, [query(kind, ids.map(id => entry(id)))], (url, options) => {
            assert.equal(url.pathname, '/market/actions');
            assert.equal(options.method, 'POST');
            assert.equal(options.credentials, 'same-origin');
            assert.equal(options.headers['x-valve-request-type'], 'mutationAction');
            assert.equal(options.headers['Content-Type'], 'application/json; charset=utf-8');
            submitted.push(JSON.parse(options.body));
            return response({ data: 1 });
        }, 'en-US', { sessionCookie: false });
        assert.doesNotMatch(app.document.cookie, /sessionid=/);
        assert.equal(app.window.g_sessionID, undefined);
        toggleOrderSelection(app.document);
        app.click(kind === 'buyorders' ? 'Cancel selected' : 'Remove selected');
        await waitFor(() => /Successfully cancelled|operation stopped/.test(app.document.querySelector('[role=status]').textContent));
        assert.deepEqual(app.rows().map(row => row.dataset.id), []);
        assert.deepEqual(submitted, ids.map(id => ({ m: kind === 'buyorders' ? 'CancelBuyOrder' : 'CancelSellListing', mp: [id] })));
        assert.match(app.document.querySelector('[role=status]').textContent, /Successfully cancelled 2 items/);
        assert.equal(app.document.querySelectorAll('tbody input:checked').length, 0);
    }
});

test('single buy-order cancellation uses the native action without a session cookie and leaves other orders intact', async t => {
    const app = boot(t, 'buyorders', [query('buyorders', [entry('1'), entry('9007199254740993123')])], (url, options) => {
        assert.equal(url.pathname, '/market/actions');
        assert.deepEqual(JSON.parse(options.body), { m: 'CancelBuyOrder', mp: ['9007199254740993123'] });
        return response({ data: 1 });
    }, 'en-US', { sessionCookie: false });
    app.rows()[1].querySelector('button').click();
    await waitFor(() => /Successfully cancelled|operation stopped/.test(app.document.querySelector('[role=status]').textContent));
    assert.deepEqual(app.rows().map(row => row.dataset.id), ['1']);
    assert.equal(app.calls.length, 1);
});

test('sell removal accepts native success and stops on an ambiguous response', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1'), entry('2')])], (url, options, number) => response(number === 1 ? { data: 1 } : {}));
    toggleOrderSelection(app.document);
    app.click('Remove selected');
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('operation stopped'));
    assert.deepEqual(app.rows().map(row => row.dataset.id), ['2']);
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 1);
});

test('batch removal confirms hidden selections, sends exact string IDs and stops on application failure', async t => {
    const confirmations = [];
    const app = boot(t, 'activelistings', [query('activelistings', [entry('9007199254740993123', 329, { name: 'Hidden' }), entry('2', 329, { name: 'Visible' })])], (url, options) => {
        assert.equal(options.method, 'POST');
        assert.equal(url.pathname, '/market/actions');
        assert.deepEqual(JSON.parse(options.body), { m: 'CancelSellListing', mp: ['9007199254740993123'] });
        return response({ data: 2 });
    });
    toggleOrderSelection(app.document);
    app.search('Visible');
    app.window.confirm = message => {
 confirmations.push(message); return false; 
};
    app.click('Remove selected');
    assert.equal(app.calls.length, 0);
    app.window.confirm = message => {
 confirmations.push(message); return true; 
};
    app.click('Remove selected');
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('operation stopped'));
    assert.match(confirmations.at(-1), /Hidden selected items: 1/);
    assert.equal(app.calls.length, 1);
    assert.match(app.document.querySelector('[role=status]').textContent, /Steam did not confirm cancellation \(2\)/);
    app.search('');
    assert.equal(app.rows().length, 2);
    assert.equal(app.document.querySelectorAll('tbody input:checked').length, 2);
});

test('successful batch removal deletes only confirmed successes and updates zero counts', async t => {
    const app = boot(t, 'buyorders', [query('buyorders', [entry('1'), entry('2')])], (url, options) => {
        assert.equal(url.pathname, '/market/actions');
        assert.deepEqual(JSON.parse(options.body), { m: 'CancelBuyOrder', mp: [String(app.calls.length)] });
        return response({ data: 1 });
    });
    toggleOrderSelection(app.document);
    app.click('Cancel selected');
    await waitFor(() => app.calls.length === 2 && app.rows().length === 0);
    assert.match(app.document.querySelector('.see-status').textContent, /0 \/ 0/);
    assert.ok(app.document.querySelector('input[type=checkbox]').disabled);
});

test('native cancellation rejects failure codes, legacy success bodies and ambiguous results without retrying', async t => {
    for (const kind of ['activelistings', 'buyorders']) {
        for (const result of [{ data: 2 }, { data: 10 }, { data: 21 }, { data: null }, { data: true }, { data: { success: 1 } }, { success: 1 }, [], {}]) {
            const app = boot(t, kind, [query(kind, [entry('1'), entry('2')])], () => response(result), 'en-US', { sessionCookie: false });
            toggleOrderSelection(app.document);
            app.click(kind === 'buyorders' ? 'Cancel selected' : 'Remove selected');
            await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('operation stopped'));
            assert.deepEqual(app.rows().map(row => row.dataset.id), ['1', '2']);
            assert.equal(app.document.querySelectorAll('tbody input:checked').length, 2);
            assert.equal(app.calls.length, 1);
            assert.equal(app.calls[0].url, '/market/actions');
            assert.match(app.document.querySelector('[role=status]').textContent, /Cancelled 0 items; operation stopped: Steam did not confirm cancellation/);
        }
    }
});

test('a failed cancellation stops the batch after confirmed successes without retrying or falling back', async t => {
    for (const kind of ['activelistings', 'buyorders']) {
        for (const failure of [401, 403, 429, 503, 'network', 'json']) {
            const app = boot(t, kind, [query(kind, [entry('1'), entry('2'), entry('3')])], (url, options, call) => {
                assert.equal(url.pathname, '/market/actions');
                if (call === 1) {
                    return response({ data: 1 });
                }
                if (failure === 'network') {
                    throw new TypeError('Failed to fetch');
                }
                if (failure === 'json') {
                    return {
                        ok: true, status: 200, json: async () => {
                            throw new SyntaxError('Not JSON');
                        }
                    };
                }
                return response({}, failure);
            }, 'en-US', { sessionCookie: false });
            toggleOrderSelection(app.document);
            app.click(kind === 'buyorders' ? 'Cancel selected' : 'Remove selected');
            await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('operation stopped'));
            assert.deepEqual(app.rows().map(row => row.dataset.id), ['2', '3']);
            assert.equal(app.document.querySelectorAll('tbody input:checked').length, 2);
            assert.equal(app.calls.length, 2);
            assert.match(app.document.querySelector('[role=status]').textContent, /Cancelled 1 items; operation stopped/);
            assert.deepEqual(app.calls.map(call => JSON.parse(call.options.body).mp), [['1'], ['2']]);
        }
    }
});

test('Modify opens the matching Steam listing by exact ID, even for identically named items', t => {
    const ids = ['9007199254740993123', '9007199254740993124'];
    const app = boot(t, 'activelistings', [query('activelistings', ids.map(id => entry(id, 329, { name: 'Same item' })))]);
    const first = nativeModifyButton(app, ids[0]);
    const second = nativeModifyButton(app, ids[1]);
    app.rows()[1].querySelector('button').click();
    assert.deepEqual(first.opened, []);
    assert.deepEqual(second.opened, [ids[1]]);
    assert.equal(app.document.querySelector('[role=dialog]').dataset.listingid, ids[1]);
    assert.equal(app.document.querySelector('.see-market-dialog'), null);
    assert.equal(app.window.getComputedStyle(app.document.querySelector('#native')).display, 'contents');
    app.document.querySelector('.native-modify-dialog').remove();
    assert.equal(app.window.getComputedStyle(app.document.querySelector('#native')).display, 'none');
    assert.equal(app.calls.length, 0);
});

test('Modify uses the native pager before opening an off-page listing after filtering and sorting', async t => {
    const entries = Array.from({ length: 55 }, (_, i) => entry(String(i + 1)));
    const app = boot(t, 'activelistings', [query('activelistings', entries)]);
    const pages = [];
    let target;
    const initial = nativeModifyButton(app, '1', {
        query: { data: { rgItems: entries.slice(0, 50) } }, cPerPage: 50,
        onChangePage: page => {
            pages.push(page);
            initial.button.remove();
            app.window.setTimeout(() => {
                target = nativeModifyButton(app, '55');
            }, 20);
        }
    });
    app.click('Name');
    app.search('Item 55');
    app.click('Modify');
    await waitFor(() => app.document.querySelector('.native-modify-dialog'));
    assert.deepEqual(pages, [1]);
    assert.deepEqual(initial.opened, []);
    assert.deepEqual(target.opened, ['55']);
    assert.equal(app.document.querySelector('.see-market-dialog'), null);
    assert.equal(app.calls.length, 0);
});

test('Modify waits for native hydration and cancels safely on navigation', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1')]), query('buyorders', [])]);
    app.click('Modify');
    let native;
    app.window.setTimeout(() => {
        native = nativeModifyButton(app, '1');
    }, 20);
    await waitFor(() => app.document.querySelector('.native-modify-dialog'));
    assert.deepEqual(native.opened, ['1']);
    app.document.querySelector('.native-modify-dialog').remove();
    native.button.remove();
    app.click('Modify');
    app.window.history.pushState({}, '', '/market/buyorders');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    const late = nativeModifyButton(app, '1');
    await new Promise(resolve => setTimeout(resolve, 150));
    assert.deepEqual(late.opened, []);
    assert.equal(app.document.querySelector('.native-modify-dialog'), null);
});

test('missing native controls report a recoverable error without a script-drawn dialog', async t => {
    const abortSignal = { any: signals => AbortSignal.any(signals), timeout: ms => AbortSignal.timeout(ms === 15000 ? 20 : ms) };
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], undefined, 'en-US', { abortSignal });
    app.click('Modify');
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('could not be opened'));
    assert.equal(app.document.querySelector('dialog, [role=dialog]'), null);
    assert.equal(app.document.querySelector('tbody button').disabled, false);
    app.click('Modify');
    assert.equal(app.document.querySelector('tbody button').disabled, true);
});

test('history groups each localized action with its timestamp and preserves the corresponding price', async t => {
    const bought = historyEvent(1, Date.UTC(2026, 11, 12, 10));
    const sold = historyEvent(2, Date.UTC(2026, 11, 11, 10));
    sold.event_type = 3;
    sold.purchase = { received_amount: '235', received_currencyid: '2029' };
    const app = boot(t, 'history', [pagedQuery('history', [bought, sold])], undefined, 'zh-CN');
    await waitFor(() => app.document.querySelectorAll('.see-history tbody tr').length === 2);
    for (const [selector, event, action, price] of [['.see-purchased', bought, '已购入', '3.50'], ['.see-sold', sold, '已售出', '2.35']]) {
        const row = app.document.querySelector(selector);
        assert.equal(row.cells[1].textContent, new Date(event.time_listing).toLocaleString('zh-CN'));
        assert.equal(row.cells[2].querySelector('span').textContent, action);
        assert.ok(row.cells[2].textContent.endsWith(new Date(event.time_event).toLocaleString('zh-CN')));
        assert.ok(row.cells[3].textContent.endsWith(price));
    }
});

test('history uses 100 rows, supports numbered pages, jumps and a partial final page', async t => {
    const service = historyService(Array.from({ length: 225 }, (_, i) => historyEvent(i, Date.now() - i * 1000)));
    const app = boot(t, 'history', [], (url, options) => {
        assert.equal(options.headers['x-valve-request-type'], 'queryAction');
        return service(url);
    });
    await waitFor(() => app.document.querySelectorAll('tbody tr').length === 100);
    assert.deepEqual(JSON.parse(new URL(app.calls[0].url, app.window.location.origin).searchParams.get('qp')), [0, 100]);
    assert.match(app.document.querySelector('.see-history-pagination').textContent, /total pages unknown/);
    assert.equal(app.document.querySelector('[aria-label="Page number"]').max, '');
    app.click('2');
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '2');
    assert.equal(app.document.querySelectorAll('tbody tr').length, 100);
    const jump = app.document.querySelector('input[aria-label="Page number"]');
    jump.value = '3';
    app.document.querySelector('.see-history-pagination').dispatchEvent(new app.window.Event('submit', { cancelable: true }));
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '3');
    assert.equal(app.document.querySelectorAll('tbody tr').length, 25);
    assert.equal(JSON.parse(new URL(app.calls.at(-1).url, app.window.location.origin).searchParams.get('qp'))[0], 200);
    assert.match(app.document.querySelector('.see-history-pagination').textContent, /225 records \/ 3 pages/);
    assert.equal(app.click('Next').disabled, true);
});

test('history uses SSR rows during rate limits and never requests the removed HTML endpoint', async t => {
    const events = Array.from({ length: 50 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    const seed = { queryKey: ['history'], state: { data: { pages: [{ eresult: 1, events, more: true }], pageParams: [{ start: 0, count: 50 }] } } };
    const app = boot(t, 'history', [seed], url => {
        assert.equal(url.pathname, '/market/actions');
        assert.equal(url.searchParams.get('q'), 'QueryMyHistory');
        assert.deepEqual(JSON.parse(url.searchParams.get('qp')), [0, 100]);
        return response({}, 429);
    });
    await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
    assert.match(app.document.querySelector('[role=status]').textContent, /429/);
    assert.equal(app.document.querySelectorAll('tbody a').length, 50);
    assert.equal(app.document.querySelector('tbody img').width, 44);
    assert.equal(app.document.querySelector('tbody tr').children[3].textContent, 'HK$3.50');
    assert.equal(app.calls.length, 1);
});

test('empty history and malformed pages terminate without false totals or retry loops', async t => {
    const empty = boot(t, 'history', [], historyService([]));
    await waitFor(() => empty.document.querySelector('[role=status]').textContent === '0–0 / 0 records.');
    assert.match(empty.document.querySelector('tbody').textContent, /No market history/);
    for (const data of [{ eResult: 1, bMore: false }, { eResult: 1, rgEvents: [], bMore: true }, { eResult: 1, rgEvents: [] }]) {
        const app = boot(t, 'history', [], () => response({ data }));
        await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('valid market history'));
        assert.equal(app.calls.length, 1);
        assert.equal(app.document.querySelectorAll('tbody a').length, 0);
    }
});

test('a jump beyond unknown history keeps the current page and allows an earlier jump', async t => {
    const app = boot(t, 'history', [], historyService(Array.from({ length: 170 }, (_, i) => historyEvent(i, Date.now() - i * 1000))));
    await waitFor(() => app.document.querySelectorAll('tbody a').length === 100);
    const jump = app.document.querySelector('[aria-label="Page number"]');
    jump.value = '99';
    app.document.querySelector('.see-history-pagination').dispatchEvent(new app.window.Event('submit', { cancelable: true }));
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('Try an earlier page'));
    assert.equal(app.document.querySelectorAll('tbody a').length, 100);
    assert.equal(app.document.querySelector('[aria-current=page]').textContent, '1');
    app.click('Next');
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '2');
    assert.equal(app.document.querySelectorAll('tbody a').length, 70);
    assert.match(app.document.querySelector('.see-history-pagination').textContent, /170 records \/ 2 pages/);
});

test('duplicate history pages stop loading rather than repeating transactions', async t => {
    const events = Array.from({ length: 25 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    const app = boot(t, 'history', [], () => response({ data: { eResult: 1, rgEvents: events, bMore: true } }));
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('duplicate'));
    assert.equal(app.calls.length, 2);
    assert.equal(app.document.querySelectorAll('tbody a').length, 25);
});

test('a repeated short response on the next history page cannot be counted twice', async t => {
    const events = Array.from({ length: 100 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    const app = boot(t, 'history', [], url => {
        const [start] = JSON.parse(url.searchParams.get('qp'));
        const offset = start % events.length;
        return response({ data: { eResult: 1, rgItems: events.slice(offset, offset + 50), cTotal: 200 } });
    });
    await waitFor(() => app.document.querySelectorAll('tbody tr').length === 100);
    await searchHistory(app, { name: 'History item' });
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('duplicate'));
    assert.equal(app.calls.length, 3);
    assert.equal(app.document.querySelectorAll('tbody tr').length, 100);
});

test('history searches request and publish full 100-row pages, then the exact remaining count', async t => {
    const events = Array.from({ length: 225 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    for (const service of [pagedService('history', events), historyService(events)]) {
        const app = boot(t, 'history', [], service);
        await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
        const progress = [];
        const observer = new app.window.MutationObserver(records => {
            for (const record of records) {
                const match = record.addedNodes[0]?.textContent.match(/^Searching… (\d+)/);
                if (match) {
                    progress.push(Number(match[1]));
                }
            }
        });
        observer.observe(app.document.querySelector('[role=status]'), { childList: true });
        await searchHistory(app, { name: 'History item' });
        await waitFor(() => searchComplete(app));
        observer.disconnect();
        assert.deepEqual(progress, [100, 200, 225]);
        assert.deepEqual(app.calls.map(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp'))), [[0, 100], [100, 100], [200, 100]]);
        assert.match(app.document.querySelector('[role=status]').textContent, /Checked 225 records; found 225 matches/);
    }
});

test('history name search scans all batches and results paginate locally', async t => {
    const events = Array.from({ length: 520 }, (_, i) => historyEvent(i, Date.now() - i * 1000, `Needle ${i}`));
    const app = boot(t, 'history', [], historyService(events));
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { name: 'ＮＥＥＤＬＥ' });
    await waitFor(() => searchComplete(app));
    assert.match(app.document.querySelector('[role=status]').textContent, /520 matches/);
    assert.equal(app.document.querySelectorAll('tbody tr').length, 100);
    const before = app.calls.length;
    app.click('Next');
    assert.equal(app.calls.length, before);
    assert.equal(app.document.querySelectorAll('tbody tr').length, 100);
    assert.equal(app.document.querySelector('tbody a').textContent, 'Needle 100');
    app.document.querySelector('[aria-label="Page number"]').value = '6';
    app.document.querySelector('.see-history-pagination').dispatchEvent(new app.window.Event('submit', { cancelable: true }));
    assert.equal(app.calls.length, before);
    assert.equal(app.document.querySelectorAll('tbody tr').length, 20);
    assert.match(app.document.querySelector('tbody').textContent, /Needle 519/);
    assert.ok(app.calls.some(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp'))[0] === 500));
});

test('date-only history search uses binary page lookup and exact full timestamps', async t => {
    const base = new Date('2026-11-26T12:00:00').getTime();
    const events = Array.from({ length: 8192 }, (_, i) => historyEvent(i, base - i * 3600000));
    const app = boot(t, 'history', [], historyService(events));
    await waitFor(() => app.document.querySelector('tbody a'));
    await waitFor(() => !app.document.querySelector('[aria-label="Search history by item or game name"]').disabled);
    const before = app.calls.length;
    await searchHistory(app, { from: '2026-03-01', to: '2026-03-02' });
    await waitFor(() => searchComplete(app));
    assert.match(app.document.querySelector('[role=status]').textContent, /48 matches/);
    assert.equal(app.document.querySelectorAll('tbody tr').length, 48);
    const queries = app.calls.slice(before);
    assert.ok(queries.length < 35, `Expected a binary lookup, received ${queries.length} page requests`);
    assert.ok(queries.some(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp'))[0] > 1000));
    for (const row of app.document.querySelectorAll('tbody tr')) {
        assert.match(row.children[2].textContent, /3\/[12]\/2026/);
        assert.equal(row.children[3].textContent, 'HK$3.50');
    }
});

test('date boundaries include the full final day and do not confuse identical dates in different years', async t => {
    const events = [
        historyEvent('newer', new Date('2026-03-02T00:00:00').getTime()),
        historyEvent('late', new Date('2026-03-01T23:59:59.999').getTime()),
        historyEvent('early', new Date('2026-03-01T00:00:00').getTime()),
        historyEvent('older', new Date('2025-03-01T12:00:00').getTime())
    ];
    const app = boot(t, 'history', [], historyService(events));
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { from: '2026-03-01', to: '2026-03-01' });
    await waitFor(() => searchComplete(app));
    assert.deepEqual([...app.document.querySelectorAll('tbody a')].map(a => a.textContent), ['History item late', 'History item early']);
    assert.equal(app.calls.filter(call => new URL(call.url, app.window.location.origin).pathname === '/market/actions').length, 1);
});

test('date lookup retains all equal timestamps across page boundaries', async t => {
    const times = [
        ...Array(12).fill(new Date('2026-03-02T00:00:00').getTime()),
        ...Array(50).fill(new Date('2026-03-01T00:00:00').getTime()),
        ...Array(16).fill(new Date('2026-02-28T23:59:59.999').getTime())
    ];
    const events = times.map((time, i) => historyEvent(i, time));
    const app = boot(t, 'history', [], historyService(events));
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { from: '2026-03-01', to: '2026-03-01' });
    await waitFor(() => searchComplete(app));
    assert.equal(app.document.querySelectorAll('tbody a').length, 50);
    assert.deepEqual([...app.document.querySelectorAll('tbody a')].map(a => a.textContent), events.slice(12, 62).map(event => event.description.name));
});

test('name and date criteria are combined, and either date bound can be omitted', async t => {
    const events = [
        historyEvent('1', new Date('2026-03-03T12:00:00').getTime(), 'Needle new'),
        historyEvent('2', new Date('2026-03-02T12:00:00').getTime(), 'Other'),
        historyEvent('3', new Date('2026-03-01T12:00:00').getTime(), 'Needle old')
    ];
    const app = boot(t, 'history', [], historyService(events));
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { name: 'needle', from: '2026-03-02' });
    await waitFor(() => searchComplete(app));
    assert.deepEqual([...app.document.querySelectorAll('tbody a')].map(a => a.textContent), ['Needle new']);
    await searchHistory(app, { to: '2026-03-02' });
    await waitFor(() => searchComplete(app));
    assert.deepEqual([...app.document.querySelectorAll('tbody a')].map(a => a.textContent), ['Other', 'Needle old']);
});

test('a date range outside the recorded history returns no matches', async t => {
    const events = Array.from({ length: 60 }, (_, i) => historyEvent(i, new Date('2026-03-01T12:00:00').getTime() - i * 3600000));
    const app = boot(t, 'history', [], historyService(events));
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { from: '2027-01-01', to: '2027-01-02' });
    await waitFor(() => searchComplete(app));
    assert.match(app.document.querySelector('[role=status]').textContent, /0 matches/);
    assert.equal(app.document.querySelectorAll('tbody a').length, 0);
});

test('history search rejects empty criteria and reversed dates before sending requests', async t => {
    const app = boot(t, 'history', [], historyService([historyEvent('1', Date.now())]));
    await waitFor(() => app.document.querySelector('tbody a'));
    const before = app.calls.length;
    await searchHistory(app);
    assert.match(app.document.querySelector('[role=status]').textContent, /Enter an item or game name/);
    await searchHistory(app, { from: '2026-03-02', to: '2026-03-01' });
    assert.match(app.document.querySelector('[role=status]').textContent, /valid date range/);
    assert.equal(app.calls.length, before);
});

test('stopping history name search aborts the pending request and retains results already found', async t => {
    const events = Array.from({ length: 520 }, (_, i) => historyEvent(i, Date.now() - i * 1000, i === 0 ? 'Needle' : 'Other'));
    const service = historyService(events);
    let pendingSignal;
    const app = boot(t, 'history', [], (url, options) => {
        if (JSON.parse(url.searchParams.get('qp'))[0] === 500) {
            pendingSignal = options.signal;
            return new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true }));
        }
        return service(url);
    });
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { name: 'Needle' });
    await waitFor(() => pendingSignal);
    assert.equal(app.document.querySelectorAll('tbody a').length, 1);
    app.click('Stop search');
    await waitFor(() => app.document.querySelector('[role=status]').textContent.startsWith('Search stopped.'));
    assert.ok(pendingSignal.aborted);
    assert.equal(app.document.querySelector('tbody a').textContent, 'Needle');
    assert.ok(!app.document.querySelector('[aria-label="Search history by item or game name"]').disabled);
    app.click('Clear search');
    await waitFor(() => app.document.querySelectorAll('tbody a').length === 100);
});

test('stopping during binary date lookup also aborts immediately', async t => {
    const events = Array.from({ length: 2000 }, (_, i) => historyEvent(i, Date.now() - i * 3600000));
    const service = historyService(events);
    let pendingSignal;
    const app = boot(t, 'history', [], (url, options) => {
        if (JSON.parse(url.searchParams.get('qp'))[0] >= 500) {
            pendingSignal = options.signal;
            return new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true }));
        }
        return service(url);
    });
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { from: '2025-03-01' });
    await waitFor(() => pendingSignal);
    app.click('Stop search');
    await waitFor(() => app.document.querySelector('[role=status]').textContent.startsWith('Search stopped.'));
    assert.ok(pendingSignal.aborted);
    assert.equal(app.document.querySelectorAll('tbody a').length, 0);
});

test('date search reports failure instead of guessing years when the timestamp endpoint fails', async t => {
    const events = Array.from({ length: 2000 }, (_, i) => historyEvent(i, Date.now() - i * 3600000));
    const service = historyService(events);
    const app = boot(t, 'history', [], url => JSON.parse(url.searchParams.get('qp'))[0] >= 500 ? response({}, 429) : service(url));
    await waitFor(() => app.document.querySelector('tbody a'));
    await searchHistory(app, { from: '2025-03-01' });
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('Search stopped:'));
    assert.match(app.document.querySelector('[role=status]').textContent, /429/);
    assert.equal(app.document.querySelectorAll('tbody a').length, 0);
});

test('history fills a display page from clamped responses without skipping offsets', async t => {
    const offsets = [];
    const service = historyService(Array.from({ length: 130 }, (_, i) => historyEvent(i, Date.now() - i * 1000)), 25);
    const app = boot(t, 'history', [], url => {
        const [start] = JSON.parse(url.searchParams.get('qp'));
        offsets.push(start);
        return service(url);
    });
    await waitFor(() => app.document.querySelectorAll('tbody tr').length === 100);
    assert.deepEqual(offsets, [0, 25, 50, 75]);
    app.click('Next');
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '2');
    assert.equal(app.document.querySelectorAll('tbody tr').length, 30);
    assert.deepEqual(offsets, [0, 25, 50, 75, 100, 125]);
});

test('history errors retain the current page and provide retry; loading disables pagination', async t => {
    let fail = false;
    const service = historyService(Array.from({ length: 1000 }, (_, i) => historyEvent(i, Date.now() - i * 1000)));
    const app = boot(t, 'history', [], url => {
        if (fail) {
            return response({}, 429);
        }
        return service(url);
    });
    await waitFor(() => app.document.querySelectorAll('tbody tr').length === 100);
    fail = true;
    app.click('Next');
    assert.ok(app.document.querySelector('.see-history-pagination button').disabled);
    await waitFor(() => app.document.querySelector('[role=status]').textContent.includes('429'));
    assert.equal(app.document.querySelectorAll('tbody tr').length, 100);
    assert.equal(app.document.querySelector('[aria-current=page]').textContent, '1');
    fail = false;
    app.click('Retry');
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '2');
});

test('fixed history pages issue one native 100-row request at a time without a page-size selector', async t => {
    const events = Array.from({ length: 225 }, (_, i) => historyEvent(i, Date.now() - i * 1000));
    const app = boot(t, 'history', [], pagedService('history', events));
    await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
    assert.equal(app.document.querySelectorAll('tbody tr').length, 100);
    assert.equal(app.calls.length, 1);
    assert.equal(app.document.querySelector('.see-history-pagination select'), null);
    app.click('Next');
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '2');
    assert.equal(app.document.querySelectorAll('tbody tr').length, 100);
    assert.equal(app.document.querySelector('tbody a').textContent, 'History item 100');
    const jump = app.document.querySelector('[aria-label="Page number"]');
    jump.value = '3';
    app.document.querySelector('.see-history-pagination').dispatchEvent(new app.window.Event('submit', { cancelable: true }));
    await waitFor(() => app.document.querySelector('[aria-current=page]')?.textContent === '3');
    assert.equal(app.document.querySelectorAll('tbody tr').length, 25);
    assert.equal(app.document.querySelector('tbody a').textContent, 'History item 200');
    assert.deepEqual(app.calls.map(call => JSON.parse(new URL(call.url, app.window.location.origin).searchParams.get('qp'))), [[0, 100], [100, 100], [200, 100]]);
    assert.equal(app.document.querySelector('.see-history-pagination select'), null);
});

test('a native 50-row preview is replaced by one coherent 100-row response, without mixing old and new transactions', async t => {
    const old = Array.from({ length: 50 }, (_, i) => historyEvent(i, Date.now() - i * 1000, `Old ${i}`));
    const fresh = Array.from({ length: 100 }, (_, i) => historyEvent(i + 1000, Date.now() - i * 1000, `Fresh ${i}`));
    let finish;
    const app = boot(t, 'history', [pagedQuery('history', old, 300)], (url, options) => {
        assert.deepEqual(JSON.parse(url.searchParams.get('qp')), [0, 100]);
        assert.equal(options.headers['x-valve-request-type'], 'queryAction');
        return new Promise(resolve => {
            finish = resolve;
        });
    });
    await waitFor(() => finish);
    assert.equal(app.document.querySelectorAll('tbody a').length, 50);
    assert.equal(app.document.querySelector('tbody a').textContent, 'Old 0');
    finish(response({ data: { eResult: 1, rgItems: fresh, cTotal: 300 } }));
    await waitFor(() => !app.document.querySelector('[role=status]').textContent.startsWith('Loading'));
    assert.deepEqual([...app.document.querySelectorAll('tbody a')].map(node => node.textContent), fresh.map(event => event.description.name));
    assert.equal(app.calls.length, 1);
    assert.equal(app.document.querySelector('[aria-label="Page number"]').max, '3');
});

test('untrusted names render as text; native content can be restored; SPA navigation remounts once', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 329, { name: '<img src=x onerror=alert(1)>' })]), query('buyorders', [])]);
    assert.equal(app.document.querySelectorAll('#see-modern-market img').length, 0);
    assert.match(app.rows()[0].textContent, /<img/);
    app.click('Show original Steam list');
    assert.equal(app.document.querySelector('#see-modern-market'), null);
    assert.ok(!app.document.querySelector('#native').hasAttribute('data-see-native-market'));
    app.window.history.pushState({}, '', '/market/buyorders');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    await waitFor(() => app.document.querySelector('#see-modern-market'));
    assert.equal(app.document.querySelectorAll('#see-modern-market').length, 1);
    assert.match(app.document.querySelector('#see-modern-market').textContent, /Buy orders/);
});

test('totals include quantities, separate currencies, and track hidden selections', t => {
    const a = entry('1', 329);
    a.listing.asset.amount = '3';
    const b = entry('2', 120, { name: 'Beta' });
    b.listing.currencyid = '2001';
    const c = entry('3', 100);
    c.listing.currencyid = '29';
    const app = boot(t, 'activelistings', [query('activelistings', [a, b, c])]);
    const totals = () => app.document.querySelector('.see-totals').textContent;
    assert.match(totals(), /HK\$10.87 buyer pays \/ HK\$9.19 you receive/);
    assert.match(totals(), /\$1.20 buyer pays \/ \$0.78 you receive/);
    toggleOrderSelection(app.document);
    app.search('Beta');
    assert.match(totals(), /Filtered: \$1.20/);
    assert.match(totals(), /Selected: HK\$10.87/);
    assert.equal([...app.document.querySelectorAll('button')].some(b => /^Select (5|25)$/.test(b.textContent)), false);
    const buy = boot(t, 'buyorders', [query('buyorders', [entry('3', 329, { quantity: 4 })])]);
    assert.match(buy.document.querySelector('.see-totals').textContent, /Buy order commitment: HK\$13.16/);
});

const walletRules = { wallet_currency: 29, wallet_market_minimum: '8', wallet_currency_increment: '1' };
const feeRules = { steam_fee: { fee_rate: 0.05 }, publisher_fee: { fee_rate: 0.1 } };
const bookData = (ask = 300, count = 20) => ({
    amtMinSellOrder: ask, amtMaxBuyOrder: ask - 1, eCurrency: 29,
    rgCompactSellOrders: Array.from({ length: count }, (_, i) => [ask + i, 2 + i]).flat(),
    rgCompactBuyOrders: Array.from({ length: count }, (_, i) => [ask - 1 - i, 1 + i]).flat()
});

function pricingService({ history = [[new Date().toISOString(), 3, '1']], book = bookData(250), wallet = { ...walletRules, wallet_market_minimum: '1' }, fees = { steam_fee: {}, publisher_fee: {} } } = {}) {
    return (url, options) => {
        assert.notEqual(options?.method, 'POST', 'Price checking and selection must never modify listings');
        if (url.pathname === '/market/actions' && url.searchParams.get('q') === 'QueryUserBillingInfo') {
            assert.equal(options.headers['x-valve-request-type'], 'queryAction');
            assert.deepEqual(JSON.parse(url.searchParams.get('qp')), []);
            return response({ data: { success: true, wallet_info: wallet } });
        }
        if (url.pathname === '/market/orderbook') {
            return response({ data: { success: true, data: book } });
        }
        if (url.pathname === '/market/pricehistory/') {
            return response({ success: true, prices: history });
        }
        assert.equal(url.searchParams.get('q'), 'QueryFeeStructure');
        return response({ data: fees });
    };
}

const pricingDone = app => /complete|could not|stopped/i.test(app.document.querySelector('.see-price-status')?.textContent || '');

test('price checks use the current billing action after Steam removed the legacy wallet endpoint', async t => {
    const normal = pricingService();
    const entries = [400, 300, 200].map((price, i) => entry(String(i + 1), price, { name: 'Same Item', type: 'Other' }));
    const app = boot(t, 'activelistings', [query('activelistings', entries)], (url, options) => {
        if (url.pathname.replace(/\/$/, '') === '/market/userbillinginfo') {
            return response({}, 404);
        }
        return normal(url, options);
    }, 'en-US', { pricing: true });
    await waitFor(() => pricingDone(app));
    assert.deepEqual(app.rows().map(row => row.querySelector('[data-see-price-rating]').dataset.seePriceRating), ['overpriced', 'fair', 'underpriced']);
    app.click('Select overpriced');
    assert.deepEqual(app.rows().filter(row => row.querySelector('input').checked).map(row => row.dataset.id), ['1']);
    assert.equal(app.calls.filter(call => call.url.includes('QueryUserBillingInfo')).length, 1);
    assert.equal(app.calls.some(call => call.url.startsWith('/market/userbillinginfo')), false);
});

test('sell prices use the upstream reference rather than typical prices; selection is filtered and additive', async t => {
    const entries = [400, 300, 200, 450].map((price, i) => entry(String(i + 1), price, { name: 'Same Item', type: 'Other', typical: 999 }));
    const app = boot(t, 'activelistings', [query('activelistings', entries)], pricingService(), 'en-US', { pricing: true, settings: { SETTING_PRICE_OFFSET: 99 } });
    const checkbox = app.rows()[2].querySelector('input');
    checkbox.checked = true;
    checkbox.dispatchEvent(new app.window.Event('change'));
    checkbox.focus();
    assert.equal(app.click('Select overpriced').disabled, true);
    await waitFor(() => pricingDone(app));
    assert.equal(app.document.activeElement, checkbox);
    const cells = app.rows().map(row => row.querySelector('[data-see-price-rating]'));
    assert.deepEqual(cells.map(cell => cell.dataset.seePriceRating), ['overpriced', 'fair', 'underpriced', 'overpriced']);
    assert.deepEqual(cells.slice(0, 3).map(cell => app.window.getComputedStyle(cell).color), ['rgb(255, 149, 146)', 'rgb(157, 196, 115)', 'rgb(245, 225, 71)']);
    assert.match(cells[0].title, /Calculated price: HK\$3.00 · Overpriced/);
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, 1);
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/pricehistory/')).length, 1);
    app.search('4.00');
    app.click('Select overpriced');
    app.search('');
    assert.deepEqual(app.rows().filter(row => row.querySelector('input').checked).map(row => row.dataset.id), ['1', '3']);
    app.click('Select overpriced');
    assert.deepEqual(app.rows().filter(row => row.querySelector('input').checked).map(row => row.dataset.id), ['1', '3', '4']);
    assert.equal(app.document.querySelector('dialog'), null);
});

test('fee-aware comparison uses buyer-paid unit prices and configured card bounds', async t => {
    const card = entry('1', 300);
    const foil = entry('2', 300);
    foil.description.tags.push({ category: 'cardborder', internal_name: 'cardborder_1' });
    const app = boot(t, 'activelistings', [query('activelistings', [card, foil])], pricingService({ fees: feeRules, wallet: walletRules, book: bookData(200), history: [[new Date().toISOString(), 3.004, '2']] }), 'en-US', { pricing: true });
    await waitFor(() => pricingDone(app));
    const cells = app.rows().map(row => row.querySelector('[data-see-price-rating]'));
    assert.match(cells[0].title, /HK\$2.50 · Overpriced/);
    assert.match(cells[1].title, /HK\$3.00 · Fair price/);
});

test('listing-only and buy-order algorithms skip unused price history requests', async t => {
    for (const [algorithm, reference] of [[2, '2.50'], [3, '2.49']]) {
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], pricingService(), 'en-US', { pricing: true, settings: { SETTING_PRICE_ALGORITHM: algorithm } });
        await waitFor(() => pricingDone(app));
        assert.ok(app.rows()[0].querySelector('[data-see-price-rating]').title.includes(`HK$${reference}`));
        assert.equal(app.calls.some(call => call.url.startsWith('/market/pricehistory/')), false);
    }
});

test('repricing applies the configured offset to buyer-paid prices while colors keep the unoffset reference', async t => {
    for (const [offset, ask, seller] of [[-0.01, 299, 260], [0.01, 301, 262], [0, 300, 261]]) {
        const normal = pricingService({ fees: feeRules, wallet: walletRules, book: bookData(300) });
        const submitted = [];
        const app = boot(t, 'activelistings', [query('activelistings', [entry('9007199254740993123', 400, { type: 'Other' })])], (url, options) => {
            if (options.method === 'POST') {
                submitted.push(JSON.parse(options.body));
                return response({ data: { eResult: 1, eUpdateResult: 1 } });
            }
            return normal(url, options);
        }, 'en-US', { pricing: true, settings: { SETTING_PRICE_ALGORITHM: 2, SETTING_PRICE_OFFSET: offset } });
        await waitFor(() => pricingDone(app));
        const cell = app.rows()[0].querySelector('[data-see-price-rating]');
        assert.equal(cell.dataset.seePriceRating, 'overpriced');
        assert.match(cell.title, /Calculated price: HK\$3.00/);
        const reads = app.calls.length;
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
        const preview = app.document.querySelector('.see-reprice-dialog');
        assert.equal(preview.querySelectorAll('th')[2].textContent, 'Calculated price');
        assert.equal(preview.querySelector('tbody tr').cells[2].textContent, 'HK$3.00');
        assert.equal(preview.querySelector('tbody tr').cells[3].textContent, `HK$${(ask / 100).toFixed(2)}`);
        assert.equal(app.calls.length, reads);
        app.click('Apply price changes');
        await waitFor(() => preview.textContent.includes('Updated 1 listings.'));
        assert.deepEqual(submitted, [{ m: 'UpdateSellListingPrice', mp: ['9007199254740993123', seller, 2029] }]);
        assert.ok(app.rows()[0].textContent.includes(`HK$${(ask / 100).toFixed(2)}`));
    }
});

test('colors and submitted reprices follow all four algorithms, including weighted history and missing buy orders', async t => {
    const now = Date.now();
    const history = [[new Date(now - 3600000).toISOString(), 4, '1'], [new Date(now - 7200000).toISOString(), 6, '3'], [new Date(now - 14400000).toISOString(), 100, '999']];
    for (const [algorithm, buy, reference, rating] of [[1, 200, 550, 'underpriced'], [2, 200, 300, 'overpriced'], [3, 200, 200, 'overpriced'], [4, 200, 550, 'underpriced'], [3, 0, 300, 'overpriced'], [3, -2, 300, 'overpriced']]) {
        const normal = pricingService({ book: { ...bookData(300), amtMaxBuyOrder: buy }, history });
        const submitted = [];
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], (url, options) => {
            if (options.method === 'POST') {
                submitted.push(JSON.parse(options.body).mp);
                return response({ data: { eResult: 1, eUpdateResult: 1 } });
            }
            return normal(url, options);
        }, 'en-US', { pricing: true, settings: { SETTING_PRICE_ALGORITHM: algorithm, SETTING_PRICE_OFFSET: -0.01, SETTING_PRICE_HISTORY_HOURS: 3 } });
        await waitFor(() => pricingDone(app));
        const cell = app.rows()[0].querySelector('[data-see-price-rating]');
        assert.equal(cell.dataset.seePriceRating, rating);
        assert.ok(cell.title.includes(`HK$${(reference / 100).toFixed(2)}`), cell.title);
        const reads = app.calls.length;
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
        const preview = app.document.querySelector('.see-reprice-dialog');
        assert.equal(preview.querySelector('tbody tr').cells[2].textContent, `HK$${(reference / 100).toFixed(2)}`);
        assert.equal(preview.querySelector('tbody tr').cells[3].textContent, `HK$${((reference - 1) / 100).toFixed(2)}`);
        assert.equal(app.calls.length, reads);
        assert.equal(app.calls.some(call => call.url.startsWith('/market/pricehistory/')), algorithm === 1 || algorithm === 4);
        assert.equal(app.calls.some(call => call.url.startsWith('/market/orderbook')), algorithm !== 4);
        app.click('Apply price changes');
        await waitFor(() => preview.textContent.includes('Updated 1 listings.'));
        assert.deepEqual(submitted, [['1', reference - 1, 2029]]);
    }
});

test('offsets apply before minimum and maximum limits, then respect wallet rounding', async t => {
    const cases = [
        { ask: 300, offset: -10, minimum: 2, maximum: 4, expected: 200 },
        { ask: 300, offset: 10, minimum: 2, maximum: 4, expected: 400 },
        { ask: 800, offset: -4.01, minimum: 2, maximum: 5, expected: 399 },
        { ask: 100, offset: 3, minimum: 2, maximum: 6, expected: 400 },
        { ask: 299, offset: -0.01, minimum: 2.85, maximum: 3.05, expected: 290, rounding: true }
    ];
    for (const { ask, offset, minimum, maximum, expected, rounding } of cases) {
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 1000, { type: 'Other' })])], pricingService({
            book: { ...bookData(ask), amtMaxBuyOrder: 0 },
            ...(rounding ? { wallet: { ...walletRules, wallet_market_minimum: '10', wallet_currency_increment: '10' }, fees: { steam_fee: { fee_rate: 0.05, fee_cap: '10' }, publisher_fee: { fee_rate: 0.1, fee_cap: '20' } } } : {})
        }), 'en-US', { settings: { SETTING_PRICE_ALGORITHM: 2, SETTING_PRICE_OFFSET: offset, SETTING_MIN_MISC_PRICE: minimum, SETTING_MAX_MISC_PRICE: maximum } });
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
        assert.equal(app.document.querySelector('.see-reprice-dialog tbody tr').cells[3].textContent, `HK$${(expected / 100).toFixed(2)}`);
        assert.equal(app.calls.some(call => call.options.method === 'POST'), false);
    }
});

test('repricing follows the low-quantity setting used by price colors', async t => {
    for (const [ignoreLowest, reference] of [[1, 300], [0, 200]]) {
        const book = { ...bookData(200), amtMaxBuyOrder: 100, rgCompactSellOrders: [200, 1, 300, 20] };
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], pricingService({ book }), 'en-US', {
            pricing: true, settings: { SETTING_PRICE_ALGORITHM: 2, SETTING_PRICE_OFFSET: -0.01, SETTING_PRICE_IGNORE_LOWEST_Q: ignoreLowest }
        });
        await waitFor(() => pricingDone(app));
        assert.ok(app.rows()[0].querySelector('[data-see-price-rating]').title.includes(`HK$${(reference / 100).toFixed(2)}`));
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
        assert.equal(app.document.querySelector('.see-reprice-dialog tbody tr').cells[3].textContent, `HK$${((reference - 1) / 100).toFixed(2)}`);
    }
});

test('settings changes and Refresh prices reuse or replace the history snapshot for both colors and repricing', async t => {
    let price = 3;
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 600, { type: 'Other' })])], (url, options) => pricingService({ history: [[new Date().toISOString(), price, '1']] })(url, options), 'en-US', { pricing: true, settings: { SETTING_PRICE_ALGORITHM: 2 } });
    await waitFor(() => pricingDone(app));
    const initial = app.calls.length;
    app.click('SEE settings');
    app.document.querySelector('#SETTING_PRICE_ALGORITHM').value = '4';
    app.document.querySelector('#SETTING_PRICE_OFFSET').value = '-0.01';
    app.click('Save settings');
    await waitFor(() => app.rows()[0].querySelector('[data-see-price-rating]').title.includes('HK$3.00'));
    assert.equal(app.calls.length, initial + 1);
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
    assert.equal(app.document.querySelector('.see-reprice-dialog tbody tr').cells[3].textContent, 'HK$2.99');
    assert.equal(app.calls.length, initial + 1);
    price = 4.5;
    app.click('Refresh prices');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog tbody tr')?.cells[3].textContent === 'HK$4.49');
    assert.equal(app.calls.length, initial + 4); // Wallet, fee rules and history; no order book for algorithm 4.
    app.click('Close');
    await waitFor(() => app.rows()[0].querySelector('[data-see-price-rating]').title.includes('HK$4.50'));
    assert.equal(app.calls.length, initial + 4);
});

test('history-based repricing stops when its required history is unavailable', async t => {
    for (const algorithm of [1, 4]) {
        const normal = pricingService();
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], (url, options) => url.pathname === '/market/pricehistory/' ? response({ success: false }) : normal(url, options), 'en-US', { settings: { SETTING_PRICE_ALGORITHM: algorithm } });
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('Could not prepare prices'));
        assert.match(app.document.querySelector('.see-reprice-dialog').textContent, /Steam price history is unavailable/);
        assert.equal([...app.document.querySelectorAll('.see-reprice-dialog button')].find(button => button.textContent === 'Apply price changes').disabled, true);
        assert.equal(app.calls.some(call => call.options.method === 'POST'), false);
    }
});

test('finished checks distinguish failed prices from pending work and check non-commodity items', async t => {
    const unique = entry('3', 300, { name: 'Unique item', type: 'Other' });
    unique.description.commodity = false;
    const normal = pricingService();
    let finish;
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 300, { name: 'Checked', type: 'Other' }), entry('2', 300, { name: 'Unavailable', type: 'Other' }), unique])], (url, options) => {
        if (url.pathname === '/market/orderbook' && JSON.parse(url.searchParams.get('qp'))[1] === '123-Unavailable') {
            return new Promise(resolve => {
                finish = resolve;
            });
        }
        return normal(url, options);
    }, 'en-US', { pricing: true });
    await waitFor(() => finish);
    const cells = () => app.rows().map(row => row.querySelector('[data-see-price-rating]'));
    assert.equal(cells()[0].dataset.seePriceRating, 'fair');
    assert.equal(cells()[1].dataset.seePriceRating, 'unchecked');
    assert.equal(app.window.getComputedStyle(cells()[1]).color, 'rgb(112, 184, 255)');
    finish(response({ data: { success: false } }));
    await waitFor(() => pricingDone(app));
    assert.deepEqual(cells().map(cell => cell.dataset.seePriceRating), ['fair', 'unavailable', 'fair']);
    assert.equal(app.window.getComputedStyle(cells()[1]).color, 'rgb(154, 159, 165)');
    assert.equal(app.window.getComputedStyle(cells()[2]).color, 'rgb(157, 196, 115)');
    assert.match(cells()[1].title, /Price unavailable: Steam did not return a complete order book/);
    assert.match(cells()[2].title, /Market reference for this item type; instance attributes may affect value/);
    assert.equal(app.click('Select overpriced').disabled, true);
});

test('failed checks can recover on the same rows after switching to an available pricing algorithm', async t => {
    const normal = pricingService();
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], (url, options) => url.pathname === '/market/pricehistory/' ? response({ success: false }) : normal(url, options), 'en-US', { pricing: true });
    await waitFor(() => pricingDone(app));
    assert.equal(app.rows()[0].querySelector('[data-see-price-rating]').dataset.seePriceRating, 'unavailable');
    assert.equal(app.click('Select overpriced').disabled, true);
    const requests = app.calls.length;
    app.click('SEE settings');
    app.document.querySelector('#SETTING_PRICE_ALGORITHM').value = '2';
    app.click('Save settings');
    await waitFor(() => app.document.querySelector('[data-see-price-rating=overpriced]'));
    assert.equal(app.calls.length, requests);
    assert.match(app.rows()[0].querySelector('[data-see-price-rating]').title, /Calculated price: HK\$2.50/);
    app.click('Select overpriced');
    assert.equal(app.rows()[0].querySelector('input').checked, true);
});

test('unavailable price explanations follow the Steam language', async t => {
    for (const [language, expected] of [['en-US', /Price unavailable: Steam price history is unavailable/], ['zh-CN', /无法判定价格：无法获取 Steam 成交价格历史/], ['ru-RU', /Цена недоступна: История цен Steam недоступна/]]) {
        const normal = pricingService();
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], (url, options) => url.pathname === '/market/pricehistory/' ? response({ success: false }) : normal(url, options), language, { pricing: true });
        await waitFor(() => app.document.querySelector('[data-see-price-rating=unavailable]'));
        assert.match(app.rows()[0].querySelector('[data-see-price-rating]').title, expected);
    }
});

test('unavailable history and rate limits finish gray and cannot select unknown prices', async t => {
    for (const status of [200, 429]) {
        const normal = pricingService();
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1'), entry('2')])], (url, options) => url.pathname === '/market/pricehistory/' ? response({ success: false }, status) : normal(url, options), 'en-US', { pricing: true });
        await waitFor(() => pricingDone(app));
        assert.ok(app.rows().every(row => row.querySelector('[data-see-price-rating]').dataset.seePriceRating === 'unavailable'));
        assert.equal(app.click('Select overpriced').disabled, true);
        assert.equal(app.document.querySelectorAll('tbody input:checked').length, 0);
        assert.equal(app.calls.filter(call => call.url.startsWith('/market/pricehistory/')).length, status === 429 ? 1 : 2);
        if (status === 429) {
            assert.match(app.document.querySelector('.see-price-status').textContent, /429.*Refresh to retry/);
            assert.match(app.rows()[1].querySelector('[data-see-price-rating]').title, /Not checked because the price check stopped.*429/);
        }
    }
});

test('price checks publish each completed item, preserve selections and abort on navigation', async t => {
    const normal = pricingService();
    let pending;
    let signal;
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' }), entry('2', 400, { type: 'Other' })])], (url, options) => {
        if (url.pathname === '/market/orderbook' && JSON.parse(url.searchParams.get('qp'))[1].endsWith('Item 2')) {
            signal = options.signal;
            return new Promise(resolve => {
                pending = resolve;
            });
        }
        return normal(url, options);
    }, 'en-US', { pricing: true });
    toggleOrderSelection(app.document);
    await waitFor(() => pending);
    assert.deepEqual(app.rows().map(row => row.querySelector('[data-see-price-rating]').dataset.seePriceRating), ['overpriced', 'unchecked']);
    assert.ok(app.rows().every(row => row.querySelector('input').checked));
    app.window.history.pushState({}, '', '/market/buyorders');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    await waitFor(() => signal.aborted);
    pending(response({ data: { success: true, data: bookData(100) } }));
    await new Promise(resolve => setTimeout(resolve, 20));
    assert.equal(app.document.querySelector('[data-see-price-rating=overpriced]'), null);
});

test('price selection and tooltips follow Steam language; buy orders never receive sell-price colors', async t => {
    for (const [language, button, tooltip] of [['zh-CN', '选中高价物品', /计算价格：.*价格偏高/], ['ru-RU', 'Выбрать завышенные', /Расчётная цена:.*Завышенная цена/]]) {
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], pricingService(), language, { pricing: true });
        await waitFor(() => app.document.querySelector('[data-see-price-rating=overpriced]'));
        assert.match(app.rows()[0].querySelector('td[title]').title, tooltip);
        app.click(button);
        assert.equal(app.rows()[0].querySelector('input').checked, true);
    }
    const buy = boot(t, 'buyorders', [query('buyorders', [entry('1')])], undefined, 'en-US', { pricing: true });
    assert.equal(buy.document.querySelector('[data-see-price-rating], .see-price-status'), null);
    assert.equal(buy.calls.length, 0);
    const disabled = boot(t, 'activelistings', [query('activelistings', [entry('1')])]);
    assert.equal(disabled.document.querySelector('[data-see-price-rating]'), null);
    assert.equal(disabled.click('Select overpriced').disabled, true);
    assert.equal(disabled.calls.length, 0);
});

test('SEE settings work on all market pages without inventory or legacy modal globals', async t => {
    for (const kind of ['', 'activelistings', 'buyorders', 'history', 'listings/753/753-Sack%20of%20Gems']) {
        const app = boot(t, kind, [query(kind, [entry('1')])], kind === 'history' ? historyService([historyEvent('1', Date.now())]) : pricingService());
        app.click('SEE settings');
        const modal = app.document.querySelector('.see-settings-dialog');
        assert.equal(modal.open, true);
        assert.equal(modal.querySelector('#SETTING_MIN_NORMAL_PRICE').value, '0.05');
        modal.querySelector('#SETTING_MIN_NORMAL_PRICE').value = '0.12';
        modal.querySelector('#SETTING_MAX_NORMAL_PRICE').value = '0.89';
        app.click('Save settings');
        assert.equal(app.window.localStorage.getItem('SETTING_MIN_NORMAL_PRICE'), '0.12');
        assert.equal(app.window.localStorage.getItem('SETTING_MAX_NORMAL_PRICE'), '0.89');
        assert.equal(app.document.querySelector('.see-settings-dialog'), null);
        app.window.dispatchEvent(new app.window.Event('popstate'));
        assert.equal(app.document.querySelectorAll('#see-market-settings').length, 1);
        if (kind === 'activelistings') {
            app.click('Show original Steam list');
            app.click('SEE settings');
            assert.equal(app.document.querySelector('.see-settings-dialog').open, true);
        }
    }
});

test('settings target Install Steam rather than the navigation About link and recover after header replacement', async t => {
    const header = '<header><nav><ul><li><a href="https://store.steampowered.com/about/?snr=globalheader">About</a></li></ul></nav><div id="account-actions"><div id="install-wrapper"><a href="https://store.steampowered.com/about/">安装 Steam</a></div><button>Account</button></div></header>';
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], undefined, 'en-US', { html: header + navigation });
    const menu = app.document.querySelector('header nav').outerHTML;
    const installed = () => {
        const settings = app.document.querySelector('#see-market-settings');
        return settings && app.document.querySelector('#install-wrapper').previousElementSibling === settings;
    };
    assert.equal(installed(), true);
    app.click('SEE settings');
    assert.equal(app.document.querySelector('.see-settings-dialog').open, true);
    app.click('Close');
    app.document.querySelector('header').outerHTML = header;
    await waitFor(installed);
    assert.equal(app.document.querySelectorAll('#see-market-settings').length, 1);
    assert.equal(app.document.querySelector('header nav').outerHTML, menu);
    app.click('SEE settings');
    assert.equal(app.document.querySelector('.see-settings-dialog').open, true);
});

test('a late Steam header receives the settings entry without displaying a fallback in the body', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], undefined, 'en-US', { header: false });
    assert.equal(app.document.querySelector('#see-market-settings'), null);
    const header = app.document.createElement('header');
    header.innerHTML = '<nav><a href="https://store.steampowered.com/about/">About</a></nav><div><a id="install" href="https://store.steampowered.com/about/?l=russian">Установить Steam</a><button>Account</button></div>';
    app.document.body.prepend(header);
    await waitFor(() => app.document.querySelector('#install').previousElementSibling?.id === 'see-market-settings');
    assert.equal(app.document.querySelectorAll('#see-market-settings').length, 1);
    assert.equal(header.querySelector('nav #see-market-settings'), null);
});

test('market settings wait for page load and the Install Steam destination, then appear in place', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], undefined, 'en-US', { readyState: 'loading' });
    assert.equal(app.document.querySelector('#see-market-settings'), null);
    assert.equal(app.rows().length, 1);
    app.window.dispatchEvent(new app.window.Event('popstate'));
    assert.equal(app.document.querySelector('#see-market-settings'), null);
    Object.defineProperty(app.document, 'readyState', { configurable: true, value: 'complete' });
    app.window.dispatchEvent(new app.window.Event('load'));
    const settings = app.document.querySelector('#see-market-settings');
    assert.ok(settings);
    assert.equal(settings.hidden, false);
    assert.equal(app.document.querySelector('#default-install').parentElement.previousElementSibling, settings);
    app.click('SEE settings');
    assert.ok(app.document.querySelector('.see-settings-dialog').open);
});

test('market settings reject reversed bounds and recalculate colors immediately using cached data', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], pricingService(), 'en-US', { pricing: true });
    await waitFor(() => pricingDone(app));
    toggleOrderSelection(app.document);
    const requests = app.calls.length;
    app.click('SEE settings');
    const modal = app.document.querySelector('.see-settings-dialog');
    const min = modal.querySelector('#SETTING_MIN_MISC_PRICE');
    const max = modal.querySelector('#SETTING_MAX_MISC_PRICE');
    min.value = '6';
    max.value = '5';
    app.click('Save settings');
    assert.equal(modal.open, true);
    assert.match(modal.textContent, /Minimum prices must not exceed/);
    assert.equal(app.window.localStorage.getItem('SETTING_MIN_MISC_PRICE'), null);
    min.value = '4.5';
    app.click('Save settings');
    await waitFor(() => pricingDone(app));
    assert.equal(app.calls.length, requests);
    assert.match(app.rows()[0].querySelector('td[title]').title, /Calculated price: HK\$4.50 · Underpriced/);
    assert.equal(app.rows()[0].querySelector('input').checked, true);
});

test('custom normal, foil and miscellaneous bounds constrain colors and submitted buyer-paid prices', async t => {
    for (const boundary of ['MIN', 'MAX']) {
        const rows = ['NORMAL', 'FOIL', 'MISC'].map((category, i) => {
            const item = entry(String(i + 1), 400, { type: 'Other' });
            if (category !== 'MISC') {
                item.description.type = '集换式卡牌';
                item.description.tags.push({ category: 'item_class', internal_name: 'item_class_2' });
                if (category === 'FOIL') {
                    item.description.tags.push({ category: 'cardborder', internal_name: 'cardborder_1' });
                }
            }
            return item;
        });
        const settings = Object.fromEntries(['NORMAL', 'FOIL', 'MISC'].map((category, i) => [`SETTING_${boundary}_${category}_PRICE`, [1.23, 2.34, 3.45][i]]));
        const history = [[new Date().toISOString(), boundary === 'MIN' ? 0.5 : 8, '1']];
        const normal = pricingService({ book: bookData(boundary === 'MIN' ? 50 : 950), history });
        const submitted = [];
        const app = boot(t, 'activelistings', [query('activelistings', rows)], (url, options) => {
            if (options.method === 'POST') {
                submitted.push(JSON.parse(options.body).mp);
                return response({ data: { eResult: 1, eUpdateResult: 1 } });
            }
            return normal(url, options);
        }, 'en-US', { pricing: true, settings });
        await waitFor(() => pricingDone(app));
        assert.deepEqual(app.rows().map(row => row.querySelector('td[title]').title.match(/HK\$[\d.]+/)[0]), ['HK$1.23', 'HK$2.34', 'HK$3.45']);
        const requests = app.calls.length;
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('3 / 3 listings ready'));
        assert.equal(app.calls.length, requests);
        app.click('Apply price changes');
        await waitFor(() => submitted.length === 3);
        assert.deepEqual(submitted, [['1', 123, 2029], ['2', 234, 2029], ['3', 345, 2029]]);
    }
});

test('fee and currency rounding stay inside configured bounds, or skip an impossible range', async t => {
    for (const [minimum, maximum, expected] of [[2.85, 2.95, 'HK$2.90'], [2.91, 3.09, 'HK$3.00'], [2.91, 2.99, null]]) {
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400)])], repriceService(() => assert.fail('No writes expected'), {
            wallet: { ...walletRules, wallet_market_minimum: '10', wallet_currency_increment: '10' },
            fees: { steam_fee: { fee_rate: 0.05, fee_cap: '10' }, publisher_fee: { fee_rate: 0.1, fee_cap: '20' } },
            ask: 299
        }), 'en-US', { settings: { SETTING_MIN_NORMAL_PRICE: minimum, SETTING_MAX_NORMAL_PRICE: maximum } });
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('listings ready'));
        const preview = app.document.querySelector('.see-reprice-dialog');
        assert.equal(preview.querySelector('tbody tr').cells[3].textContent, expected || '—');
        assert.equal([...preview.querySelectorAll('button')].find(button => button.textContent === 'Apply price changes').disabled, !expected);
        if (!expected) {
            assert.match(preview.textContent, /No valid price within configured limits; skipped/);
        }
    }
});

test('200 checked listings open a price preview without any repeated reads or expiry-driven rechecks', async t => {
    const rows = Array.from({ length: 200 }, (_, i) => entry(String(i + 1), 400, { type: 'Other' }));
    const app = boot(t, 'activelistings', [query('activelistings', rows)], pricingService(), 'en-US', { pricing: true, settings: { SETTING_PRICE_ALGORITHM: 2 } });
    await waitFor(() => pricingDone(app), 1000);
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, 200);
    assert.equal(app.calls.filter(call => call.url.includes('QueryUserBillingInfo')).length, 1);
    assert.equal(app.calls.filter(call => call.url.includes('QueryFeeStructure')).length, 1);
    const requests = app.calls.length;
    const now = app.window.Date.now();
    app.window.Date.now = () => now + 20 * 60 * 1000;
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('200 / 200 listings ready'));
    assert.equal(app.calls.length, requests);
    assert.match(app.document.querySelector('.see-reprice-dialog').textContent, /Oldest price check:/);
    let confirmed = false;
    app.window.confirm = () => {
        confirmed = true;
        return false;
    };
    app.click('Apply price changes');
    assert.equal(confirmed, true);
    assert.equal(app.calls.length, requests);
});

test('Refresh prices explicitly replaces the shared snapshot, and reopening reuses it', async t => {
    let ask = 250;
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], (url, options) => pricingService({ book: bookData(ask) })(url, options), 'en-US', { pricing: true, settings: { SETTING_PRICE_ALGORITHM: 2 } });
    await waitFor(() => pricingDone(app));
    const requests = app.calls.length;
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
    assert.equal(app.calls.length, requests);
    assert.equal(app.click('SEE settings').disabled, true);
    ask = 280;
    app.click('Refresh prices');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
    assert.equal(app.calls.length, requests + 3); // One wallet, fee structure, and order book read.
    assert.equal(app.document.querySelector('.see-reprice-dialog tbody tr').cells[3].textContent, 'HK$2.80');
    app.click('Close');
    await waitFor(() => pricingDone(app));
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
    assert.equal(app.calls.length, requests + 3);
});

test('opening and cancelling a preview shares an in-flight read with the resumed price check', async t => {
    const normal = pricingService();
    let pending;
    const rows = [entry('1', 400, { name: 'Same', type: 'Other' }), entry('2', 400, { name: 'Same', type: 'Other' })];
    const app = boot(t, 'activelistings', [query('activelistings', rows)], (url, options) => {
        if (url.pathname === '/market/orderbook') {
            return new Promise(resolve => {
                pending = resolve;
            });
        }
        return normal(url, options);
    }, 'en-US', { pricing: true });
    await waitFor(() => pending);
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    app.click('Close');
    pending(response({ data: { success: true, data: bookData(250) } }));
    await waitFor(() => pricingDone(app));
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, 1);
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/pricehistory/')).length, 1);
    assert.equal(app.document.querySelector('.see-reprice-dialog'), null);
    assert.ok(app.rows().every(row => row.querySelector('input').checked));
});

test('market settings labels are translated consistently', t => {
    for (const [language, open, save] of [['schinese', 'SEE 设置', '保存设置'], ['russian', 'Настройки SEE', 'Сохранить настройки']]) {
        const app = boot(t, '', [], undefined, 'en-US', { steamLanguage: language });
        app.click(open);
        const modal = app.document.querySelector('.see-settings-dialog');
        assert.equal(modal.open, true);
        assert.ok([...modal.querySelectorAll('button')].some(button => button.textContent === save));
        assert.doesNotMatch(modal.textContent, /Calculate prices as the|Save settings|\{p\d+\}/);
    }
});

test('failed wallet and fee reads are not repeated for every listing or preview', async t => {
    for (const failing of ['wallet', 'fees']) {
        const normal = pricingService();
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1'), entry('2'), entry('3')])], (url, options) => {
            if (failing === 'wallet' && url.searchParams.get('q') === 'QueryUserBillingInfo') {
                return response({});
            }
            if (failing === 'fees' && url.searchParams.get('q') === 'QueryFeeStructure') {
                return response({ data: {} });
            }
            return normal(url, options);
        }, 'en-US', { pricing: true });
        await waitFor(() => pricingDone(app));
        assert.equal(app.document.querySelectorAll('[data-see-price-rating=unavailable]').length, 3);
        const requests = app.calls.length;
        assert.equal(requests, failing === 'wallet' ? 1 : 2);
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('Could not prepare'));
        assert.equal(app.calls.length, requests);
        assert.equal(app.click('Apply price changes').disabled, true);
    }
});

test('settings remain usable after leaving an unfinished repricing preview through SPA navigation', async t => {
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], pricingService());
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    assert.equal(app.click('SEE settings').disabled, true);
    app.window.history.pushState({}, '', '/market/');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    const settings = app.click('SEE settings');
    assert.equal(settings.disabled, false);
    assert.equal(app.document.querySelector('.see-settings-dialog').open, true);
});

test('refresh aborts old price checks and late responses cannot recolor replacement rows', async t => {
    const normal = pricingService();
    let pending;
    let oldSignal;
    let books = 0;
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 400, { type: 'Other' })])], (url, options) => {
        if (url.searchParams.get('q') === 'QueryMyListings') {
            return response({ data: { eResult: 1, rgListings: [entry('1', 200, { type: 'Other' })], bMore: false } });
        }
        if (url.pathname === '/market/orderbook' && ++books === 1) {
            oldSignal = options.signal;
            return new Promise(resolve => {
                pending = resolve;
            });
        }
        return normal(url, options);
    }, 'en-US', { pricing: true });
    await waitFor(() => pending);
    app.click('Refresh');
    await waitFor(() => pricingDone(app));
    assert.equal(oldSignal.aborted, true);
    pending(response({ data: { success: true, data: bookData(100) } }));
    await new Promise(resolve => setTimeout(resolve, 20));
    const cell = app.rows()[0].querySelector('[data-see-price-rating]');
    assert.equal(cell.dataset.seePriceRating, 'underpriced');
    assert.match(cell.title, /HK\$3.00/);
});

test('item-detail own sell listings receive colors and price selection without changing native books', async t => {
    const matching = entry('1', 400, { name: 'Sack of Gems', type: 'Other' });
    matching.description.market_hash_name = '753-Sack of Gems';
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [query('activelistings', [matching, entry('2')])], pricingService(), 'en-US', {
        pricing: true,
        html: `<div id="own-panel"><div style="--columns:max-content max-content 1fr"><button>Modify</button></div></div>${nativeBook('sell')}${nativeBook('buy')}`,
        loaderData: [JSON.stringify({ myOrders: { rgSellOrders: [{ listingid: '1' }], rgBuyOrders: [] } })]
    });
    await waitFor(() => pricingDone(app));
    assert.equal(app.rows().length, 1);
    assert.equal(app.rows()[0].querySelector('[data-see-price-rating]').dataset.seePriceRating, 'overpriced');
    app.click('Select overpriced');
    assert.equal(app.rows()[0].querySelector('input').checked, true);
    const native = nativeModifyButton(app, '1');
    app.click('Modify');
    assert.deepEqual(native.opened, ['1']);
    assert.equal(app.document.querySelector('.see-market-dialog'), null);
    for (const table of app.document.querySelectorAll('.native-orders')) {
        assert.equal(table.querySelector('[data-see-price-rating]'), null);
        assert.equal(table.className, 'native-orders');
    }
});

function repriceService(mutate, { wallet = walletRules, fees = feeRules, ask = 300 } = {}) {
    return (url, options) => {
        if (options?.method === 'POST') {
            assert.equal(url.pathname, '/market/actions');
            const payload = JSON.parse(options.body);
            assert.equal(payload.m, 'UpdateSellListingPrice');
            return mutate(payload);
        }
        if (url.pathname === '/market/actions' && url.searchParams.get('q') === 'QueryUserBillingInfo') {
            assert.equal(options.headers['x-valve-request-type'], 'queryAction');
            assert.deepEqual(JSON.parse(url.searchParams.get('qp')), []);
            return response({ data: { success: true, wallet_info: wallet } });
        }
        if (url.pathname === '/market/orderbook') {
            return response({ data: { success: true, data: bookData(ask) } });
        }
        if (url.pathname === '/market/pricehistory/') {
            return response({ success: true, prices: [[new Date().toISOString(), ask / 100, '1']] });
        }
        assert.equal(url.searchParams.get('q'), 'QueryFeeStructure');
        assert.deepEqual(JSON.parse(url.searchParams.get('qp')), [753, 29]);
        return response({ data: fees });
    };
}

test('bulk repricing previews actual fees and submits only direct native price changes', async t => {
    const ids = [];
    const app = boot(t, 'activelistings', [query('activelistings', [entry('9007199254740993123', 329, { type: 'Other' }), entry('2', 329, { type: 'Other' })])], repriceService(payload => {
        ids.push(payload.mp[0]);
        assert.equal(payload.mp[1], 261);
        assert.equal(payload.mp[2], 2029);
        return response({ data: { eResult: 1, eUpdateResult: 1, bRequiresConfirmation: ids.length === 2 } });
    }));
    assert.equal(app.click('Reprice selected').disabled, true);
    toggleOrderSelection(app.document);
    app.search('Item 2');
    app.click('Reprice selected');
    await waitFor(() => !app.document.querySelector('.see-reprice-dialog button').disabled);
    const preview = app.document.querySelector('.see-reprice-dialog');
    assert.equal(preview.querySelectorAll('tbody tr').length, 2);
    assert.match(preview.textContent, /HK\$3.00HK\$3.00HK\$2.61Ready/);
    assert.equal(ids.length, 0);
    app.click('Apply price changes');
    await waitFor(() => preview.textContent.includes('Updated 2 listings.'));
    assert.deepEqual(ids, ['9007199254740993123', '2']);
    assert.match(preview.textContent, /1 require Steam confirmation/);
    app.click('Close');
    app.search('');
    assert.match(app.rows()[0].textContent, /HK\$3.00/);
    assert.match(app.document.querySelector('.see-totals').textContent, /HK\$6.29 buyer pays/);
});

test('bulk repricing respects currency increments and fee caps and stops after a failed mutation', async t => {
    const submitted = [];
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 329, { type: 'Other' }), entry('2', 329, { type: 'Other' }), entry('3', 329, { type: 'Other' })])], repriceService(payload => {
        submitted.push(payload.mp);
        return response({ data: { eResult: 1, eUpdateResult: submitted.length === 1 ? 1 : 84 } });
    }, {
        wallet: { ...walletRules, wallet_market_minimum: '10', wallet_currency_increment: '10' },
        fees: { steam_fee: { fee_rate: 0.05, fee_cap: '10' }, publisher_fee: { fee_rate: 0.1, fee_cap: '20' } },
        ask: 299
    }));
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('3 / 3 listings ready'));
    assert.match(app.document.querySelector('.see-reprice-dialog').textContent, /HK\$2.90HK\$2.60Ready/);
    app.click('Apply price changes');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('stopped:'));
    assert.deepEqual(submitted, [['1', 260, 2029], ['2', 260, 2029]]);
    assert.match(app.document.querySelector('.see-reprice-dialog').textContent, /Refresh to verify/);
});

test('invalid fee rules and changed currencies never enable bulk submission', async t => {
    for (const config of [{ fees: {} }, { wallet: { ...walletRules, wallet_currency: 1 } }]) {
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], repriceService(() => assert.fail('No writes expected'), config));
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('Could not prepare'));
        assert.equal([...app.document.querySelectorAll('button')].find(b => b.textContent === 'Apply price changes').disabled, true);
    }
});

function nativeBook(side, book = bookData(), formatPrice = price => `HK$${(price / 100).toFixed(2)}`) {
    const compact = book[side === 'sell' ? 'rgCompactSellOrders' : 'rgCompactBuyOrders'];
    const count = compact.length / 2;
    const visible = count > 6 ? 5 : count;
    const row = (price, quantity, className) => `<tr class="${className}"><td class="native-price"><span class="native-value">${price}</span></td><td class="native-quantity"><span class="native-value">${quantity}</span></td></tr>`;
    return `<table id="native-${side}" class="native-orders"><thead><tr><th><span class="native-heading">Price</span></th><th><span class="native-heading">Quantity</span></th></tr></thead><tbody>${Array.from({ length: visible }, (_, i) => row(formatPrice(compact[i * 2]), compact[i * 2 + 1], 'native-level')).join('')}${visible < count ? row(`${formatPrice(compact[visible * 2])} or ${side === 'sell' ? 'more' : 'less'}`, compact.filter((_, i) => i % 2 && i > visible * 2).reduce((a, b) => a + b, 0), 'native-summary') : ''}</tbody></table>`;
}

const priceLevelCount = table => table.querySelectorAll('tbody tr:not(.native-summary):not(.see-book-remainder)').length;

test('CS2 group URLs resolve the selected commodity bucket and observe its native live requests', async t => {
    const name = 'Operation Breakout Weapon Case';
    let current = bookData();
    const app = boot(t, 'listings/730/G18B21F3004', [], url => {
        assert.equal(url.pathname, '/market/orderbook');
        assert.deepEqual(JSON.parse(url.searchParams.get('qp')), [730, name]);
        return response({ data: { success: true, data: current } });
    }, 'en-US', {
        html: nativeBook('sell') + nativeBook('buy'),
        loaderData: [false, JSON.stringify({ appid: 730, bCommodity: true, listingQuery: { appid: 730, strItemName: 'G18B21F3004' }, initialSelectedBucketID: name, buckets: [{ bucket_id: name }], myOrders: null })]
    });
    await waitFor(() => app.document.querySelectorAll('[data-see-orderbook-side]').length === 2);
    const sell = app.document.querySelector('#native-sell');
    sell.querySelector('button').click();
    assert.equal(priceLevelCount(sell), 10);
    current = bookData(400);
    const replacement = new app.window.DOMParser().parseFromString(nativeBook('sell', current), 'text/html');
    sell.tBodies[0].replaceWith(replacement.querySelector('tbody'));
    await app.window.fetch(`/market/orderbook?${new URLSearchParams({ q: 'Load', qp: JSON.stringify([730, name]) })}`);
    await waitFor(() => sell.querySelector('tr[data-price]')?.dataset.price === '405');
    assert.equal(priceLevelCount(sell), 10);
    assert.equal(app.calls.length, 2);
});

test('CS2 descriptions and existing SSR order books work when only the embedded SSR payload is available', async t => {
    const name = 'Operation Breakout Weapon Case';
    const queries = [
        { queryKey: ['market', 'description', 730, name], state: { data: { appid: 730, commodity: true, market_hash_name: name, market_bucket_group_id: 'G18B21F3004' } } },
        { queryKey: ['market', 'orderbook', 730, name], state: { data: bookData() } }
    ];
    const app = boot(t, 'listings/730/G18B21F3004', queries, undefined, 'en-US', { html: nativeBook('sell') + nativeBook('buy'), ssrElement: true });
    await waitFor(() => app.document.querySelectorAll('[data-see-orderbook-side]').length === 2);
    app.document.querySelector('#native-sell button').click();
    assert.equal(priceLevelCount(app.document.querySelector('#native-sell')), 10);
    assert.equal(app.calls.length, 0);
});

test('unresolved CS2 groups wait for metadata or a native request instead of requesting the group ID', async t => {
    const name = 'Operation Breakout Weapon Case';
    for (const update of ['metadata', 'native']) {
        const app = boot(t, 'listings/730/G18B21F3004', [], url => {
            assert.deepEqual(JSON.parse(url.searchParams.get('qp')), [730, name]);
            return response({ data: { success: true, data: bookData() } });
        }, 'en-US', { html: nativeBook('sell') + nativeBook('buy') });
        assert.equal(app.calls.length, 0);
        if (update === 'metadata') {
            app.window.SSR.loaderData = [JSON.stringify({ appid: 730, bCommodity: true, initialSelectedBucketID: name, buckets: [{ bucket_id: name }] })];
            app.window.dispatchEvent(new app.window.Event('popstate'));
        } else {
            await app.window.fetch(`/market/orderbook?${new URLSearchParams({ q: 'Load', qp: JSON.stringify([730, name]) })}`);
        }
        await waitFor(() => app.document.querySelector('[data-see-orderbook-side]'));
        assert.equal(app.calls.length, 1);
        assert.doesNotMatch(app.document.querySelector('#see-modern-market').textContent, /unavailable/);
    }
});

test('non-commodity CS2 pages preserve individual listings and make no order-book requests', t => {
    for (const source of ['loader', 'description']) {
        const name = 'M4A1-S | Cyrex (Factory New)';
        const html = `<div id="individual-listings"><article>Unique skin listing</article></div>${nativeBook('sell')}`;
        const queries = source === 'description' ? [{ queryKey: ['market', 'description', 730, name], state: { data: { market_hash_name: name, market_bucket_group_id: 'G183C20E8023004', commodity: false } } }] : [];
        const app = boot(t, 'listings/730/G183C20E8023004', queries, undefined, 'en-US', {
            html,
            loaderData: source === 'loader' ? [false, { appid: 730, bCommodity: false, initialSelectedBucketID: null, initialFallbackBucketID: name, buckets: [{ bucket_id: name }], myOrders: null }] : []
        });
        assert.equal(app.calls.length, 0);
        assert.equal(app.document.querySelector('#individual-listings').outerHTML, '<div id="individual-listings"><article>Unique skin listing</article></div>');
        assert.equal(app.document.querySelector('[data-see-orderbook-side], [data-see-book-controls]'), null);
        assert.doesNotMatch(app.document.querySelector('#see-modern-market').textContent, /unavailable/);
    }
});

test('Bloodfeather Feast listings get fee-aware colors and selection with one shared price check', async t => {
    const items = [400, 300, 200].map((price, i) => individualEntry(String(i + 1), price));
    items.forEach((item, i) => {
        item.description.commodity = [false, 0, '0'][i];
    });
    const normal = pricingService({ fees: feeRules, wallet: walletRules, book: bookData(200) });
    const app = boot(t, 'activelistings', [query('activelistings', items)], (url, options) => {
        if (url.pathname === '/market/orderbook') {
            assert.deepEqual(JSON.parse(url.searchParams.get('qp')), [570, 'Bloodfeather Feast']);
        }
        return normal(url, options);
    }, 'en-US', { pricing: true });
    await waitFor(() => pricingDone(app));
    const cells = app.rows().map(row => row.querySelector('[data-see-price-rating]'));
    assert.deepEqual(cells.map(cell => cell.dataset.seePriceRating), ['overpriced', 'fair', 'underpriced']);
    assert.ok(cells.every(cell => cell.title.includes('Calculated price: HK$3.00')));
    assert.ok(cells.every(cell => cell.title.includes('instance attributes may affect value')));
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, 1);
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/pricehistory/')).length, 1);
    assert.equal(app.calls.filter(call => call.url.includes('QueryFeeStructure')).length, 1);
    app.click('Select overpriced');
    assert.deepEqual(app.rows().filter(row => row.querySelector('input').checked).map(row => row.dataset.id), ['1']);
});

test('non-commodity price checks keep all four algorithms and configured miscellaneous price bounds', async t => {
    for (const [algorithm, minimum, maximum, expected] of [[1, 0, 10, '3.00'], [2, 0, 10, '2.50'], [3, 0, 10, '2.49'], [4, 0, 10, '3.00'], [2, 2.75, 10, '2.75'], [1, 0, 2.25, '2.25']]) {
        const app = boot(t, 'activelistings', [query('activelistings', [individualEntry('1')])], pricingService(), 'en-US', {
            pricing: true,
            settings: { SETTING_PRICE_ALGORITHM: algorithm, SETTING_MIN_MISC_PRICE: minimum, SETTING_MAX_MISC_PRICE: maximum }
        });
        await waitFor(() => pricingDone(app));
        const cell = app.rows()[0].querySelector('[data-see-price-rating]');
        assert.equal(cell.dataset.seePriceRating, 'overpriced');
        assert.ok(cell.title.includes(`Calculated price: HK$${expected}`), cell.title);
        assert.equal(app.calls.some(call => call.url.startsWith('/market/pricehistory/')), algorithm === 1 || algorithm === 4);
    }
});

test('CS2 instances compare within their exact wear variant instead of a shared market group', async t => {
    const names = ['M4A1-S | Cyrex (Factory New)', 'M4A1-S | Cyrex (Field-Tested)'];
    const items = names.map((name, i) => {
        const item = individualEntry(String(i + 1), 300, { appid: 730, name });
        item.description.market_bucket_group_id = 'G183C20E8023004';
        return item;
    });
    const normal = pricingService();
    const app = boot(t, 'activelistings', [query('activelistings', items)], (url, options) => {
        if (url.pathname === '/market/orderbook') {
            const [appid, name] = JSON.parse(url.searchParams.get('qp'));
            assert.equal(appid, 730);
            assert.ok(names.includes(name));
            return response({ data: { success: true, data: bookData(name === names[0] ? 250 : 350) } });
        }
        return normal(url, options);
    }, 'en-US', { pricing: true, settings: { SETTING_PRICE_ALGORITHM: 2 } });
    await waitFor(() => pricingDone(app));
    assert.deepEqual(app.rows().map(row => row.querySelector('[data-see-price-rating]').dataset.seePriceRating), ['overpriced', 'underpriced']);
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, 2);
});

test('failed non-commodity price checks remain unavailable for currency mismatches and rate limits', async t => {
    for (const failure of ['currency', 'rate']) {
        const normal = pricingService();
        const items = [individualEntry('1'), individualEntry('2', 400, { name: 'Another individual item' })];
        const app = boot(t, 'activelistings', [query('activelistings', items)], (url, options) => {
            if (url.pathname === '/market/orderbook') {
                return failure === 'currency' ? response({ data: { success: true, data: { ...bookData(), eCurrency: 1 } } }) : response({}, 429);
            }
            return normal(url, options);
        }, 'en-US', { pricing: true });
        await waitFor(() => pricingDone(app));
        const cells = app.rows().map(row => row.querySelector('[data-see-price-rating]'));
        assert.deepEqual(cells.map(cell => cell.dataset.seePriceRating), ['unavailable', 'unavailable']);
        assert.match(cells[0].title, failure === 'currency' ? /currency does not match the listing/ : /429/);
        assert.equal(app.click('Select overpriced').disabled, true);
        assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, failure === 'currency' ? 2 : 1);
        if (failure === 'rate') {
            assert.match(cells[1].title, /Not checked because the price check stopped/);
        }
    }
});

test('instance-specific price reference notes follow Steam language', async t => {
    for (const [language, expected] of [['en-US', /instance attributes may affect value/], ['zh-CN', /具体实例的属性可能影响价值/], ['ru-RU', /индивидуальные свойства могут влиять на стоимость/]]) {
        const app = boot(t, 'activelistings', [query('activelistings', [individualEntry('1')])], pricingService(), language, { pricing: true, settings: { SETTING_PRICE_ALGORITHM: 2 } });
        await waitFor(() => app.document.querySelector('[data-see-price-rating=overpriced]'));
        assert.match(app.rows()[0].querySelector('[data-see-price-rating]').title, expected);
    }
});

test('non-commodity item pages color own listings without adding controls to individual public listings', async t => {
    const matching = individualEntry('1');
    delete matching.description.commodity; // The page loader can supply the commodity flag.
    const html = '<div id="own-panel"><div style="--columns:max-content max-content 1fr"><button>Modify</button></div></div><div id="individual-listings"><article>Unique item attributes</article></div>';
    const app = boot(t, 'listings/570/Bloodfeather%20Feast', [query('activelistings', [matching, entry('2')])], pricingService(), 'en-US', {
        pricing: true, html,
        loaderData: [{ appid: 570, bCommodity: false, listingQuery: { appid: 570, strItemName: 'Bloodfeather Feast' }, myOrders: { rgSellOrders: [{ listingid: '1' }], rgBuyOrders: [] } }]
    });
    await waitFor(() => pricingDone(app));
    assert.equal(app.rows().length, 1);
    const cell = app.rows()[0].querySelector('[data-see-price-rating]');
    assert.equal(cell.dataset.seePriceRating, 'overpriced');
    assert.match(cell.title, /instance attributes may affect value/);
    assert.equal(app.document.querySelector('#individual-listings').outerHTML, '<div id="individual-listings"><article>Unique item attributes</article></div>');
    assert.equal(app.document.querySelector('[data-see-orderbook-side], [data-see-book-controls]'), null);
    assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, 1);
});

test('non-commodity CS2 listings get price checks by exact name while automatic repricing stays skipped', async t => {
    for (const mixed of [false, true]) {
        const unique = entry('1', 400, { name: 'M4A1-S | Cyrex (Factory New)', type: 'Covert Rifle' });
        Object.assign(unique.description, { appid: 730, commodity: false, market_hash_name: unique.description.name, market_bucket_group_id: 'G183C20E8023004' });
        const commodity = entry('2', 400, { name: 'Operation Breakout Weapon Case', type: 'Container' });
        Object.assign(commodity.description, { appid: 730, commodity: true, market_hash_name: commodity.description.name, market_bucket_group_id: 'G18B21F3004' });
        const normal = pricingService();
        const app = boot(t, 'activelistings', [query('activelistings', mixed ? [unique, commodity] : [unique])], (url, options) => {
            if (url.pathname === '/market/orderbook') {
                const [appid, name] = JSON.parse(url.searchParams.get('qp'));
                assert.equal(appid, 730);
                assert.ok([unique.description.name, commodity.description.name].includes(name));
            }
            return normal(url, options);
        }, 'en-US', { pricing: true });
        await waitFor(() => pricingDone(app));
        assert.equal(app.rows()[0].querySelector('[data-see-price-rating]').dataset.seePriceRating, 'overpriced');
        assert.match(app.rows()[0].querySelector('td[title]').title, /Calculated price: HK\$3.00/);
        const requests = app.calls.length;
        assert.equal(app.calls.filter(call => call.url.startsWith('/market/orderbook')).length, mixed ? 2 : 1);
        toggleOrderSelection(app.document);
        app.click('Reprice selected');
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('listings ready'));
        assert.match(app.document.querySelector('.see-reprice-dialog').textContent, /Instance-specific item; automatic repricing skipped/);
        assert.equal(app.calls.length, requests);
        const apply = [...app.document.querySelectorAll('.see-reprice-dialog button')].find(button => button.textContent === 'Apply price changes');
        assert.equal(apply.disabled, !mixed);
    }
});

test('HKD metadata formats sell, buy, history, totals and repricing while preserving other currencies', async t => {
    const currency = { eCurrency: 29, strSymbol: 'HK$', bSpaceForSymbol: true, bSuffixSymbol: false, bWholeUnitsOnly: false, strDecimalSymbol: '.', strThousandsSeparator: ',' };
    const config = { loaderData: [JSON.stringify({ filterConfig: { currency } })], ssrElement: true };
    const sell = entry('1', 329, { typical: 123405, type: 'Other' });
    const other = entry('2', 100);
    other.order.wallet_currency = 1;
    const app = boot(t, '', [query('activelistings', [sell]), query('buyorders', [entry('3', 199), other])], pricingService(), 'en-US', { ...config, html: homeOrdersHTML(), pricing: true });
    await waitFor(() => pricingDone(app));
    const [listing, order, usd] = app.rows();
    assert.equal(listing.cells[3].textContent, 'HK$ 3.29(HK$ 2.87)');
    assert.match(listing.cells[3].title, /HK\$ 3\.00/);
    assert.equal(listing.cells[4].textContent, 'HK$ 1,234.05');
    assert.equal(order.cells[3].textContent, 'HK$ 1.99');
    assert.equal(usd.cells[3].textContent, '$1.00');
    toggleOrderSelection(app.document);
    assert.match(app.document.querySelector('.see-totals').textContent, /Selected: HK\$ 3\.29 buyer pays \/ HK\$ 2\.87 you receive/);
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog tbody tr'));
    assert.equal(app.document.querySelector('.see-reprice-dialog tbody tr').cells[1].textContent, 'HK$ 3.29');
    const history = boot(t, 'history', [pagedQuery('history', [historyEvent('1', Date.now())])], undefined, 'ru-RU', config);
    assert.equal(history.document.querySelector('.see-history tbody tr').cells[3].textContent, 'HK$ 3.50');
});

test('orders and expanded order books follow Steam currency spacing, symbol placement, separators and precision', async t => {
    const formats = [
        { eCurrency: 29, strSymbol: 'HK$', bSpaceForSymbol: true, bSuffixSymbol: false, bWholeUnitsOnly: false, strDecimalSymbol: '.', strThousandsSeparator: ',', sample: 'HK$ 1,234.00', expected: 'HK$ 1,234.05' },
        { eCurrency: 1, strSymbol: '$', bSpaceForSymbol: false, bSuffixSymbol: false, bWholeUnitsOnly: false, strDecimalSymbol: '.', strThousandsSeparator: ',', sample: '$1,234.00', expected: '$1,234.05' },
        { eCurrency: 3, strSymbol: '€', bSpaceForSymbol: true, bSuffixSymbol: true, bWholeUnitsOnly: false, strDecimalSymbol: ',', strThousandsSeparator: '.', sample: '1.234,00 €', expected: '1.234,05 €' },
        { eCurrency: 5, strSymbol: 'руб.', bSpaceForSymbol: true, bSuffixSymbol: true, bWholeUnitsOnly: false, strDecimalSymbol: ',', strThousandsSeparator: ' ', sample: '1 234,00 руб.', expected: '1 234,05 руб.' },
        { eCurrency: 8, strSymbol: '¥', bSpaceForSymbol: true, bSuffixSymbol: false, bWholeUnitsOnly: true, strDecimalSymbol: '.', strThousandsSeparator: ',', sample: '¥ 1,234', expected: '¥ 1,234' }
    ];
    for (const format of formats) {
        const item = entry('1', 123405);
        item.listing.currencyid = String(2000 + format.eCurrency);
        const orders = boot(t, 'activelistings', [query('activelistings', [item])], undefined, 'en-US', { loaderData: [{ filterConfig: { currency: format } }] });
        assert.equal(orders.rows()[0].cells[3].firstChild.textContent, format.expected);
        const book = { ...bookData(123400), eCurrency: format.eCurrency };
        const html = nativeBook('sell', book).replaceAll('HK$1234.00', format.sample);
        const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => response({ data: { success: true, data: book } }), 'en-US', { html, loaderData: [{ filterConfig: { currency: format } }] });
        await waitFor(() => app.document.querySelector('#native-sell button'));
        const table = app.document.querySelector('#native-sell');
        const original = table.tBodies[0].rows[0].outerHTML;
        table.querySelector('button').click();
        assert.equal(table.querySelector('[data-see-book-extra] tr td').textContent, format.expected);
        assert.equal(table.tBodies[0].rows[0].outerHTML, original);
        assert.ok(table.querySelector('.see-book-remainder td').textContent.endsWith(' or more'));
    }
});

test('order-book formatting falls back to the native symbol and whitespace when currency metadata is absent', async t => {
    const book = bookData(123400);
    const format = price => `HK$\u00a0${(price / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => response({ data: { success: true, data: book } }), 'ru-RU', { html: nativeBook('sell', book, format) });
    await waitFor(() => app.document.querySelector('#native-sell button'));
    app.document.querySelector('#native-sell button').click();
    assert.equal(app.document.querySelector('[data-see-book-extra] tr td').textContent, 'HK$\u00a01,234.05');
});

test('item order books expand independently by five, retain per-level quantities and consume native live updates', async t => {
    let current = bookData();
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => response({ data: { success: true, data: current } }), 'en-US', { html: nativeBook('sell') + nativeBook('buy') });
    await waitFor(() => app.document.querySelectorAll('[data-see-orderbook-side]').length === 2);
    const originalFetch = app.window.fetch;
    let sell = app.document.querySelector('[data-see-orderbook-side=sell]');
    const buy = app.document.querySelector('[data-see-orderbook-side=buy]');
    const count = priceLevelCount;
    assert.equal(count(sell), 5);
    assert.equal(count(buy), 5);
    sell.querySelector('button').click();
    assert.equal(count(sell), 10);
    sell.querySelector('button').click();
    assert.equal(count(sell), 15);
    assert.equal(count(buy), 5);
    assert.equal(sell.querySelector('tbody tr td:last-child').textContent, '2');
    assert.equal(sell.querySelector('.see-book-remainder td:last-child').textContent, '95');
    current = bookData(400);
    const nativeUpdate = new app.window.DOMParser().parseFromString(nativeBook('sell', current), 'text/html');
    sell.tBodies[0].replaceWith(nativeUpdate.querySelector('tbody'));
    await app.window.fetch(`/market/orderbook?${new URLSearchParams({ q: 'Load', qp: JSON.stringify([753, '753-Sack of Gems']) })}`);
    await waitFor(() => sell.querySelector('tr[data-price]')?.dataset.price === '405');
    assert.equal(count(sell), 15);
    assert.equal(app.calls.length, 2); // One initial read, one simulated native refresh; no competing polling.
    app.document.querySelector('#native-sell').outerHTML = nativeBook('sell', current);
    await waitFor(() => app.document.querySelector('#native-sell').hasAttribute('data-see-orderbook-side'));
    sell = app.document.querySelector('#native-sell');
    assert.equal(app.document.querySelectorAll('[data-see-orderbook-side=sell]').length, 1);
    assert.equal(count(sell), 15);
    app.window.history.pushState({}, '', '/market');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    assert.notEqual(app.window.fetch, originalFetch);
    assert.equal(app.document.querySelector('[data-see-orderbook-side]'), null);
    assert.equal(app.document.querySelector('[data-see-book-extra], [data-see-book-controls], [data-see-book-summary-hidden]'), null);
    assert.equal(app.document.querySelector('#native-sell').hasAttribute('data-see-native-market'), false);
});

test('repeated polling and mount checks do not recreate unchanged expanded rows or text', async t => {
    let current = bookData();
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => response({ data: { success: true, data: current } }), 'en-US', { html: nativeBook('sell') + nativeBook('buy') });
    await waitFor(() => app.document.querySelector('#native-sell button'));
    const table = app.document.querySelector('#native-sell');
    const nativeRows = [...table.tBodies[0].rows];
    table.querySelector('button').click();
    const body = table.querySelector('[data-see-book-extra]');
    const rows = [...body.rows];
    const firstText = rows[0].cells[0].firstElementChild.firstChild;
    let mutations = [];
    const observer = new app.window.MutationObserver(records => mutations.push(...records));
    observer.observe(body, { childList: true, characterData: true, attributes: true, subtree: true });
    t.after(() => observer.disconnect());
    const poll = () => app.window.fetch(`/market/orderbook?${new URLSearchParams({ q: 'Load', qp: JSON.stringify([753, '753-Sack of Gems']) })}`);
    for (let i = 0; i < 4; i++) {
        app.window.dispatchEvent(new app.window.Event('popstate'));
        await poll();
    }
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(mutations.length, 0, 'No DOM writes means the native one-shot animation cannot restart');
    assert.deepEqual([...body.rows], rows);
    assert.equal(body.rows[0].cells[0].firstElementChild.firstChild, firstText);
    current = bookData();
    current.rgCompactSellOrders[11]++;
    await poll();
    await waitFor(() => body.rows[0].cells[1].textContent === '8');
    assert.notEqual(body.rows[0], rows[0]);
    assert.deepEqual([...body.rows].slice(1), rows.slice(1));
    assert.deepEqual([...table.tBodies[0].rows], nativeRows);
    const updated = body.rows[0];
    mutations = [];
    for (let i = 0; i < 4; i++) {
        app.window.dispatchEvent(new app.window.Event('popstate'));
        await poll();
    }
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(mutations.length, 0);
    assert.equal(body.rows[0], updated);
});

test('removing a price level keeps surviving row nodes and updates the remainder only when needed', async t => {
    let current = bookData();
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => response({ data: { success: true, data: current } }), 'en-US', { html: nativeBook('sell') });
    await waitFor(() => app.document.querySelector('#native-sell button'));
    app.document.querySelector('#native-sell button').click();
    const body = app.document.querySelector('[data-see-book-extra]');
    const surviving = [...body.querySelectorAll('tr[data-price]')].slice(1);
    current = bookData();
    current.rgCompactSellOrders.splice(10, 2);
    const poll = () => app.window.fetch(`/market/orderbook?${new URLSearchParams({ q: 'Load', qp: JSON.stringify([753, '753-Sack of Gems']) })}`);
    await poll();
    await waitFor(() => body.querySelector('tr[data-price]')?.dataset.price === '306');
    assert.deepEqual([...body.querySelectorAll('tr[data-price]')].slice(0, 4), surviving);
    const visible = [...body.querySelectorAll('tr[data-price]')];
    const oldRemainder = body.querySelector('.see-book-remainder');
    current.rgCompactSellOrders[25]++;
    await poll();
    await waitFor(() => body.querySelector('.see-book-remainder') !== oldRemainder);
    assert.deepEqual([...body.querySelectorAll('tr[data-price]')], visible);
});

test('item own listings reuse selection, filtering, sorting, totals and direct repricing while excluding other items', async t => {
    const matching = entry('1', 329, { name: 'Sack of Gems' });
    matching.description.market_hash_name = '753-Sack of Gems';
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [query('activelistings', [matching, entry('2')])], repriceService(() => response({ data: { eResult: 1, eUpdateResult: 1 } })), 'en-US', {
        html: `<div id="own-panel"><div style="--columns:max-content max-content 1fr"><button>Modify</button></div></div>${nativeBook('sell')}${nativeBook('buy')}`,
        loaderData: [JSON.stringify({ myOrders: { rgSellOrders: [{ listingid: '1' }], rgBuyOrders: [] } })]
    });
    await waitFor(() => app.rows().length === 1);
    assert.equal(app.rows()[0].dataset.id, '1');
    assert.equal(app.document.querySelector('#own-panel').hasAttribute('data-see-native-market'), true);
    app.click('Name');
    app.search('Sack');
    assert.equal(app.rows().length, 1);
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
    app.click('Close');
    app.click('Show original Steam list');
    assert.equal(app.document.querySelector('#own-panel').hasAttribute('data-see-native-market'), false);
});

test('order book expansion preserves Steam table nodes, styles and typography wrappers', async t => {
    const styles = '<style>.native-orders {border-collapse:separate; border-spacing:3px; width:275px; background:rgb(8, 11, 14)} .native-orders tbody tr:nth-child(odd) {background-color:rgb(44,60,75)} .native-orders tbody tr:nth-child(even) {background-color:rgb(18,27,36)} .native-orders td {padding:2px 9px; border:1px dotted rgb(70, 80, 90); text-align:center} .native-value {font:12px/17px serif; color:rgb(160, 170, 180)}</style>';
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => response({ data: { success: true, data: bookData() } }), 'en-US', { html: styles + nativeBook('sell') + nativeBook('buy') });
    const table = app.document.querySelector('#native-sell');
    const header = table.tHead;
    const body = table.tBodies[0];
    const first = body.rows[0];
    const originalFirst = first.outerHTML;
    const originalHeader = header.outerHTML;
    const originalClass = table.className;
    const style = node => {
        const css = app.window.getComputedStyle(node);
        return [css.font, css.color, css.backgroundColor, css.padding, css.border, css.borderCollapse, css.borderSpacing, css.width, css.textAlign];
    };
    const originalStyles = [table, first.cells[0], first.cells[0].firstElementChild].map(style);
    await waitFor(() => table.querySelector('[data-see-book-controls] button'));
    assert.equal(app.document.querySelector('#native-sell'), table);
    assert.equal(table.tHead, header);
    assert.equal(table.tBodies[0], body);
    assert.equal(table.className, originalClass);
    assert.equal(header.outerHTML, originalHeader);
    assert.equal(first.outerHTML, originalFirst);
    assert.deepEqual([table, first.cells[0], first.cells[0].firstElementChild].map(style), originalStyles);
    assert.equal(table.closest('.see-modern-market'), null);
    assert.equal(app.window.getComputedStyle(app.document.querySelector('#see-modern-market')).display, 'none');
    assert.equal(table.hasAttribute('data-see-native-market'), false);
    table.querySelector('button').click();
    assert.equal(priceLevelCount(table), 10);
    assert.equal(first.outerHTML, originalFirst);
    const extra = table.querySelector('[data-see-book-extra] tr');
    assert.equal(extra.className, first.className);
    assert.equal(extra.cells[0].className, first.cells[0].className);
    assert.equal(extra.cells[0].firstElementChild.className, first.cells[0].firstElementChild.className);
    assert.deepEqual(style(extra.cells[0]), style(first.cells[0]));
    assert.deepEqual(style(extra.cells[0].firstElementChild), style(first.cells[0].firstElementChild));
    assert.deepEqual([table, first.cells[0], first.cells[0].firstElementChild].map(style), originalStyles);
    const assertStripes = () => {
        const rows = [...body.rows].slice(0, 5).concat([...table.querySelector('[data-see-book-extra]').rows]);
        const backgrounds = rows.map(row => app.window.getComputedStyle(row).backgroundColor);
        assert.equal(backgrounds[0], 'rgb(44, 60, 75)');
        assert.equal(backgrounds[5], 'rgb(18, 27, 36)');
        backgrounds.slice(1).forEach((background, index) => assert.notEqual(background, backgrounds[index], 'Adjacent rows must continue alternating across tbody boundaries'));
    };
    assertStripes();
    table.querySelector('button').click();
    assertStripes();
    table.querySelector('button').click();
    assertStripes();
    assert.equal(first.outerHTML, originalFirst);
    app.window.history.pushState({}, '', '/market');
    app.window.dispatchEvent(new app.window.Event('popstate'));
    assert.equal(table.tHead, header);
    assert.equal(table.tBodies[0], body);
    assert.equal(table.querySelector('.native-summary').hasAttribute('data-see-book-summary-hidden'), false);
    assert.equal(table.querySelector('[data-see-book-extra], [data-see-book-controls]'), null);
});

test('an unavailable initial order book preserves Steam tables and can recover from native updates', async t => {
    let fail = true;
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => fail ? response({}, 429) : response({ data: { success: true, data: bookData() } }), 'en-US', { html: nativeBook('sell') });
    await waitFor(() => app.document.querySelector('#see-modern-market').textContent.includes('429'));
    assert.equal(app.document.querySelector('#native-sell').hasAttribute('data-see-native-market'), false);
    fail = false;
    await app.window.fetch(`/market/orderbook?${new URLSearchParams({ q: 'Load', qp: JSON.stringify([753, '753-Sack of Gems']) })}`);
    await waitFor(() => app.document.querySelector('[data-see-orderbook-side]'));
    assert.equal(app.document.querySelector('[data-see-orderbook-side=sell]') !== null, true);
    assert.doesNotMatch(app.document.querySelector('#see-modern-market').textContent, /unavailable/);
});

test('item personal orders can mount from rendered navigation and remain scoped after all pages finish', async t => {
    const own = entry('1', 329, { name: 'Gems' });
    const second = entry('2', 529, { name: 'Gems' });
    own.description.market_hash_name = second.description.market_hash_name = '753-Sack of Gems';
    const removed = [];
    const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [query('activelistings', [own, entry('other')], true), query('buyorders', [])], (url, options) => {
        if (options?.method === 'POST') {
            assert.equal(url.pathname, '/market/actions');
            removed.push(JSON.parse(options.body));
            return response({ data: 1 });
        }
        if (url.pathname === '/market/orderbook') {
            return response({ data: { success: true, data: bookData() } });
        }
        assert.equal(url.searchParams.get('q'), 'QueryMyListings');
        return response({ data: { eResult: 1, bMore: false, rgListings: [second, entry('another')] } });
    }, 'en-US', { html: '<div><div style="--columns:max-content max-content 1fr"><button>Modify</button></div></div>', sessionCookie: false });
    await waitFor(() => app.rows().length === 2 && ![...app.document.querySelectorAll('button')].find(b => b.textContent === 'Refresh').disabled);
    assert.deepEqual(app.rows().map(r => r.dataset.id), ['1', '2']);
    toggleOrderSelection(app.document);
    app.click('Remove selected');
    await waitFor(() => app.rows().length === 0);
    assert.deepEqual(removed, [{ m: 'CancelSellListing', mp: ['1'] }, { m: 'CancelSellListing', mp: ['2'] }]);
});

test('zero publisher fees use Steam defaults and cancelled previews never write prices', async t => {
    let writes = 0;
    const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 329, { type: 'Other' })])], repriceService(() => {
        writes++;
        return response({ data: { eResult: 1, eUpdateResult: 1 } });
    }, { fees: { steam_fee: { fee_rate: 0.05 }, publisher_fee: {} } }));
    toggleOrderSelection(app.document);
    app.click('Reprice selected');
    await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes('1 / 1 listings ready'));
    assert.match(app.document.querySelector('.see-reprice-dialog').textContent, /HK\$3.00HK\$3.00HK\$2.86Ready/);
    app.window.confirm = () => false;
    app.click('Apply price changes');
    assert.equal(writes, 0);
    app.click('Close');
    assert.equal(app.document.querySelector('.see-reprice-dialog'), null);
});

test('Steam language detection supports SSR, legacy globals, page language and cookie fallback', t => {
    const cases = [
        ['en-US', { ssrLanguage: 'schinese' }, '选择所有符合筛选条件的物品'],
        ['zh-CN', { ssrLanguage: 'russian' }, 'Выбрать все подходящие предметы'],
        ['zh-CN', { steamLanguage: 'german' }, 'Select all matching items'],
        ['en-US', { steamLanguage: 'russian' }, 'Выбрать все подходящие предметы'],
        ['en-US', { localizationLanguages: [{ strLanguage: 'schinese' }] }, '选择所有符合筛选条件的物品'],
        ['en-US', { ssrLanguage: 'russian', ssrElement: true }, 'Выбрать все подходящие предметы'],
        ['', { cookieLanguage: 'russian' }, 'Выбрать все подходящие предметы'],
        ['zh-Hans', {}, '选择所有符合筛选条件的物品'],
        ['ru-RU', {}, 'Выбрать все подходящие предметы'],
        ['', {}, 'Select all matching items'],
        ['zh-TW', {}, 'Select all matching items']
    ];
    for (const [htmlLanguage, config, label] of cases) {
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1')])], undefined, htmlLanguage, config);
        assert.equal(app.document.querySelector('.see-orders thead input').getAttribute('aria-label'), label);
        assert.equal(app.rows().length, 1);
    }
    const parameter = boot(t, 'activelistings?l=schinese', [query('activelistings', [entry('1')])]);
    assert.equal(parameter.document.querySelector('.see-orders thead input').getAttribute('aria-label'), '选择所有符合筛选条件的物品');
});

test('localized market controls preserve item data and sort, filter and select correctly', t => {
    for (const [language, labels] of [
        ['schinese', { name: '名称', remove: '下架选中物品', total: '挂单总金额', price: '通常价格', locale: 'zh-CN' }],
        ['russian', { name: 'Название', remove: 'Снять выбранные', total: 'Общая сумма лотов', price: 'Обычная цена', locale: 'ru-RU' }]
    ]) {
        const app = boot(t, 'activelistings', [query('activelistings', [entry('1', 329, { name: 'Select All' }), entry('2', 529, { name: 'Zebra' })])], undefined, 'en-US', { ssrLanguage: language });
        assert.equal(app.rows()[0].querySelector('a').textContent, 'Select All');
        assert.match(app.document.querySelector('.see-totals').textContent, new RegExp(labels.total));
        assert.ok(app.click(labels.price));
        assert.ok(app.click(labels.name));
        app.search('Zebra');
        assert.equal(app.rows().length, 1);
        toggleOrderSelection(app.document);
        app.window.confirm = () => false;
        assert.equal(app.click(labels.remove).disabled, false);
        assert.equal(app.document.querySelectorAll('tbody input:checked').length, 1);
        assert.equal(app.calls.length, 0);
    }
});

test('localized history search supports validation, progress and results without translating item names', async t => {
    for (const [language, labels] of [
        ['schinese', { start: '开始搜索', clear: '清除搜索', name: '按物品或游戏名称搜索历史记录', from: '起始日期', invalid: '请输入物品或游戏名称', completed: '搜索完成', purchased: '已购入' }],
        ['russian', { start: 'Начать поиск', clear: 'Очистить поиск', name: 'Поиск в истории по названию предмета или игры', from: 'Дата начала', invalid: 'Введите название предмета или игры', completed: 'Поиск завершён', purchased: 'Куплено' }]
    ]) {
        const events = [historyEvent(1, Date.UTC(2026, 10, 20), 'Select All'), historyEvent(2, Date.UTC(2026, 10, 19), 'Other')];
        const app = boot(t, 'history', [], historyService(events), 'en-US', { ssrLanguage: language });
        await waitFor(() => !app.document.querySelector('input[type=search]').disabled);
        const initial = app.calls.length;
        app.click(labels.start);
        assert.match(app.document.querySelector('[role=status]').textContent, new RegExp(labels.invalid));
        assert.equal(app.calls.length, initial);
        app.document.querySelector(`[aria-label="${labels.name}"]`).value = 'Select All';
        app.document.querySelector(`[aria-label="${labels.from}"]`).value = '2026-11-01';
        app.click(labels.start);
        await waitFor(() => app.document.querySelector('[role=status]').textContent.startsWith(labels.completed));
        assert.equal(app.document.querySelector('tbody a').textContent, 'Select All');
        assert.equal(app.document.querySelectorAll('tbody tr').length, 1);
        assert.match(app.document.querySelector('tbody').textContent, new RegExp(labels.purchased));
        assert.doesNotMatch(app.document.querySelector('#see-modern-market').textContent, /\{p\d+\}/);
        app.click(labels.clear);
    }
});

test('localized repricing uses the same native mutation payload and localized currency amounts', async t => {
    for (const [language, labels] of [
        ['schinese', { reprice: '重新上架选中物品', ready: '项挂单可提交', apply: '提交改价', updated: '已更新 1 项挂单', locale: 'zh-CN', refresh: '刷新价格' }],
        ['russian', { reprice: 'Изменить цены выбранных', ready: 'Готово лотов: 1 / 1', apply: 'Применить цены', updated: 'Обновлено лотов: 1', locale: 'ru-RU', refresh: 'Обновить цены' }]
    ]) {
        let writes = 0;
        const app = boot(t, 'activelistings', [query('activelistings', [entry('9007199254740993123', 329, { type: 'Other' })])], repriceService(payload => {
            writes++;
            assert.deepEqual(payload.mp, ['9007199254740993123', 261, 2029]);
            return response({ data: { eResult: 1, eUpdateResult: 1 } });
        }), 'en-US', { ssrLanguage: language });
        const formatted = new Intl.NumberFormat(labels.locale, { style: 'currency', currency: 'HKD' }).format(3.29);
        assert.ok(app.rows()[0].textContent.includes(formatted));
        toggleOrderSelection(app.document);
        app.click(labels.reprice);
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes(labels.ready));
        assert.doesNotMatch(app.document.querySelector('.see-reprice-dialog').textContent, /\{p\d+\}/);
        assert.ok([...app.document.querySelectorAll('.see-reprice-dialog button')].some(button => button.textContent === labels.refresh));
        app.click(labels.apply);
        await waitFor(() => app.document.querySelector('.see-reprice-dialog').textContent.includes(labels.updated));
        assert.equal(writes, 1);
    }
});

test('localized order-book controls keep native table markup and continue expanding', async t => {
    for (const [language, label] of [['schinese', '再显示 5 档'], ['russian', 'Ещё 5 уровней цен']]) {
        const app = boot(t, 'listings/753/753-Sack%20of%20Gems', [], () => response({ data: { success: true, data: bookData() } }), 'en-US', { ssrLanguage: language, html: nativeBook('sell') + nativeBook('buy') });
        const table = app.document.querySelector('#native-buy');
        const original = table.tBodies[0].rows[0].outerHTML;
        await waitFor(() => table.querySelector('[data-see-book-controls] button'));
        assert.equal(table.querySelector('button').textContent, label);
        table.querySelector('button').click();
        assert.equal(priceLevelCount(table), 10);
        assert.equal(table.tBodies[0].rows[0].outerHTML, original);
        assert.equal(table.className, 'native-orders');
    }
});

test('the embedded icon matches the self-contained SVG source', async () => {
    const icon = (await readFile(new URL('../assets/icon.svg', import.meta.url), 'utf8')).replace(/\r\n/g, '\n').trim();
    const data = source.match(/^\/\/ @icon\s+data:image\/svg\+xml,(.+)$/m)?.[1];
    assert.equal(decodeURIComponent(data), icon);
    const svg = new JSDOM(icon, { contentType: 'image/svg+xml' });
    assert.equal(svg.window.document.querySelector('parsererror'), null);
    assert.equal(svg.window.document.querySelector('path').getAttribute('fill'), 'url(#gold)');
    assert.equal(svg.window.document.querySelector('script, image, foreignObject'), null);
    svg.window.close();
});

test('Russian compatible listing dates sort with abbreviated and inflected month names', async t => {
    const html = legacyRow('nov', 'November').replace('19 Nov', '27 ноя') + legacyRow('may', 'May').replace('19 Nov', '15 мая');
    const app = boot(t, 'activelistings', [], url => url.pathname === '/market/actions' ? response({}, 429) : response({ success: true, start: 0, total_count: 2, results_html: html }), 'ru-RU', { ssrLanguage: 'russian' });
    await waitFor(() => app.rows().length === 2);
    app.click('Дата выставления');
    assert.deepEqual(app.rows().map(row => row.dataset.id), ['may', 'nov']);
});
