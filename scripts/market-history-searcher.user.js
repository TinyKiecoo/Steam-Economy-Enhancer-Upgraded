// ==UserScript==
// @name         Steam Market History Searcher
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  在控制台后台按名称搜索 Steam 市场交易记录，使用新版历史接口
// @author       You
// @match        https://steamcommunity.com/market*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const currencies = 'USD GBP EUR CHF RUB PLN BRL JPY NOK IDR MYR PHP SGD THB VND KRW TRY UAH MXN CAD AUD NZD CNY INR CLP PEN COP ZAR HKD TWD SAR AED SEK ARS ILS BYN KZT KWD QAR CRC UYU BGN HRK CZK DKK HUF RON'.split(' ');
    let activeSearch;

    function sleep(ms, signal) {
        signal.throwIfAborted();
        return new Promise((resolve, reject) => {
            const abort = () => {
                clearTimeout(timer);
                reject(signal.reason);
            };
            const timer = setTimeout(() => {
                signal.removeEventListener('abort', abort);
                resolve();
            }, ms);
            signal.addEventListener('abort', abort, { once: true });
        });
    }

    function currencyID(value) {
        const id = Number(value);
        return Number.isSafeInteger(id) && id > 0 ? id >= 2000 ? id - 2000 : id : 'unknown';
    }

    function money(cents, currency) {
        if (!Number.isSafeInteger(cents) || cents < 0) {
            return '未知价格';
        }
        const code = currencies[currency - 1];
        return code ? new Intl.NumberFormat(navigator.language || 'en-US', { style: 'currency', currency: code }).format(cents / 100) : `${(cents / 100).toFixed(2)} (${currency})`;
    }

    async function historyBatch(start, signal) {
        // Match Steam's native requests: 50 initially, then 25. Advance by the returned length.
        const params = new URLSearchParams({ q: 'QueryMyHistory', qp: JSON.stringify([start, start === 0 ? 50 : 25]) });
        for (let retry = 0; ; retry++) {
            signal.throwIfAborted();
            const response = await fetch(`/market/actions?${params}`, {
                credentials: 'same-origin',
                headers: { 'x-valve-request-type': 'queryAction' },
                signal: AbortSignal.any([signal, AbortSignal.timeout(30000)])
            });
            if (response.status === 429 && retry < 3) {
                console.warn('⚠️ Steam 请求过于频繁，等待 60 秒后重试。可调用 stopMarketHistorySearch() 停止。');
                await sleep(60000, signal);
                continue;
            }
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}，请稍后重试并确认仍已登录 Steam`);
            }
            const { data } = await response.json();
            signal.throwIfAborted();
            if (data?.eResult !== 1 || !Array.isArray(data.rgEvents) || typeof data.bMore !== 'boolean' || data.bMore && !data.rgEvents.length) {
                throw new Error('Steam 未返回有效的历史记录，搜索已停止');
            }
            return data;
        }
    }

    // Stop pending requests and rate-limit waits immediately. Starting a new search stops the old one.
    window.stopMarketHistorySearch = function () {
        activeSearch?.abort();
    };

    window.searchMarketHistory = async function (keyword) {
        const needle = String(keyword ?? '').normalize('NFKC').toLocaleLowerCase().trim();
        if (!needle) {
            console.error('❌ 请输入要搜索的物品名称！例如: searchMarketHistory(\'Alchemy Pod\')');
            return;
        }
        activeSearch?.abort();
        const controller = new AbortController();
        activeSearch = controller;
        const { signal } = controller;
        const summary = { scanned: 0, matchedCount: 0, soldCount: 0, sales: {}, stopped: false };
        let previousPage;
        console.log(`%c[Searcher] 开始搜索包含 "${keyword}" 的交易记录...`, 'color: #00aaff; font-weight: bold;');
        try {
            while (true) {
                console.log(`[Searcher] 正在获取第 ${summary.scanned} 条起的记录...`);
                const { rgEvents: events, bMore: more } = await historyBatch(summary.scanned, signal);
                const signature = JSON.stringify(events);
                if (events.length && signature === previousPage) {
                    throw new Error('Steam 返回了重复的一页，搜索已停止以避免重复计数');
                }
                previousPage = signature;
                for (const event of events) {
                    const name = event.description?.market_name || event.description?.name || '';
                    if (!name.normalize('NFKC').toLocaleLowerCase().includes(needle)) {
                        continue;
                    }
                    summary.matchedCount++;
                    const purchase = event.purchase || {};
                    const bought = event.event_type === 4;
                    const value = bought ? purchase.paid_amount : purchase.received_amount;
                    const amount = value == null || value === '' ? NaN : Number(value) + (bought ? Number(purchase.paid_fee || 0) + Number(purchase.added_tax || 0) : 0);
                    const currency = currencyID(bought ? purchase.currencyid : purchase.received_currencyid);
                    let totals = '';
                    if (!bought) {
                        summary.soldCount++;
                        const sale = summary.sales[currency] ||= { cents: 0, unavailable: false };
                        if (!Number.isSafeInteger(amount) || amount < 0 || !Number.isSafeInteger(sale.cents + amount) || currency === 'unknown') {
                            sale.unavailable = true;
                        } else {
                            sale.cents += amount;
                        }
                        const prices = Object.entries(summary.sales).map(([id, total]) => total.unavailable ? `${id}: 无法计算（存在未知售价或币种）` : money(total.cents, Number(id))).join(' + ');
                        totals = ` | 累计卖出数量: ${summary.soldCount} | 累计售价: ${prices}`;
                    }
                    const time = Number(event.time_event);
                    const date = Number.isFinite(time) && time > 0 ? new Date(time).toLocaleString() : '未知日期';
                    console.log(
                        `%c[匹配成功] %c${bought ? '买入 (Buy)' : '卖出 (Sell)'} | %c${money(amount, currency)} | %c${date} | ${name}${totals}`,
                        'color: #ffeb3b;', bought ? 'color: #ff5252;' : 'color: #4caf50;', 'color: #e0e0e0;', 'color: #9e9e9e;'
                    );
                }
                summary.scanned += events.length;
                if (!more) {
                    break;
                }
                await sleep(2000 + Math.floor(Math.random() * 2000), signal);
            }
        } catch (error) {
            summary.stopped = true;
            if (!signal.aborted) {
                console.error(`❌ ${error.message}`);
            }
        } finally {
            if (activeSearch === controller) {
                activeSearch = null;
            }
        }
        console.log(`%c[Searcher] 搜索${summary.stopped ? '已停止' : '完成'}！已检查 ${summary.scanned} 条，共找到 ${summary.matchedCount} 条与 "${keyword}" 相关的记录。`, 'color: #00aaff; font-weight: bold;');
        return summary;
    };
})();
