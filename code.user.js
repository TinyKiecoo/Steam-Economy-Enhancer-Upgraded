// ==UserScript==
// @name               Steam Economy Enhancer Upgraded
// @icon               data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20267%20267%22%3E%0A%20%20%3Cdefs%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22background%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%23303b50%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23111722%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%20%20%3ClinearGradient%20id%3D%22gold%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%0A%20%20%20%20%20%20%3Cstop%20stop-color%3D%22%23f3e4ba%22%2F%3E%0A%20%20%20%20%20%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23b49354%22%2F%3E%0A%20%20%20%20%3C%2FlinearGradient%3E%0A%20%20%3C%2Fdefs%3E%0A%20%20%3Ccircle%20cx%3D%22133.5%22%20cy%3D%22133.5%22%20r%3D%22131.5%22%20fill%3D%22url%28%23background%29%22%20stroke%3D%22%23bca26b%22%20stroke-opacity%3D%22.45%22%20stroke-width%3D%222%22%2F%3E%0A%20%20%3Cpath%20fill%3D%22url%28%23gold%29%22%20fill-rule%3D%22evenodd%22%20d%3D%22m50%20133%2083-83%2084%2083-84%2084-83-84Zm83%2062%2062-61-62-62v123Z%22%2F%3E%0A%3C%2Fsvg%3E
// @namespace          https://github.com/TinyKiecoo
// @author             TinyKiecoo
// @license            MIT
// @version            7.9.1
// @description        Enhances the Steam Inventory and Steam Market.
// @description:zh-CN  增强 Steam 库存、社区市场和交易报价。
// @description:ru     Улучшает инвентарь, торговую площадку и предложения обмена Steam.
// @match              https://steamcommunity.com/id/*/inventory*
// @match              https://steamcommunity.com/profiles/*/inventory*
// @match              https://steamcommunity.com/market*
// @match              https://steamcommunity.com/tradeoffer*
// @require            https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js
// @require            https://cdnjs.cloudflare.com/ajax/libs/jqueryui/1.14.1/jquery-ui.min.js
// @require            https://cdnjs.cloudflare.com/ajax/libs/async/3.2.6/async.js
// @require            https://cdnjs.cloudflare.com/ajax/libs/localforage/1.10.0/localforage.min.js
// @require            https://cdn.jsdelivr.net/gh/kapetan/jquery-observe@ca67b735bb3ae8d678d1843384ebbe7c02466c61/jquery-observe.js
// @grant              unsafeWindow
// @homepageURL        https://github.com/TinyKiecoo/Steam-Economy-Enhancer-Upgraded
// @homepage           https://github.com/TinyKiecoo/Steam-Economy-Enhancer-Upgraded
// @supportURL         https://github.com/TinyKiecoo/Steam-Economy-Enhancer-Upgraded/issues
// @downloadURL        https://raw.githubusercontent.com/TinyKiecoo/Steam-Economy-Enhancer-Upgraded/master/code.user.js
// @updateURL          https://raw.githubusercontent.com/TinyKiecoo/Steam-Economy-Enhancer-Upgraded/master/code.user.js
// ==/UserScript==

/*
 * Steam-Economy-Enhancer-Upgraded is a fork of Steam Economy Enhancer by Nuklon.
 * Upstream: https://github.com/Nuklon/Steam-Economy-Enhancer
 * Original copyright and MIT permission notice are retained below.
 *
 * MIT License
 *
 * Copyright (c) 2016
 * Copyright (c) 2026 TinyKiecoo (fork modifications)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

/* disable some eslint rules until the code is cleaned up */
/* global unsafeWindow, jQuery, async, localforage */
/* eslint no-undef: off */

// jQuery is already added by Steam, force no conflict mode.
(function ($, async) {
    $.noConflict(true);
    const { t, locale } = createI18n();

    //#region Settings
    const SETTING_MIN_NORMAL_PRICE = 'SETTING_MIN_NORMAL_PRICE';
    const SETTING_MAX_NORMAL_PRICE = 'SETTING_MAX_NORMAL_PRICE';
    const SETTING_MIN_FOIL_PRICE = 'SETTING_MIN_FOIL_PRICE';
    const SETTING_MAX_FOIL_PRICE = 'SETTING_MAX_FOIL_PRICE';
    const SETTING_MIN_MISC_PRICE = 'SETTING_MIN_MISC_PRICE';
    const SETTING_MAX_MISC_PRICE = 'SETTING_MAX_MISC_PRICE';
    const SETTING_PRICE_OFFSET = 'SETTING_PRICE_OFFSET';
    const SETTING_PRICE_MIN_LIST_PRICE = 'SETTING_PRICE_MIN_LIST_PRICE';
    const SETTING_PRICE_ALGORITHM = 'SETTING_PRICE_ALGORITHM';
    const SETTING_PRICE_IGNORE_LOWEST_Q = 'SETTING_PRICE_IGNORE_LOWEST_Q';
    const SETTING_PRICE_HISTORY_HOURS = 'SETTING_PRICE_HISTORY_HOURS';
    const SETTING_MARKET_PRICE_COLORS = 'SETTING_MARKET_PRICE_COLORS';
    const SETTING_INVENTORY_PRICE_LABELS = 'SETTING_INVENTORY_PRICE_LABELS';
    const SETTING_TRADEOFFER_PRICE_LABELS = 'SETTING_TRADEOFFER_PRICE_LABELS';
    const SETTING_QUICK_SELL_BUTTONS = 'SETTING_QUICK_SELL_BUTTONS';
    const SETTING_LAST_CACHE = 'SETTING_LAST_CACHE';
    const inventoryButtonSettings = [
        ['SELL_ALL', '.sell_all', t('Sell all items')],
        ['SELL_DUPLICATES', '.sell_all_duplicates', t('Sell all duplicate items')],
        ['SELL_SELECTED', '.sell_selected', t('Sell selected items automatically')],
        ['SELL_CARDS', '.sell_all_cards', t('Sell all cards')],
        ['GEM_SELECTED', '.turn_into_gems', t('Turn selected items into gems')],
        ['UNPACK_ALL', '.unpack_all_booster_packs', t('Unpack all booster packs')],
        ['UNPACK_SELECTED', '.unpack_selected_booster_packs', t('Unpack selected booster packs')],
        ['GEM_DUPLICATES', '.gem_all_duplicates', t('Turn all duplicate items into gems')],
        ['SELL_CRATES', '.sell_all_crates', t('Sell all crates (TF2)')]
    ].map(([name, selector, label]) => ({ key: `SETTING_SHOW_${name}`, selector, label }));

    const settingDefaults = {
        SETTING_MIN_NORMAL_PRICE: 0.05,
        SETTING_MAX_NORMAL_PRICE: 2.50,
        SETTING_MIN_FOIL_PRICE: 0.15,
        SETTING_MAX_FOIL_PRICE: 10,
        SETTING_MIN_MISC_PRICE: 0.05,
        SETTING_MAX_MISC_PRICE: 10,
        SETTING_PRICE_OFFSET: 0.00,
        SETTING_PRICE_MIN_LIST_PRICE: 0.03,
        SETTING_PRICE_ALGORITHM: 1,
        SETTING_PRICE_IGNORE_LOWEST_Q: 1,
        SETTING_PRICE_HISTORY_HOURS: 12,
        SETTING_MARKET_PRICE_COLORS: 1,
        SETTING_INVENTORY_PRICE_LABELS: 1,
        SETTING_TRADEOFFER_PRICE_LABELS: 1,
        SETTING_QUICK_SELL_BUTTONS: 1,
        SETTING_LAST_CACHE: 0,
        ...Object.fromEntries(inventoryButtonSettings.map(setting => [setting.key, 1]))
    };

    function getSettingWithDefault(name) {
        return getLocalStorageItem(name) ?? (name in settingDefaults ? settingDefaults[name] : null);
    }

    function setSetting(name, value) {
        setLocalStorageItem(name, value);
    }

    function applyInventoryButtonSettings() {
        for (const setting of inventoryButtonSettings) {
            $(`#inventory_sell_buttons ${setting.selector}`).attr('data-see-inventory-hidden', getSettingWithDefault(setting.key) == 1 ? null : '');
        }
    }
    //#endregion

    injectSettingsStyles();

    // The SSR market has neither the legacy DOM nor GetCurrencyCode/g_rgWalletInfo.
    // Keep its initialization ahead of all code which requires those globals.
    if (location.pathname.startsWith('/market')) {
        initializeModernMarket();
        return;
    }

    //#region Localization
    function createI18n() {
        let ssr = unsafeWindow.SSR;
        if (!ssr) {
            try {
                ssr = JSON.parse(document.getElementById('valve-ssr-data')?.textContent || 'null');
            } catch {
                ssr = null;
            }
        }
        const cookie = document.cookie.split(';').map(part => part.trim()).find(part => part.startsWith('Steam_Language='));
        let cookieLanguage;
        try {
            cookieLanguage = cookie ? decodeURIComponent(cookie.slice('Steam_Language='.length)) : '';
        } catch {
            cookieLanguage = '';
        }
        const language = String(unsafeWindow.g_strLanguage || unsafeWindow.g_steamLanguage || ssr?.Config?.LANGUAGE
            || ssr?.renderContext?.localizationSettings?.languages?.[0]?.strLanguage
            || ssr?.renderContext?.localizationSettings?.languages?.[0]?.strISOCode
            || new URLSearchParams(location.search).get('l') || document.documentElement.lang || cookieLanguage || 'english').toLowerCase().replaceAll('_', '-');
        const locale = /^(schinese|zh|zh-cn|zh-hans(?:-cn)?)$/.test(language) ? 'zh-CN'
            : /^(russian|ru(?:-ru)?)$/.test(language) ? 'ru-RU' : 'en-US';
        const messages = {
            'Select overpriced': ['选中高价物品', 'Выбрать завышенные'],
            Overpriced: ['价格偏高', 'Завышенная цена'],
            Underpriced: ['价格偏低', 'Заниженная цена'],
            'Fair price': ['价格适中', 'Справедливая цена'],
            'Price not checked': ['价格尚未检查', 'Цена не проверена'],
            'Price unavailable: {p0}': ['无法判定价格：{p0}', 'Цена недоступна: {p0}'],
            'Not checked because the price check stopped: {p0}': ['因价格检查停止而未检查：{p0}', 'Не проверено: проверка цен остановлена ({p0}).'],
            'Item identity or currency is missing.': ['缺少物品标识或货币信息。', 'Отсутствует идентификатор предмета или валюта.'],
            'Instance-specific item; automatic repricing skipped': ['实例属性有差异的物品；已跳过自动改价', 'Предмет с индивидуальными свойствами; автоматическое изменение цены пропущено'],
            'Calculated price: {p0} · {p1}': ['计算价格：{p0} · {p1}', 'Расчётная цена: {p0} · {p1}'],
            'Market reference for this item type; instance attributes may affect value.': ['此价格为同类物品的市场参考价；具体实例的属性可能影响价值。', 'Рыночный ориентир для этого типа предмета; индивидуальные свойства могут влиять на стоимость.'],
            'SEE settings': ['SEE 设置', 'Настройки SEE'],
            'Save settings': ['保存设置', 'Сохранить настройки'],
            'Refresh prices': ['刷新价格', 'Обновить цены'],
            'Enter valid settings. Minimum prices must not exceed maximum prices.': ['请输入有效设置。最低价格不能高于最高价格。', 'Укажите корректные настройки. Минимальная цена не должна превышать максимальную.'],
            'No valid price within configured limits; skipped': ['设置的价格范围内无有效价格；已跳过', 'Нет допустимой цены в заданных пределах; пропущено'],
            'Checking prices: {p0} / {p1}': ['正在检查价格：{p0} / {p1}', 'Проверка цен: {p0} / {p1}'],
            'Some prices could not be checked.': ['部分价格无法检查。', 'Не удалось проверить некоторые цены.'],
            'Steam price history is unavailable.': ['无法获取 Steam 成交价格历史。', 'История цен Steam недоступна.'],
            'Price check complete. Red: overpriced; yellow: underpriced; green: fair.': ['价格检查完成。红色：偏高；黄色：偏低；绿色：适中。', 'Проверка завершена. Красный: завышенная цена; жёлтый: заниженная; зелёный: справедливая.'],
            'Price check stopped: {p0} Refresh to retry.': ['价格检查已停止：{p0} 刷新可重试。', 'Проверка цен остановлена: {p0} Обновите для повтора.'],
            'Show sell-listing price colors:': ['显示在售挂单价格标色：', 'Выделять цены своих лотов цветом:'],
            'Steam Community Items': [
                'Steam 社区物品',
                'Предметы сообщества Steam'
            ],
            '{p0} (Steam Community Items)': ['{p0}（Steam 社区物品）', '{p0} (предметы сообщества Steam)'],
            'App {p0}': ['应用 {p0}', 'Приложение {p0}'],
            Purchased: [
                '已购入',
                'Куплено'
            ],
            Sold: [
                '已售出',
                'Продано'
            ],
            'Too many Steam requests. Please try again later (429).': [
                'Steam 请求过于频繁，请稍后重试（429）。',
                'Слишком много запросов к Steam. Повторите попытку позже (429).'
            ],
            'Steam returned a non-JSON response. Please check that you are still signed in.': [
                'Steam 返回的数据格式无效，请确认仍处于登录状态。',
                'Steam вернул ответ в неверном формате. Проверьте, выполнен ли вход.'
            ],
            'Steam request failed ({p0}).': [
                'Steam 请求失败（{p0}）。',
                'Ошибка запроса к Steam ({p0}).'
            ],
            'Steam {p0} failed ({p1}).': [
                'Steam {p0} 失败（{p1}）。',
                'Ошибка Steam {p0} ({p1}).'
            ],
            'no data': [
                '无数据',
                'нет данных'
            ],
            'no result': [
                '无结果',
                'нет результата'
            ],
            'Loading items…': [
                '正在加载物品…',
                'Загрузка предметов…'
            ],
            'Steam returned a duplicate or empty page. Please refresh and try again.': [
                'Steam 返回了重复或空白页面，请刷新后重试。',
                'Steam вернул повторную или пустую страницу. Обновите страницу и повторите попытку.'
            ],
            'Steam did not return valid listings. Please check that you are signed in.': [
                'Steam 未返回有效挂单，请确认已登录。',
                'Steam не вернул корректные лоты. Проверьте, выполнен ли вход.'
            ],
            'Steam could not return the next batch of listings. Please refresh and try again.': [
                '无法加载下一批挂单，请刷新后重试。',
                'Не удалось загрузить следующую порцию лотов. Обновите страницу и повторите попытку.'
            ],
            'Using the Steam compatibility endpoint. Unavailable typical prices are shown as —.': [
                '正在使用 Steam 兼容接口，无法获取的通常价格显示为 —。',
                'Используется совместимый интерфейс Steam. Недоступные обычные цены обозначены знаком —.'
            ],
            'Select {p0}': [
                '选择 {p0}',
                'Выбрать {p0}'
            ],
            Cancel: [
                '取消',
                'Отменить'
            ],
            Modify: [
                '修改',
                'Изменить'
            ],
            Remove: [
                '下架',
                'Снять'
            ],
            'Loading…': [
                '正在加载…',
                'Загрузка…'
            ],
            'No matching items.': [
                '没有符合条件的物品。',
                'Подходящих предметов нет.'
            ],
            'Showing {p0} / {p1} items · {p2} selected': [
                '显示 {p0} / {p1} 件物品 · 已选 {p2} 件',
                'Показано: {p0} из {p1} · выбрано: {p2}'
            ],
            'Loading items… {p0} loaded.': [
                '正在加载物品… 已加载 {p0} 件。',
                'Загрузка предметов… Загружено: {p0}.'
            ],
            '{p0} buyer pays / {p1} you receive': [
                '买家支付 {p0} / 您将收到 {p1}',
                'Покупатель платит {p0} / вы получите {p1}'
            ],
            unavailable: [
                '无法获取',
                'недоступно'
            ],
            'Buy order commitment': [
                '求购总金额',
                'Сумма заявок на покупку'
            ],
            'Sell listing total': [
                '挂单总金额',
                'Общая сумма лотов'
            ],
            ' (loaded so far)': [
                '（当前已加载）',
                ' (загружено на данный момент)'
            ],
            'Filtered: {p0}': [
                '筛选结果：{p0}',
                'По фильтру: {p0}'
            ],
            'Selected: {p0}': [
                '已选物品：{p0}',
                'Выбрано: {p0}'
            ],
            'Steam did not confirm cancellation ({p0}).': [
                'Steam 未确认取消操作（{p0}）。',
                'Steam не подтвердил отмену ({p0}).'
            ],
            'Cancel these {p0} buy orders?': [
                '取消这 {p0} 项求购订单？',
                'Отменить выбранные заявки на покупку ({p0})?'
            ],
            'Remove these {p0} listings?': [
                '下架这 {p0} 项挂单？',
                'Снять выбранные лоты ({p0})?'
            ],
            'Hidden selected items: {p0}.': [
                '被当前筛选条件隐藏的已选物品：{p0} 件。',
                'Выбранных предметов, скрытых фильтром: {p0}.'
            ],
            'Cancelling {p0} / {p1}…': [
                '正在取消 {p0} / {p1}…',
                'Отмена: {p0} / {p1}…'
            ],
            'Successfully cancelled {p0} items.': [
                '已成功取消 {p0} 项订单。',
                'Успешно отменено: {p0}.'
            ],
            'Cancelled {p0} items; operation stopped: {p1} Refresh to verify the results before trying again.': [
                '已取消 {p0} 项订单，操作已停止：{p1} 请刷新核对结果后再重试。',
                'Отменено: {p0}; операция остановлена: {p1} Обновите страницу и проверьте результат перед повторной попыткой.'
            ],
            'Steam did not confirm the price change ({p0}).': [
                'Steam 未确认改价操作（{p0}）。',
                'Steam не подтвердил изменение цены ({p0}).'
            ],
            'Steam did not return a complete order book.': [
                'Steam 未返回完整订单簿。',
                'Steam не вернул полную книгу заявок.'
            ],
            'Reprice selected listings': [
                '修改选中挂单的价格',
                'Изменение цен выбранных лотов'
            ],
            'Use the pricing algorithm and offset from SEE settings, within your minimum and maximum. Prices include fees. Colors use the calculated price before the offset. Cached prices are reused; use Refresh prices for fresh data. All selected items, including filtered-out items, appear here.': [
                '按 SEE 设置中的定价算法和价格偏移重新定价，并遵守最低价与最高价。价格包含手续费。标色使用未加偏移的计算价格。复用已检查的行情；点击“刷新价格”可获取新行情。这里列出全部已选物品，包括被筛选条件隐藏的物品。',
                'Используются алгоритм и смещение цены из настроек SEE в заданных пределах с учётом комиссий. Цвета сравниваются с расчётной ценой до смещения. Данные используются повторно; для новых нажмите «Обновить цены». Здесь показаны все выбранные предметы, включая скрытые фильтром.'
            ],
            'Preparing prices and fee rules…': [
                '正在准备价格和手续费规则…',
                'Подготовка цен и правил расчёта комиссий…'
            ],
            Item: [
                '物品',
                'Предмет'
            ],
            'Current ask': [
                '当前卖价',
                'Текущая цена'
            ],
            'Calculated price': [
                '计算价格',
                'Расчётная цена'
            ],
            'New ask': [
                '新卖价',
                'Новая цена'
            ],
            'You receive': [
                '您将收到',
                'Вы получите'
            ],
            Status: [
                '状态',
                'Статус'
            ],
            'Apply price changes': [
                '提交改价',
                'Применить цены'
            ],
            'Directly update {p0} listing prices shown in this preview?': [
                '直接修改预览中这 {p0} 项挂单的价格？',
                'Применить показанные цены к выбранным лотам ({p0})?'
            ],
            'Submitting…': [
                '正在提交…',
                'Отправка…'
            ],
            'Confirm in Steam app / email': [
                '请在 Steam 手机应用或邮件中确认',
                'Подтвердите в приложении Steam или по почте'
            ],
            Updated: [
                '已更新',
                'Обновлено'
            ],
            'Updated {p0} listings. {p1} require Steam confirmation. Refresh to verify final prices.': [
                '已更新 {p0} 项挂单，其中 {p1} 项需要 Steam 确认。请刷新核对最终价格。',
                'Обновлено лотов: {p0}. Требуют подтверждения Steam: {p1}. Обновите страницу и проверьте итоговые цены.'
            ],
            'Updated {p0} listings; stopped: {p1} Refresh to verify results before trying again.': [
                '已更新 {p0} 项挂单，操作已停止：{p1} 请刷新核对结果后再重试。',
                'Обновлено лотов: {p0}; операция остановлена: {p1} Обновите страницу и проверьте результат перед повторной попыткой.'
            ],
            Close: [
                '关闭',
                'Закрыть'
            ],
            'Steam wallet rounding rules are unavailable.': [
                '无法获取 Steam 钱包的价格取整规则。',
                'Правила округления кошелька Steam недоступны.'
            ],
            'Cannot determine the item identity or matching wallet currency.': [
                '无法确定物品信息或对应的钱包币种。',
                'Не удалось определить предмет или соответствующую валюту кошелька.'
            ],
            'Order book currency does not match the listing.': [
                '订单簿币种与挂单币种不一致。',
                'Валюта книги заявок не совпадает с валютой лота.'
            ],
            'Steam fee rules are unavailable.': [
                '无法获取 Steam 手续费规则。',
                'Правила расчёта комиссий Steam недоступны.'
            ],
            'Pending confirmation; skipped': [
                '等待确认，已跳过',
                'Ожидает подтверждения; пропущено'
            ],
            'Unchanged; skipped': [
                '价格未变，已跳过',
                'Цена не изменилась; пропущено'
            ],
            Ready: [
                '可提交',
                'Готово'
            ],
            '{p0} / {p1} listings ready. Review the prices before applying. Oldest price check: {p2}.': [
                '{p0} / {p1} 项挂单可提交。请核对后提交。最早行情检查时间：{p2}。',
                'Готово лотов: {p0} / {p1}. Проверьте цены перед применением. Самая ранняя проверка цен: {p2}.'
            ],
            'Could not prepare prices: {p0}': [
                '无法生成价格预览：{p0}',
                'Не удалось подготовить цены: {p0}'
            ],
            'Opening Steam’s Modify window…': [
                '正在打开 Steam 原生修改窗口…',
                'Открывается окно изменения Steam…'
            ],
            'Steam’s Modify window could not be opened. Refresh the page or use Show original Steam list.': [
                '无法打开 Steam 原生修改窗口，请刷新页面或使用“显示 Steam 原始列表”。',
                'Не удалось открыть окно изменения Steam. Обновите страницу или нажмите «Показать исходный список Steam».'
            ],
            'Search names, games, types, prices…': [
                '搜索物品名、游戏、类型、价格…',
                'Поиск по названию, игре, типу, цене…'
            ],
            'Search all item information': [
                '搜索物品的全部信息',
                'Поиск по всем сведениям о предмете'
            ],
            'Cancel selected': [
                '取消选中求购',
                'Отменить выбранные'
            ],
            'Remove selected': [
                '下架选中物品',
                'Снять выбранные'
            ],
            'Reprice selected': [
                '重新上架选中物品',
                'Изменить цены выбранных'
            ],
            'Reprice selected listings using your pricing algorithm and offset': [
                '按设置的定价算法和价格偏移修改选中挂单',
                'Изменить цены выбранных лотов с учётом алгоритма и смещения из настроек'
            ],
            'Select All': [
                '全选',
                'Выбрать всё'
            ],
            'Deselect All': [
                '取消全选',
                'Снять выделение'
            ],
            Refresh: [
                '刷新',
                'Обновить'
            ],
            'Select all matching items': [
                '选择所有符合筛选条件的物品',
                'Выбрать все подходящие предметы'
            ],
            Name: [
                '名称',
                'Название'
            ],
            Quantity: [
                '数量',
                'Количество'
            ],
            'Listed on': [
                '上架时间',
                'Дата выставления'
            ],
            'Bid price': [
                '求购价',
                'Цена покупки'
            ],
            'Asking price': [
                '卖价',
                'Цена продажи'
            ],
            'Typical price': [
                '通常价格',
                'Обычная цена'
            ],
            Action: [
                '操作',
                'Действие'
            ],
            'Sort by {p0} in ascending or descending order': [
                '按{p0}升序或降序排序',
                'Сортировать по полю «{p0}» по возрастанию или убыванию'
            ],
            'Acted on': [
                '交易时间',
                'Дата операции'
            ],
            Price: [
                '价格',
                'Цена'
            ],
            'Item or game name': [
                '物品或游戏名称',
                'Название предмета или игры'
            ],
            'Search history by item or game name': [
                '按物品或游戏名称搜索历史记录',
                'Поиск в истории по названию предмета или игры'
            ],
            'Enter all or part of an item or game name': [
                '输入完整或部分物品或游戏名称',
                'Введите название предмета или игры либо его часть'
            ],
            'From date': [
                '起始日期',
                'Дата начала'
            ],
            'To date': [
                '结束日期',
                'Дата окончания'
            ],
            'Start search': [
                '开始搜索',
                'Начать поиск'
            ],
            'Stopping search…': [
                '正在停止搜索…',
                'Остановка поиска…'
            ],
            'Clear search': [
                '清除搜索',
                'Очистить поиск'
            ],
            'Search by item or game name, transaction date, or both. Dates use your local time; the end date is included.': [
                '可按物品或游戏名称、交易日期或两者组合搜索。日期使用本地时间，并包含结束日期当天。',
                'Поиск по названию предмета или игры, дате операции или обоим условиям. Используется местное время; конечная дата включается целиком.'
            ],
            'Stop search': [
                '停止搜索',
                'Остановить поиск'
            ],
            'Steam did not return valid market history. Please check that you are signed in.': [
                'Steam 未返回有效市场记录，请确认已登录。',
                'Steam не вернул корректную историю рынка. Проверьте, выполнен ли вход.'
            ],
            'No market history.': [
                '暂无市场记录。',
                'История рынка пуста.'
            ],
            'No matching records found.': [
                '没有找到符合条件的记录。',
                'Подходящих записей не найдено.'
            ],
            'Steam did not return complete transaction dates. The date search cannot continue.': [
                'Steam 未返回完整交易时间，无法继续按日期搜索。',
                'Steam не вернул полные даты операций. Поиск по датам не может быть продолжен.'
            ],
            'Enter an item or game name, a start date or an end date.': [
                '请输入物品或游戏名称，或设置起始日期、结束日期。',
                'Введите название предмета или игры, дату начала или дату окончания.'
            ],
            'Choose a valid date range with the start date on or before the end date.': [
                '请选择有效的日期范围，起始日期不能晚于结束日期。',
                'Выберите допустимый период: дата начала не должна быть позже даты окончания.'
            ],
            'Starting search…': [
                '正在开始搜索…',
                'Начало поиска…'
            ],
            'Searching… {p0} / {p1} records checked · {p2} matches.': [
                '正在搜索… 已检查 {p0} / {p1} 条记录 · 匹配 {p2} 条。',
                'Поиск… Проверено записей: {p0} / {p1} · найдено: {p2}.'
            ],
            'Locating records in the selected date range…': [
                '正在定位所选日期范围内的记录…',
                'Поиск записей за выбранный период…'
            ],
            'Search complete. Checked {p0} records; found {p1} matches.': [
                '搜索完成，已检查 {p0} 条记录，找到 {p1} 条匹配记录。',
                'Поиск завершён. Проверено записей: {p0}; найдено: {p1}.'
            ],
            'Search stopped. Checked {p0} records; found {p1} matches.': [
                '搜索已停止，已检查 {p0} 条记录，找到 {p1} 条匹配记录。',
                'Поиск остановлен. Проверено записей: {p0}; найдено: {p1}.'
            ],
            'Search stopped: {p0} Found {p1} matches. You can start a new search.': [
                '搜索已停止：{p0} 已找到 {p1} 条匹配记录，可重新开始搜索。',
                'Поиск остановлен: {p0} Найдено: {p1}. Можно начать новый поиск.'
            ],
            Previous: [
                '上一页',
                'Назад'
            ],
            Next: [
                '下一页',
                'Далее'
            ],
            'Page number': [
                '页码',
                'Номер страницы'
            ],
            Go: [
                '跳转',
                'Перейти'
            ],
            'Loading page {p0}…': [
                '正在加载第 {p0} 页…',
                'Загрузка страницы {p0}…'
            ],
            'Loading page {p0}: {p1} records…': [
                '正在加载第 {p0} 页：已获取 {p1} 条记录…',
                'Загрузка страницы {p0}: записей получено {p1}…'
            ],
            '{p0}–{p1} / {p2} records.': [
                '第 {p0}–{p1} 条，共 {p2} 条记录。',
                'Записи {p0}–{p1} из {p2}.'
            ],
            '{p0}–{p1} records. More history is available; Steam does not provide a total.': [
                '第 {p0}–{p1} 条记录。后面还有记录，Steam 未提供总数。',
                'Записи {p0}–{p1}. Есть более ранние записи; Steam не сообщает общее количество.'
            ],
            'Page {p0} · total pages unknown': [
                '第 {p0} 页 · 总页数未知',
                'Страница {p0} · общее число страниц неизвестно'
            ],
            '{p0} records / {p1} pages': [
                '{p0} 条记录 / {p1} 页',
                'Записей: {p0} / страниц: {p1}'
            ],
            '{p0} matches / {p1} pages': [
                '{p0} 条匹配记录 / {p1} 页',
                'Совпадений: {p0} / страниц: {p1}'
            ],
            'No records at this page. Try an earlier page.': [
                '此页没有记录，请尝试更早的页码。',
                'На этой странице нет записей. Попробуйте меньший номер страницы.'
            ],
            'Searching… {p0} records checked · {p1} matches.': [
                '正在搜索… 已检查 {p0} 条记录 · 匹配 {p1} 条。',
                'Поиск… Проверено записей: {p0} · найдено: {p1}.'
            ],
            'Loading failed. Please try again.': [
                '加载失败，请重试。',
                'Ошибка загрузки. Повторите попытку.'
            ],
            Retry: [
                '重试',
                'Повторить'
            ],
            'Market history': [
                '市场记录',
                'История рынка'
            ],
            'Buy orders': [
                '求购订单',
                'Заявки на покупку'
            ],
            'Sell listings': [
                '出售挂单',
                'Лоты на продажу'
            ],
            'Show original Steam list': [
                '显示 Steam 原始列表',
                'Показать исходный список Steam'
            ],
            'Show 5 more price levels': [
                '再显示 5 档',
                'Ещё 5 уровней цен'
            ],
            'All price levels shown': [
                '已显示全部档位',
                'Показаны все уровни цен'
            ],
            more: [
                '更高',
                'выше'
            ],
            less: [
                '更低',
                'ниже'
            ],
            '{p0} or {p1}': [
                '{p0} 或{p1}',
                '{p0} и {p1}'
            ],
            'Your orders for this item': [
                '您对此物品的订单',
                'Ваши заявки на этот предмет'
            ],
            'Your sell listings': [
                '您的出售挂单',
                'Ваши лоты на продажу'
            ],
            'Your buy orders': [
                '您的求购订单',
                'Ваши заявки на покупку'
            ],
            'Order book expansion unavailable: {p0}': [
                '订单簿暂时无法展开：{p0}',
                'Расширение книги заявок недоступно: {p0}'
            ],
            'Request was not sent to the server, something went wrong': [
                '发生错误，请求未发送至服务器。',
                'Произошла ошибка; запрос не был отправлен на сервер.'
            ],
            'Request failed with status {p0} ({p1})': [
                '请求失败，状态码 {p0}（{p1}）',
                'Ошибка запроса: статус {p0} ({p1})'
            ],
            'http error': [
                'HTTP 错误',
                'ошибка HTTP'
            ],
            'Sell all items': [
                '出售全部物品',
                'Продать все предметы'
            ],
            'Sell all duplicate items': [
                '出售全部重复物品',
                'Продать все дубликаты'
            ],
            'Sell selected items automatically': [
                '自动出售选中物品',
                'Автоматически продать выбранные предметы'
            ],
            'Sell all cards': [
                '出售全部集换式卡牌',
                'Продать все карточки'
            ],
            'Turn selected items into gems': [
                '将选中物品分解为宝石',
                'Превратить выбранные предметы в самоцветы'
            ],
            'Unpack all booster packs': [
                '拆开全部补充包',
                'Распаковать все наборы карточек'
            ],
            'Unpack selected booster packs': [
                '拆开选中补充包',
                'Распаковать выбранные наборы карточек'
            ],
            'Turn all duplicate items into gems': [
                '将全部重复物品分解为宝石',
                'Превратить все дубликаты в самоцветы'
            ],
            'Sell all crates (TF2)': [
                '出售全部补给箱（TF2）',
                'Продать все ящики (TF2)'
            ],
            'Loading inventory items': [
                '正在加载库存物品',
                'Загрузка предметов инвентаря'
            ],
            'No booster packs found in the inventory to unpack.': [
                '库存中没有可拆开的补充包。',
                'В инвентаре нет наборов карточек для распаковки.'
            ],
            'Bulk sell': [
                '批量出售',
                'Массовая продажа'
            ],
            'Steam multisell requires commodity items from the same inventory.': [
                'Steam 批量出售仅支持同一库存中可批量出售的市场物品。',
                'Массовая продажа Steam доступна для однотипных рыночных предметов из одного инвентаря.'
            ],
            'These items cannot be added to the market...': [
                '这些物品无法上架市场…',
                'Эти предметы нельзя выставить на рынок…'
            ],
            'Select at least one item to sell in bulk': [
                '选中至少一件进行批量销售的物品',
                'Выберите хотя бы один предмет для массовой продажи'
            ],
            'Bulk sell items': [
                '批量出售物品',
                'Массовая продажа предметов'
            ],
            'Sell selected items ({p0})': [
                '出售选中的 {p0} 件物品',
                'Продать выбранные предметы ({p0})'
            ],
            'Turn selected items into gems ({p0})': [
                '将选中的 {p0} 件物品分解为宝石',
                'Превратить выбранные предметы в самоцветы ({p0})'
            ],
            'Unpack selected booster packs ({p0})': [
                '拆开选中的 {p0} 个补充包',
                'Распаковать выбранные наборы карточек ({p0})'
            ],
            Sell: [
                '出售',
                'Продать'
            ],
            Buy: [
                '求购',
                'Купить'
            ],
            'Sell All Items': [
                '出售全部物品',
                'Продать все предметы'
            ],
            'Sell All Duplicate Items': [
                '出售全部重复物品',
                'Продать все дубликаты'
            ],
            'Sell Selected Items': [
                '出售选中物品',
                'Продать выбранные предметы'
            ],
            'Sell All Cards': [
                '出售全部集换式卡牌',
                'Продать все карточки'
            ],
            'Turn Selected Items Into Gems': [
                '将选中物品分解为宝石',
                'Превратить выбранные предметы в самоцветы'
            ],
            'Unpack All Booster Packs': [
                '拆开全部补充包',
                'Распаковать все наборы карточек'
            ],
            'Unpack Selected Booster Packs': [
                '拆开选中补充包',
                'Распаковать выбранные наборы карточек'
            ],
            'Turn All Duplicate Items Into Gems': [
                '将全部重复物品分解为宝石',
                'Превратить все дубликаты в самоцветы'
            ],
            'Sell All Crates': [
                '出售全部补给箱',
                'Продать все ящики'
            ],
            'Reload Inventory': [
                '重新加载库存',
                'Перезагрузить инвентарь'
            ],
            'Unknown Item': [
                '未知物品',
                'Неизвестный предмет'
            ],
            'Select all from page': [
                '选择当前页全部物品',
                'Выбрать всё на странице'
            ],
            'Calculate prices as the:': [
                '价格计算方式：',
                'Способ расчёта цены:'
            ],
            'Maximum of the average history and lowest sell listing': [
                '历史均价与最低卖价中的较高值',
                'Максимум из средней исторической и минимальной цены продажи'
            ],
            'Lowest sell listing': [
                '最低卖价',
                'Минимальная цена продажи'
            ],
            'Highest current buy order or lowest sell listing': [
                '最高求购价或最低卖价',
                'Максимальная цена покупки или минимальная цена продажи'
            ],
            'Average history only': [
                '仅使用历史均价',
                'Только средняя историческая цена'
            ],
            'Hours to use for the average history calculated price:': [
                '计算历史均价所用的小时数：',
                'Период для расчёта исторической средней цены (в часах):'
            ],
            'The value to add to the calculated price (minimum and maximum are respected):': [
                '在计算价格上增加的金额（受最低和最高价格限制）：',
                'Прибавка к рассчитанной цене (с учётом нижнего и верхнего пределов):'
            ],
            'Use the second lowest sell listing when the lowest sell listing has a low quantity:': [
                '最低卖价的挂单数量较少时，使用第二低卖价：',
                'Использовать вторую минимальную цену, если по минимальной цене мало предложений:'
            ],
            'Don\'t list market listings with prices of and below:': [
                '不出售价格小于或等于以下金额的物品：',
                'Не выставлять предметы по цене, равной указанной или ниже:'
            ],
            'Show price labels in inventory:': [
                '在库存中显示价格标签：',
                'Показывать цены в инвентаре:'
            ],
            'Show price labels in trade offers:': [
                '在交易报价中显示价格标签：',
                'Показывать цены в предложениях обмена:'
            ],
            'Show quick sell info and buttons:': [
                '显示快速出售信息和按钮：',
                'Показывать сведения и кнопки быстрой продажи:'
            ],
            'Minimum:': [
                '最低价格：',
                'Минимум:'
            ],
            'and maximum:': [
                '最高价格：',
                'и максимум:'
            ],
            'price for normal cards': [
                '普通集换式卡牌价格',
                'цены обычных карточек'
            ],
            'price for foil cards': [
                '闪亮集换式卡牌价格',
                'цены металлических карточек'
            ],
            'price for other items': [
                '其他物品价格',
                'цены остальных предметов'
            ],
            'Inventory action buttons': [
                '库存操作按钮',
                'Кнопки действий в инвентаре'
            ],
            'Bulk sell is always available when items are selected.': [
                '选中物品后，批量出售按钮始终可用。',
                'При выборе предметов кнопка массовой продажи всегда доступна.'
            ],
            'Total listed for {p0}, you will receive {p1}.': [
                '上架总金额为 {p0}，您将收到 {p1}。',
                'Общая сумма лотов: {p0}, вы получите {p1}.'
            ],
            'Total gems: {p0}.': [
                '宝石总数：{p0}。',
                'Всего самоцветов: {p0}.'
            ],
            'Number of unique items: {p0}, worth {p1}': [
                '不同物品种类：{p0}，总价值：{p1}',
                'Уникальных предметов: {p0}, стоимость: {p1}'
            ],
            'Total items: {p0}': [
                '物品总数：{p0}',
                'Всего предметов: {p0}'
            ],
            '{p0} - {p1} is not listed due to ignoring price settings.': [
                '{p0} - {p1} 因价格限制而跳过上架。',
                '{p0} - {p1}: пропущено из-за ограничений цены.'
            ],
            '{p0} - {p1} listed for {p2}, you will receive {p3}.': [
                '{p0} - {p1} 已按 {p2} 上架，您将收到 {p3}。',
                '{p0} - {p1}: выставлено за {p2}, вы получите {p3}.'
            ],
            '{p0} - {p1} retrying listing because: {p2}{p3}': [
                '{p0} - {p1} 正在重试上架，原因：{p2}{p3}',
                '{p0} - {p1}: повторная попытка выставления, причина: {p2}{p3}'
            ],
            '{p0} - {p1} not added to market{p2}': [
                '{p0} - {p1} 未上架市场{p2}',
                '{p0} - {p1}: не выставлено на рынок{p2}'
            ],
            ' because:  {p0}{p1}': [
                '，原因：{p0}{p1}',
                '; причина: {p0}{p1}'
            ],
            'Processing {p0} items': [
                '正在处理 {p0} 件物品',
                'Обработка предметов: {p0}'
            ],
            '{p0} - {p1} not turned into gems due to missing gems value.': [
                '{p0} - {p1} 无法获取宝石价值，未进行分解。',
                '{p0} - {p1}: не удалось определить количество самоцветов; преобразование не выполнено.'
            ],
            '{p0} - {p1} not turned into gems due to unknown error.': [
                '{p0} - {p1} 因未知错误未分解为宝石。',
                '{p0} - {p1}: преобразование в самоцветы не выполнено из-за неизвестной ошибки.'
            ],
            '{p0} - {p1} turned into {p2} gems.': [
                '{p0} - {p1} 已分解为 {p2} 颗宝石。',
                '{p0} - {p1}: получено самоцветов — {p2}.'
            ],
            '{p0} - {p1} not unpacked.': [
                '{p0} - {p1} 未拆开。',
                '{p0} - {p1}: не распаковано.'
            ],
            '{p0} - {p1} unpacked.': [
                '{p0} - {p1} 已拆开。',
                '{p0} - {p1}: распаковано.'
            ]
        };
        function t(key, values = {}) {
            const message = messages[key]?.[locale === 'zh-CN' ? 0 : 1];
            const text = locale === 'en-US' ? key : message ?? key;
            return text.replace(/\{(\w+)\}/g, (token, name) => Object.hasOwn(values, name) ? String(values[name]) : token);
        }
        return { t, locale };
    }
    //#endregion Localization

    //#region Market reference pricing
    // Based on upstream's unoffset market price calculation (Nuklon/SEE v7.3.2).
    // Apply user limits after the buy-price floor, so it cannot bypass the maximum.
    // Prices in history are cents; fee conversion and an optional adjustment are supplied by the caller.
    function calculateMarketReference(history, book, settings, beforeFees, now = Date.now(), adjustPrice = price => price) {
        let value = 0;
        let volume = 0;
        for (const [date, price, quantity] of history || []) {
            if (new Date(date).getTime() > now - settings.hours * 3600000) {
                value += price * quantity;
                volume += quantity;
            }
        }
        const historyPrice = volume ? beforeFees(Math.floor(value / volume)) : 0;
        let listingPrice = Number(book?.amtMinSellOrder) > 0 ? beforeFees(book.amtMinSellOrder) : 0;
        const levels = book?.rgCompactSellOrders || [];
        if (settings.ignoreLowest && levels.length >= 4) {
            const secondPrice = beforeFees(levels[2]);
            const secondQuantity = Number(levels[3]);
            const ratio = 100 * (Number(levels[1]) / secondQuantity);
            if (secondPrice > listingPrice && (
                secondQuantity >= 1000 && ratio <= 5
                || secondQuantity < 1000 && ratio <= 10
                || secondQuantity < 100 && ratio <= 15
                || secondQuantity < 50 && ratio <= 20
                || secondQuantity < 25 && ratio <= 25
                || secondQuantity < 10 && ratio <= 30
            )) {
                listingPrice = secondPrice;
            }
        }
        // Native books use zero for no buy orders; do not turn that into the wallet minimum.
        const buyPrice = Number(book?.amtMaxBuyOrder) > 0 ? beforeFees(book.amtMaxBuyOrder) : -2;
        let calculated;
        if (settings.algorithm === 3 && buyPrice !== -2) {
            calculated = buyPrice;
        } else if ((historyPrice < listingPrice || settings.algorithm !== 1) && settings.algorithm !== 4) {
            calculated = listingPrice;
        } else {
            calculated = historyPrice;
        }
        const fallback = calculated === 0;
        if (fallback) {
            calculated = settings.maximum;
        }
        if (settings.algorithm !== 4 && buyPrice > calculated) {
            calculated = buyPrice;
        }
        // Apply an optional offset before limits, preserving the no-data maximum-price fallback.
        if (!fallback) {
            calculated = adjustPrice(calculated);
        }
        return Math.min(Math.max(calculated, settings.minimum), settings.maximum);
    }
    //#endregion Market reference pricing

    //#region Modern market
    function initializeModernMarket() {
        const currencyCodes = 'USD GBP EUR CHF RUB PLN BRL JPY NOK IDR MYR PHP SGD THB VND KRW TRY UAH MXN CAD AUD NZD CNY INR CLP PEN COP ZAR HKD TWD SAR AED SEK ARS ILS BYN KZT KWD QAR CRC UYU BGN HRK CZK DKK HUF RON'.split(' ');
        const seed = readMarketSeed();
        const walletCurrency = seed.queries.find(q => q.queryKey[0] === 'CurrentUserWalletDetails')?.state.data?.currency_code || null;
        const sourceLocale = document.documentElement.lang || navigator.language || locale;
        const pendingModifyKey = 'see-market-pending-modify';
        const appNames = new Map([[753, t('Steam Community Items')]]);
        const appRequests = new Map();
        const appController = new AbortController();
        let appQueue = Promise.resolve();
        let legacyMonths;
        let view;
        let suppressedPath;
        let scheduled;
        let settingsBar;
        let settingsButton;

        function readMarketSeed() {
            try {
                const ssr = unsafeWindow.SSR || JSON.parse(document.getElementById('valve-ssr-data').textContent);
                const data = typeof ssr.renderContext.queryData === 'string' ? JSON.parse(ssr.renderContext.queryData) : ssr.renderContext.queryData;
                return Array.isArray(data?.queries) ? data : { queries: [] };
            } catch {
                return { queries: [] };
            }
        }

        function rememberAppNames() {
            for (const query of readMarketSeed().queries) {
                const match = query.queryKey?.[0] === 'StoreItem' && /^app_(\d+)$/.exec(query.queryKey[1]);
                const name = query.state?.data?.name;
                if (match && typeof name === 'string' && name.trim()) {
                    appNames.set(Number(match[1]), name.trim());
                }
            }
        }

        function gameTag(description) {
            return description.tags?.find(tag => tag.category === 'Game');
        }

        function gameAppID(description) {
            const appid = Number(description.appid);
            const feeApp = Number(description.market_fee_app || gameTag(description)?.internal_name?.match(/^app_(\d+)$/)?.[1]);
            return appid === 753 && Number.isSafeInteger(feeApp) && feeApp > 0 ? feeApp : appid;
        }

        function gameName(description, fallback = '') {
            const appid = Number(description.appid);
            const game = gameAppID(description);
            const tag = gameTag(description)?.localized_tag_name;
            const name = tag || appNames.get(game);
            if (appid === 753 && game !== 753 && name) {
                return t('{p0} (Steam Community Items)', { p0: name });
            }
            return name || fallback || appNames.get(appid) || (Number.isSafeInteger(appid) && appid > 0 ? t('App {p0}', { p0: appid }) : '');
        }

        function requestAppNames(ids) {
            const missing = ids.filter(id => !appNames.has(id) && !appRequests.has(id));
            for (let start = 0; start < missing.length; start += 50) {
                const batch = missing.slice(start, start + 50);
                const request = appQueue.then(async () => {
                    appController.signal.throwIfAborted();
                    const context = marketLoaderData().find(data => data.storeBrowseContext)?.storeBrowseContext;
                    const params = new URLSearchParams({ input_json: JSON.stringify({
                        ids: batch.map(appid => ({ appid })),
                        context: { language: context?.language || (locale === 'zh-CN' ? 'schinese' : locale === 'ru-RU' ? 'russian' : 'english'), country_code: context?.country_code || 'US' },
                        data_request: {}
                    }) });
                    // This is Steam's public, CORS-enabled metadata API; no account token or cookies.
                    const response = await fetch(`https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?${params}`, {
                        credentials: 'omit', signal: AbortSignal.any([appController.signal, AbortSignal.timeout(30000)])
                    });
                    if (!response.ok) {
                        return;
                    }
                    const data = await response.json();
                    for (const app of data.response?.store_items || []) {
                        const id = Number(app.appid);
                        if (batch.includes(id) && app.success === 1 && typeof app.name === 'string' && app.name.trim()) {
                            appNames.set(id, app.name.trim());
                        }
                    }
                }).catch(() => {}); // Metadata failure must not disable orders, prices or history.
                batch.forEach(id => appRequests.set(id, request));
                appQueue = request;
            }
            return Promise.all(ids.map(id => appRequests.get(id)));
        }

        async function updateRowGames(rows, signal) {
            if (signal.aborted) {
                return false;
            }
            const ids = [...new Set(rows.filter(row => !gameTag(row.description)?.localized_tag_name).map(row => gameAppID(row.description)))]
                .filter(id => Number.isSafeInteger(id) && id > 0 && !appNames.has(id));
            if (ids.length) {
                let abort;
                await Promise.race([requestAppNames(ids), new Promise(resolve => {
                    abort = () => resolve();
                    signal.addEventListener('abort', abort, { once: true });
                })]);
                signal.removeEventListener('abort', abort);
            }
            if (signal.aborted) {
                return false;
            }
            let changed = false;
            for (const row of rows) {
                const name = gameName(row.description, row.gameFallback);
                if (row.game !== name) {
                    row.game = name;
                    changed = true;
                }
            }
            return changed;
        }

        function element(tag, text, className) {
            const node = document.createElement(tag);
            if (text != null) {
                node.textContent = text;
            }
            if (className) {
                node.className = className;
            }
            return node;
        }

        function button(text, action, parent) {
            const node = element('button', text);
            node.type = 'button';
            node.addEventListener('click', action);
            parent?.append(node);
            return node;
        }

        function money(value, currency = walletCurrency) {
            const id = Number(currency) >= 2000 ? Number(currency) - 2000 : Number(currency);
            const code = currencyCodes[id - 1];
            if (!code) {
                return `${(Number(value) / 100).toFixed(2)} (${currency})`;
            }
            // Steam expresses even zero-decimal currencies in hundredths.
            return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(Number(value) / 100);
        }

        function numberFromPrice(text) {
            const token = text.replace(/\([^)]*\)/g, '').match(/[\d][\d\s.,\u00a0]*/)?.[0].trim() || '0';
            const decimal = token.match(/[.,](\d{1,2})$/);
            const whole = (decimal ? token.slice(0, decimal.index) : token).replace(/\D/g, '');
            return Number(whole) * 100 + Number((decimal?.[1] || '').padEnd(2, '0'));
        }

        function dateText(value) {
            return value ? new Date(value).toLocaleString(locale) : '—';
        }

        function itemURL(description) {
            return `/market/listings/${Number(description.appid)}/${encodeURIComponent(description.market_bucket_group_id || description.market_hash_name || description.name || '')}`;
        }

        function itemImage(description, fallback = '') {
            const source = description.icon_url
                ? `https://community.steamstatic.com/economy/image/${description.icon_url}/64fx64f`
                : fallback;
            try {
                const url = new URL(source);
                return url.protocol === 'https:' && (url.hostname.endsWith('.steamstatic.com') || url.hostname.endsWith('.akamaihd.net')) ? url.href : '';
            } catch {
                return '';
            }
        }

        function seedRows(kind) {
            const pages = [];
            for (const query of seed.queries) {
                const key = query.queryKey;
                const matches = kind === 'buyorders'
                    ? key[0] === 'buy_orders' && key[1] === true || key[0] === 'buyorders' && key[1]?.bCountOnly === false
                    : kind === 'history' ? key[0] === 'history'
                        : key[0] === 'listings' && key[1]?.category === 'active' && key[1]?.bGetAllData === true;
                if (!matches) {
                    continue;
                }
                const data = query.state.data;
                try {
                    if (Array.isArray(data?.pages)) {
                        let offset = 0;
                        data.pages.forEach((batch, index) => {
                            const start = data.pageParams?.[index]?.start ?? offset;
                            const page = marketPage(batch, start, kind === 'buyorders' ? 'buy_orders' : kind === 'history' ? 'events' : 'listings', 'more');
                            pages.push(page);
                            offset = start + page.items.length;
                        });
                    } else if (Number.isSafeInteger(key[2]) && key[2] >= 0 && Number.isSafeInteger(key[3]) && key[3] > 0) {
                        pages.push(marketPage(data, key[2] * key[3], kind === 'history' ? 'rgEvents' : kind === 'buyorders' ? 'rgBuyOrders' : 'rgListings'));
                    }
                } catch {
                    // Ignore an unusable SSR snapshot and request the current page from Steam.
                }
            }
            return pages.sort((a, b) => a.start - b.start || Number(b.paged) - Number(a.paged))
                .filter((page, index, all) => index === 0 || page.start !== all[index - 1].start);
        }

        function marketPage(data, start, field, moreField = 'bMore') {
            const paged = data != null && typeof data === 'object' && ('rgItems' in data || 'cTotal' in data);
            const items = paged ? data.rgItems : data?.[field];
            const total = paged ? Number(data.cTotal) : null;
            const more = paged ? start + (items?.length || 0) < total : data?.[moreField];
            if (!Number.isSafeInteger(start) || start < 0 || !Array.isArray(items) || typeof more !== 'boolean'
                || paged && (data.eResult !== 1 || data.cTotal == null || data.cTotal === '' || !Number.isSafeInteger(total) || total < 0 || items.length > 0 && start + items.length > total)
                || more && !items.length) {
                throw new Error(t(field === 'events' || field === 'rgEvents'
                    ? 'Steam did not return valid market history. Please check that you are signed in.'
                    : 'Steam did not return valid listings. Please check that you are signed in.'));
            }
            return { items, start, more, total, paged };
        }

        function buyQuantity(remaining, total = remaining) {
            const quantity = Number(remaining);
            const quantityTotal = Number(total);
            const purchased = quantityTotal - quantity;
            return { quantity, quantityTotal, quantityText: `${purchased.toLocaleString(locale)}/${quantityTotal.toLocaleString(locale)}` };
        }

        function modernRow(entry, kind, nativeOffset = null) {
            const buy = kind === 'buyorders';
            const data = buy ? entry.order : entry.listing;
            const description = entry.description || {};
            const currency = buy ? data.wallet_currency : data.currencyid;
            const seller = Number(data.original_price_per_unit ?? data.price);
            const price = buy ? Number(data.price) : seller + Number(data.steam_fee_per_unit ?? data.steam_fee ?? 0) + Number(data.publisher_fee_per_unit ?? data.publisher_fee ?? 0);
            return {
                id: String(buy ? data.buy_orderid : data.listingid),
                nativeOffset,
                name: description.market_name || description.name || data.hash_name,
                type: description.type || '',
                game: gameName(description),
                description,
                href: itemURL(description),
                image: itemImage(description),
                date: Number(data.time_created || 0) * 1000,
                dateText: dateText(Number(data.time_created || 0) * 1000),
                ...(buy ? buyQuantity(data.quantity_remaining, data.quantity) : { quantity: Number(data.asset?.amount || 1) }),
                price,
                priceText: money(price, currency),
                seller,
                pendingConfirmation: data.price_update_pending_confirmation === true || Number(data.price_update_pending_confirmation) === 1,
                sellerText: buy ? '' : money(seller, currency),
                typical: entry.recent_price == null ? null : Number(entry.recent_price),
                typicalText: entry.recent_price == null ? '—' : money(entry.recent_price, entry.recent_price_currency),
                currency
            };
        }

        function parseLegacy(data, kind) {
            // Parse only text and known attributes. Never execute Steam's hover JS or inject response HTML.
            const parsed = new DOMParser().parseFromString(data.results_html || '', 'text/html');
            const descriptions = new Map();
            const hoverPattern = /CreateItemHoverFromContainer\(\s*g_rgAssets\s*,\s*'([^']+)_name'\s*,\s*(\d+)\s*,\s*'(\d+)'\s*,\s*'(\d+)'/g;
            for (const match of (data.hovers || '').matchAll(hoverPattern)) {
                descriptions.set(match[1], data.assets?.[match[2]]?.[match[3]]?.[match[4]] || {});
            }
            const enriched = new Map(seedRows(kind).flatMap(page => page.items).map(e => {
                const row = modernRow(e, kind);
                return [row.id, row];
            }));
            const selector = kind === 'buyorders' ? '[id^="mybuyorder_"].market_listing_row' : '[id^="mylisting_"].market_listing_row';
            return Array.from(parsed.querySelectorAll(selector), node => {
                const name = node.querySelector('.market_listing_item_name');
                const link = node.querySelector('.market_listing_item_name_link');
                const priceNode = node.querySelector('.market_listing_price')?.cloneNode(true);
                priceNode?.querySelector('.market_listing_inline_buyorder_qty')?.remove();
                const priceText = priceNode?.textContent.replace(/\s+/g, ' ').trim() || '—';
                const id = node.id.replace(/^my(?:listing|buyorder)_/, '');
                const known = enriched.get(id);
                const description = descriptions.get(node.id) || descriptions.get(node.id.replace('mybuyorder_', 'mbuyorder_')) || {};
                const dates = node.querySelectorAll('.market_listing_listed_date.can_combine');
                const href = link?.getAttribute('href') || itemURL(description);
                description.appid ||= Number(new URL(href, location.origin).pathname.split('/')[3]);
                const gameFallback = node.querySelector('.market_listing_game_name')?.textContent.trim() || '';
                const quantities = node.querySelector('.market_listing_buyorder_qty')?.textContent.trim().split('/').map(value => Number(value.replace(/\D/g, '')));
                const quantity = quantities?.[0] ?? Number(description.amount || 1);
                const row = {
                    id,
                    name: name?.textContent.trim() || '',
                    type: description.type || node.querySelector('.market_listing_game_name')?.textContent.trim() || '',
                    game: gameName(description, gameFallback),
                    gameFallback,
                    description,
                    href,
                    image: itemImage(description, node.querySelector('.market_listing_item_img')?.getAttribute('src')),
                    date: legacyDate(dates[0]?.textContent || ''),
                    dateText: dates[0]?.textContent.trim() || '—',
                    ...(kind === 'buyorders' ? buyQuantity(quantities?.length === 2 ? quantities[1] - quantity : quantity, quantities?.[1] ?? known?.quantityTotal ?? quantity) : { quantity }),
                    price: numberFromPrice(priceText),
                    priceText: priceText.split('(')[0].trim(),
                    sellerText: priceText.match(/\(([^)]+)\)/)?.[1] || '',
                    typical: null,
                    typicalText: '—',
                    currency: walletCurrency
                };
                return known ? {
                    ...row,
                    description: known.description,
                    image: known.image || row.image,
                    game: known.game,
                    date: known.date,
                    dateText: known.dateText,
                    typical: known.typical,
                    typicalText: known.typicalText,
                    currency: known.currency,
                    seller: numberFromPrice(row.sellerText)
                } : row;
            });
        }

        function legacyDate(text) {
            // The compatibility endpoint omits the year. Prefer exact SSR timestamps when available.
            const now = new Date();
            let month;
            let day;
            const numeric = text.match(/(\d+)\s*月\s*(\d+)/);
            if (numeric) {
                month = Number(numeric[1]) - 1;
                day = Number(numeric[2]);
            } else {
                day = Number(text.match(/\d+/)?.[0]);
                const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\./g, '');
                legacyMonths ??= Array.from({ length: 12 }, (_, i) => [...new Set([sourceLocale, locale, 'en-US'])].flatMap(language => {
                    try {
                        const date = new Date(2020, i, 1);
                        const standalone = new Intl.DateTimeFormat(language, { month: 'short' }).format(date);
                        const withDay = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' }).formatToParts(date).find(part => part.type === 'month')?.value;
                        return [standalone, withDay].filter(Boolean).flatMap(label => [normalize(label), normalize(label).slice(0, 3)]);
                    } catch {
                        return [];
                    }
                }));
                month = legacyMonths.findIndex(labels => labels.some(label => normalize(text).includes(label)));
            }
            if (month == null || month < 0 || !day) {
                return 0;
            }
            const date = new Date(now.getFullYear(), month, day);
            if (date > now) {
                date.setFullYear(date.getFullYear() - 1);
            }
            return date.getTime();
        }

        async function jsonRequest(url, state, options = {}) {
            const response = await fetch(url, {
                credentials: 'same-origin',
                ...options,
                signal: AbortSignal.any([state.controller.signal, ...(options.signal ? [options.signal] : []), AbortSignal.timeout(30000)])
            });
            if (!response.ok) {
                const error = new Error(response.status === 429 ? t('Too many Steam requests. Please try again later (429).') : t('Steam request failed ({p0}).', { p0: response.status }));
                error.status = response.status;
                throw error;
            }
            try {
                return await response.json();
            } catch {
                throw new Error(t('Steam returned a non-JSON response. Please check that you are still signed in.'));
            }
        }

        async function queryAction(name, args, state, signal) {
            const params = new URLSearchParams({ q: name, qp: JSON.stringify(args) });
            const result = await jsonRequest(`/market/actions?${params}`, state, { headers: { 'x-valve-request-type': 'queryAction' }, signal });
            if (result.data?.eResult !== 1) {
                throw new Error(t('Steam {p0} failed ({p1}).', { p0: name, p1: result.data?.eResult ?? t('no data') }));
            }
            return result.data;
        }

        async function loadOrders(state, fresh = false) {
            state.priceRun?.controller.abort();
            state.priceRun = null;
            if (fresh) {
                state.pricingCache?.controller.abort();
                state.pricingCache = null;
            }
            state.pricingNotice = '';
            state.loading = true;
            state.notice = '';
            renderOrders(state);
            state.status.textContent = t('Loading items…');
            try {
                const pages = fresh ? [] : seedRows(state.kind);
                const rows = new Map(pages.flatMap(page => page.items.map((entry, index) => {
                    const row = modernRow(entry, state.kind, page.start + index);
                    return [row.id, row];
                })));
                const publish = () => {
                    if (!state.controller.signal.aborted) {
                        state.rows = Array.from(rows.values()).filter(row => !state.item || matchesItem(row, state.item));
                        renderOrders(state);
                    }
                };
                publish();
                let more = true;
                let offset = 0;
                let paged = pages.some(page => page.paged);
                try {
                    while (more) {
                        const buy = state.kind === 'buyorders';
                        // Use aligned 50-row pages for complete lists; home previews may be smaller.
                        const count = paged || offset === 0 ? 50 : 25;
                        // Home previews contain 5/10/15 rows, not a complete API page.
                        // Publish them immediately, but refetch page zero before advancing by 50.
                        const cached = pages.find(page => page.start === offset && (!page.paged || !page.more || page.items.length >= count));
                        const batch = cached || marketPage(await queryAction(buy ? 'QueryMyBuyOrders' : 'QueryMyListings', [offset, count, buy ? true : { bGetAllData: true, category: 'active' }], state), offset, buy ? 'rgBuyOrders' : 'rgListings');
                        if (state.controller.signal.aborted) {
                            return;
                        }
                        const entries = batch.items;
                        paged ||= batch.paged;
                        const previousSize = rows.size;
                        entries.forEach((entry, index) => {
                            const row = modernRow(entry, state.kind, offset + index);
                            rows.set(row.id, row);
                        });
                        more = batch.more;
                        if (!cached && more && rows.size === previousSize) {
                            throw new Error(t('Steam returned a duplicate or empty page. Please refresh and try again.'));
                        }
                        offset += entries.length;
                        publish();
                        if (more && !cached) {
                            await pause(1000, state.controller.signal);
                        }
                    }
                } catch (error) {
                    if (state.controller.signal.aborted) {
                        throw error;
                    }
                    const loaded = new Map(rows);
                    rows.clear();
                    offset = 0;
                    do {
                        const data = await jsonRequest(`/market/mylistings?start=${offset}&count=100`, state);
                        if (state.controller.signal.aborted) {
                            return;
                        }
                        if (!data.success) {
                            throw new Error(t('Steam did not return valid listings. Please check that you are signed in.'));
                        }
                        const batch = parseLegacy(data, state.kind);
                        const before = rows.size;
                        batch.forEach(row => {
                            const known = loaded.get(row.id);
                            rows.set(row.id, known ? {
                                ...row,
                                description: known.description,
                                image: known.image || row.image,
                                game: known.game,
                                date: known.date,
                                dateText: known.dateText,
                                typical: known.typical,
                                typicalText: known.typicalText,
                                currency: known.currency
                            } : row);
                        });
                        publish();
                        // The legacy endpoint includes ALL buy orders on every sell-listing page.
                        if (state.kind === 'buyorders') {
                            break;
                        }
                        offset += batch.length;
                        more = offset < Number(data.total_count);
                        if (more && rows.size === before) {
                            throw new Error(t('Steam could not return the next batch of listings. Please refresh and try again.'));
                        }
                        if (more) {
                            await pause(1000);
                        }
                    } while (more);
                    state.notice = t('Using the Steam compatibility endpoint. Unavailable typical prices are shown as —.');
                }
                if (state.controller.signal.aborted) {
                    return;
                }
                state.rows = Array.from(rows.values()).filter(row => !state.item || matchesItem(row, state.item));
                const available = new Set(state.rows.map(row => row.id));
                state.selected = new Set([...state.selected].filter(id => available.has(id)));
                state.loading = false;
                renderOrders(state);
                checkListingPrices(state);
                resumeMarketModify(state);
            } catch (error) {
                showError(state, error, () => loadOrders(state, true));
            }
        }

        function pause(ms, signal) {
            return new Promise((resolve, reject) => {
                if (signal?.aborted) {
                    reject(signal.reason);
                    return;
                }
                const done = () => {
                    signal?.removeEventListener('abort', abort);
                    resolve();
                };
                const timer = setTimeout(done, ms);
                const abort = () => {
                    clearTimeout(timer);
                    reject(signal.reason);
                };
                signal?.addEventListener('abort', abort, { once: true });
            });
        }

        function searchText(row) {
            return [row.name, row.game, row.type, row.description.market_hash_name,
                ...(row.description.tags || []).map(t => t.localized_tag_name),
                ...(row.description.descriptions || []).map(d => d.value),
                row.dateText, row.quantity, row.quantityText, row.priceText, (row.price / 100).toFixed(2), row.sellerText, row.typicalText,
                row.typical == null ? '' : (row.typical / 100).toFixed(2)].join(' ').normalize('NFKC').toLocaleLowerCase();
        }

        function matches(state) {
            const terms = state.search.value.normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
            return state.rows.filter(row => terms.every(term => searchText(row).includes(term)));
        }

        function labeledCell(text, label) {
            const cell = element('td', text);
            cell.dataset.label = label;
            return cell;
        }

        function renderOrders(state) {
            const rows = matches(state);
            const buy = state.kind === 'buyorders';
            const { columns } = state;
            if (state.sort) {
                const { key, direction } = state.sort;
                rows.sort((a, b) => {
                    if (a[key] == null || b[key] == null) {
                        return a[key] == null ? (b[key] == null ? 0 : 1) : -1;
                    }
                    return direction * (typeof a[key] === 'number' ? a[key] - b[key] : String(a[key]).localeCompare(String(b[key]), locale, { numeric: true }));
                });
            }
            state.body.replaceChildren();
            state.priceCells = new Map();
            for (const row of rows) {
                const tr = element('tr');
                tr.dataset.id = row.id;
                const background = row.description.background_color;
                if (/^[0-9a-f]{6}$/i.test(background)) {
                    tr.style.setProperty('--see-item-color', `#${background}`);
                }
                const td = element('td');
                const checkbox = element('input');
                checkbox.type = 'checkbox';
                checkbox.checked = state.selected.has(row.id);
                checkbox.disabled = state.busy;
                checkbox.setAttribute('aria-label', t('Select {p0}', { p0: row.name }));
                checkbox.addEventListener('change', () => {
                    if (checkbox.checked) {
                        state.selected.add(row.id);
                    } else {
                        state.selected.delete(row.id);
                    }
                    updateSelection(state);
                });
                td.append(checkbox);
                tr.append(td, itemCell(row));
                tr.append(buy ? labeledCell(row.quantityText, columns.quantity) : labeledCell(row.dateText, columns.date));
                const price = labeledCell(row.priceText, columns.price);
                if (!buy) {
                    price.className = 'see-ask';
                    if (priceColorsEnabled()) {
                        renderPriceRating(row, price, state);
                        state.priceCells.set(row, price);
                    }
                }
                if (row.sellerText) {
                    price.append(element('small', `(${row.sellerText})`));
                }
                tr.append(price, labeledCell(row.typicalText, columns.typical));
                const actions = element('td');
                const action = button('', () => buy ? removeOrders(state, [row]) : modifyOrder(state, row), actions);
                action.className = buy ? 'see-row-action see-cancel' : 'see-row-action see-modify';
                action.title = buy ? t('Cancel') : t('Modify');
                action.setAttribute('aria-label', action.title);
                action.disabled = state.busy || state.loading;
                tr.append(actions);
                state.body.append(tr);
            }
            if (!rows.length) {
                const cell = element('td', state.loading ? t('Loading…') : t('No matching items.'));
                cell.colSpan = 6;
                const tr = element('tr');
                tr.append(cell);
                state.body.append(tr);
            }
            state.count.textContent = t('Showing {p0} / {p1} items · {p2} selected', { p0: rows.length, p1: state.rows.length, p2: state.selected.size });
            state.status.textContent = state.loading ? t('Loading items… {p0} loaded.', { p0: state.rows.length }) : state.notice || '';
            updateSelection(state);
            updateRowGames(state.rows, state.controller.signal).then(changed => {
                if (changed && !state.controller.signal.aborted && !state.busy) {
                    renderOrders(state);
                }
            });
        }

        function itemCell(row) {
            const td = element('td', null, 'see-item');
            const content = element('div', null, 'see-item-content');
            if (row.image) {
                const image = element('img', null, 'see-item-image');
                image.src = row.image;
                image.alt = '';
                image.width = 44;
                image.height = 44;
                image.loading = 'lazy';
                image.decoding = 'async';
                image.addEventListener('error', () => image.remove(), { once: true });
                content.append(image);
            }
            const text = element('div', null, 'see-item-text');
            const link = element('a', row.name);
            const url = new URL(row.href, location.origin);
            if (url.origin === location.origin && url.pathname.startsWith('/market/listings/')) {
                link.href = url.href;
            }
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            const color = row.description.name_color;
            if (/^[0-9a-f]{6}$/i.test(color)) {
                link.style.color = `#${color}`;
            }
            const details = element('small', [...new Set([row.game, row.type].filter(Boolean))].join(' · '));
            details.title = details.textContent;
            text.append(link, details);
            content.append(text);
            td.append(content);
            return td;
        }

        function updateSelection(state) {
            settingsButton.disabled = orderStates().some(orders => orders.busy);
            const rows = matches(state);
            const count = rows.filter(row => state.selected.has(row.id)).length;
            state.all.checked = rows.length > 0 && count === rows.length;
            state.all.indeterminate = count > 0 && count < rows.length;
            state.all.disabled = state.busy || !rows.length;
            state.remove.disabled = state.loading || state.busy || !state.selected.size;
            state.select.disabled = state.busy || !rows.length;
            state.deselect.disabled = state.busy || !state.selected.size;
            state.refresh.disabled = state.loading || state.busy;
            if (state.reprice) {
                state.reprice.disabled = state.loading || state.busy || !state.selected.size;
                state.selectOverpriced.disabled = state.busy || !rows.some(row => priceRating(row) === 'overpriced');
                state.pricingStatus.textContent = state.pricingNotice || '';
            }
            state.count.textContent = t('Showing {p0} / {p1} items · {p2} selected', { p0: rows.length, p1: state.rows.length, p2: state.selected.size });
            renderTotals(state, rows);
        }

        function pricingSetting(name, fallback) {
            try {
                const stored = getSettingWithDefault(name);
                const value = stored == null || stored === '' ? fallback : Number(stored);
                return Number.isFinite(value) ? value : fallback;
            } catch {
                return fallback;
            }
        }

        function priceColorsEnabled() {
            return pricingSetting('SETTING_MARKET_PRICE_COLORS', 1) === 1;
        }

        function priceIdentity(row) {
            const parts = new URL(row.href, location.origin).pathname.split('/');
            const appid = Number(row.description.appid || parts[3]);
            const describedName = row.description.market_hash_name || row.description.market_bucket_id;
            const name = describedName || decodeURIComponent(parts[4] || '');
            const currency = Number(row.currency) >= 2000 ? Number(row.currency) - 2000 : Number(row.currency);
            return { appid, name: !describedName && isGroupName(name) ? null : name, currency, key: JSON.stringify([appid, name, currency]) };
        }

        function isGroupName(name) {
            return /^G[0-9a-f]+$/i.test(name || '');
        }

        function isCommodityListing(row, state) {
            return ![false, 0, '0'].includes(row.description.commodity) && state?.item?.commodity !== false;
        }

        function listingLimits(row, fees, wallet) {
            const item = { ...row.description, type: row.description.type || row.type };
            const category = getIsTradingCard(item) ? getIsFoilTradingCard(item) ? 'FOIL' : 'NORMAL' : 'MISC';
            const minimum = Math.round(pricingSetting(`SETTING_MIN_${category}_PRICE`, settingDefaults[`SETTING_MIN_${category}_PRICE`]) * 100);
            const maximum = Math.round(pricingSetting(`SETTING_MAX_${category}_PRICE`, settingDefaults[`SETTING_MAX_${category}_PRICE`]) * 100);
            if (minimum < 0 || maximum < minimum) {
                return null;
            }
            let low = quoteAtAsk(minimum, fees, wallet);
            if (!low || low.price < minimum) {
                low = listingQuote(low ? low.seller + Number(wallet.wallet_currency_increment) : 1, fees, wallet);
            }
            const high = quoteAtAsk(maximum, fees, wallet);
            return high && low.price <= high.price ? { minimum: low.seller, maximum: high.seller } : null;
        }

        function calculatedListingQuote(row, snapshot, applyOffset = false) {
            const { wallet, fees, history, book, algorithm } = snapshot;
            const limits = listingLimits(row, fees, wallet);
            const offset = applyOffset ? Math.round(pricingSetting('SETTING_PRICE_OFFSET', 0) * 100) : 0;
            if (!limits || !Number.isSafeInteger(offset)) {
                return null;
            }
            const beforeFees = price => quoteAtAsk(Math.round(Number(price)), fees, wallet)?.seller ?? 1;
            const seller = calculateMarketReference(history, book, {
                algorithm,
                hours: pricingSetting('SETTING_PRICE_HISTORY_HOURS', 12),
                ignoreLowest: pricingSetting('SETTING_PRICE_IGNORE_LOWEST_Q', 1) === 1,
                ...limits
            }, beforeFees, Date.now(), seller => {
                if (!offset) {
                    return seller;
                }
                // The offset is in buyer-paid currency units, not seller proceeds.
                const ask = Math.min(listingQuote(seller, fees, wallet).price + offset, listingQuote(limits.maximum, fees, wallet).price);
                return ask > 0 ? quoteAtAsk(ask, fees, wallet)?.seller ?? 0 : 0;
            });
            return listingQuote(seller, fees, wallet);
        }

        function cachedPricingData(state, key, load) {
            const cache = state.pricingCache ||= { controller: new AbortController(), values: new Map(), queue: Promise.resolve(), requested: false };
            if (!cache.values.has(key)) {
                const signal = AbortSignal.any([state.controller.signal, cache.controller.signal]);
                const promise = cache.queue.then(async () => {
                    signal.throwIfAborted();
                    if (cache.requested) {
                        await pause(1000, signal);
                    }
                    cache.requested = true;
                    const value = await load(signal);
                    signal.throwIfAborted();
                    return { value, checkedAt: Date.now() };
                });
                // Keep failures until an explicit refresh, avoiding retries per duplicate/app.
                cache.values.set(key, promise);
                cache.queue = promise.catch(() => {});
            }
            return cache.values.get(key);
        }

        async function pricingSnapshot(state, identity) {
            const { appid, name, currency, key } = identity;
            const algorithm = pricingSetting('SETTING_PRICE_ALGORITHM', 1);
            const wallet = (await cachedPricingData(state, 'wallet', signal => loadPricingWallet(state, signal))).value;
            if (Number(wallet.wallet_currency) !== currency) {
                throw new Error(t('Order book currency does not match the listing.'));
            }
            const fees = (await cachedPricingData(state, `fees:${appid}:${currency}`, signal => loadFeeRules(state, appid, currency, signal))).value;
            const timestamps = [];
            let book = null;
            if (algorithm !== 4) {
                const result = await cachedPricingData(state, `book:${key}`, signal => loadOrderBook(state, appid, name, signal));
                if (Number(result.value.eCurrency) !== currency) {
                    throw new Error(t('Order book currency does not match the listing.'));
                }
                book = result.value;
                timestamps.push(result.checkedAt);
            }
            let history = [];
            if (algorithm === 1 || algorithm === 4) {
                const params = new URLSearchParams({ appid, market_hash_name: name });
                const result = await cachedPricingData(state, `history:${key}`, signal => jsonRequest(`/market/pricehistory/?${params}`, state, { signal }));
                const response = result.value;
                if (!response.success || !Array.isArray(response.prices)) {
                    throw new Error(t('Steam price history is unavailable.'));
                }
                history = response.prices.map(([date, price, count]) => [date, Number(price) * 100, Number.parseInt(count, 10)]);
                if (history.some(([date, price, count]) => !Number.isFinite(new Date(date).getTime()) || !Number.isFinite(price) || !Number.isFinite(count) || price < 0 || count < 0)) {
                    throw new Error(t('Steam price history is unavailable.'));
                }
                timestamps.push(result.checkedAt);
            }
            return { wallet, fees, book, history, algorithm, checkedAt: Math.min(...timestamps) };
        }

        function priceRating(row) {
            if (row.priceCheckError) {
                return 'unavailable';
            }
            return row.referencePrice == null ? 'unchecked' : row.price > row.referencePrice ? 'overpriced' : row.price < row.referencePrice ? 'underpriced' : 'fair';
        }

        function priceRatingLabel(row) {
            return { overpriced: t('Overpriced'), underpriced: t('Underpriced'), fair: t('Fair price'), unchecked: t('Price not checked') }[priceRating(row)];
        }

        function renderPriceRating(row, cell, state) {
            const rating = priceRating(row);
            cell.dataset.seePriceRating = rating;
            cell.title = row.priceCheckError ? t('Price unavailable: {p0}', { p0: row.priceCheckError })
                : row.referencePrice == null ? t('Price not checked')
                    : t('Calculated price: {p0} · {p1}', { p0: money(row.referencePrice, row.currency), p1: priceRatingLabel(row) });
            if (row.referencePrice != null && !row.priceCheckError && !isCommodityListing(row, state)) {
                cell.title += ` ${t('Market reference for this item type; instance attributes may affect value.')}`;
            }
        }

        async function loadPricingWallet(state, signal) {
            const params = new URLSearchParams({ q: 'QueryUserBillingInfo', qp: '[]' });
            const billing = (await jsonRequest(`/market/actions?${params}`, state, { headers: { 'x-valve-request-type': 'queryAction' }, signal })).data;
            const wallet = billing?.success ? billing.wallet_info : null;
            if (!wallet || !Number.isSafeInteger(Number(wallet.wallet_market_minimum)) || Number(wallet.wallet_market_minimum) < 1 || !Number.isSafeInteger(Number(wallet.wallet_currency_increment)) || Number(wallet.wallet_currency_increment) < 1) {
                throw new Error(t('Steam wallet rounding rules are unavailable.'));
            }
            return wallet;
        }

        async function loadFeeRules(state, appid, currency, signal) {
            const params = new URLSearchParams({ q: 'QueryFeeStructure', qp: JSON.stringify([appid, currency]) });
            const fees = (await jsonRequest(`/market/actions?${params}`, state, { headers: { 'x-valve-request-type': 'queryAction' }, signal })).data;
            if (![fees?.steam_fee, fees?.publisher_fee].every(fee => fee && Number.isFinite(Number(fee.fee_rate ?? 0)) && Number(fee.fee_rate ?? 0) >= 0 && (fee.fee_cap == null || Number.isFinite(Number(fee.fee_cap))))) {
                throw new Error(t('Steam fee rules are unavailable.'));
            }
            return fees;
        }

        async function checkListingPrices(state) {
            if (state.kind === 'buyorders' || state.controller.signal.aborted || !priceColorsEnabled() || !state.rows.length) {
                return;
            }
            const run = { controller: new AbortController() };
            state.priceRun = run;
            const signal = AbortSignal.any([state.controller.signal, run.controller.signal]);
            const groups = new Map();
            const dirty = new Set();
            const checked = new Set();
            let completed = 0;
            let failed = 0;
            const unavailable = (row, message) => {
                delete row.referencePrice;
                row.priceCheckError = message;
                dirty.add(row);
            };
            const publish = () => {
                if (!signal.aborted && state.priceRun === run && !state.busy) {
                    // Keep checkbox focus and scroll position while background checks finish.
                    for (const row of dirty) {
                        const cell = state.priceCells.get(row);
                        if (cell) {
                            renderPriceRating(row, cell, state);
                        }
                    }
                    dirty.clear();
                    updateSelection(state);
                }
            };
            try {
                for (const row of state.rows) {
                    delete row.priceCheckError;
                    dirty.add(row);
                    // Non-commodity items also expose aggregate prices by exact item name.
                    // The commodity flag controls the listing UI, not price-query support.
                    const { appid, name, currency, key } = priceIdentity(row);
                    if (!appid || !name || !currency) {
                        unavailable(row, t('Item identity or currency is missing.'));
                        failed++;
                        continue;
                    }
                    if (!groups.has(key)) {
                        groups.set(key, { appid, name, currency, key, rows: [] });
                    }
                    groups.get(key).rows.push(row);
                }
                if (!groups.size) {
                    state.pricingNotice = t('Some prices could not be checked.');
                    publish();
                    return;
                }
                await cachedPricingData(state, 'wallet', signal => loadPricingWallet(state, signal));
                for (const group of groups.values()) {
                    signal.throwIfAborted();
                    while (state.busy) {
                        await pause(1000, signal);
                    }
                    state.pricingNotice = t('Checking prices: {p0} / {p1}', { p0: completed, p1: groups.size });
                    publish();
                    try {
                        const snapshot = await pricingSnapshot(state, group);
                        signal.throwIfAborted();
                        for (const row of group.rows) {
                            const quote = calculatedListingQuote(row, snapshot);
                            if (!quote) {
                                throw new Error(t('No valid price within configured limits; skipped'));
                            }
                            signal.throwIfAborted();
                            if (state.priceRun !== run) {
                                return;
                            }
                            row.referencePrice = quote.price;
                            checked.add(row);
                            dirty.add(row);
                        }
                    } catch (error) {
                        if (signal.aborted) {
                            throw error;
                        }
                        group.rows.forEach(row => unavailable(row, error.message));
                        if ([401, 403, 429].includes(error.status)) {
                            throw error;
                        }
                        failed += group.rows.length;
                    }
                    completed++;
                    publish();
                }
                state.pricingNotice = failed ? t('Some prices could not be checked.') : t('Price check complete. Red: overpriced; yellow: underpriced; green: fair.');
            } catch (error) {
                if (!signal.aborted) {
                    state.rows.filter(row => !checked.has(row) && !row.priceCheckError)
                        .forEach(row => unavailable(row, t('Not checked because the price check stopped: {p0}', { p0: error.message })));
                    state.pricingNotice = t('Price check stopped: {p0} Refresh to retry.', { p0: error.message });
                }
            } finally {
                run.done = true;
                publish();
            }
        }

        function renderTotals(state, visible) {
            const total = rows => {
                const groups = new Map();
                for (const row of rows) {
                    const currency = row.currency == null ? null : Number(row.currency) >= 2000 ? Number(row.currency) - 2000 : Number(row.currency);
                    const value = groups.get(currency) || { buyer: 0, seller: 0, missing: false };
                    value.buyer += row.price * row.quantity;
                    const seller = row.seller ?? (row.sellerText ? numberFromPrice(row.sellerText) : null);
                    value.seller += (seller || 0) * row.quantity;
                    value.missing ||= seller == null;
                    groups.set(currency, value);
                }
                return [...groups].map(([currency, value]) => state.kind === 'buyorders'
                    ? money(value.buyer, currency)
                    : t('{p0} buyer pays / {p1} you receive', { p0: money(value.buyer, currency), p1: value.missing ? t('unavailable') : money(value.seller, currency) })).join(' · ') || '—';
            };
            state.totals.replaceChildren(element('div', `${state.kind === 'buyorders' ? t('Buy order commitment') : t('Sell listing total')}${state.loading ? t(' (loaded so far)') : ''}: ${total(state.rows)}`));
            if (visible.length !== state.rows.length) {
                state.totals.append(element('div', t('Filtered: {p0}', { p0: total(visible) })));
            }
            if (state.selected.size) {
                state.totals.append(element('div', t('Selected: {p0}', { p0: total(state.rows.filter(row => state.selected.has(row.id))) })));
            }
        }

        async function cancelOrder(state, row) {
            // Match Steam's native actions; an authenticated page need not expose a sessionid cookie.
            const result = await jsonRequest('/market/actions', state, {
                method: 'POST',
                headers: { 'x-valve-request-type': 'mutationAction', 'Content-Type': 'application/json; charset=utf-8' },
                body: JSON.stringify({ m: state.kind === 'buyorders' ? 'CancelBuyOrder' : 'CancelSellListing', mp: [row.id] })
            });
            if (result?.data !== 1) {
                throw new Error(t('Steam did not confirm cancellation ({p0}).', { p0: result?.data ?? t('no result') }));
            }
        }

        async function removeOrders(state, rows) {
            if (state.loading || state.busy || !rows.length) {
                return;
            }
            const visible = new Set(matches(state).map(row => row.id));
            const hidden = rows.filter(row => !visible.has(row.id)).length;
            const prompt = state.kind === 'buyorders' ? 'Cancel these {p0} buy orders?' : 'Remove these {p0} listings?';
            const hiddenNotice = hidden ? `\n${t('Hidden selected items: {p0}.', { p0: hidden })}` : '';
            if (!unsafeWindow.confirm(`${t(prompt, { p0: rows.length })}${hiddenNotice}\n${rows.slice(0, 5).map(row => `${row.name} · ${row.priceText}`).join('\n')}`)) {
                return;
            }
            state.busy = true;
            renderOrders(state);
            let completed = 0;
            try {
                for (const row of rows) {
                    if (state.controller.signal.aborted) {
                        return;
                    }
                    state.status.textContent = t('Cancelling {p0} / {p1}…', { p0: completed + 1, p1: rows.length });
                    await cancelOrder(state, row);
                    completed++;
                    state.rows = state.rows.filter(r => r.id !== row.id);
                    state.selected.delete(row.id);
                    renderOrders(state);
                    if (completed < rows.length) {
                        await pause(1000);
                    }
                }
                state.notice = t('Successfully cancelled {p0} items.', { p0: completed });
            } catch (error) {
                // A failed/ambiguous POST is never retried automatically.
                state.notice = t('Cancelled {p0} items; operation stopped: {p1} Refresh to verify the results before trying again.', { p0: completed, p1: error.message });
            } finally {
                state.busy = false;
                if (!state.controller.signal.aborted) {
                    renderOrders(state);
                }
            }
        }

        async function updateListingPrice(state, row, cents) {
            const currency = Number(row.currency) < 2000 ? Number(row.currency) + 2000 : Number(row.currency);
            const result = await jsonRequest('/market/actions', state, {
                method: 'POST',
                headers: { 'x-valve-request-type': 'mutationAction', 'Content-Type': 'application/json; charset=utf-8' },
                body: JSON.stringify({ m: 'UpdateSellListingPrice', mp: [row.id, cents, currency] })
            });
            const data = result.data;
            if (data?.eResult !== 1 || data.eUpdateResult !== 1) {
                throw new Error(t('Steam did not confirm the price change ({p0}).', { p0: data?.eUpdateResult ?? data?.eResult ?? t('no result') }));
            }
            return data;
        }

        async function loadOrderBook(state, appid, name, signal) {
            const params = new URLSearchParams({ q: 'Load', qp: JSON.stringify([Number(appid), name]) });
            const result = await jsonRequest(`/market/orderbook?${params}`, state, { signal });
            const book = result.data?.success ? result.data.data : null;
            if (!book || !Array.isArray(book.rgCompactSellOrders) || !Array.isArray(book.rgCompactBuyOrders)) {
                throw new Error(t('Steam did not return a complete order book.'));
            }
            return book;
        }

        function listingQuote(seller, fees, wallet) {
            const minimum = Number(wallet.wallet_market_minimum);
            const increment = Number(wallet.wallet_currency_increment);
            const base = seller <= minimum ? minimum : Math.ceil(seller / increment) * increment;
            const fee = rule => {
                if (Number(rule.fee_rate ?? 0) <= 0.0000001) {
                    return 0;
                }
                const amount = Math.max(minimum, Math.floor(Math.trunc(base * Number(rule.fee_rate ?? 0)) / increment + 0.5) * increment);
                return Number(rule.fee_cap) > 0 ? Math.min(Number(rule.fee_cap), amount) : amount;
            };
            return { seller: base, price: base + fee(fees.steam_fee) + fee(fees.publisher_fee) };
        }

        function quoteAtAsk(ask, fees, wallet) {
            let low = 1;
            let high = ask;
            let quote;
            while (low <= high) {
                const mid = Math.floor((low + high) / 2);
                const candidate = listingQuote(mid, fees, wallet);
                if (candidate.price <= ask) {
                    quote = candidate;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }
            return quote;
        }

        async function repriceOrders(state) {
            const rows = state.rows.filter(row => state.selected.has(row.id));
            if (state.loading || state.busy || !rows.length) {
                return;
            }
            const resumeChecking = state.priceRun && !state.priceRun.done;
            state.priceRun?.controller.abort();
            state.busy = true;
            renderOrders(state);
            const controller = new AbortController();
            const dialog = element('dialog', null, 'see-market-dialog see-reprice-dialog');
            dialog.append(element('h3', t('Reprice selected listings')));
            dialog.append(element('p', t('Use the pricing algorithm and offset from SEE settings, within your minimum and maximum. Prices include fees. Colors use the calculated price before the offset. Cached prices are reused; use Refresh prices for fresh data. All selected items, including filtered-out items, appear here.')));
            const message = element('p', '', 'see-status');
            dialog.append(message);
            const preview = makeTable({ host: dialog });
            const header = preview.createTHead().insertRow();
            [t('Item'), t('Current ask'), t('Calculated price'), t('New ask'), t('You receive'), t('Status')].forEach(text => header.append(element('th', text)));
            const body = preview.createTBody();
            const controls = element('div', null, 'see-toolbar');
            dialog.append(controls);
            let submitting = false;
            let refreshed = false;
            const prepared = [];
            const save = button(t('Apply price changes'), async () => {
                if (!unsafeWindow.confirm(t('Directly update {p0} listing prices shown in this preview?', { p0: prepared.length }))) {
                    return;
                }
                submitting = true;
                save.disabled = true;
                refresh.disabled = true;
                close.disabled = true;
                let completed = 0;
                let confirmations = 0;
                try {
                    for (const item of prepared) {
                        item.status.textContent = t('Submitting…');
                        const result = await updateListingPrice(state, item.row, item.quote.seller);
                        completed++;
                        if (result.bRequiresConfirmation) {
                            confirmations++;
                            item.row.pendingConfirmation = true;
                            item.status.textContent = t('Confirm in Steam app / email');
                        } else {
                            const quote = listingQuote(Number(result.nPrice ?? item.quote.seller), item.fees, item.wallet);
                            Object.assign(item.row, quote, { priceText: money(quote.price, item.row.currency), sellerText: money(quote.seller, item.row.currency) });
                            item.status.textContent = t('Updated');
                        }
                        renderOrders(state);
                        if (completed < prepared.length) {
                            await pause(1000, state.controller.signal);
                        }
                    }
                    message.textContent = t('Updated {p0} listings. {p1} require Steam confirmation. Refresh to verify final prices.', { p0: completed, p1: confirmations });
                } catch (error) {
                    message.textContent = t('Updated {p0} listings; stopped: {p1} Refresh to verify results before trying again.', { p0: completed, p1: error.message });
                } finally {
                    submitting = false;
                    close.disabled = false;
                    refresh.disabled = false;
                }
            }, controls);
            save.disabled = true;
            const refresh = button(t('Refresh prices'), () => preparePrices(true), controls);
            const close = button(t('Close'), () => dialog.close(), controls);
            dialog.addEventListener('cancel', event => {
                if (submitting) {
                    event.preventDefault();
                }
            });
            dialog.addEventListener('close', () => {
                controller.abort();
                dialog.remove();
                state.busy = false;
                if (!state.controller.signal.aborted) {
                    renderOrders(state);
                    if (resumeChecking || refreshed) {
                        checkListingPrices(state);
                    }
                }
            }, { once: true });
            state.host.append(dialog);
            dialog.showModal();
            preparePrices();

            async function preparePrices(fresh = false) {
                save.disabled = true;
                refresh.disabled = true;
                prepared.length = 0;
                body.replaceChildren();
                message.textContent = t('Preparing prices and fee rules…');
                const timestamps = [];
                if (fresh) {
                    refreshed = true;
                    const values = state.pricingCache?.values;
                    values?.delete('wallet');
                    for (const row of rows) {
                        const identity = priceIdentity(row);
                        values?.delete(`fees:${identity.appid}:${identity.currency}`);
                        values?.delete(`book:${identity.key}`);
                        values?.delete(`history:${identity.key}`);
                    }
                }
                try {
                    for (const row of rows) {
                        controller.signal.throwIfAborted();
                        state.controller.signal.throwIfAborted();
                        if (!isCommodityListing(row, state)) {
                            const tr = body.insertRow();
                            tr.append(element('td', row.name), element('td', row.priceText), element('td', '—'), element('td', '—'), element('td', '—'), element('td', t('Instance-specific item; automatic repricing skipped')));
                            continue;
                        }
                        const identity = priceIdentity(row);
                        if (!identity.appid || !identity.name || !identity.currency) {
                            throw new Error(t('Cannot determine the item identity or matching wallet currency.'));
                        }
                        const snapshot = await pricingSnapshot(state, identity);
                        const { wallet, fees, checkedAt } = snapshot;
                        controller.signal.throwIfAborted();
                        state.controller.signal.throwIfAborted();
                        timestamps.push(checkedAt);
                        const reference = calculatedListingQuote(row, snapshot);
                        const quote = calculatedListingQuote(row, snapshot, true);
                        const tr = body.insertRow();
                        const status = element('td', row.pendingConfirmation ? t('Pending confirmation; skipped') : !quote ? t('No valid price within configured limits; skipped') : quote.seller === row.seller ? t('Unchanged; skipped') : t('Ready'));
                        tr.append(element('td', row.name), element('td', row.priceText), element('td', reference ? money(reference.price, identity.currency) : '—'), element('td', quote ? money(quote.price, identity.currency) : '—'), element('td', quote ? money(quote.seller, identity.currency) : '—'), status);
                        if (quote && !row.pendingConfirmation && quote.seller !== row.seller) {
                            prepared.push({ row, quote, fees, wallet, status });
                        }
                    }
                    const oldest = timestamps.length ? new Date(Math.min(...timestamps)).toLocaleString(locale) : '—';
                    message.textContent = t('{p0} / {p1} listings ready. Review the prices before applying. Oldest price check: {p2}.', { p0: prepared.length, p1: rows.length, p2: oldest });
                    save.disabled = !prepared.length;
                } catch (error) {
                    if (!controller.signal.aborted && !state.controller.signal.aborted) {
                        message.textContent = t('Could not prepare prices: {p0}', { p0: error.message });
                    }
                } finally {
                    refresh.disabled = false;
                }
            }
        }

        function* nativeReactProps(node) {
            // Read Steam's row and pager props, avoiding translated labels and CSS-module hashes.
            const element = node.wrappedJSObject || node;
            const key = Object.getOwnPropertyNames(element).find(name => name.startsWith('__reactFiber$') || name.startsWith('__reactInternalInstance$'));
            const visited = new Set();
            for (let fiber = element[key]; fiber && !visited.has(fiber); fiber = fiber.return) {
                visited.add(fiber);
                if (fiber.memoizedProps && typeof fiber.memoizedProps === 'object') {
                    yield fiber.memoizedProps;
                }
            }
        }

        function nativeListingControls(id) {
            let pager;
            for (const node of unsafeWindow.document.querySelectorAll('button')) {
                if (node.closest('.see-modern-market, dialog, [role=dialog], [aria-modal=true]')) {
                    continue;
                }
                for (const props of nativeReactProps(node)) {
                    if (!node.disabled && String(props.activeListing?.listing?.listingid) === id) {
                        return { button: node, pager };
                    }
                    if (typeof props.onChangePage === 'function' && Number.isSafeInteger(props.cPerPage) && props.cPerPage > 0
                        && (props.query || props.queryResult)?.data?.rgItems?.some(item => item.listing)) {
                        pager = props;
                    }
                }
            }
            return { pager };
        }

        function resumeMarketModify(state) {
            if (state.kind !== 'activelistings' || state.home || state.item) {
                return;
            }
            try {
                const pending = JSON.parse(sessionStorage.getItem(pendingModifyKey) || 'null');
                if (!pending) {
                    return;
                }
                sessionStorage.removeItem(pendingModifyKey);
                const age = Date.now() - Number(pending.createdAt);
                if (!Number.isFinite(age) || age < 0 || age > 300000 || typeof pending.id !== 'string') {
                    return;
                }
                const row = state.rows.find(row => row.id === pending.id);
                if (row) {
                    modifyOrder(state, row);
                }
            } catch {
                // Unavailable tab storage must not prevent normal list initialization.
            }
        }

        async function modifyOrder(state, row) {
            if (state.busy || state.loading) {
                return;
            }
            const signal = AbortSignal.any([state.controller.signal, AbortSignal.timeout(15000)]);
            state.busy = true;
            state.notice = t('Opening Steam’s Modify window…');
            renderOrders(state);
            let navigated = false;
            try {
                while (true) {
                    signal.throwIfAborted();
                    const controls = nativeListingControls(row.id);
                    if (controls.button) {
                        controls.button.click();
                        state.notice = '';
                        return;
                    }
                    if (state.home && !controls.pager) {
                        // Home only renders a small native preview. Open the full native list
                        // before asking Steam to show Modify for an item outside that preview.
                        sessionStorage.setItem(pendingModifyKey, JSON.stringify({ id: row.id, createdAt: Date.now() }));
                        unsafeWindow.location.assign(`${location.origin}/market/activelistings`);
                        return;
                    }
                    if (!navigated && !state.item && Number.isSafeInteger(row.nativeOffset) && controls.pager) {
                        controls.pager.onChangePage(Math.floor(row.nativeOffset / controls.pager.cPerPage));
                        navigated = true;
                    }
                    await pause(100, signal);
                }
            } catch {
                if (!state.controller.signal.aborted) {
                    state.notice = t('Steam’s Modify window could not be opened. Refresh the page or use Show original Steam list.');
                }
            } finally {
                state.busy = false;
                if (!state.controller.signal.aborted) {
                    renderOrders(state);
                }
            }
        }

        function marketHeading(host, label, path) {
            const heading = element('div', null, 'see-heading');
            heading.append(element('h3', label));
            if (path) {
                button(t('Show original Steam list'), () => {
                    suppressedPath = path;
                    cleanup();
                }, heading);
            }
            host.append(heading);
            return heading;
        }

        function ordersUI(state, heading) {
            const buy = state.kind === 'buyorders';
            const toolbar = element('div', null, 'see-toolbar see-order-controls');
            state.search = element('input');
            state.search.type = 'search';
            state.search.placeholder = t('Search names, games, types, prices…');
            state.search.setAttribute('aria-label', t('Search all item information'));
            state.search.addEventListener('input', () => renderOrders(state));
            state.remove = button(buy ? t('Cancel selected') : t('Remove selected'), () => removeOrders(state, state.rows.filter(row => state.selected.has(row.id))), toolbar);
            if (!buy) {
                state.reprice = button(t('Reprice selected'), () => repriceOrders(state), toolbar);
                state.reprice.title = t('Reprice selected listings using your pricing algorithm and offset');
                state.selectOverpriced = button(t('Select overpriced'), () => {
                    matches(state).filter(row => priceRating(row) === 'overpriced').forEach(row => state.selected.add(row.id));
                    renderOrders(state);
                }, toolbar);
                state.pricingStatus = element('p', '', 'see-status see-price-status');
                state.pricingStatus.setAttribute('aria-live', 'polite');
            }
            const select = checked => {
                if (checked) {
                    matches(state).forEach(row => state.selected.add(row.id));
                } else {
                    state.selected.clear();
                }
                renderOrders(state);
            };
            state.select = button(t('Select All'), () => select(true), toolbar);
            state.deselect = button(t('Deselect All'), () => select(false), toolbar);
            state.refresh = button(t('Refresh'), () => loadOrders(state, true), toolbar);
            toolbar.append(state.search);
            state.count = element('p', '', 'see-status');
            state.totals = element('div', '', 'see-totals');
            state.totals.setAttribute('aria-live', 'polite');
            heading.insertBefore(state.totals, heading.querySelector('button'));
            const summary = element('div', null, 'see-summary');
            summary.append(state.count);
            if (state.pricingStatus) {
                summary.append(state.pricingStatus);
            }
            state.host.append(toolbar, summary);
            const table = makeTable(state);
            table.classList.add('see-orders');
            const head = table.createTHead().insertRow();
            const selection = element('th');
            state.all = element('input');
            state.all.type = 'checkbox';
            state.all.setAttribute('aria-label', t('Select all matching items'));
            state.all.addEventListener('change', () => {
                const checked = state.all.checked;
                matches(state).forEach(row => checked ? state.selected.add(row.id) : state.selected.delete(row.id));
                renderOrders(state);
            });
            selection.append(state.all);
            head.append(selection);
            state.columns = {
                name: t('Name'),
                [buy ? 'quantity' : 'date']: buy ? t('Quantity') : t('Listed on'),
                price: buy ? t('Bid price') : t('Asking price'),
                typical: t('Typical price')
            };
            for (const [key, text] of Object.entries(state.columns)) {
                const th = element('th');
                th.scope = 'col';
                th.setAttribute('aria-sort', 'none');
                const sort = button(text, () => {
                    state.sort = { key, direction: state.sort?.key === key ? -state.sort.direction : 1 };
                    head.querySelectorAll('[aria-sort]').forEach(h => h.setAttribute('aria-sort', 'none'));
                    th.setAttribute('aria-sort', state.sort.direction === 1 ? 'ascending' : 'descending');
                    renderOrders(state);
                }, th);
                sort.title = t('Sort by {p0} in ascending or descending order', { p0: text.toLowerCase() });
                head.append(th);
            }
            const actions = element('th');
            actions.append(element('span', t('Action'), 'see-visually-hidden'));
            head.append(actions);
            state.body = table.createTBody();
            loadOrders(state);
        }

        function makeTable(state) {
            const wrap = element('div', null, 'see-table-wrap');
            const table = element('table', null, 'see-table');
            wrap.append(table);
            state.host.append(wrap);
            return table;
        }

        function historyUI(state) {
            state.page = 1;
            state.pageSize = 100;
            state.total = null;
            state.historyPages = new Map();
            state.historyPaged = false;
            const pages = seedRows('history');
            pages.forEach(batch => {
                if (batch.start % 25 === 0 && (!batch.more || batch.items.length % 25 === 0)) {
                    state.historyPaged ||= batch.paged;
                    if (batch.total != null) {
                        state.total = batch.total;
                    }
                    // A native 50-row preview must not be mixed with a newer 100-row response.
                    if (!batch.paged || !batch.more || batch.items.length >= state.pageSize) {
                        cacheHistoryBatch(state, batch.start, batch.items, batch.more);
                    }
                }
            });
            state.historyRequested = state.historyPages.size > 0;
            historySearchUI(state);
            state.pager = element('form', null, 'see-toolbar see-history-pagination');
            state.host.append(state.pager);
            const table = makeTable(state);
            table.classList.add('see-history');
            const head = table.createTHead().insertRow();
            head.className = 'see-visually-hidden';
            [t('Name'), t('Listed on'), t('Acted on'), t('Price')].forEach(text => head.append(element('th', text)));
            state.body = table.createTBody();
            const preview = pages.find(batch => batch.start === 0);
            if (preview) {
                historyRows(state, preview.items.slice(0, state.pageSize).map(historyEventRow));
            }
            loadHistory(state, 1);
        }

        function historySearchUI(state) {
            const form = element('form', null, 'see-toolbar see-history-search');
            const field = (text, type, ariaLabel) => {
                const label = element('label', text);
                const input = element('input');
                input.type = type;
                input.setAttribute('aria-label', ariaLabel);
                label.append(input);
                form.append(label);
                return input;
            };
            state.historyName = field(t('Item or game name'), 'search', t('Search history by item or game name'));
            state.historyName.placeholder = t('Enter all or part of an item or game name');
            state.historyFrom = field(t('From date'), 'date', t('From date'));
            state.historyTo = field(t('To date'), 'date', t('To date'));
            state.historySearchButton = button(t('Start search'), () => {
                if (state.historySearchRun) {
                    state.historySearchButton.disabled = true;
                    state.status.textContent = t('Stopping search…');
                    state.historySearchRun.controller.abort();
                } else {
                    searchHistory(state);
                }
            }, form);
            state.historyClear = button(t('Clear search'), () => {
                state.historySearchRun?.controller.abort();
                state.historySearchRun = null;
                state.searchResults = null;
                state.historyName.value = '';
                state.historyFrom.value = '';
                state.historyTo.value = '';
                loadHistory(state, Math.floor((state.historyBrowseStart || 0) / state.pageSize) + 1);
            }, form);
            form.addEventListener('submit', event => {
                event.preventDefault();
                state.historySearchButton.click();
            });
            state.host.append(form, element('p', t('Search by item or game name, transaction date, or both. Dates use your local time; the end date is included.'), 'see-status'));
        }

        function syncHistorySearch(state) {
            const active = Boolean(state.historySearchRun);
            state.historySearchButton.textContent = active ? t('Stop search') : t('Start search');
            state.historySearchButton.disabled = state.loading;
            state.historyClear.disabled = state.loading || (!active && state.searchResults == null);
            [state.historyName, state.historyFrom, state.historyTo].forEach(input => {
                input.disabled = active || state.loading;
            });
        }

        function cacheHistoryBatch(state, start, events, more) {
            if (!more && (events.length || start === 0)) {
                state.total = start + events.length;
            }
            for (let offset = 0; offset < events.length || offset === 0; offset += 25) {
                const slice = events.slice(offset, offset + 25);
                state.historyPages.set((start + offset) / 25, { events: slice, signature: JSON.stringify(slice), more: offset + 25 < events.length || more });
            }
            // Keep browsing and date probes reusable without retaining an entire account history.
            while (state.historyPages.size > 80) {
                state.historyPages.delete(state.historyPages.keys().next().value);
            }
        }

        async function historyBatch(state, run, page) {
            state.controller.signal.throwIfAborted();
            run.controller.signal.throwIfAborted();
            if (state.historyPages.has(page)) {
                return state.historyPages.get(page);
            }
            if (state.total != null && page * 25 >= state.total) {
                return { events: [], more: false };
            }
            await paceHistorySearch(state, run);
            const start = state.historyPaged ? Math.floor(page / 4) * 100 : page * 25;
            const count = state.historyPaged || start === 0 ? 100 : 25;
            const data = await queryAction('QueryMyHistory', [start, count], state, run.controller.signal);
            state.controller.signal.throwIfAborted();
            run.controller.signal.throwIfAborted();
            const batch = marketPage(data, start, 'rgEvents');
            const events = batch.items;
            if (events.length > count || batch.more && events.length % 25 !== 0) {
                throw new Error(t('Steam did not return valid market history. Please check that you are signed in.'));
            }
            for (let offset = 0; offset < events.length; offset += 25) {
                const signature = JSON.stringify(events.slice(offset, offset + 25));
                if ([...state.historyPages].some(([knownPage, cached]) => knownPage !== (start + offset) / 25 && cached.signature === signature)) {
                    throw new Error(t('Steam returned a duplicate or empty page. Please refresh and try again.'));
                }
            }
            state.historyPaged ||= batch.paged;
            if (batch.total != null) {
                state.total = batch.total;
            }
            cacheHistoryBatch(state, start, events, batch.more);
            return state.historyPages.get(page);
        }

        function historyEventRow(event) {
            const description = event.description || {};
            const purchase = event.purchase || {};
            const bought = event.event_type === 4;
            const price = bought
                ? Number(purchase.paid_amount || 0) + Number(purchase.paid_fee || 0) + Number(purchase.added_tax || 0)
                : Number(purchase.received_amount || 0);
            return {
                name: description.market_name || description.name || '',
                type: description.type || '',
                game: gameName(description),
                description,
                href: itemURL(description),
                image: itemImage(description),
                dateText: dateText(Number(event.time_listing)),
                actedText: dateText(Number(event.time_event)),
                priceText: money(price, bought ? purchase.currencyid : purchase.received_currencyid),
                bought
            };
        }

        function historyRows(state, rows) {
            if (rows.length && rows.length === state.historyRenderedRows?.length && rows.every((row, index) => row === state.historyRenderedRows[index])) {
                return;
            }
            state.historyRenderedRows = [...rows];
            const rendered = state.historyRenderedRows;
            state.body.replaceChildren();
            rows.forEach(row => {
                const tr = element('tr', null, row.bought ? 'see-purchased' : 'see-sold');
                const acted = element('td');
                acted.append(element('span', row.bought ? t('Purchased') : t('Sold')), row.actedText);
                tr.append(itemCell(row), labeledCell(row.dateText, t('Listed on')), acted, labeledCell(row.priceText, t('Price')));
                state.body.append(tr);
            });
            updateRowGames(rows, state.controller.signal).then(changed => {
                if (changed && !state.controller.signal.aborted && state.historyRenderedRows === rendered) {
                    state.historyRenderedRows = null;
                    historyRows(state, rows);
                }
            });
            if (!rows.length) {
                const cell = element('td', state.searchResults == null ? t('No market history.') : t('No matching records found.'));
                cell.colSpan = 4;
                state.body.insertRow().append(cell);
            }
        }

        function showHistoryResults(state) {
            const pages = Math.max(1, Math.ceil(state.searchResults.length / state.pageSize));
            state.page = Math.min(state.page, pages);
            const start = (state.page - 1) * state.pageSize;
            historyRows(state, state.searchResults.slice(start, start + state.pageSize));
            renderPager(state);
        }

        async function paceHistorySearch(state, run) {
            if (state.historyRequested) {
                await pause(1000, run.controller.signal);
            }
            run.controller.signal.throwIfAborted();
            state.historyRequested = true;
        }

        async function historySearchPage(state, run, page) {
            const batch = await historyBatch(state, run, page);
            if (batch.events.some(event => !Number.isFinite(Number(event.time_event)) || Number(event.time_event) <= 0)) {
                throw new Error(t('Steam did not return complete transaction dates. The date search cannot continue.'));
            }
            return batch;
        }

        async function historyDateBound(state, run, before, useOldest) {
            const isBefore = async page => {
                const { events } = await historySearchPage(state, run, page);
                return !events.length || Number((useOldest ? events.at(-1) : events[0]).time_event) < before;
            };
            let low = 0;
            let high = state.total == null ? 1 : Math.ceil(state.total / 25);
            if (state.total == null) {
                if (await isBefore(0)) {
                    return 0;
                }
                low = 1;
                while (!await isBefore(high)) {
                    low = high + 1;
                    high *= 2;
                    if (!Number.isSafeInteger(high * 25)) {
                        throw new Error(t('Steam did not return valid market history. Please check that you are signed in.'));
                    }
                }
            }
            while (low < high) {
                run.controller.signal.throwIfAborted();
                const middle = Math.floor((low + high) / 2);
                if (await isBefore(middle)) {
                    high = middle;
                } else {
                    low = middle + 1;
                }
            }
            return low;
        }

        async function searchHistory(state) {
            if (state.loading || state.historySearchRun) {
                return;
            }
            const name = state.historyName.value.normalize('NFKC').toLocaleLowerCase(locale).trim();
            const from = state.historyFrom.value;
            const to = state.historyTo.value;
            if (!name && !from && !to) {
                state.status.textContent = t('Enter an item or game name, a start date or an end date.');
                return;
            }
            const since = from ? new Date(`${from}T00:00:00`).getTime() : null;
            const endDate = to ? new Date(`${to}T00:00:00`) : null;
            endDate?.setDate(endDate.getDate() + 1);
            const until = endDate?.getTime() ?? null;
            if (since != null && !Number.isFinite(since) || until != null && !Number.isFinite(until) || since != null && until != null && since >= until) {
                state.status.textContent = t('Choose a valid date range with the start date on or before the end date.');
                return;
            }
            if (state.searchResults == null) {
                state.historyBrowseStart = (state.page - 1) * state.pageSize;
            }
            const run = { controller: new AbortController(), scanned: 0, target: null };
            state.historySearchRun = run;
            state.searchResults = [];
            state.page = 1;
            showHistoryResults(state);
            state.status.textContent = t('Starting search…');
            try {
                const matchesName = row => `${row.name} ${row.game}`.normalize('NFKC').toLocaleLowerCase(locale).includes(name);
                const update = () => {
                    if (state.controller.signal.aborted || run.controller.signal.aborted) {
                        return;
                    }
                    showHistoryResults(state);
                    state.status.textContent = run.target == null
                        ? t('Searching… {p0} records checked · {p1} matches.', { p0: run.scanned.toLocaleString(locale), p1: state.searchResults.length.toLocaleString(locale) })
                        : t('Searching… {p0} / {p1} records checked · {p2} matches.', { p0: run.scanned.toLocaleString(locale), p1: run.target.toLocaleString(locale), p2: state.searchResults.length.toLocaleString(locale) });
                };
                if (since != null || until != null) {
                    state.status.textContent = t('Locating records in the selected date range…');
                }
                const first = until == null ? 0 : await historyDateBound(state, run, until, true);
                const last = since == null ? null : await historyDateBound(state, run, since, false);
                run.target = last == null ? state.total == null ? null : Math.max(0, state.total - first * 25) : Math.max(0, last - first) * 25;
                for (let page = first; last == null || page < last; page++) {
                    const batch = since == null && until == null ? await historyBatch(state, run, page) : await historySearchPage(state, run, page);
                    run.controller.signal.throwIfAborted();
                    const rows = [];
                    for (const event of batch.events) {
                        const time = Number(event.time_event);
                        if ((since == null || time >= since) && (until == null || time < until)) {
                            rows.push(historyEventRow(event));
                        }
                    }
                    await updateRowGames(rows, run.controller.signal);
                    run.controller.signal.throwIfAborted();
                    state.searchResults.push(...rows.filter(matchesName));
                    run.scanned += batch.events.length;
                    update();
                    if (!batch.more) {
                        break;
                    }
                }
                state.status.textContent = t('Search complete. Checked {p0} records; found {p1} matches.', { p0: run.scanned.toLocaleString(locale), p1: state.searchResults.length.toLocaleString(locale) });
            } catch (error) {
                if (!state.controller.signal.aborted && state.historySearchRun === run) {
                    state.status.textContent = run.controller.signal.aborted
                        ? t('Search stopped. Checked {p0} records; found {p1} matches.', { p0: run.scanned.toLocaleString(locale), p1: state.searchResults.length.toLocaleString(locale) })
                        : t('Search stopped: {p0} Found {p1} matches. You can start a new search.', { p0: error.message, p1: state.searchResults.length.toLocaleString(locale) });
                }
            } finally {
                if (state.historySearchRun === run) {
                    state.historySearchRun = null;
                    if (!state.controller.signal.aborted) {
                        showHistoryResults(state);
                    }
                }
            }
        }

        function renderPager(state) {
            const searching = state.searchResults != null;
            const total = searching ? state.searchResults.length : state.total;
            const totalPages = total == null ? null : Math.max(1, Math.ceil(total / state.pageSize));
            state.pager.replaceChildren();
            const navigate = (label, page, disabled) => {
                const node = button(label, () => {
                    if (searching) {
                        state.page = page;
                        showHistoryResults(state);
                    } else {
                        loadHistory(state, page);
                    }
                }, state.pager);
                node.disabled = disabled || state.loading;
                if (page === state.page && /^\d+$/.test(label)) {
                    node.setAttribute('aria-current', 'page');
                }
            };
            navigate(t('Previous'), state.page - 1, state.page <= 1);
            const numbers = [...new Set([1, ...Array.from({ length: 5 }, (_, i) => state.page + i - 2), totalPages])].filter(p => p > 0 && (totalPages == null || p <= totalPages)).sort((a, b) => a - b);
            numbers.forEach((page, i) => {
                if (i && page - numbers[i - 1] > 1) {
                    state.pager.append(element('span', '…'));
                }
                navigate(String(page), page, page === state.page);
            });
            navigate(t('Next'), state.page + 1, totalPages != null && state.page >= totalPages);
            const jump = element('input');
            jump.type = 'number';
            jump.min = '1';
            if (totalPages != null) {
                jump.max = String(totalPages);
            }
            jump.step = '1';
            jump.value = String(state.page);
            jump.disabled = state.loading;
            jump.setAttribute('aria-label', t('Page number'));
            state.pager.append(jump);
            const go = element('button', t('Go'));
            go.type = 'submit';
            go.disabled = state.loading;
            state.pager.append(go);
            state.pager.onsubmit = event => {
                event.preventDefault();
                const page = Number(jump.value);
                if (Number.isSafeInteger(page) && Number.isSafeInteger(page * state.pageSize) && page >= 1 && (totalPages == null || page <= totalPages)) {
                    if (searching) {
                        state.page = page;
                        showHistoryResults(state);
                    } else {
                        loadHistory(state, page);
                    }
                }
            };
            state.pager.append(element('span', total == null ? t('Page {p0} · total pages unknown', { p0: state.page }) : t(searching ? '{p0} matches / {p1} pages' : '{p0} records / {p1} pages', { p0: total.toLocaleString(locale), p1: totalPages.toLocaleString(locale) })));
            syncHistorySearch(state);
        }

        async function loadHistory(state, page) {
            if (state.loading) {
                return;
            }
            state.loading = true;
            state.status.textContent = t('Loading page {p0}…', { p0: page });
            state.body.style.opacity = '0.5';
            renderPager(state);
            const start = (page - 1) * state.pageSize;
            try {
                const rows = [];
                const run = { controller: state.controller };
                let more;
                do {
                    const offset = start + rows.length;
                    const batch = await historyBatch(state, run, offset / 25);
                    rows.push(...batch.events.map(historyEventRow));
                    more = batch.more;
                    if (!state.historyHasPage) {
                        historyRows(state, rows);
                    }
                    state.status.textContent = t('Loading page {p0}: {p1} records…', { p0: page, p1: rows.length });
                } while (rows.length < state.pageSize && more);
                if (state.controller.signal.aborted) {
                    return;
                }
                if (start && !rows.length) {
                    throw new Error(t('No records at this page. Try an earlier page.'));
                }
                state.page = page;
                state.historyHasPage = true;
                historyRows(state, rows);
                state.status.textContent = state.total == null
                    ? t('{p0}–{p1} records. More history is available; Steam does not provide a total.', { p0: start + 1, p1: start + rows.length })
                    : t('{p0}–{p1} / {p2} records.', { p0: rows.length ? start + 1 : 0, p1: start + rows.length, p2: state.total.toLocaleString(locale) });
            } catch (error) {
                showError(state, error, () => loadHistory(state, page));
            } finally {
                state.loading = false;
                state.body.style.opacity = '';
                if (!state.controller.signal.aborted) {
                    renderPager(state);
                }
            }
        }

        function showError(state, error, retry) {
            if (state.controller.signal.aborted) {
                return;
            }
            state.loading = false;
            if (state.kind !== 'history') {
                renderOrders(state);
            }
            state.status.replaceChildren(element('span', error.message || t('Loading failed. Please try again.')));
            button(t('Retry'), retry, state.status);
        }

        function cleanup() {
            if (view) {
                view.historySearchRun?.controller.abort();
                view.controller.abort();
                view.host.remove();
                view.books?.forEach(detachItemBook);
                if (view.restoreFetch) {
                    view.restoreFetch();
                }
                view = null;
            }
            document.querySelectorAll('[data-see-native-market]').forEach(node => node.removeAttribute('data-see-native-market'));
            if (settingsButton) {
                settingsButton.disabled = false;
            }
        }

        function orderStates() {
            return view?.ownStates || (view && view.kind !== 'history' ? [view] : []);
        }

        function openMarketSettings() {
            if (orderStates().some(state => state.busy) || document.querySelector('.see-settings-dialog')) {
                return;
            }
            // The SSR market does not load Steam's legacy modal JS/CSS. Match the
            // inventory's ShowConfirmDialog structure without depending on it.
            const dialog = element('dialog', null, 'newmodal see-settings-dialog');
            const headerBorder = element('div', null, 'newmodal_header_border');
            const header = element('div', null, 'newmodal_header');
            const dismiss = button('×', () => dialog.close(), header);
            dismiss.className = 'newmodal_close';
            dismiss.setAttribute('aria-label', t('Close'));
            const title = element('div', 'Steam-Economy-Enhancer-Upgraded', 'title_text');
            title.id = 'see-settings-title';
            title.setAttribute('role', 'heading');
            title.setAttribute('aria-level', '2');
            dialog.setAttribute('aria-labelledby', title.id);
            header.append(title);
            headerBorder.append(header);
            const border = element('div', null, 'newmodal_content_border');
            const content = element('div', null, 'newmodal_content');
            border.append(content);
            dialog.append(element('div', null, 'modal_top_bar'), headerBorder, border);
            const form = createSettingsForm();
            const message = element('p', '');
            message.setAttribute('role', 'status');
            const controls = element('div', null, 'newmodal_buttons');
            content.append(form, message, controls);
            const save = button('', () => {
                const invalid = [...form.querySelectorAll('input, select')].some(field => !field.checkValidity())
                    || ['NORMAL', 'FOIL', 'MISC'].some(category => Number(form.querySelector(`#SETTING_MIN_${category}_PRICE`).value) > Number(form.querySelector(`#SETTING_MAX_${category}_PRICE`).value));
                if (invalid) {
                    message.textContent = t('Enter valid settings. Minimum prices must not exceed maximum prices.');
                    return;
                }
                saveSettingsForm(form);
                dialog.close();
                for (const state of orderStates()) {
                    state.priceRun?.controller.abort();
                    state.rows.forEach(row => delete row.referencePrice);
                    state.pricingNotice = '';
                    renderOrders(state);
                    checkListingPrices(state);
                }
            }, controls);
            save.className = 'btn_green_steamui btn_medium';
            save.append(element('span', t('Save settings')));
            const close = button('', () => dialog.close(), controls);
            close.className = 'btn_grey_steamui btn_medium';
            close.append(element('span', t('Close')));
            dialog.addEventListener('close', () => dialog.remove(), { once: true });
            document.body.append(dialog);
            dialog.showModal();
        }

        function ensureMarketSettings() {
            if (!settingsBar) {
                settingsBar = element('span', null, 'see-settings-entry');
                settingsBar.id = 'see-market-settings';
                const trigger = element('span');
                trigger.id = 'see_settings';
                settingsButton = button('⬖ Steam-Economy-Enhancer-Upgraded', openMarketSettings, trigger);
                settingsButton.setAttribute('aria-label', t('SEE settings'));
                settingsBar.append(trigger);
            }
            // Wait for both page load and the actual header destination; never flash in the body.
            settingsBar.hidden = document.readyState !== 'complete' || !placeSettingsEntry(settingsBar, true);
            if (settingsBar.hidden) {
                settingsBar.remove();
            }
        }

        function marketLinkPath(link) {
            try {
                const url = new URL(link.getAttribute('href'), location.href);
                return url.origin === location.origin ? url.pathname.replace(/\/+$/, '') : null;
            } catch {
                return null;
            }
        }

        function marketNavigation() {
            const paths = ['/market/activelistings', '/market/buyorders', '/market/history'];
            const links = [...document.querySelectorAll('a[href]')].filter(link => !link.closest('.see-modern-market') && paths.includes(marketLinkPath(link)));
            const candidates = new Set();
            for (const link of links) {
                for (let parent = link.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
                    if (paths.every(path => links.some(other => marketLinkPath(other) === path && parent.contains(other)))) {
                        candidates.add(parent);
                        break;
                    }
                }
            }
            // Ignore outer wrappers reached from the language menu or account summary.
            return [...candidates].find(parent => ![...candidates].some(other => other !== parent && parent.contains(other)));
        }

        function nativeMarketGrids() {
            return [...document.querySelectorAll('[style]')].flatMap(node => {
                if (node.closest('.see-modern-market')) {
                    return [];
                }
                const columns = node.style.getPropertyValue('--grid-columns') || node.style.getPropertyValue('--columns');
                if (!columns.includes('nameblock-start')) {
                    return [];
                }
                const kind = columns.includes('acted-start') ? 'history'
                    : columns.includes('bid-start') ? 'buyorders'
                        : columns.includes('date-start') && columns.includes('modify-start') ? 'activelistings' : null;
                return kind ? [{ node, kind }] : [];
            });
        }

        function homeOrderPanels() {
            const grids = nativeMarketGrids();
            const candidates = new Map();
            for (const link of document.querySelectorAll('a[href]')) {
                if (link.closest('.see-modern-market')) {
                    continue;
                }
                const kind = marketLinkPath(link)?.match(/^\/market\/(activelistings|buyorders)$/)?.[1];
                if (!kind) {
                    continue;
                }
                for (let parent = link.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
                    const contained = grids.filter(grid => parent.contains(grid.node));
                    if (contained.length) {
                        if (contained.length === 1 && contained[0].kind === kind) {
                            candidates.set(parent, kind);
                        }
                        break;
                    }
                }
            }
            return [...candidates].filter(([node]) => ![...candidates.keys()].some(other => other !== node && node.contains(other)))
                .map(([node, kind]) => ({ node, kind }));
        }

        function attachHomePanels(state, panels = homeOrderPanels()) {
            panels.forEach(panel => panel.node.setAttribute('data-see-native-market', ''));
            if (panels.length && panels[0].node.previousElementSibling !== state.host) {
                panels[0].node.before(state.host);
            }
        }

        function attachMarketList(state) {
            const navigation = marketNavigation();
            if (navigation) {
                if (navigation.nextElementSibling !== state.host) {
                    navigation.after(state.host);
                }
                for (let sibling = state.host.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
                    sibling.setAttribute('data-see-native-market', '');
                }
            } else {
                const grid = nativeMarketGrids().find(grid => grid.kind === state.kind)?.node;
                if (grid) {
                    grid.setAttribute('data-see-native-market', '');
                    if (grid.previousElementSibling !== state.host) {
                        grid.before(state.host);
                    }
                }
            }
        }

        function mountHomePage(path) {
            const panels = homeOrderPanels();
            if (!panels.length) {
                return;
            }
            const host = element('section', null, 'see-modern-market');
            host.id = 'see-modern-market';
            const state = { path, host, home: true, controller: new AbortController(), ownStates: [] };
            view = state;
            attachHomePanels(state, panels);
            for (const kind of ['activelistings', 'buyorders']) {
                const section = element('section');
                section.dataset.seeOrderKind = kind;
                const sell = kind === 'activelistings';
                const heading = marketHeading(section, sell ? t('Your sell listings') : t('Your buy orders'), sell ? path : null);
                host.append(section);
                const own = { host: section, kind, home: true, controller: state.controller, rows: [], selected: new Set(), loading: false, busy: false };
                own.status = element('div', '', 'see-status');
                own.status.setAttribute('role', 'status');
                state.ownStates.push(own);
                ordersUI(own, heading);
                section.append(own.status);
            }
        }

        function mount() {
            ensureMarketSettings();
            const path = location.pathname.replace(/\/+$/, '');
            const kind = path.match(/^\/market\/(activelistings|buyorders|history)$/)?.[1];
            if (view?.path === path && view.host.isConnected) {
                if (view.home) {
                    attachHomePanels(view);
                } else if (view.item) {
                    refreshItemBook(view);
                    attachItemTables(view);
                } else {
                    attachMarketList(view);
                }
                return;
            }
            cleanup();
            rememberAppNames();
            const itemPath = path.match(/^\/market\/listings\/(\d+)\/([^/]+)(?:\/[^/]+)?$/);
            if (itemPath && suppressedPath !== path) {
                mountItemPage(path, Number(itemPath[1]), decodeURIComponent(itemPath[2]));
                return;
            }
            if (path === '/market' && suppressedPath !== path) {
                mountHomePage(path);
                return;
            }
            if (!kind || suppressedPath === path) {
                return;
            }
            const navigation = marketNavigation();
            const grid = nativeMarketGrids().find(grid => grid.kind === kind)?.node;
            if (!navigation && !grid) {
                return;
            }
            const host = element('section', null, 'see-modern-market');
            host.id = 'see-modern-market';
            if (navigation) {
                for (let sibling = navigation.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
                    sibling.setAttribute('data-see-native-market', '');
                }
                navigation.after(host);
            } else {
                grid.setAttribute('data-see-native-market', '');
                grid.before(host);
            }
            const state = { host, path, kind, controller: new AbortController(), rows: [], selected: new Set(), loading: false, busy: false };
            view = state;
            const heading = marketHeading(host, kind === 'history' ? t('Market history') : kind === 'buyorders' ? t('Buy orders') : t('Sell listings'), path);
            state.status = element('div', '', 'see-status');
            state.status.setAttribute('role', 'status');
            if (kind === 'history') {
                historyUI(state);
            } else {
                ordersUI(state, heading);
            }
            host.append(state.status);
        }

        function matchesItem(row, item) {
            const path = new URL(row.href, location.origin).pathname;
            return Number(row.description.appid) === item.appid && [row.description.market_hash_name, row.description.market_bucket_group_id].includes(item.name)
                || path === `/market/listings/${item.appid}/${encodeURIComponent(item.name)}`;
        }

        function marketLoaderData() {
            try {
                const ssr = unsafeWindow.SSR || JSON.parse(document.getElementById('valve-ssr-data')?.textContent || 'null');
                return (ssr?.loaderData || []).flatMap(data => {
                    try {
                        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
                        return parsed && typeof parsed === 'object' ? [parsed] : [];
                    } catch {
                        return [];
                    }
                });
            } catch {
                return [];
            }
        }

        function itemLoaderData(appid, name) {
            return marketLoaderData().find(data => (data.myOrders || data.bCommodity != null || data.buckets)
                && (data.appid == null || Number(data.appid) === appid)
                && (!data.listingQuery?.strItemName || data.listingQuery.strItemName === name)) || {};
        }

        function itemBookDetails(appid, name) {
            const loader = itemLoaderData(appid, name);
            const description = readMarketSeed().queries.find(query => query.queryKey[0] === 'market' && query.queryKey[1] === 'description'
                && Number(query.queryKey[2]) === appid && [query.queryKey[3], query.state.data?.market_bucket_group_id].includes(name))?.state.data;
            return {
                bookName: loader.initialSelectedBucketID || description?.market_hash_name || (!isGroupName(name) ? name : null),
                commodity: loader.bCommodity ?? description?.commodity,
                buckets: (loader.buckets || []).map(bucket => bucket.bucket_id)
            };
        }

        function refreshItemBook(state) {
            if (state.controller.signal.aborted) {
                return;
            }
            const details = itemBookDetails(state.item.appid, state.item.name);
            if (details.commodity != null) {
                state.item.commodity = ![false, 0, '0'].includes(details.commodity);
            }
            state.item.buckets = details.buckets;
            if (state.item.commodity === false) {
                state.orderBook = null;
                state.books.forEach(detachItemBook);
                state.books = [];
                state.bookError?.remove();
                return;
            }
            state.item.bookName ||= details.bookName;
            const name = state.item.bookName;
            if (!name || state.requestedBook === name) {
                return;
            }
            state.requestedBook = name;
            const seeded = readMarketSeed().queries.find(query => query.queryKey[0] === 'market' && query.queryKey[1] === 'orderbook'
                && Number(query.queryKey[2]) === state.item.appid && query.queryKey[3] === name)?.state.data;
            if (seeded) {
                state.receiveBook(seeded);
                return;
            }
            loadOrderBook(state, state.item.appid, name).then(book => state.item.bookName === name && state.receiveBook(book)).catch(error => {
                if (!state.controller.signal.aborted && state.item.commodity !== false && !state.orderBook) {
                    state.books.forEach(detachItemBook);
                    state.books = [];
                    state.bookError = element('p', t('Order book expansion unavailable: {p0}', { p0: error.message }), 'see-status');
                    state.host.append(state.bookError);
                }
            });
        }

        function orderBookFormatter(template, currency) {
            const id = Number(currency) >= 2000 ? Number(currency) - 2000 : Number(currency);
            const format = marketLoaderData().map(data => data.filterConfig?.currency).find(format => Number(format?.eCurrency) === id);
            const sample = template.cells[0].textContent.match(/^(.*?)(\d(?:[\d.,\p{Z}]*\d)?)(.*?)$/u);
            if (!format && !sample) {
                return value => money(value, currency);
            }
            const decimal = sample?.[2].match(/([.,])(\d{1,2})$/);
            const digits = format ? format.bWholeUnitsOnly ? 0 : 2 : decimal?.[2].length || 0;
            const decimalSymbol = format?.strDecimalSymbol ?? decimal?.[1] ?? '.';
            const thousands = format?.strThousandsSeparator ?? sample?.[2].slice(0, decimal?.index ?? sample[2].length).match(/[^\d]+/)?.[0]
                ?? new Intl.NumberFormat(locale).formatToParts(1000).find(part => part.type === 'group')?.value ?? ',';
            return value => {
                const [whole, fraction] = (Number(value) / 100).toFixed(digits).split('.');
                const number = whole.replace(/\B(?=(\d{3})+(?!\d))/g, thousands) + (fraction == null ? '' : decimalSymbol + fraction);
                if (!format) {
                    return sample[1] + number + sample[3];
                }
                const space = format.bSpaceForSymbol ? ' ' : '';
                return format.bSuffixSymbol ? number + space + format.strSymbol : format.strSymbol + space + number;
            };
        }

        function renderItemBook(state, book) {
            const data = state.orderBook;
            if (!data) {
                return;
            }
            const compact = data[book.side === 'sell' ? 'rgCompactSellOrders' : 'rgCompactBuyOrders'];
            const levels = [];
            for (let i = 0; i + 1 < compact.length; i += 2) {
                levels.push({ price: Number(compact[i]), quantity: Number(compact[i + 1]) });
            }
            const nativeRows = [...book.source.tBodies[0].rows];
            if (!nativeRows.length) {
                return;
            }
            // Steam's summary adds a translated suffix to its price. Compare with
            // a regular price without depending on the page's language or currency.
            const priceLabel = row => row.cells[0].textContent.replace(/[\p{N}\p{P}\p{Z}]/gu, '');
            const summary = nativeRows.length > 1 && priceLabel(nativeRows.at(-1)) !== priceLabel(nativeRows[0]) ? nativeRows.at(-1) : null;
            if (book.summary && book.summary !== summary) {
                book.summary.removeAttribute('data-see-book-summary-hidden');
            }
            book.summary = summary;
            const nativeCount = nativeRows.length - (summary ? 1 : 0);
            const depth = Math.max(book.depth, nativeCount);
            const expanded = depth > nativeCount;
            summary?.toggleAttribute('data-see-book-summary-hidden', expanded);
            const template = nativeRows[0];
            const formatPrice = orderBookFormatter(template, data.eCurrency);
            const rows = levels.slice(nativeCount, depth).map(level => ({
                key: `price:${level.price}`,
                price: level.price,
                template,
                values: [formatPrice(level.price), level.quantity.toLocaleString(locale)]
            }));
            const rest = levels.slice(depth);
            if (expanded && rest.length) {
                rows.push({
                    key: 'remainder',
                    template: summary || template,
                    values: [t('{p0} or {p1}', { p0: formatPrice(rest[0].price), p1: book.side === 'sell' ? t('more') : t('less') }), rest.reduce((sum, level) => sum + level.quantity, 0).toLocaleString(locale)]
                });
            }
            // Native text has a one-shot update animation. Recreating unchanged
            // rows on every mount/fetch restarts it, so retain rows by price/value.
            const existing = new Map([...book.body.rows].map(row => [row.dataset.seeBookKey, row]));
            const keys = new Set(rows.map(row => row.key));
            // nth-child starts over in our extra tbody. Continue the native
            // light/dark sequence from its first two rows instead.
            const backgrounds = [template, nativeRows[1] || template].map(row => getComputedStyle(row).backgroundColor);
            existing.forEach((row, key) => {
                if (!keys.has(key)) {
                    row.remove();
                }
            });
            rows.forEach((entry, index) => {
                const values = JSON.stringify(entry.values);
                let row = existing.get(entry.key);
                if (!row || row.dataset.seeBookValues !== values) {
                    const replacement = itemBookRow(entry.template, ...entry.values);
                    replacement.dataset.seeBookKey = entry.key;
                    replacement.dataset.seeBookValues = values;
                    if (entry.price != null) {
                        replacement.dataset.price = String(entry.price);
                    } else {
                        replacement.classList.add('see-book-remainder');
                    }
                    row?.replaceWith(replacement);
                    row = replacement;
                }
                const current = book.body.rows[index];
                if (current !== row) {
                    book.body.insertBefore(row, current || null);
                }
                const background = backgrounds[(nativeCount + index) % 2];
                if (row.style.backgroundColor !== background) {
                    row.style.backgroundColor = background;
                }
            });
            book.expand.disabled = !rest.length;
            const label = rest.length ? t('Show 5 more price levels') : t('All price levels shown');
            if (book.expand.textContent !== label) {
                book.expand.textContent = label;
            }
        }

        function itemBookRow(template, ...values) {
            const row = template.cloneNode(true);
            row.removeAttribute('id');
            row.removeAttribute('data-see-book-summary-hidden');
            row.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
            values.forEach((value, index) => {
                const cell = row.cells[index];
                const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
                let text = walker.nextNode();
                if (text) {
                    text.textContent = value;
                    while ((text = walker.nextNode())) {
                        text.textContent = '';
                    }
                } else {
                    cell.append(document.createTextNode(value));
                }
            });
            return row;
        }

        function detachItemBook(book) {
            book.body?.remove();
            book.foot?.remove();
            book.summary?.removeAttribute('data-see-book-summary-hidden');
            book.source?.removeAttribute('data-see-orderbook-side');
        }

        function attachItemTables(state) {
            // Commodity tables are the only native two-column price/quantity tables.
            const tables = state.orderBook ? [...document.querySelectorAll('table')].filter(table => !table.closest('.see-modern-market') && table.tHead?.rows[0]?.cells.length === 2 && table.tBodies[0]?.rows[0]?.cells.length === 2) : [];
            const used = new Set();
            for (const table of tables) {
                let book = state.books.find(book => book.source === table);
                if (!book) {
                    const first = table.tBodies[0].rows[0];
                    const price = numberFromPrice(first.cells[0].textContent);
                    const quantity = Number(first.cells[1].textContent.replace(/\D/g, ''));
                    const sides = ['sell', 'buy'];
                    const side = sides.find(side => {
                        const levels = state.orderBook?.[side === 'sell' ? 'rgCompactSellOrders' : 'rgCompactBuyOrders'];
                        return levels && Number(levels[0]) === price && Number(levels[1]) === quantity;
                    }) || (tables.length === 2 ? sides[tables.indexOf(table)] : 'buy');
                    book = state.books.find(book => book.side === side);
                    if (!book) {
                        book = { side, depth: 5 };
                        state.books.push(book);
                    } else {
                        detachItemBook(book);
                    }
                    book.source = table;
                    book.body = element('tbody');
                    book.body.setAttribute('data-see-book-extra', '');
                    book.foot = element('tfoot');
                    book.foot.setAttribute('data-see-book-controls', '');
                    const row = itemBookRow(first, '');
                    row.deleteCell(1);
                    const cell = row.cells[0];
                    cell.colSpan = 2;
                    book.foot.append(row);
                    // Preserve the native typography wrappers around the new control.
                    const content = cell.querySelector(':empty') || cell;
                    content.replaceChildren();
                    book.expand = button(t('Show 5 more price levels'), () => {
                        book.depth += 5;
                        renderItemBook(state, book);
                    }, content);
                }
                used.add(book);
                // Keep Steam's table, header and first rows in place for React.
                table.dataset.seeOrderbookSide = book.side;
                if (book.body.parentElement !== table || book.foot.parentElement !== table) {
                    table.append(book.body, book.foot);
                }
                if (state.orderBook) {
                    renderItemBook(state, book);
                }
            }
            for (const book of state.books) {
                if (!used.has(book) && !book.source?.isConnected) {
                    detachItemBook(book);
                }
            }
            const nativeOwn = [...document.querySelectorAll('[style*="max-content max-content 1fr"]')].find(node => !node.closest('.see-modern-market') && node.querySelector('button'));
            if (nativeOwn && !state.ownStates.length) {
                // Client navigation can render new orders without replacing the initial SSR payload.
                mountItemOrders(state);
            }
            if (nativeOwn && state.ownStates.length) {
                const panel = nativeOwn.parentElement;
                panel.setAttribute('data-see-native-market', '');
                if (panel.nextElementSibling !== state.host) {
                    panel.after(state.host);
                }
            }
        }

        function mountItemOrders(state, myOrders) {
            marketHeading(state.host, t('Your orders for this item'), state.path);
            for (const [kind, native] of [['activelistings', myOrders?.rgSellOrders], ['buyorders', myOrders?.rgBuyOrders]]) {
                if (myOrders && !native?.length) {
                    continue;
                }
                const section = element('section');
                const heading = marketHeading(section, kind === 'activelistings' ? t('Your sell listings') : t('Your buy orders'));
                state.host.append(section);
                const own = { host: section, kind, item: state.item, controller: state.controller, rows: [], selected: new Set(), loading: false, busy: false };
                own.status = element('div', '', 'see-status');
                own.status.setAttribute('role', 'status');
                state.ownStates.push(own);
                ordersUI(own, heading);
                section.append(own.status);
            }
        }

        function mountItemPage(path, appid, name) {
            const anchor = document.querySelector('main') || document.querySelector('body > div');
            if (!anchor) {
                return;
            }
            const host = element('section', null, 'see-modern-market');
            host.id = 'see-modern-market';
            if (settingsBar.parentElement === anchor) {
                settingsBar.after(host);
            } else {
                anchor.prepend(host);
            }
            const state = { path, host, item: { appid, name, ...itemBookDetails(appid, name) }, controller: new AbortController(), books: [], ownStates: [] };
            view = state;
            state.receiveBook = book => {
                if (!state.controller.signal.aborted && state.item.commodity !== false && book && Array.isArray(book.rgCompactSellOrders) && Array.isArray(book.rgCompactBuyOrders)) {
                    state.orderBook = book;
                    state.bookError?.remove();
                    attachItemTables(state);
                }
            };
            // Reuse Steam's live order-book responses without adding a second polling loop.
            const originalFetch = unsafeWindow.fetch;
            const observeFetch = function (...args) {
                const promise = originalFetch.apply(this, args);
                try {
                    const url = new URL(typeof args[0] === 'string' || args[0] instanceof URL ? args[0] : args[0].url, location.origin);
                    const query = JSON.parse(url.searchParams.get('qp') || 'null');
                    if (url.origin === location.origin && url.pathname === '/market/orderbook' && url.searchParams.get('q') === 'Load' && Number(query?.[0]) === appid
                        && state.item.commodity !== false && typeof query?.[1] === 'string'
                        && (query[1] === state.item.bookName || state.item.buckets.includes(query[1]) || !state.item.bookName && isGroupName(name))) {
                        const bookName = query[1];
                        state.item.bookName = bookName;
                        state.requestedBook = bookName;
                        promise.then(response => response.ok && response.clone().json().then(result => {
                            if (state.item.bookName === bookName && result?.data?.success) {
                                state.receiveBook(result.data.data);
                            }
                        })).catch(() => {});
                    }
                } catch {
                    // Unrelated fetches keep their original behavior.
                }
                return promise;
            };
            unsafeWindow.fetch = observeFetch;
            state.restoreFetch = () => {
                if (unsafeWindow.fetch === observeFetch) {
                    unsafeWindow.fetch = originalFetch;
                }
            };
            const loader = itemLoaderData(appid, name);
            const myOrders = loader.myOrders;
            if (myOrders?.rgSellOrders?.length || myOrders?.rgBuyOrders?.length) {
                mountItemOrders(state, myOrders);
            }
            attachItemTables(state);
            refreshItemBook(state);
        }

        injectCss(`
            [data-see-native-market] { display:none !important; }
            /* Steam mounts its dialog inside the hidden native listing. Reveal only its ancestor path. */
            [data-see-native-market]:has(dialog[open]),
            [data-see-native-market] :has(dialog[open]):not(dialog, dialog *) { display:contents !important; }
            [data-see-native-market]:has(dialog[open]) > :not(dialog[open], :has(dialog[open])),
            [data-see-native-market] :has(dialog[open]):not(dialog, dialog *) > :not(dialog[open], :has(dialog[open])) { display:none !important; }
            #see-modern-market:empty { display:none; }
            /* Use the market theme without depending on Steam's generated class names. */
            .see-modern-market {
                --see-row:var(--color-dull-6, #23262e);
                --see-control:var(--color-dull-8, #3d4450);
                --see-text:var(--color-text-body-body, #acb2b8);
                --see-muted:var(--color-text-body-description, #9a9fa5);
                --see-title:var(--color-text-body-title, #f1f2f3);
                container-type:inline-size;
                box-sizing:border-box;
                width:100%;
                min-width:0;
                color-scheme:dark;
                color:var(--see-text);
                font-family:inherit;
                font-size:var(--text-size-3, 13px);
                line-height:var(--line-height-3, 17px);
            }
            .see-modern-market > .see-heading { margin-top:var(--spacing-3, 12px); }
            .see-modern-market > section + section { margin-top:var(--spacing-5, 24px); }
            .see-modern-market .see-visually-hidden { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
            .see-heading, .see-toolbar, .see-summary { display:flex; align-items:center; flex-wrap:wrap; gap:8px; margin:0 0 12px; }
            .see-heading { gap:4px 16px; }
            .see-modern-market .see-heading h3 { font:inherit; font-size:var(--text-size-4, 15px); line-height:var(--line-height-4, 20px); font-weight:500; color:var(--see-title); margin:0; }
            .see-totals { display:flex; flex-wrap:wrap; gap:4px 16px; font-variant-numeric:tabular-nums; }
            .see-totals div:last-child:not(:first-child) { color:var(--see-title); }
            .see-summary { justify-content:space-between; gap:4px 12px; margin-bottom:4px; }
            .see-modern-market .see-status { color:var(--see-muted); margin:0; overflow-wrap:anywhere; }
            .see-modern-market .see-status:empty { display:none; }
            .see-modern-market .see-status[role=status] { margin-top:8px; }
            .see-status button { margin-left:8px; }

            .see-modern-market button, .see-modern-market input {
                box-sizing:border-box;
                margin:0;
                font:inherit;
                color:var(--see-title);
                height:30px;
                padding:0 12px;
                border:0;
                border-radius:2px;
                background:var(--see-control);
            }
            .see-modern-market button { cursor:pointer; transition:background-color .15s, color .15s; }
            .see-modern-market button:hover:not(:disabled) { background:var(--color-dull-9, #48505e); color:white; }
            .see-modern-market button:disabled { opacity:.5; cursor:default; }
            .see-modern-market input { background:var(--color-dull-2, #0e141b); box-shadow:inset 0 0 0 1px var(--see-control); }
            .see-modern-market input::placeholder { color:var(--see-muted); }
            .see-modern-market input[type=search] { flex:1 1 230px; min-width:0; }
            .see-modern-market input[type=number] { width:76px; }
            .see-modern-market input[type=checkbox] { width:16px; height:16px; display:block; padding:0; box-shadow:none; accent-color:var(--color-green-9, #a1bf07); cursor:pointer; }
            .see-modern-market :is(button, input, a):focus-visible { outline:2px solid var(--color-blue-10, #56abff); outline-offset:2px; }
            .see-modern-market .see-heading button, .see-orders th button { height:auto; padding:0; background:none; color:inherit; }
            .see-modern-market .see-heading button { margin-inline-start:auto; color:var(--see-title); }
            .see-modern-market .see-heading button:hover:not(:disabled), .see-modern-market th button:hover:not(:disabled) { background:none; text-decoration:underline; }

            .see-table-wrap { overflow-x:auto; }
            .see-table { width:100%; border-collapse:separate; border-spacing:0; text-align:start; color:inherit; font:inherit; }
            .see-table th, .see-table td { vertical-align:middle; padding:8px 16px; text-align:start; }
            .see-table th { white-space:nowrap; font-weight:400; padding-block:4px 0; }
            .see-table tbody tr { background-color:var(--see-row); }
            .see-table tbody tr:hover { background-color:var(--color-dull-7, #2d323d); }
            .see-table td[colspan] { text-align:center; padding:20px; }
            .see-table .see-item { width:100%; max-width:0; min-width:200px; }
            .see-item-content { display:flex; align-items:center; gap:var(--spacing-3, 12px); min-height:44px; }
            .see-item-image { display:block; width:44px; height:44px; flex:none; object-fit:contain; }
            .see-item-text { min-width:0; }
            .see-item-text a { color:var(--color-text-body-subtitle, #d6d9dc); font-size:var(--text-size-4, 15px); line-height:var(--line-height-4, 20px); font-weight:var(--font-weight-heavy, 700); text-decoration:none; overflow-wrap:anywhere; }
            .see-item-text a:hover { text-decoration:underline; }
            .see-item-text small { display:block; color:var(--see-muted); font:inherit; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }

            .see-orders { border-spacing:0 var(--spacing-2, 8px); }
            .see-orders :is(th, td):first-child:not([colspan]) { padding-inline:12px 0; }
            .see-orders :is(th, td):last-child:not([colspan]) { padding-inline-end:12px; }
            .see-orders th[aria-sort=ascending] button::after { content:' ▲'; }
            .see-orders th[aria-sort=descending] button::after { content:' ▼'; }
            .see-orders th[aria-sort]:not([aria-sort=none]) button { color:var(--see-title); }
            .see-orders tbody tr {
                --see-border:color-mix(in srgb, var(--see-item-color, #505050) 40%, transparent);
                background-image:radial-gradient(120px 80% at -75px 50%, var(--see-border), transparent);
                outline:1px solid var(--see-border);
                outline-offset:-1px;
                transition:background-color .15s, outline-color .15s;
            }
            .see-orders tbody tr:is(:hover, :focus-within) { outline-color:var(--see-item-color, #505050); }
            .see-orders tbody tr:has(:checked) { background-color:color-mix(in srgb, var(--color-green-9, #a1bf07) 9%, var(--see-row)); outline-color:var(--color-green-11, #9dc473); }
            .see-table td[data-label] { white-space:nowrap; }
            .see-orders .see-ask { font-weight:var(--font-weight-heavy, 700); }
            .see-ask small { color:var(--see-text); margin-inline-start:4px; font-size:inherit; font-weight:400; }
            .see-orders [data-see-price-rating=overpriced] { color:#ff9592; }
            .see-orders [data-see-price-rating=underpriced] { color:#f5e147; }
            .see-orders [data-see-price-rating=fair] { color:#9dc473; }
            .see-orders [data-see-price-rating=unchecked] { color:#70b8ff; }
            .see-orders [data-see-price-rating=unavailable] { color:#9a9fa5; }
            .see-modern-market .see-row-action { display:grid; place-items:center; width:30px; padding:0; color:white; }
            .see-row-action::before { content:''; width:14px; height:14px; background:currentColor; }
            .see-modify::before { clip-path:polygon(7% 72%, 66% 13%, 87% 34%, 28% 93%, 7% 93%, 7% 72%, 73% 6%, 81% 0, 100% 19%, 94% 27%, 73% 6%); }
            .see-cancel::before { clip-path:polygon(20% 9%, 50% 39%, 80% 9%, 91% 20%, 61% 50%, 91% 80%, 80% 91%, 50% 61%, 20% 91%, 9% 80%, 39% 50%, 9% 20%); }

            .see-history tr + tr td { border-top:1px solid var(--see-control); }
            .see-history td:first-child { padding-inline-start:12px; }
            .see-history td:last-child { padding-inline-end:24px; }
            .see-history td:not(.see-item) { white-space:nowrap; }
            .see-history td[data-label]::before { content:attr(data-label); }
            .see-history td[data-label]::before, .see-history td > span { display:block; color:var(--see-muted); }
            .see-history .see-item-content::before { font-size:22px; font-weight:500; width:16px; margin-inline-end:20px; flex:none; }
            .see-purchased .see-item-content::before { content:'+'; color:var(--color-green-9, #a1bf07); }
            .see-sold .see-item-content::before { content:'−'; color:var(--color-red-9, #e5484d); }
            .see-history-search label { display:flex; flex-direction:column; gap:4px; }
            .see-history-search label:first-child { flex:1 1 230px; min-width:0; }
            .see-history-search label input[type=search] { flex:none; }
            .see-history-search button { align-self:end; }
            .see-history-pagination { margin-top:12px; }
            .see-history-pagination button { min-width:30px; padding:0 8px; }
            .see-history-pagination span:last-child { margin-inline-start:auto; }
            .see-modern-market .see-history-pagination [aria-current=page] { background:var(--color-dull-10, #67707b); color:white; opacity:1; font-weight:700; }

            /* Item pages can be much narrower than the viewport. Keep the sort buttons
               above the rows and repeat their labels beside the values on small screens. */
            @container (max-width: 800px) {
                .see-heading .see-totals { order:1; width:100%; }
                .see-modern-market .see-toolbar > input[type=search] { flex-basis:100%; }
                .see-history-search label:first-child { flex-basis:100%; }
                :is(.see-orders, .see-history), .see-orders thead, .see-history tbody { display:block; }
                .see-orders thead tr { display:flex; flex-wrap:wrap; align-items:center; gap:8px 14px; padding:12px; }
                .see-orders thead th, .see-orders thead th:first-child:not([colspan]) { padding:0; }
                .see-orders thead th:last-child { position:absolute; }
                .see-orders tbody { display:grid; gap:8px; }
                .see-table:is(.see-orders, .see-history) tbody tr { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; padding:10px 12px; }
                .see-table:is(.see-orders, .see-history) tbody tr td:not([colspan]) { padding:0; white-space:normal; overflow-wrap:anywhere; }
                .see-table .see-item, .see-table td[colspan] { grid-column:1 / -1; width:auto; min-width:0; max-width:none; }
                .see-item-text small { white-space:normal; }
                .see-orders .see-item { grid-row:1; margin-inline:28px 40px; }
                .see-orders tbody td:first-child:not([colspan]) { grid-area:1 / 1; align-self:center; justify-self:start; }
                .see-orders tbody td:last-child:not([colspan]) { grid-area:1 / 3; align-self:center; justify-self:end; }
                .see-orders td[data-label]::before { content:attr(data-label); display:block; color:var(--see-muted); font-weight:400; }
                .see-history tr + tr { border-top:1px solid var(--see-control); }
                .see-history tr + tr td { border:0; }
                .see-history .see-item-content::before { margin:0; }
            }
            @container (max-width: 560px) {
                .see-order-controls { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); }
                .see-order-controls button { height:auto; min-height:30px; padding:4px 8px; }
                .see-order-controls input { grid-column:1 / -1; }
                .see-ask small { display:block; margin:0; }
            }
            [data-see-book-summary-hidden] { display:none !important; }
            [data-see-book-controls] button { all:unset; display:block; box-sizing:border-box; width:100%; color:inherit; font:inherit; text-align:center; cursor:pointer; }
            [data-see-book-controls] button:disabled { cursor:default; }
            [data-see-book-controls] button:focus-visible { outline:1px solid currentColor; outline-offset:2px; }
            .see-market-dialog { color:var(--see-title); background:var(--color-dull-4, #171d25); border:1px solid var(--see-control); border-radius:4px; max-width:560px; padding:24px; }
            .see-market-dialog::backdrop { background:#000a; }
            .see-reprice-dialog { max-width:min(1100px, 90vw); max-height:85vh; }
            .see-market-dialog input { display:block; width:150px !important; margin-top:8px; }
            .see-reprice-dialog .see-table { border-spacing:0 4px; }
            .see-reprice-dialog .see-table td:not(:first-child, :last-child) { white-space:nowrap; }
            .see-reprice-dialog .see-toolbar { margin:12px 0 0; }
        `);
        const observer = new MutationObserver(records => {
            if (records.every(record => record.target.nodeType === 1 && record.target.closest('.see-modern-market, #see-market-settings, .see-settings-dialog, [data-see-book-extra], [data-see-book-controls]'))) {
                return;
            }
            clearTimeout(scheduled);
            scheduled = setTimeout(mount, 50);
        });
        observer.observe(document.body, { childList: true, subtree: true });
        const timer = setInterval(mount, 1000);
        addEventListener('popstate', mount);
        addEventListener('load', mount);
        addEventListener('pagehide', event => {
            if (event.persisted) {
                return;
            }
            cleanup();
            appController.abort();
            settingsBar?.remove();
            document.querySelector('.see-settings-dialog')?.remove();
            observer.disconnect();
            clearInterval(timer);
            clearTimeout(scheduled);
            removeEventListener('popstate', mount);
            removeEventListener('load', mount);
        });
        mount();
    }
    //#endregion Modern market

    const PAGE_TRADEOFFER = 2;
    const PAGE_INVENTORY = 3;

    const COLOR_ERROR = '#8A4243';
    const COLOR_SUCCESS = '#407736';
    const COLOR_PENDING = '#908F44';

    const ERROR_SUCCESS = null;
    const ERROR_FAILED = 1;
    const ERROR_DATA = 2;

    let totalNumberOfProcessedQueueItems = 0;
    let totalNumberOfQueuedItems = 0;
    let totalPriceWithFeesOnMarket = 0;
    let totalPriceWithoutFeesOnMarket = 0;
    let totalScrap = 0;

    let numberOfFailedRequests = 0;

    const enableConsoleLog = false;

    const isLoggedIn = typeof unsafeWindow.g_rgWalletInfo !== 'undefined' && unsafeWindow.g_rgWalletInfo != null || typeof unsafeWindow.g_bLoggedIn !== 'undefined' && unsafeWindow.g_bLoggedIn;

    const currentPage = window.location.href.includes('.com/tradeoffer') ? PAGE_TRADEOFFER : PAGE_INVENTORY;

    const market = new SteamMarket(
        getInventoryUrl(),
        isLoggedIn ? unsafeWindow.g_rgWalletInfo : undefined
    );

    const currencyId =
        isLoggedIn &&
            market != null &&
            market.walletInfo != null &&
            market.walletInfo.wallet_currency != null
            ? market.walletInfo.wallet_currency
            : 3;

    const currencyCountry =
        isLoggedIn &&
            market != null &&
            market.walletInfo != null &&
            market.walletInfo.wallet_country != null
            ? market.walletInfo.wallet_country
            : 'US';

    const currencyCode = unsafeWindow.GetCurrencyCode(currencyId);

    // Currencies affected by the December 2025 Steam Market rule changes.
    // These currencies use round instead of floor.
    // Reference: https://steamcommunity.com/groups/community_market/discussions/0/682988196226679356
    // Alternative approach: Check currency code instead of ID for better reliability
    const CURRENCY_CODES_TO_ROUND = [
        'JPY',  // Japanese Yen (unit: 1)
        'IDR',  // Indonesian Rupiah (unit: 1)
        'UAH',  // Ukrainian Hryvnia (unit: 1)
        'CLP',  // Chilean Peso (unit: 1)
        'COP',  // Colombian Peso (unit: 1)
        'TWD',  // New Taiwan Dollar (unit: 1)
        'KZT',  // Kazakhstani Tenge (unit: 1)
        'CRC',  // Costa Rican Colón (unit: 5)
        'UYU',  // Uruguayan Peso (unit: 1)
        'KRW',  // South Korean Won (unit: 10)
        'VND',  // Vietnamese Dong (unit: 500)
    ];

    // Check if the current currency uses round for fees.
    const useRound = CURRENCY_CODES_TO_ROUND.includes(currencyCode);

    function SteamMarket(inventoryUrl, walletInfo) {
        this.walletInfo = walletInfo;
        this.inventoryUrlBase = inventoryUrl.replace('/inventory/json', '');
        if (!this.inventoryUrlBase.endsWith('/')) {
            this.inventoryUrlBase += '/';
        }
    }

    request.queue = [];
    request.errors = 0;
    request.pending = false;
    request.stopped = false;

    function request(url, options, callback) {
        callback = callback || function () { };

        // If the request was stopped, we don't want to send it to the server and continue other requests.
        if (request.stopped) {
            const error = new Error(t('Request was not sent to the server, something went wrong'));

            setTimeout(() => request.queue.shift()?.(), 1);
            setTimeout(() => callback(error, null), 0);

            return;
        }

        // Add the request to the queue if another one is processing.
        if (request.pending) {
            const args = Array.prototype.slice.call(arguments);

            request.queue.push(() => request(...args));

            return;
        }

        request.pending = true;

        $.ajax({
            url: url,

            type: options.method,

            data: options.data,

            dataType: options.responseType,

            /**
             *
             * @param {*} data - parsed response data, if the request was successful.
             * @param {string} statusText - one of `success`, `notmodified`, `nocontent`.
             * @param {XMLHttpRequest} xhr - XMLHttpRequest object with additional jQuery properties.
             */
            success: function (data, statusText, xhr) {
                setTimeout(() => callback(null, data), 0);
            },

            /**
             *
             * @param {XMLHttpRequest} xhr - XMLHttpRequest object with additional jQuery properties.
             * @param {string} statusText - one of `error`, `abort`, `timeout` or `parsererror`.
             * @param {string} httpErrorText - textual portion of the HTTP status, in context of HTTP/2 it may be empty string.
             */
            error: (xhr, statusText, httpErrorText) => {
                const error = new Error(t('Request failed with status {p0} ({p1})', { p0: xhr.status || 0, p1: statusText === 'error' ? t('http error') : statusText }));

                error.url = url;
                error.method = options.method;
                error.errorText = statusText || '';
                error.statusCode = xhr.status || 0;
                error.responseText = xhr.responseText || '';

                setTimeout(() => callback(error, null), 0);
            },

            /**
             * @param {XMLHttpRequest} xhr - XMLHttpRequest object with additional jQuery properties.
             * @param {string} statusText - one of `success`, `notmodified`, `nocontent`, `error`, `timeout`, `abort`, or `parsererror`.
             */
            complete: (xhr, statusText) => {
                let delay = 300; // Short delay to avoid hammering the server.

                // Slow down market requests to avoid hitting the rate limits.
                if (url.startsWith('https://steamcommunity.com/market/')) {
                    delay = 1000;
                }

                // Better to wait for a bit longer if we hit an error.
                if (xhr.status === 0 || xhr.status >= 400 || statusText === 'error') {
                    delay = 5000;
                }

                // Probably something broken, better to stop here.
                if ([400, 401, 403, 404, 405, 429].includes(xhr.status)) {
                    if (request.errors++ === 0) {
                        setTimeout(() => request.errors = 0, 5 * 60 * 1000);
                    }

                    if (request.errors >= 5) {
                        request.stopped = true;
                        request.errors = 0;
                    }
                }

                const next = () => {
                    request.pending = false;
                    request.queue.shift()?.();
                }

                setTimeout(next, delay);
            }
        });
    };

    function getInventoryUrl() {
        if (unsafeWindow.g_strInventoryLoadURL) {
            return unsafeWindow.g_strInventoryLoadURL;
        }

        let profileUrl = `${window.location.origin}/my/`;

        if (unsafeWindow.g_strProfileURL) {
            profileUrl = unsafeWindow.g_strProfileURL;
        } else {
            const avatar = document.querySelector('#global_actions a.user_avatar');

            if (avatar) {
                profileUrl = avatar.href;
            }
        }

        return `${profileUrl.replace(/\/$/, '')}/inventory/json/`;
    }


    //#region Storage

    const storagePersistent = localforage.createInstance({
        name: 'see_persistent'
    });

    let storageSession;

    const currentUrl = new URL(window.location.href);
    const noCache = currentUrl.searchParams.get('no-cache') != null;

    // This does not work the same as the 'normal' session storage because opening a new browser session/tab will clear the cache.
    // For this reason, a rolling cache is used.
    if (getSessionStorageItem('SESSION') == null || noCache) {
        let lastCache = getSettingWithDefault(SETTING_LAST_CACHE);
        if (lastCache > 5) {
            lastCache = 0;
        }

        setSetting(SETTING_LAST_CACHE, lastCache + 1);

        storageSession = localforage.createInstance({
            name: `see_session_${lastCache}`
        });

        storageSession.clear(); // Clear any previous data.
        setSessionStorageItem('SESSION', lastCache);
    } else {
        storageSession = localforage.createInstance({
            name: `see_session_${getSessionStorageItem('SESSION')}`
        });
    }

    function getLocalStorageItem(name) {
        try {
            return localStorage.getItem(name);
        } catch (e) {
            logConsole(`Failed to get local storage item ${name}, ${e}.`);
            return null;
        }
    }

    function setLocalStorageItem(name, value) {
        try {
            localStorage.setItem(name, value);
            return true;
        } catch (e) {
            logConsole(`Failed to set local storage item ${name}, ${e}.`);
            return false;
        }
    }

    function getSessionStorageItem(name) {
        try {
            return sessionStorage.getItem(name);
        } catch (e) {
            logConsole(`Failed to get session storage item ${name}, ${e}.`);
            return null;
        }
    }

    function setSessionStorageItem(name, value) {
        try {
            sessionStorage.setItem(name, value);
            return true;
        } catch (e) {
            logConsole(`Failed to set session storage item ${name}, ${e}.`);
            return false;
        }
    }
    //#endregion

    //#region Price helpers
    function formatPrice(valueInCents) {
        return unsafeWindow.v_currencyformat(valueInCents, currencyCode, currencyCountry);
    }

    function getPriceInformationFromItem(item) {
        const isTradingCard = getIsTradingCard(item);
        const isFoilTradingCard = getIsFoilTradingCard(item);
        return getPriceInformation(isTradingCard, isFoilTradingCard);
    }

    function getPriceInformation(isTradingCard, isFoilTradingCard) {
        let maxPrice = 0;
        let minPrice = 0;

        if (!isTradingCard) {
            maxPrice = getSettingWithDefault(SETTING_MAX_MISC_PRICE);
            minPrice = getSettingWithDefault(SETTING_MIN_MISC_PRICE);
        } else {
            maxPrice = isFoilTradingCard
                ? getSettingWithDefault(SETTING_MAX_FOIL_PRICE)
                : getSettingWithDefault(SETTING_MAX_NORMAL_PRICE);
            minPrice = isFoilTradingCard
                ? getSettingWithDefault(SETTING_MIN_FOIL_PRICE)
                : getSettingWithDefault(SETTING_MIN_NORMAL_PRICE);
        }

        maxPrice = maxPrice * 100.0;
        minPrice = minPrice * 100.0;

        const maxPriceBeforeFees = market.getPriceBeforeFees(maxPrice);
        const minPriceBeforeFees = market.getPriceBeforeFees(minPrice);

        return {
            maxPrice,
            minPrice,
            maxPriceBeforeFees,
            minPriceBeforeFees
        };
    }

    // Calculates the average history price, before the fee.
    function calculateAverageHistoryPriceBeforeFees(history) {
        let highest = 0;
        let total = 0;

        if (history != null) {
            // Highest average price in the last xx hours.
            const timeAgo = Date.now() - getSettingWithDefault(SETTING_PRICE_HISTORY_HOURS) * 60 * 60 * 1000;

            history.forEach((historyItem) => {
                const d = new Date(historyItem[0]);
                if (d.getTime() > timeAgo) {
                    highest += historyItem[1] * historyItem[2];
                    total += historyItem[2];
                }
            });
        }

        if (total == 0) {
            return 0;
        }

        highest = Math.floor(highest / total);
        return market.getPriceBeforeFees(highest);
    }

    // Calculates the listing price, before the fee.
    function calculateListingPriceBeforeFees(orderbook) {
        if (typeof orderbook === 'undefined' ||
            orderbook == null ||
            orderbook.lowest_sell_order == null ||
            orderbook.sell_order_graph == null) {
            return 0;
        }

        let listingPrice = market.getPriceBeforeFees(orderbook.lowest_sell_order);

        const shouldIgnoreLowestListingOnLowQuantity = getSettingWithDefault(SETTING_PRICE_IGNORE_LOWEST_Q) == 1;

        if (shouldIgnoreLowestListingOnLowQuantity && orderbook.sell_order_graph.length >= 2) {
            const listingPrice2ndLowest = market.getPriceBeforeFees(orderbook.sell_order_graph[1][0] * 100);

            if (listingPrice2ndLowest > listingPrice) {
                const numberOfListingsLowest = orderbook.sell_order_graph[0][1];
                const numberOfListings2ndLowest = orderbook.sell_order_graph[1][1];

                const percentageLower = 100 * (numberOfListingsLowest / numberOfListings2ndLowest);

                // The percentage should change based on the quantity (for example, 1200 listings vs 5, or 1 vs 25).
                if (numberOfListings2ndLowest >= 1000 && percentageLower <= 5) {
                    listingPrice = listingPrice2ndLowest;
                } else if (numberOfListings2ndLowest < 1000 && percentageLower <= 10) {
                    listingPrice = listingPrice2ndLowest;
                } else if (numberOfListings2ndLowest < 100 && percentageLower <= 15) {
                    listingPrice = listingPrice2ndLowest;
                } else if (numberOfListings2ndLowest < 50 && percentageLower <= 20) {
                    listingPrice = listingPrice2ndLowest;
                } else if (numberOfListings2ndLowest < 25 && percentageLower <= 25) {
                    listingPrice = listingPrice2ndLowest;
                } else if (numberOfListings2ndLowest < 10 && percentageLower <= 30) {
                    listingPrice = listingPrice2ndLowest;
                }
            }
        }

        return listingPrice;
    }

    function calculateBuyOrderPriceBeforeFees(orderbook) {
        if (typeof orderbook === 'undefined') {
            return 0;
        }

        return market.getPriceBeforeFees(orderbook.highest_buy_order);
    }

    // Calculate the sell price based on the history and listings.
    // applyOffset specifies whether the price offset should be applied when the listings are used to determine the price.
    function calculateSellPriceBeforeFees(history, orderbook, applyOffset, minPriceBeforeFees, maxPriceBeforeFees) {
        const historyPrice = calculateAverageHistoryPriceBeforeFees(history);
        const listingPrice = calculateListingPriceBeforeFees(orderbook);
        const buyPrice = calculateBuyOrderPriceBeforeFees(orderbook);

        const shouldUseAverage = getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 1;
        const shouldUseBuyOrder = getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 3;
        const shouldUseHistory = getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 4;

        // If the highest average price is lower than the first listing, return the offset + that listing.
        // Otherwise, use the highest average price instead.
        let calculatedPrice = 0;
        if (shouldUseBuyOrder && buyPrice !== -2) {
            calculatedPrice = buyPrice;
        } else if ((historyPrice < listingPrice || !shouldUseAverage) && !shouldUseHistory) {
            calculatedPrice = listingPrice;
        } else {
            calculatedPrice = historyPrice;
        }

        let changedToMax = false;
        // List for the maximum price if there are no listings yet.
        if (calculatedPrice == 0) {
            calculatedPrice = maxPriceBeforeFees;
            changedToMax = true;
        }


        // Apply the offset to the calculated price, but only if the price wasn't changed to the max (as otherwise it's impossible to list for this price).
        if (!changedToMax && applyOffset) {
            calculatedPrice = calculatedPrice + getSettingWithDefault(SETTING_PRICE_OFFSET) * 100;
        }


        // Keep our minimum and maximum in mind.
        calculatedPrice = clamp(calculatedPrice, minPriceBeforeFees, maxPriceBeforeFees);

        // In case there's a buy order higher than the calculated price.
        if (!shouldUseHistory && typeof orderbook !== 'undefined' && orderbook != null && orderbook.highest_buy_order != null) {
            const buyOrderPrice = market.getPriceBeforeFees(orderbook.highest_buy_order);
            if (buyOrderPrice > calculatedPrice) {
                calculatedPrice = buyOrderPrice;
            }
        }

        return calculatedPrice;
    }
    //#endregion

    //#region Integer helpers
    function getRandomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function getNumberOfDigits(x) {
        return (Math.log10((x ^ x >> 31) - (x >> 31)) | 0) + 1;
    }

    function padLeftZero(str, max) {
        str = str.toString();
        return str.length < max ? padLeftZero(`0${str}`, max) : str;
    }

    //#endregion

    //#region Steam Market

    // Sell an item with a price in cents.
    // Price is before fees.
    SteamMarket.prototype.sellItem = function (item, price, callback /*err, data*/) {
        const url = `${window.location.origin}/market/sellitem/`;

        const options = {
            method: 'POST',
            data: {
                sessionid: readCookie('sessionid'),
                appid: item.appid,
                contextid: item.contextid,
                assetid: item.assetid || item.id,
                amount: item.amount || 1,
                price: price
            },
            responseType: 'json'
        };

        request(url, options, callback);
    };

    // Get the price history for an item.
    //
    // PriceHistory is an array of prices in the form [data, price, number sold].
    // Example: [["Fri, 19 Jul 2013 01:00:00 +0000",7.30050206184,362]]
    // Prices are ordered by oldest to most recent.
    // Price is inclusive of fees.
    SteamMarket.prototype.getPriceHistory = function (item, cache, callback) {
        const shouldUseAverage = (getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 1) || (getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 4);

        if (!shouldUseAverage) {
            // The price history is only used by the "average price" calculation
            return callback(ERROR_SUCCESS, null, true);
        }

        try {
            const market_name = getMarketHashName(item);
            if (market_name == null) {
                callback(ERROR_FAILED);
                return;
            }

            const appid = item.appid;

            if (cache) {
                const storage_hash = `pricehistory_${appid}+${market_name}`;

                storageSession.getItem(storage_hash).
                    then((value) => {
                        if (value != null) {
                            callback(ERROR_SUCCESS, value, true);
                        } else {
                            market.getCurrentPriceHistory(appid, market_name, callback);
                        }
                    }).
                    catch(() => {
                        market.getCurrentPriceHistory(appid, market_name, callback);
                    });
            } else {
                market.getCurrentPriceHistory(appid, market_name, callback);
            }
        } catch {
            return callback(ERROR_FAILED);
        }
    };

    SteamMarket.prototype.getGooValue = function (item, callback) {
        try {
            let appid = item.market_fee_app;

            for (const action of item.owner_actions) {
                if (!action.link || !action.link.startsWith('javascript:GetGooValue')) {
                    continue;
                }

                const rgMatches = action.link.match(/GetGooValue\( *'%contextid%', *'%assetid%', *'?(?<appid>[0-9]+)'?/);

                if (!rgMatches) {
                    continue;
                }

                appid = rgMatches.groups.appid;
                break;
            }

            const url = `${this.inventoryUrlBase}ajaxgetgoovalue/`;

            const options = {
                method: 'GET',
                data: {
                    sessionid: readCookie('sessionid'),
                    appid: appid,
                    assetid: item.assetid,
                    contextid: item.contextid
                },
                responseType: 'json'
            };

            request(
                url,
                options,
                (error, data) => {
                    if (error) {
                        callback(ERROR_FAILED, data);
                        return;
                    }

                    callback(ERROR_SUCCESS, data);
                }
            );
        } catch {
            return callback(ERROR_FAILED);
        }
        //http://steamcommunity.com/auction/ajaxgetgoovalueforitemtype/?appid=582980&item_type=18&border_color=0
        // OR
        //http://steamcommunity.com/my/ajaxgetgoovalue/?sessionid=xyz&appid=535690&assetid=4830605461&contextid=6
        //sessionid=xyz
        //appid = 535690
        //assetid = 4830605461
        //contextid = 6
    };


    // Grinds the item into gems.
    SteamMarket.prototype.grindIntoGoo = function (item, callback) {
        try {
            const url = `${this.inventoryUrlBase}ajaxgrindintogoo/`;

            const options = {
                method: 'POST',
                data: {
                    sessionid: readCookie('sessionid'),
                    appid: item.market_fee_app,
                    assetid: item.assetid,
                    contextid: item.contextid,
                    goo_value_expected: item.goo_value_expected
                },
                responseType: 'json'
            };

            request(
                url,
                options,
                (error, data) => {
                    if (error) {
                        callback(ERROR_FAILED, data);
                        return;
                    }

                    callback(ERROR_SUCCESS, data);
                }
            );
        } catch {
            return callback(ERROR_FAILED);
        }

        //sessionid = xyz
        //appid = 535690
        //assetid = 4830605461
        //contextid = 6
        //goo_value_expected = 10
        //http://steamcommunity.com/my/ajaxgrindintogoo/
    };


    // Unpacks the booster pack.
    SteamMarket.prototype.unpackBoosterPack = function (item, callback) {
        try {
            const url = `${this.inventoryUrlBase}ajaxunpackbooster/`;

            const options = {
                method: 'POST',
                data: {
                    sessionid: readCookie('sessionid'),
                    appid: item.market_fee_app,
                    communityitemid: item.assetid
                },
                responseType: 'json'
            };

            request(
                url,
                options,
                (error, data) => {
                    if (error) {
                        callback(ERROR_FAILED, data);
                        return;
                    }

                    callback(ERROR_SUCCESS, data);
                }
            );
        } catch {
            return callback(ERROR_FAILED);
        }

        //sessionid = xyz
        //appid = 535690
        //communityitemid = 4830605461
        //http://steamcommunity.com/my/ajaxunpackbooster/
    };

    // Get the current price history for an item.
    SteamMarket.prototype.getCurrentPriceHistory = function (appid, market_name, callback) {
        const url = `${window.location.origin}/market/pricehistory/`;

        const options = {
            method: 'GET',
            data: {
                appid: appid,
                market_hash_name: market_name
            },
            responseType: 'json'
        };

        request(
            url,
            options,
            (error, data) => {
                if (error) {
                    callback(ERROR_FAILED);
                    return;
                }

                if (data && (!data.success || !data.prices)) {
                    callback(ERROR_DATA);
                    return;
                }

                // Multiply prices so they're in pennies.
                for (let i = 0; i < data.prices.length; i++) {
                    data.prices[i][1] *= 100;
                    data.prices[i][2] = parseInt(data.prices[i][2]);
                }

                // Store the price history in the session storage.
                const storage_hash = `pricehistory_${appid}+${market_name}`;
                storageSession.setItem(storage_hash, data.prices);

                callback(ERROR_SUCCESS, data.prices, false);
            }
        );
    };

    function buildOrderBook(data) {
        if (!data || !data.success || !data.data) {
            return null;
        }

        const orderBook = data.data;

        const buildGraph = (compactOrders) => {
            const graph = [];

            if (!Array.isArray(compactOrders)) {
                return graph;
            }

            for (let i = 0; i < compactOrders.length; i += 2) {
                const price = parseInt(compactOrders[i], 10);
                const quantity = parseInt(compactOrders[i + 1], 10);

                if (isNaN(price) || isNaN(quantity)) {
                    continue;
                }

                graph.push([
                    price / 100,
                    quantity,
                    ''
                ]);
            }

            return graph;
        };

        return {
            success: 1,
            highest_buy_order: orderBook.amtMaxBuyOrder != null ? parseInt(orderBook.amtMaxBuyOrder, 10) : 0,
            lowest_sell_order: orderBook.amtMinSellOrder != null ? parseInt(orderBook.amtMinSellOrder, 10) : 0,
            buy_order_graph: buildGraph(orderBook.rgCompactBuyOrders),
            sell_order_graph: buildGraph(orderBook.rgCompactSellOrders),
            cBuyOrders: orderBook.cBuyOrders,
            cSellOrders: orderBook.cSellOrders,
            eCurrency: orderBook.eCurrency
        };
    }

    // Get the order book for this item in the market, with more information.
    SteamMarket.prototype.getOrderBook = function (item, cache, callback) {
        try {
            const market_name = getMarketHashName(item);
            if (market_name == null) {
                callback(ERROR_FAILED);
                return;
            }

            const appid = item.appid;

            if (cache) {
                const storage_hash = `orderbook_${appid}+${market_name}`;
                storageSession.getItem(storage_hash).
                    then((value) => {
                        if (value != null) {
                            callback(ERROR_SUCCESS, value, true);
                        } else {
                            market.getCurrentOrderBook(item, market_name, callback);
                        }
                    }).
                    catch(() => {
                        market.getCurrentOrderBook(item, market_name, callback);
                    });
            } else {
                market.getCurrentOrderBook(item, market_name, callback);
            }

        } catch {
            return callback(ERROR_FAILED);
        }
    };

    // Get the current order book for this item in the market.
    SteamMarket.prototype.getCurrentOrderBook = function (item, market_name, callback) {
        const url = `${window.location.origin}/market/orderbook`;

        const options = {
            method: 'GET',
            data: {
                q: 'Load',
                qp: JSON.stringify([item.appid, market_name])
            },
            responseType: 'json'
        };

        request(
            url,
            options,
            (error, data) => {
                if (error) {
                    callback(ERROR_FAILED, null);
                    return;
                }

                const orderbook = buildOrderBook(data?.data);
                if (orderbook == null) {
                    callback(ERROR_DATA, null);
                    return;
                }

                // Store the order book in the session storage.
                const storage_hash = `orderbook_${item.appid}+${market_name}`;
                storageSession.setItem(storage_hash, orderbook);

                callback(ERROR_SUCCESS, orderbook, false);
            }
        );
    };

    // Calculate the price before fees (seller price) from the buyer price
    SteamMarket.prototype.getPriceBeforeFees = function (price, item) {
        let publisherFee = -1;

        if (item != null) {
            if (item.market_fee != null) {
                publisherFee = item.market_fee;
            } else if (item.description != null && item.description.market_fee != null) {
                publisherFee = item.description.market_fee;
            }
        }

        if (publisherFee == -1) {
            if (this.walletInfo != null) {
                publisherFee = this.walletInfo['wallet_publisher_fee_percent_default'];
            } else {
                publisherFee = 0.10;
            }
        }

        price = Math.round(price);
        const feeInfo = CalculateFeeAmount(price, publisherFee, this.walletInfo);

        return (price > feeInfo.fees) ? price - feeInfo.fees : 1;
    };

    // Calculate the buyer price from the seller price
    SteamMarket.prototype.getPriceIncludingFees = function (price, item) {
        let publisherFee = -1;
        if (item != null) {
            if (item.market_fee != null) {
                publisherFee = item.market_fee;
            } else if (item.description != null && item.description.market_fee != null) {
                publisherFee = item.description.market_fee;
            }
        }
        if (publisherFee == -1) {
            if (this.walletInfo != null) {
                publisherFee = this.walletInfo['wallet_publisher_fee_percent_default'];
            } else {
                publisherFee = 0.10;
            }
        }

        price = Math.round(price);
        const feeInfo = CalculateAmountToSendForDesiredReceivedAmount(price, publisherFee, this.walletInfo);
        return feeInfo.amount;
    };
    //#endregion

    //#region Steam Market / Inventory helpers
    function getMarketHashName(item) {
        if (item == null) {
            return null;
        }

        if (item.description != null && item.description.market_hash_name != null) {
            return item.description.market_hash_name;
        }

        if (item.description != null && item.description.name != null) {
            return item.description.name;
        }

        if (item.market_hash_name != null) {
            return item.market_hash_name;
        }

        if (item.name != null) {
            return item.name;
        }

        return null;
    }

    function getIsCrate(item) {
        if (item == null) {
            return false;
        }
        // This is available on the inventory page.
        const tags = item.tags != null
            ? item.tags
            : item.description != null && item.description.tags != null
                ? item.description.tags
                : null;
        if (tags != null) {
            let isTaggedAsCrate = false;
            tags.forEach((arrayItem) => {
                if (arrayItem.category == 'Type') {
                    if (arrayItem.internal_name == 'Supply Crate') {
                        isTaggedAsCrate = true;
                    }
                }
            });
            if (isTaggedAsCrate) {
                return true;
            }
        }
    }

    function getIsTradingCard(item) {
        if (item == null) {
            return false;
        }

        // This is available on the inventory page.
        const tags = item.tags != null
            ? item.tags
            : item.description != null && item.description.tags != null
                ? item.description.tags
                : null;
        if (tags != null) {
            let isTaggedAsTradingCard = false;
            tags.forEach((arrayItem) => {
                if (arrayItem.category == 'item_class') {
                    if (arrayItem.internal_name == 'item_class_2') { // trading card.
                        isTaggedAsTradingCard = true;
                    }
                }
            });
            if (isTaggedAsTradingCard) {
                return true;
            }
        }

        // This is available on the market page.
        if (item.owner_actions != null) {
            for (let i = 0; i < item.owner_actions.length; i++) {
                if (item.owner_actions[i].link == null) {
                    continue;
                }

                // Cards include a link to the gamecard page.
                // For example: "http://steamcommunity.com/my/gamecards/503820/".
                if (item.owner_actions[i].link.toString().toLowerCase().includes('gamecards')) {
                    return true;
                }
            }
        }

        // A fallback for the market page (only works with language on English).
        if (item.type != null && item.type.toLowerCase().includes('trading card')) {
            return true;
        }

        return false;
    }

    function getIsFoilTradingCard(item) {
        if (!getIsTradingCard(item)) {
            return false;
        }

        // This is available on the inventory page.
        const tags = item.tags != null
            ? item.tags
            : item.description != null && item.description.tags != null
                ? item.description.tags
                : null;
        if (tags != null) {
            let isTaggedAsFoilTradingCard = false;
            tags.forEach((arrayItem) => {
                if (arrayItem.category == 'cardborder' && arrayItem.internal_name == 'cardborder_1') { // foil border.
                    isTaggedAsFoilTradingCard = true;
                }
            });
            if (isTaggedAsFoilTradingCard) {
                return true;
            }
        }

        // This is available on the market page.
        if (item.owner_actions != null) {
            for (let i = 0; i < item.owner_actions.length; i++) {
                if (item.owner_actions[i].link == null) {
                    continue;
                }

                // Cards include a link to the gamecard page.
                // The border parameter specifies the foil cards.
                // For example: "http://steamcommunity.com/my/gamecards/503820/?border=1".
                if (item.owner_actions[i].link.toString().toLowerCase().includes('gamecards') &&
                    item.owner_actions[i].link.toString().toLowerCase().includes('border')) {
                    return true;
                }
            }
        }

        // A fallback for the market page (only works with language on English).
        if (item.type != null && item.type.toLowerCase().includes('foil trading card')) {
            return true;
        }

        return false;
    }

    function CalculateFeeAmount(amount, publisherFee, walletInfo) {
        if (walletInfo == null || !walletInfo['wallet_fee']) {
            return {
                fees: 0
            };
        }

        publisherFee = publisherFee == null ? 0 : publisherFee;
        // Since CalculateFeeAmount has a Math.floor, we could be off a cent or two. Let's check:
        let iterations = 0; // shouldn't be needed, but included to be sure nothing unforseen causes us to get stuck
        let nEstimatedAmountOfWalletFundsReceivedByOtherParty =
            parseInt((amount - parseInt(walletInfo['wallet_fee_base'])) /
                (parseFloat(walletInfo['wallet_fee_percent']) + parseFloat(publisherFee) + 1));
        let bEverUndershot = false;
        let fees = CalculateAmountToSendForDesiredReceivedAmount(
            nEstimatedAmountOfWalletFundsReceivedByOtherParty,
            publisherFee,
            walletInfo
        );
        while (fees.amount != amount && iterations < 10) {
            if (fees.amount > amount) {
                if (bEverUndershot) {
                    fees = CalculateAmountToSendForDesiredReceivedAmount(
                        nEstimatedAmountOfWalletFundsReceivedByOtherParty - 1,
                        publisherFee,
                        walletInfo
                    );
                    fees.steam_fee += amount - fees.amount;
                    fees.fees += amount - fees.amount;
                    fees.amount = amount;
                    break;
                } else {
                    nEstimatedAmountOfWalletFundsReceivedByOtherParty--;
                }
            } else {
                bEverUndershot = true;
                nEstimatedAmountOfWalletFundsReceivedByOtherParty++;
            }
            fees = CalculateAmountToSendForDesiredReceivedAmount(
                nEstimatedAmountOfWalletFundsReceivedByOtherParty,
                publisherFee,
                walletInfo
            );
            iterations++;
        }
        // fees.amount should equal the passed in amount
        return fees;
    }

    // Clamps cur between min and max (inclusive).
    function clamp(cur, min, max) {
        if (cur < min) {
            cur = min;
        }

        if (cur > max) {
            cur = max;
        }

        return cur;
    }

    // Strangely named function, it actually works out the fees and buyer price for a seller price
    // Updated for December 2025 Steam Market rule changes:
    // - 12 specific currencies now use round instead of floor for fees
    // - Global minimum fee increased to $0.01 for both Steam fee and publisher fee
    // Reference: https://steamcommunity.com/groups/community_market/discussions/0/682988196226679356/
    function CalculateAmountToSendForDesiredReceivedAmount(receivedAmount, publisherFee, walletInfo) {
        if (walletInfo == null || !walletInfo['wallet_fee']) {
            return {
                amount: receivedAmount
            };
        }

        // Select the appropriate rounding function based on currency.
        const roundFee = useRound ? Math.round : Math.floor;

        // December 2025 change: Both Steam fee and publisher fee now have a minimum of $0.01.
        // The wallet_fee_minimum from Steam represents $0.01 in the user's local currency.
        // Previously, publisher fee minimum was hardcoded to 1 (the smallest currency unit),
        // but now it should also be at least $0.01 equivalent in local currency.
        const minFee = walletInfo['wallet_fee_minimum'] || 1;

        publisherFee = publisherFee == null ? 0 : publisherFee;

        // IMPORTANT: Apply rounding/flooring BEFORE comparing with minimum fee.
        // Correct order per Steam's December 2025 rule changes:
        // 1. Calculate percentage fee (e.g., 0.05 * receivedAmount)
        // 2. Add base fee (usually 0)
        // 3. Apply round/floor based on currency
        // 4. Compare with minimum fee and take maximum
        const nSteamFee = Math.max(
            parseInt(roundFee(receivedAmount * parseFloat(walletInfo['wallet_fee_percent']) + parseInt(walletInfo['wallet_fee_base']))),
            minFee
        );

        // Publisher fee: same logic, round/floor first, then compare with minFee
        const nPublisherFee = publisherFee > 0 ? Math.max(
            parseInt(roundFee(receivedAmount * publisherFee)),
            minFee
        ) : 0;
        const nAmountToSend = receivedAmount + nSteamFee + nPublisherFee;
        return {
            steam_fee: nSteamFee,
            publisher_fee: nPublisherFee,
            fees: nSteamFee + nPublisherFee,
            amount: parseInt(nAmountToSend)
        };
    }

    function readCookie(name) {
        const nameEQ = `${name}=`;
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) == ' ') {
                c = c.substring(1, c.length);
            }
            if (c.indexOf(nameEQ) == 0) {
                return decodeURIComponent(c.substring(nameEQ.length, c.length));
            }
        }
        return null;
    }

    function isRetryMessage(message) {
        const messageList = [
            'You cannot sell any items until your previous action completes.',
            'There was a problem listing your item. Refresh the page and try again.',
            'We were unable to contact the game\'s item server. The game\'s item server may be down or Steam may be experiencing temporary connectivity issues. Your listing has not been created. Refresh the page and try again.'
        ];

        return messageList.indexOf(message) !== -1;
    }
    //#endregion

    //#region Logging
    let userScrolled = false;
    const logger = document.createElement('div');
    logger.setAttribute('id', 'logger');

    function updateScroll() {
        if (!userScrolled) {
            const element = document.getElementById('logger');
            element.scrollTop = element.scrollHeight;
        }
    }

    function logDOM(text) {
        logger.append(document.createTextNode(text), document.createElement('br'));

        updateScroll();
    }

    function logConsole(text) {
        if (enableConsoleLog) {
            console.log(text);
        }
    }
    //#endregion

    //#region Inventory
    if (currentPage == PAGE_INVENTORY) {

        function onQueueDrain() {
            if (itemQueue.length() == 0 && sellQueue.length() == 0 && scrapQueue.length() == 0 && boosterQueue.length() == 0) {
                removeSpinner();
            }
        }

        function updateTotals() {
            if ($('#loggerTotal').length == 0) {
                $(logger).parent().append('<div id="loggerTotal"></div>');
            }

            const totals = document.getElementById('loggerTotal');
            totals.innerHTML = '';

            if (totalPriceWithFeesOnMarket > 0) {
                totals.innerHTML += `<div><strong>${t('Total listed for {p0}, you will receive {p1}.', { p0: formatPrice(totalPriceWithFeesOnMarket), p1: formatPrice(totalPriceWithoutFeesOnMarket) })}</strong></div>`;
            }
            if (totalScrap > 0) {
                totals.innerHTML += `<div><strong>${t('Total gems: {p0}.', { p0: totalScrap })}</strong></div>`;
            }
        }

        const sellQueue = async.queue(
            (task, next) => {
                totalNumberOfProcessedQueueItems++;

                const digits = getNumberOfDigits(totalNumberOfQueuedItems);
                const itemId = task.item.assetid || task.item.id;
                const itemName = task.item.name || task.item.description.name;
                const itemNameWithAmount = task.item.amount == 1 ? itemName : `${task.item.amount}x ${itemName}`;
                const padLeft = `${padLeftZero(`${totalNumberOfProcessedQueueItems}`, digits)} / ${totalNumberOfQueuedItems}`;

                if (getSettingWithDefault(SETTING_PRICE_MIN_LIST_PRICE) * 100 >= market.getPriceIncludingFees(task.sellPrice)) {
                    logDOM(t('{p0} - {p1} is not listed due to ignoring price settings.', { p0: padLeft, p1: itemNameWithAmount }));
                    next();
                    return;
                }

                market.sellItem(
                    task.item,
                    task.sellPrice,
                    (error, data) => {
                        const success = Boolean(data?.success);
                        const message = data?.message || '';

                        const callback = () => setTimeout(() => next(), getRandomInt(1000, 1500));

                        if (success) {
                            logDOM(t('{p0} - {p1} listed for {p2}, you will receive {p3}.', { p0: padLeft, p1: itemNameWithAmount, p2: formatPrice(market.getPriceIncludingFees(task.sellPrice) * task.item.amount), p3: formatPrice(task.sellPrice * task.item.amount) }));
                            $(`#${task.item.appid}_${task.item.contextid}_${itemId}`).css('background', COLOR_SUCCESS);

                            totalPriceWithoutFeesOnMarket += task.sellPrice * task.item.amount;
                            totalPriceWithFeesOnMarket += market.getPriceIncludingFees(task.sellPrice) * task.item.amount;

                            updateTotals();
                            callback()

                            return;
                        }

                        if (message && isRetryMessage(message)) {
                            logDOM(t('{p0} - {p1} retrying listing because: {p2}{p3}', { p0: padLeft, p1: itemNameWithAmount, p2: message.charAt(0).toLowerCase(), p3: message.slice(1) }));

                            totalNumberOfProcessedQueueItems--;
                            sellQueue.unshift(task);
                            sellQueue.pause();

                            setTimeout(() => sellQueue.resume(), getRandomInt(30000, 45000));
                            callback();

                            return;
                        }

                        logDOM(t('{p0} - {p1} not added to market{p2}', { p0: padLeft, p1: itemNameWithAmount, p2: message ? t(' because:  {p0}{p1}', { p0: message.charAt(0).toLowerCase(), p1: message.slice(1) }) : '.' }));
                        $(`#${task.item.appid}_${task.item.contextid}_${itemId}`).css('background', COLOR_ERROR);

                        callback();
                    }
                );
            },
            1
        );

        sellQueue.drain(() => {
            onQueueDrain();
        });

        function sellAllItems() {
            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();
                const filteredItems = [];

                items.forEach((item) => {
                    if (!item.marketable) {
                        return;
                    }

                    filteredItems.push(item);
                });

                sellItems(filteredItems);
            });
        }

        function sellAllDuplicateItems() {
            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();
                const marketableItems = [];
                let filteredItems = [];

                items.forEach((item) => {
                    if (!item.marketable) {
                        return;
                    }

                    marketableItems.push(item);
                });

                filteredItems = marketableItems.filter((e, i) => marketableItems.map((m) => m.classid).indexOf(e.classid) !== i);

                sellItems(filteredItems);
            });
        }

        function gemAllDuplicateItems() {
            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();
                let filteredItems = [];
                let numberOfQueuedItems = 0;

                filteredItems = items.filter((e, i) => items.map((m) => m.classid).indexOf(e.classid) !== i);

                filteredItems.forEach((item) => {
                    if (item.queued != null) {
                        return;
                    }

                    if (item.owner_actions == null) {
                        return;
                    }

                    let canTurnIntoGems = false;
                    for (const owner_action in item.owner_actions) {
                        if (item.owner_actions[owner_action].link != null && item.owner_actions[owner_action].link.includes('GetGooValue')) {
                            canTurnIntoGems = true;
                        }
                    }

                    if (!canTurnIntoGems) {
                        return;
                    }

                    item.queued = true;
                    scrapQueue.push(item);
                    numberOfQueuedItems++;
                });

                if (numberOfQueuedItems > 0) {
                    totalNumberOfQueuedItems += numberOfQueuedItems;

                    renderSpinner(t('Processing {p0} items', { p0: numberOfQueuedItems }));
                }
            });
        }

        function sellAllCards() {
            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();
                const filteredItems = [];

                items.forEach((item) => {
                    if (!getIsTradingCard(item) || !item.marketable) {
                        return;
                    }

                    filteredItems.push(item);
                });

                sellItems(filteredItems);
            });
        }

        function sellAllCrates() {
            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();
                const filteredItems = [];
                items.forEach((item) => {
                    if (!getIsCrate(item) || !item.marketable) {
                        return;
                    }
                    filteredItems.push(item);
                });

                sellItems(filteredItems);
            });
        }

        const scrapQueue = async.queue((item, next) => {
            scrapQueueWorker(item, (success) => {
                if (success) {
                    setTimeout(() => {
                        next();
                    }, 250);
                } else {
                    const delay = numberOfFailedRequests > 1
                        ? getRandomInt(30000, 45000)
                        : getRandomInt(1000, 1500);

                    if (numberOfFailedRequests > 3) {
                        numberOfFailedRequests = 0;
                    }

                    setTimeout(() => {
                        next();
                    }, delay);
                }
            });
        }, 1);

        scrapQueue.drain(() => {
            onQueueDrain();
        });

        function scrapQueueWorker(item, callback) {
            const itemName = item.name || item.description.name;
            const itemId = item.assetid || item.id;

            market.getGooValue(
                item,
                (err, goo) => {
                    totalNumberOfProcessedQueueItems++;

                    const digits = getNumberOfDigits(totalNumberOfQueuedItems);
                    const padLeft = `${padLeftZero(`${totalNumberOfProcessedQueueItems}`, digits)} / ${totalNumberOfQueuedItems}`;

                    if (err != ERROR_SUCCESS) {
                        logConsole(`Failed to get gems value for ${itemName}`);
                        logDOM(t('{p0} - {p1} not turned into gems due to missing gems value.', { p0: padLeft, p1: itemName }));

                        $(`#${item.appid}_${item.contextid}_${itemId}`).css('background', COLOR_ERROR);
                        return callback(false);
                    }

                    item.goo_value_expected = parseInt(goo.goo_value, 10);

                    market.grindIntoGoo(
                        item,
                        (err) => {
                            if (err != ERROR_SUCCESS) {
                                logConsole(`Failed to turn item into gems for ${itemName}`);
                                logDOM(t('{p0} - {p1} not turned into gems due to unknown error.', { p0: padLeft, p1: itemName }));

                                $(`#${item.appid}_${item.contextid}_${itemId}`).css('background', COLOR_ERROR);
                                return callback(false);
                            }

                            logConsole('============================');
                            logConsole(itemName);
                            logConsole(`Turned into ${goo.goo_value} gems`);
                            logDOM(t('{p0} - {p1} turned into {p2} gems.', { p0: padLeft, p1: itemName, p2: item.goo_value_expected }));
                            $(`#${item.appid}_${item.contextid}_${itemId}`).css('background', COLOR_SUCCESS);

                            totalScrap += item.goo_value_expected;
                            updateTotals();

                            callback(true);
                        }
                    );
                }
            );
        }

        const boosterQueue = async.queue((item, next) => {
            boosterQueueWorker(item, (success) => {
                if (success) {
                    setTimeout(() => {
                        next();
                    }, 250);
                } else {
                    const delay = numberOfFailedRequests > 1
                        ? getRandomInt(30000, 45000)
                        : getRandomInt(1000, 1500);

                    if (numberOfFailedRequests > 3) {
                        numberOfFailedRequests = 0;
                    }

                    setTimeout(() => {
                        next();
                    }, delay);
                }
            });
        }, 1);

        boosterQueue.drain(() => {
            onQueueDrain();
        });

        function boosterQueueWorker(item, callback) {
            const itemName = item.name || item.description.name;
            const itemId = item.assetid || item.id;

            market.unpackBoosterPack(
                item,
                (err) => {
                    totalNumberOfProcessedQueueItems++;

                    const digits = getNumberOfDigits(totalNumberOfQueuedItems);
                    const padLeft = `${padLeftZero(`${totalNumberOfProcessedQueueItems}`, digits)} / ${totalNumberOfQueuedItems}`;

                    if (err != ERROR_SUCCESS) {
                        logConsole(`Failed to unpack booster pack ${itemName}`);
                        logDOM(t('{p0} - {p1} not unpacked.', { p0: padLeft, p1: itemName }));

                        $(`#${item.appid}_${item.contextid}_${itemId}`).css('background', COLOR_ERROR);
                        return callback(false);
                    }

                    logDOM(t('{p0} - {p1} unpacked.', { p0: padLeft, p1: itemName }));
                    $(`#${item.appid}_${item.contextid}_${itemId}`).css('background', COLOR_SUCCESS);

                    callback(true);
                }
            );
        }


        // Turns the selected items into gems.
        function turnSelectedItemsIntoGems() {
            const ids = getSelectedItems();

            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();

                let numberOfQueuedItems = 0;
                items.forEach((item) => {
                    // Ignored queued items.
                    if (item.queued != null) {
                        return;
                    }

                    if (item.owner_actions == null) {
                        return;
                    }

                    let canTurnIntoGems = false;
                    for (const owner_action in item.owner_actions) {
                        if (item.owner_actions[owner_action].link != null && item.owner_actions[owner_action].link.includes('GetGooValue')) {
                            canTurnIntoGems = true;
                        }
                    }

                    if (!canTurnIntoGems) {
                        return;
                    }

                    const itemId = item.assetid || item.id;
                    if (ids.indexOf(itemId) !== -1) {
                        item.queued = true;
                        scrapQueue.push(item);
                        numberOfQueuedItems++;
                    }
                });

                if (numberOfQueuedItems > 0) {
                    totalNumberOfQueuedItems += numberOfQueuedItems;

                    renderSpinner(t('Processing {p0} items', { p0: numberOfQueuedItems }));
                }
            });
        }

        // Unpacks all booster packs.
        function unpackAllBoosterPacks() {
            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();

                let numberOfQueuedItems = 0;

                items.forEach((item) => {
                    if (item.queued != null || item.owner_actions == null) {
                        return;
                    }

                    let canOpenBooster = false;

                    for (const owner_action in item.owner_actions) {
                        if (item.owner_actions[owner_action].link != null && item.owner_actions[owner_action].link.includes('OpenBooster')) {
                            canOpenBooster = true;
                        }
                    }

                    if (!canOpenBooster) {
                        return;
                    }

                    item.queued = true;
                    boosterQueue.push(item);
                    numberOfQueuedItems++;
                });

                if (numberOfQueuedItems === 0) {
                    logDOM(t('No booster packs found in the inventory to unpack.'));

                    return;
                }

                totalNumberOfQueuedItems += numberOfQueuedItems;

                renderSpinner(t('Processing {p0} items', { p0: numberOfQueuedItems }));
            });
        }

        // Unpacks the selected booster packs.
        function unpackSelectedBoosterPacks() {
            const ids = getSelectedItems();

            renderSpinner(t('Loading inventory items'));

            loadAllInventories().then(() => {
                removeSpinner();

                const items = getInventoryItems();

                let numberOfQueuedItems = 0;
                items.forEach((item) => {
                    // Ignored queued items.
                    if (item.queued != null || item.owner_actions == null) {
                        return;
                    }

                    let canOpenBooster = false;
                    for (const owner_action in item.owner_actions) {
                        if (item.owner_actions[owner_action].link != null && item.owner_actions[owner_action].link.includes('OpenBooster')) {
                            canOpenBooster = true;
                        }
                    }

                    if (!canOpenBooster) {
                        return;
                    }

                    const itemId = item.assetid || item.id;
                    if (ids.indexOf(itemId) !== -1) {
                        item.queued = true;
                        boosterQueue.push(item);
                        numberOfQueuedItems++;
                    }
                });

                if (numberOfQueuedItems > 0) {
                    totalNumberOfQueuedItems += numberOfQueuedItems;

                    renderSpinner(t('Processing {p0} items', { p0: numberOfQueuedItems }));
                }
            });
        }

        function sellSelectedItems() {
            getInventorySelectedMarketableItems((items) => {
                sellItems(items);
            });
        }

        function canSellSelectedItemsManually(items) {
            // We have to construct an URL like this
            // https://steamcommunity.com/market/multisell?appid=730&contextid=2&items[]=Falchion%20Case&qty[]=100
            if (!items.length) {
                return false;
            }
            const contextid = items[0].contextid;
            let hasInvalidItem = false;

            items.forEach((item) => {
                if (item.contextid != contextid || item.appid != items[0].appid || item.commodity == false) {
                    hasInvalidItem = true;
                }
            });

            return !hasInvalidItem;
        }

        function sellSelectedItemsManually() {
            getInventorySelectedMarketableItems((items) => {
                if (!items.length) {
                    return;
                }
                if (!canSellSelectedItemsManually(items)) {
                    unsafeWindow.ShowAlertDialog(t('Bulk sell'), t('Steam multisell requires commodity items from the same inventory.'));
                    return;
                }
                // We have to construct an URL like this
                // https://steamcommunity.com/market/multisell?appid=730&contextid=2&items[]=Falchion%20Case&qty[]=100

                const appid = items[0].appid;
                const contextid = items[0].contextid;

                const itemsWithQty = {};

                items.forEach((item) => {
                    itemsWithQty[item.market_hash_name] = itemsWithQty[item.market_hash_name] + 1 || 1;
                });

                let itemsString = '';
                for (const itemName in itemsWithQty) {
                    itemsString += `&items[]=${encodeURIComponent(itemName)}&qty[]=${itemsWithQty[itemName]}`;
                }

                const baseUrl = `${window.location.origin}/market/multisell`;
                const redirectUrl = `${baseUrl}?appid=${appid}&contextid=${contextid}${itemsString}`;

                const dialog = unsafeWindow.ShowDialog('Steam-Economy-Enhancer-Upgraded', `<iframe frameBorder="0" height="650" width="900" src="${redirectUrl}"></iframe>`);
                dialog.OnDismiss(() => {
                    items.forEach((item) => {
                        const itemId = item.assetid || item.id;
                        $(`#${item.appid}_${item.contextid}_${itemId}`).css('background', COLOR_PENDING);
                    });
                });
            });
        }

        function sellItems(items) {
            if (items.length == 0) {
                logDOM(t('These items cannot be added to the market...'));

                return;
            }

            let numberOfQueuedItems = 0;

            items.forEach((item) => {
                // Ignored queued items.
                if (item.queued != null) {
                    return;
                }

                item.queued = true;
                item.ignoreErrors = false;
                itemQueue.push(item);
                numberOfQueuedItems++;
            });

            if (numberOfQueuedItems > 0) {
                totalNumberOfQueuedItems += numberOfQueuedItems;

                renderSpinner(t('Processing {p0} items', { p0: numberOfQueuedItems }));
            }
        }

        const itemQueue = async.queue((item, next) => {
            itemQueueWorker(
                item,
                item.ignoreErrors,
                (success, cached) => {
                    if (success) {
                        setTimeout(() => next(), cached ? 0 : getRandomInt(1000, 1500));
                    } else {
                        if (!item.ignoreErrors) {
                            item.ignoreErrors = true;
                            itemQueue.push(item);
                        }

                        const delay = numberOfFailedRequests > 1 ? getRandomInt(30000, 45000) : getRandomInt(1000, 1500);
                        numberOfFailedRequests = numberOfFailedRequests > 3 ? 0 : numberOfFailedRequests;

                        setTimeout(() => next(), cached ? 0 : delay);
                    }
                }
            );
        }, 1);

        function itemQueueWorker(item, ignoreErrors, callback) {
            const priceInfo = getPriceInformationFromItem(item);

            let failed = 0;
            const itemName = item.name || item.description.name;

            market.getPriceHistory(
                item,
                true,
                (err, history, cachedHistory) => {
                    if (err) {
                        logConsole(`Failed to get price history for ${itemName}`);

                        if (err != ERROR_SUCCESS) {
                            failed += 1;
                        }
                    }

                    market.getOrderBook(
                        item,
                        true,
                        (err, orderbook, cachedListings) => {
                            if (err) {
                                logConsole(`Failed to get order book for ${itemName}`);

                                if (err != ERROR_SUCCESS) {
                                    failed += 1;
                                }
                            }

                            if (failed > 0 && !ignoreErrors) {
                                return callback(false, cachedHistory && cachedListings);
                            }

                            logConsole('============================');
                            logConsole(itemName);

                            const sellPrice = calculateSellPriceBeforeFees(
                                history,
                                orderbook,
                                true,
                                priceInfo.minPriceBeforeFees,
                                priceInfo.maxPriceBeforeFees
                            );


                            logConsole(`Sell price: ${sellPrice / 100.0} (${market.getPriceIncludingFees(sellPrice) / 100.0})`);

                            sellQueue.push({
                                item: item,
                                sellPrice: sellPrice
                            });

                            return callback(true, cachedHistory && cachedListings);
                        }
                    );
                }
            );
        }

        // Initialize the inventory UI.
        function initializeInventoryUI() {
            const isOwnInventory = unsafeWindow.g_ActiveUser.strSteamId == unsafeWindow.g_steamID;
            let previousSelection = -1; // To store the index of the previous selection.
            updateInventoryUI(isOwnInventory);

            $('.games_list_tabs').on('click', '*', () => {
                updateInventoryUI(isOwnInventory);
            }
            );

            // Ignore selection on other user's inventories.
            if (!isOwnInventory) {
                return;
            }

            // Steam adds 'display:none' to items while searching. These should not be selected while using shift/ctrl.
            const filter = '.itemHolder:not([style*=none])';
            $('#inventories').selectable({
                filter: filter,
                selecting: function (e, ui) {
                    // Get selected item index.
                    const selectedIndex = $(ui.selecting.tagName, e.target).index(ui.selecting);

                    // If shift key was pressed and there is previous - select them all.
                    if (e.shiftKey && previousSelection > -1) {
                        $(ui.selecting.tagName, e.target).
                            slice(
                                Math.min(previousSelection, selectedIndex),
                                1 + Math.max(previousSelection, selectedIndex)
                            ).each(function () {
                                if ($(this).is(filter)) {
                                    $(this).addClass('ui-selected');
                                }
                            });
                        previousSelection = -1; // Reset previous.
                    } else {
                        previousSelection = selectedIndex; // Save previous.
                    }
                },
                selected: function () {
                    updateButtons();
                },
                unselected: function () {
                    updateButtons();
                }
            });

            if (typeof unsafeWindow.CInventory !== 'undefined') {
                const originalSelectItem = unsafeWindow.CInventory.prototype.SelectItem;

                unsafeWindow.CInventory.prototype.SelectItem = function (event, elItem, rgItem) {
                    originalSelectItem.apply(this, arguments);

                    updateButtons();
                    updateInventorySelection(rgItem);
                };
            }
        }

        // Gets the selected items in the inventory.
        function getSelectedItems() {
            const ids = [];
            $('.inventory_ctn').each(function () {
                $(this).find('.inventory_page').each(function () {
                    const inventory_page = this;

                    $(inventory_page).find('.itemHolder.ui-selected:not([style*=none])').each(function () {
                        $(this).find('.item').each(function () {
                            const matches = this.id.match(/_(-?\d+)$/);
                            if (matches) {
                                ids.push(matches[1]);
                            }
                        });
                    });
                });
            });

            return ids;
        }

        // Gets the selected and marketable items in the inventory.
        function getInventorySelectedMarketableItems(callback) {
            const ids = getSelectedItems();

            loadAllInventories().then(() => {
                const items = getInventoryItems();
                const filteredItems = [];

                items.forEach((item) => {
                    if (!item.marketable) {
                        return;
                    }

                    const itemId = item.assetid || item.id;
                    if (ids.indexOf(itemId) !== -1) {
                        filteredItems.push(item);
                    }
                });

                callback(filteredItems);
            });
        }

        // Gets the selected and gemmable items in the inventory.
        function getInventorySelectedGemsItems(callback) {
            const ids = getSelectedItems();

            loadAllInventories().then(() => {
                const items = getInventoryItems();
                const filteredItems = [];

                items.forEach((item) => {
                    let canTurnIntoGems = false;
                    for (const owner_action in item.owner_actions) {
                        if (item.owner_actions[owner_action].link != null && item.owner_actions[owner_action].link.includes('GetGooValue')) {
                            canTurnIntoGems = true;
                        }
                    }

                    if (!canTurnIntoGems) {
                        return;
                    }

                    const itemId = item.assetid || item.id;
                    if (ids.indexOf(itemId) !== -1) {
                        filteredItems.push(item);
                    }
                });

                callback(filteredItems);
            });
        }

        // Gets the selected and booster pack items in the inventory.
        function getInventorySelectedBoosterPackItems(callback) {
            const ids = getSelectedItems();

            loadAllInventories().then(() => {
                const items = getInventoryItems();
                const filteredItems = [];

                items.forEach((item) => {
                    let canOpenBooster = false;
                    for (const owner_action in item.owner_actions) {
                        if (item.owner_actions[owner_action].link != null && item.owner_actions[owner_action].link.includes('OpenBooster')) {
                            canOpenBooster = true;
                        }
                    }

                    if (!canOpenBooster) {
                        return;
                    }

                    const itemId = item.assetid || item.id;
                    if (ids.indexOf(itemId) !== -1) {
                        filteredItems.push(item);
                    }
                });

                callback(filteredItems);
            });
        }

        // Updates the (selected) sell ... items button.
        function updateSellSelectedButton() {
            // Keep the mandatory action visible, including while inventory data loads.
            const manual = $('.sell_manual').show();
            manual.prop('disabled', !getSelectedItems().length);
            manual.attr('title', getSelectedItems().length ? '' : t('Select at least one item to sell in bulk'));
            getInventorySelectedMarketableItems((items) => {
                const selectedItems = items.length;
                if (items.length == 0) {
                    $('.sell_selected').hide();
                } else {
                    $('.sell_selected').show();
                    $('.sell_selected > span').text(t('Sell selected items ({p0})', { p0: selectedItems }));
                }
            });
        }

        // Updates the (selected) turn into ... gems button.
        function updateTurnIntoGemsButton() {
            getInventorySelectedGemsItems((items) => {
                const selectedItems = items.length;
                if (items.length == 0) {
                    $('.turn_into_gems').hide();
                } else {
                    $('.turn_into_gems').show();
                    $('.turn_into_gems > span').
                        text(t('Turn selected items into gems ({p0})', { p0: selectedItems }));
                }
            });
        }

        // Updates the (selected) open ... booster packs button.
        function updateOpenBoosterPacksButton() {
            getInventorySelectedBoosterPackItems((items) => {
                const selectedItems = items.length;
                if (items.length == 0) {
                    $('.unpack_selected_booster_packs').hide();
                } else {
                    $('.unpack_selected_booster_packs').show();
                    $('.unpack_selected_booster_packs > span').
                        text(t('Unpack selected booster packs ({p0})', { p0: selectedItems }));
                }
            });
        }

        function updateButtons() {
            updateSellSelectedButton();
            updateTurnIntoGemsButton();
            updateOpenBoosterPacksButton();
        }

        function delay(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        async function updateInventorySelection(selectedItem) {
            if (getSettingWithDefault(SETTING_QUICK_SELL_BUTTONS) != 1) {
                return;
            }

            const item_info = $(`#iteminfo${unsafeWindow.iActiveSelectView}`);

            if (!item_info.length) {
                return;
            }

            if (item_info.html().indexOf('checkout/sendgift/') > -1) { // Gifts have no market information.
                return;
            }

            let timeDelayed = 0;

            // Wait until item_info is loaded.
            while (timeDelayed < 2500 && item_info.find('a[href^="https://steamcommunity.com/market/listings/"]').length == 0) {
                await delay(100);
                timeDelayed += 100;
            }

            const market_hash_name = getMarketHashName(selectedItem);
            if (market_hash_name == null) {
                return;
            }

            const appid = selectedItem.appid;
            const item = {
                appid: parseInt(appid),
                description: {
                    market_hash_name: market_hash_name
                }
            };

            const isBoosterPack = (selectedItem.tags || []).some(tag => tag.category === 'item_class' && tag.internal_name === 'item_class_5')
                || (selectedItem.owner_actions || []).some(action => action.link?.includes('OpenBooster'));
            if (isBoosterPack) {
                const tradingCardsUrl = `/market/search?q=&category_753_Game%5B%5D=tag_app_${selectedItem.market_fee_app}&category_753_item_class%5B%5D=tag_item_class_2&appid=753`;
                const communityHeader = $('h1', item_info).next().find('span').eq(0);
                communityHeader.replaceWith(`<a href="${tradingCardsUrl}"><span>${communityHeader.text()}</span></a>`);
            }

            // Skip unmarketable items
            if (!selectedItem.marketable) {
                return;
            }

            // Ignored queued items.
            if (selectedItem.queued != null) {
                return;
            }

            const marketLink = `https://steamcommunity.com/market/listings/${appid}/${encodeURIComponent(market_hash_name)}`;
            const baseLink = $(`a[href^="${marketLink}"]`, item_info);
            const ownerActions = baseLink.parent().parent();

            market.getOrderBook(
                item,
                false,
                (err, orderbook) => {
                    if (err) {
                        logConsole(`Failed to get order book for ${selectedItem.name || selectedItem.description.name}`);
                        return;
                    }

                    // Ignored queued items.
                    if (selectedItem.queued != null) {
                        return;
                    }

                    const sellRows = (orderbook.sell_order_graph || []).slice(0, 10).map(([price, qty]) =>
                        `<tr><td align="right">${formatPrice(Math.round(price * 100))}</td><td align="right">${qty}</td></tr>`
                    ).join('');

                    const buyRows = (orderbook.buy_order_graph || []).slice(0, 10).map(([price, qty]) =>
                        `<tr><td align="right">${formatPrice(Math.round(price * 100))}</td><td align="right">${qty}</td></tr>`
                    ).join('');

                    const groupMain = $(`<div id="listings_group">
                        <div>
                            <div id="listings_sell">${t('Sell')}</div>
                            <table class="market_commodity_orders_table"><tr><th align="right">${t('Price')}</th><th align="right">${t('Quantity')}</th></tr>${sellRows}</table>
                        </div>
                        <div>
                            <div id="listings_buy">${t('Buy')}</div>
                            <table class="market_commodity_orders_table"><tr><th align="right">${t('Price')}</th><th align="right">${t('Quantity')}</th></tr>${buyRows}</table>
                        </div>
                    </div>`);

                    baseLink.next().append(groupMain);

                    // Generate quick sell buttons.
                    let prices = [];

                    if (orderbook != null && orderbook.highest_buy_order != null) {
                        prices.push(parseInt(orderbook.highest_buy_order));
                    }

                    if (orderbook != null && orderbook.lowest_sell_order != null) {
                        // Transaction volume must be separable into three or more parts (no matter if equal): valve+publisher+seller.
                        if (parseInt(orderbook.lowest_sell_order) > 3) {
                            prices.push(parseInt(orderbook.lowest_sell_order) - 1);
                        }
                        prices.push(parseInt(orderbook.lowest_sell_order));
                    }

                    prices = prices.filter((v, i) => prices.indexOf(v) === i).sort((a, b) => a - b);

                    let buttons = '<div id="price_buttons">';
                    prices.forEach((e) => {
                        buttons += `<a class="item_market_action_button item_market_action_button_green quick_sell" id="quick_sell${e}">
                            <span class="item_market_action_button_edge item_market_action_button_left"></span>
                            <span class="item_market_action_button_contents">${formatPrice(e)}</span>
                            <span class="item_market_action_button_edge item_market_action_button_right"></span>
                            <span class="item_market_action_button_preload"></span>
                        </a>`;
                    });
                    buttons += '</div>';

                    ownerActions.append(buttons);

                    ownerActions.append(`<div id="sell_button" style="display:flex">
                        <input id="quick_sell_input" style="background-color: black;color: white;border: transparent;max-width:65px;text-align:center;" type="number" value="${((orderbook.lowest_sell_order || 0) / 100).toFixed(2)}" step="0.01" />&nbsp;
                        <a class="item_market_action_button item_market_action_button_green quick_sell_custom">
                            <span class="item_market_action_button_edge item_market_action_button_left"></span>
                            <span class="item_market_action_button_contents">➜ ${t('Sell')}</span>
                            <span class="item_market_action_button_edge item_market_action_button_right"></span>
                            <span class="item_market_action_button_preload"></span>
                        </a>
                    </div>`);

                    $('.quick_sell').on(
                        'click',
                        function () {
                            let price = $(this).attr('id').replace('quick_sell', '');
                            price = market.getPriceBeforeFees(price);

                            totalNumberOfQueuedItems++;

                            sellQueue.push({
                                item: selectedItem,
                                sellPrice: price
                            });
                        }
                    );

                    $('.quick_sell_custom').on(
                        'click',
                        () => {
                            let price = $('#quick_sell_input', ownerActions).val() * 100;
                            price = market.getPriceBeforeFees(price);

                            totalNumberOfQueuedItems++;

                            sellQueue.push({
                                item: selectedItem,
                                sellPrice: price
                            });
                        }
                    );
                }
            );
        }

        // Update the inventory UI.
        function updateInventoryUI(isOwnInventory) {
            // Remove previous containers (e.g., when a user changes inventory).
            $('#inventory_sell_buttons').remove();
            $('#see_settings_modal').remove();
            $('#inventory_reload_button').remove();

            $('#see_settings').remove();
            placeSettingsEntry($('<span id="see_settings"><a href="javascript:void(0)">⬖ Steam-Economy-Enhancer-Upgraded</a></span>')[0]);
            $('#see_settings').on('click', '*', () => openSettings());

            const appId = getActiveInventory().m_appid;
            const showMiscOptions = appId == 753;
            const TF2 = appId == 440;

            let buttonsHtml = `
                <a class="btn_green_white_innerfade btn_medium_wide sell_all"><span>${t('Sell All Items')}</span></a>
                <a class="btn_green_white_innerfade btn_medium_wide sell_all_duplicates"><span>${t('Sell All Duplicate Items')}</span></a>
                <a class="btn_green_white_innerfade btn_medium_wide sell_selected" style="display:none"><span>${t('Sell Selected Items')}</span></a>
                <button type="button" class="btn_green_white_innerfade btn_medium_wide sell_manual" disabled title="${t('Select at least one item to sell in bulk')}"><span>${t('Bulk sell items')}</span></button>
            `;

            if (showMiscOptions) {
                buttonsHtml += `
                    <a class="btn_green_white_innerfade btn_medium_wide sell_all_cards"><span>${t('Sell All Cards')}</span></a>
                    <div class="see_inventory_buttons">
                        <a class="btn_darkblue_white_innerfade btn_medium_wide turn_into_gems" style="display:none"><span>${t('Turn Selected Items Into Gems')}</span></a>
                        <a class="btn_darkblue_white_innerfade btn_medium_wide unpack_all_booster_packs"><span>${t('Unpack All Booster Packs')}</span></a>
                        <a class="btn_darkblue_white_innerfade btn_medium_wide unpack_selected_booster_packs" style="display:none"><span>${t('Unpack Selected Booster Packs')}</span></a>
                        <a class="btn_darkblue_white_innerfade btn_medium_wide gem_all_duplicates"><span>${t('Turn All Duplicate Items Into Gems')}</span></a>
                    </div>
                `;
            } else if (TF2) {
                buttonsHtml += `<a class="btn_green_white_innerfade btn_medium_wide sell_all_crates"><span>${t('Sell All Crates')}</span></a>`;
            }

            const sellButtons = $(`<div id="inventory_sell_buttons" class="see_inventory_buttons">${buttonsHtml}</div>`);

            const reloadButton =
                $(`<a id="inventory_reload_button" class="btn_darkblue_white_innerfade btn_medium_wide reload_inventory" style="margin-right:12px"><span>${t('Reload Inventory')}</span></a>`);

            const logo = $('#inventory_logos')[0];
            logo.style.height = 'auto';
            logo.style.maxHeight = 'unset';

            $('#inventory_applogo').hide(); // Hide the Steam/game logo, we don't need to see it twice.
            $('#inventory_applogo').after(logger);


            $('#logger').on(
                'scroll',
                () => {
                    const hasUserScrolledToBottom =
                        $('#logger').prop('scrollHeight') - $('#logger').prop('clientHeight') <=
                        $('#logger').prop('scrollTop') + 1;
                    userScrolled = !hasUserScrolledToBottom;
                }
            );

            // Only add buttons on the user's inventory.
            if (isOwnInventory) {
                $('#inventory_applogo').after(sellButtons);

                // Add bindings to sell buttons.
                $('.sell_all').on(
                    'click',
                    '*',
                    () => {
                        sellAllItems();
                    }
                );
                $('.sell_selected').on('click', '*', sellSelectedItems);
                $('.sell_all_duplicates').on('click', '*', sellAllDuplicateItems);
                $('.gem_all_duplicates').on('click', '*', gemAllDuplicateItems);
                $('.sell_manual').on('click', sellSelectedItemsManually);
                $('.sell_all_cards').on('click', '*', sellAllCards);
                $('.sell_all_crates').on('click', '*', sellAllCrates);
                $('.turn_into_gems').on('click', '*', turnSelectedItemsIntoGems);
                $('.unpack_all_booster_packs').on('click', '*', unpackAllBoosterPacks);
                $('.unpack_selected_booster_packs').on('click', '*', unpackSelectedBoosterPacks);

            }

            applyInventoryButtonSettings();
            if (isOwnInventory) {
                updateButtons();
            }
            $('.inventory_rightnav').prepend(reloadButton);
            $('.reload_inventory').on(
                'click',
                '*',
                () => {
                    window.location.reload();
                }
            );

            loadAllInventories().then(() => {
                const updateInventoryPrices = function () {
                    if (getSettingWithDefault(SETTING_INVENTORY_PRICE_LABELS) == 1) {
                        setInventoryPrices(getInventoryItems());
                    }
                };

                // Load after the inventory is loaded.
                updateInventoryPrices();

                $('#pagecontrol_cur').observe(
                    'childlist',
                    () => {
                        updateInventoryPrices();
                    }
                );
            });
        }

        // Loads all inventories.
        async function loadAllInventories() {
            const main = getActiveInventory();

            const childs = Object.values(main.m_rgChildInventories);

            for (const inventory of [...childs, main]) {
                await new Promise((resolve) => inventory.LoadCompleteInventory().done(resolve));
            }
        }

        // Gets the inventory items from the active inventory.
        function getInventoryItems() {
            const arr = [];

            for (const child in getActiveInventory().m_rgChildInventories) {
                for (const key in getActiveInventory().m_rgChildInventories[child].m_rgAssets) {
                    const value = getActiveInventory().m_rgChildInventories[child].m_rgAssets[key];
                    if (typeof value === 'object') {
                        // Merges the description in the normal object, this is done to keep the layout consistent with the market page, which is also flattened.
                        Object.assign(value, value.description);
                        // Includes the id of the inventory item.
                        value['id'] = key;
                        value['assetid'] = key;
                        arr.push(value);
                    }
                }
            }

            // Some inventories (e.g. BattleBlock Theater) do not have child inventories, they have just one.
            for (const key in getActiveInventory().m_rgAssets) {
                const value = getActiveInventory().m_rgAssets[key];
                if (typeof value === 'object') {
                    // Merges the description in the normal object, this is done to keep the layout consistent with the market page, which is also flattened.
                    Object.assign(value, value.description);
                    // Includes the id of the inventory item.
                    value['id'] = key;
                    value['assetid'] = key;
                    arr.push(value);
                }
            }

            return arr;
        }
    }
    //#endregion

    //#region Inventory + Tradeoffer
    if (currentPage == PAGE_INVENTORY || currentPage == PAGE_TRADEOFFER) {

        // Gets the active inventory.
        function getActiveInventory() {
            return unsafeWindow.g_ActiveInventory;
        }

        // Sets the prices for the items.
        function setInventoryPrices(items) {
            inventoryPriceQueue.kill();

            items.forEach((item) => {
                if (!item.marketable) {
                    return;
                }

                if (!$(item.element).is(':visible')) {
                    return;
                }

                inventoryPriceQueue.push(item);
            });
        }

        const inventoryPriceQueue = async.queue(
            (item, next) => {
                inventoryPriceQueueWorker(
                    item,
                    false,
                    (success, cached) => {
                        if (success) {
                            setTimeout(() => next(), cached ? 0 : getRandomInt(1000, 1500));
                        } else {
                            if (!item.ignoreErrors) {
                                item.ignoreErrors = true;
                                inventoryPriceQueue.push(item);
                            }

                            numberOfFailedRequests++;

                            const delay = numberOfFailedRequests > 1 ? getRandomInt(30000, 45000) : getRandomInt(1000, 1500);
                            numberOfFailedRequests = numberOfFailedRequests > 3 ? 0 : numberOfFailedRequests;

                            setTimeout(() => next(), cached ? 0 : delay);
                        }
                    }
                );
            },
            1
        );

        function inventoryPriceQueueWorker(item, ignoreErrors, callback) {
            let failed = 0;
            const itemName = item.name || item.description.name;

            // Only get the market orders here, the history is not important to visualize the current prices.
            market.getOrderBook(
                item,
                true,
                (err, orderbook, cachedListings) => {
                    if (err) {
                        logConsole(`Failed to get order book for ${itemName}`);

                        if (err != ERROR_SUCCESS) {
                            failed += 1;
                        }
                    }

                    if (failed > 0 && !ignoreErrors) {
                        return callback(false, cachedListings);
                    }

                    const sellPrice = calculateSellPriceBeforeFees(null, orderbook, false, 0, 65535);

                    const itemPrice = sellPrice == 65535
                        ? '∞'
                        : formatPrice(market.getPriceIncludingFees(sellPrice));

                    const elementName = `${currentPage == PAGE_TRADEOFFER ? '#item' : '#'}${item.appid}_${item.contextid}_${item.id}`;
                    const element = $(elementName);

                    $('.inventory_item_price', element).remove();
                    element.append(`<span class="inventory_item_price price_${sellPrice == 65535 ? 0 : market.getPriceIncludingFees(sellPrice)}">${itemPrice}</span>`);

                    return callback(true, cachedListings);
                }
            );
        }
    }
    //#endregion

    //#region Tradeoffers
    if (currentPage == PAGE_TRADEOFFER) {
        // Gets the trade offer's inventory items from the active inventory.
        function getTradeOfferInventoryItems() {
            const arr = [];
            const activeInventory = getActiveInventory();

            // We don't have an active inventory yet.
            if (!activeInventory) {
                return arr;
            }

            for (const child in activeInventory.rgChildInventories) {
                for (const key in activeInventory.rgChildInventories[child].rgInventory) {
                    const value = activeInventory.rgChildInventories[child].rgInventory[key];
                    if (typeof value === 'object') {
                        // Merges the description in the normal object, this is done to keep the layout consistent with the market page, which is also flattened.
                        Object.assign(value, value.description);
                        // Includes the id of the inventory item.
                        value['id'] = key;
                        value['assetid'] = key;
                        arr.push(value);
                    }
                }
            }

            // Some inventories (e.g. BattleBlock Theater) do not have child inventories, they have just one.
            for (const key in activeInventory.rgInventory) {
                const value = activeInventory.rgInventory[key];
                if (typeof value === 'object') {
                    // Merges the description in the normal object, this is done to keep the layout consistent with the market page, which is also flattened.
                    Object.assign(value, value.description);
                    // Includes the id of the inventory item.
                    value['id'] = key;
                    value['assetid'] = key;
                    arr.push(value);
                }
            }

            return arr;
        }

        function sumTradeOfferAssets(assets, user) {
            const total = {};
            let totalPrice = 0;
            for (let i = 0; i < assets.length; i++) {
                const rgItem = user.findAsset(assets[i].appid, assets[i].contextid, assets[i].assetid);

                let text = '';
                if (rgItem != null) {
                    if (rgItem.element) {
                        const inventoryPriceElements = $('.inventory_item_price', rgItem.element);
                        if (inventoryPriceElements.length) {
                            const firstPriceElement = inventoryPriceElements[0];
                            const classes = $(firstPriceElement).attr('class').split(' ');
                            for (const c in classes) {
                                if (classes[c].toString().includes('price_')) {
                                    const price = parseInt(classes[c].toString().replace('price_', ''));
                                    totalPrice += price;
                                }
                            }

                        }
                    }

                    if (rgItem.original_amount != null && rgItem.amount != null) {
                        const originalAmount = parseInt(rgItem.original_amount);
                        const currentAmount = parseInt(rgItem.amount);
                        const usedAmount = originalAmount - currentAmount;
                        text += `${usedAmount.toString()}x `;
                    }

                    text += rgItem.name;

                    if (rgItem.type != null && rgItem.type.length > 0) {
                        text += ` (${rgItem.type})`;
                    }
                } else {
                    text = t('Unknown Item');
                }

                if (text in total) {
                    total[text] = total[text] + 1;
                } else {
                    total[text] = 1;
                }
            }

            const sortable = [];
            for (const item in total) {
                sortable.push([
                    item,
                    total[item]
                ]);
            }

            sortable.sort((a, b) => {
                return a[1] - b[1];
            }).reverse();

            let totalText = `<strong>${t('Number of unique items: {p0}, worth {p1}', { p0: sortable.length, p1: formatPrice(totalPrice) })}<br/><br/></strong>`;
            let totalNumOfItems = 0;
            for (let i = 0; i < sortable.length; i++) {
                totalText += `${sortable[i][1]}x ${$('<span>').text(sortable[i][0]).html()}<br/>`;
                totalNumOfItems += sortable[i][1];
            }
            totalText += `<br/><strong>${t('Total items: {p0}', { p0: totalNumOfItems })}</strong><br/>`;

            return totalText;
        }
    }


    let lastTradeOfferSum = 0;

    function hasLoadedAllTradeOfferItems() {
        for (let i = 0; i < unsafeWindow.g_rgCurrentTradeStatus.them.assets.length; i++) {
            const asset = unsafeWindow.UserThem.findAsset(unsafeWindow.g_rgCurrentTradeStatus.them.assets[i].appid, unsafeWindow.g_rgCurrentTradeStatus.them.assets[i].contextid, unsafeWindow.g_rgCurrentTradeStatus.them.assets[i].assetid);
            if (asset == null) {
                return false;
            }
        }
        for (let i = 0; i < unsafeWindow.g_rgCurrentTradeStatus.me.assets.length; i++) {
            const asset = unsafeWindow.UserYou.findAsset(unsafeWindow.g_rgCurrentTradeStatus.me.assets[i].appid, unsafeWindow.g_rgCurrentTradeStatus.me.assets[i].contextid, unsafeWindow.g_rgCurrentTradeStatus.me.assets[i].assetid);
            if (asset == null) {
                return false;
            }
        }
        return true;

    }

    function initializeTradeOfferUI() {
        if (getSettingWithDefault(SETTING_TRADEOFFER_PRICE_LABELS) == 1) {
            const updateInventoryPrices = function () {
                setInventoryPrices(getTradeOfferInventoryItems());
            };

            const updateInventoryPricesInTrade = function () {
                const items = [];
                for (let i = 0; i < unsafeWindow.g_rgCurrentTradeStatus.them.assets.length; i++) {
                    const asset = unsafeWindow.UserThem.findAsset(unsafeWindow.g_rgCurrentTradeStatus.them.assets[i].appid, unsafeWindow.g_rgCurrentTradeStatus.them.assets[i].contextid, unsafeWindow.g_rgCurrentTradeStatus.them.assets[i].assetid);
                    items.push(asset);
                }
                for (let i = 0; i < unsafeWindow.g_rgCurrentTradeStatus.me.assets.length; i++) {
                    const asset = unsafeWindow.UserYou.findAsset(unsafeWindow.g_rgCurrentTradeStatus.me.assets[i].appid, unsafeWindow.g_rgCurrentTradeStatus.me.assets[i].contextid, unsafeWindow.g_rgCurrentTradeStatus.me.assets[i].assetid);
                    items.push(asset);
                }
                setInventoryPrices(items);
            };

            $('.trade_right > div > div > div > .trade_item_box').observe('childlist subtree', () => {
                if (!hasLoadedAllTradeOfferItems()) {
                    return;
                }

                const currentTradeOfferSum = unsafeWindow.g_rgCurrentTradeStatus.me.assets.length + unsafeWindow.g_rgCurrentTradeStatus.them.assets.length;
                if (lastTradeOfferSum != currentTradeOfferSum) {
                    updateInventoryPricesInTrade();
                }

                lastTradeOfferSum = currentTradeOfferSum;

                $('#trade_offer_your_sum').remove();
                $('#trade_offer_their_sum').remove();

                const your_sum = sumTradeOfferAssets(unsafeWindow.g_rgCurrentTradeStatus.me.assets, unsafeWindow.UserYou);
                const their_sum = sumTradeOfferAssets(unsafeWindow.g_rgCurrentTradeStatus.them.assets, unsafeWindow.UserThem);

                $('div.offerheader:nth-child(1) > div:nth-child(3)').append(`<div class="trade_offer_sum" id="trade_offer_your_sum">${your_sum}</div>`);
                $('div.offerheader:nth-child(3) > div:nth-child(3)').append(`<div class="trade_offer_sum" id="trade_offer_their_sum">${their_sum}</div>`);
            });


            // Load after the inventory is loaded.
            updateInventoryPrices();

            $('#pagecontrol_cur').observe(
                'childlist',
                () => {
                    updateInventoryPrices();
                }
            );
        }

        const appendSelectPageButton = () => {
            $('#inventory_displaycontrols').append(`<div class="trade_offer_buttons">
              <a class="item_market_action_button item_market_action_button_green select_all">
                  <span class="item_market_action_button_contents" style="text-transform:none">${t('Select all from page')}</span>
              </a>
          </div>`);

            $('.select_all').on('click', '*', () => {
                $('.inventory_ctn:visible > .inventory_page:visible > .itemHolder:visible').delayedEach(250, (i, it) => {
                    const item = it.rgItem;
                    if (item.is_stackable) {
                        return;
                    }

                    if (!item.tradable) {
                        return;
                    }

                    unsafeWindow.MoveItemToTrade(it);
                });
            });
        }

        // On counter offers, we need to wait until 'Change offer' is pressed
        if (location.pathname !== '/tradeoffer/new/' && location.pathname !== '/tradeoffer/new') {
            $('.modify_trade_offer').one('click', '*', () => {
                appendSelectPageButton();
            });
        } else {
            appendSelectPageButton();
        }
    }
    //#endregion

    //#region Settings
    function placeSettingsEntry(entry, requireInstall = false) {
        const actions = document.getElementById('global_action_menu');
        const install = [...document.querySelectorAll('#global_header a[href], #global_action_menu a[href], header a[href], [role=banner] a[href]')].find(link => {
            // Store navigation also has an About link. It must never receive the
            // settings entry, even though it shares the install button's URL.
            if (link.closest('nav, ul, menu, dialog, [role=navigation], [role=menu], [hidden], [aria-hidden=true]')) {
                return false;
            }
            try {
                const url = new URL(link.href, location.origin);
                return url.hostname === 'store.steampowered.com' && /^\/about\/?$/.test(url.pathname);
            } catch {
                return false;
            }
        });
        if (requireInstall && !install) {
            return false;
        }
        if (install && entry.classList.contains('see-settings-entry')) {
            const font = getComputedStyle(install);
            for (const property of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'fontVariant', 'letterSpacing']) {
                if (font[property] && entry.style[property] !== font[property]) {
                    entry.style[property] = font[property];
                }
            }
        }
        let target = install;
        if (actions && (!install || actions.contains(install))) {
            while (target && target.parentElement !== actions) {
                target = target.parentElement;
            }
            target ||= actions.firstElementChild;
            if (target === entry) {
                return true;
            }
            if (entry.parentElement !== actions || target && entry.nextElementSibling !== target) {
                actions.insertBefore(entry, target);
            }
            return true;
        }
        if (target) {
            // Keep the entry outside Steam's install-button wrapper/background.
            if (target.parentElement.tagName === 'DIV' && target.parentElement.childElementCount === 1) {
                target = target.parentElement;
            }
            if (entry.nextElementSibling !== target) {
                target.before(entry);
            }
            return true;
        }
        return false;
    }

    function injectSettingsStyles() {
        injectCss(`
            #see_settings { background:#26566c; margin-right:10px; height:24px; line-height:24px; display:inline-block; padding:0 6px; }
            #see_settings_modal select, #see_settings_modal input[type=number] { background-color:black; color:white; border:transparent; padding:4px 8px; }
            #see_settings_modal input[type=number] { width:100px; }
            #see_settings_modal input[type=checkbox] { width:16px; height:16px; vertical-align:middle; accent-color:#000; }
            .see-button-settings { margin-top:20px; }
            .see-button-settings label { display:block; margin:6px 0; }

            .see-settings-entry { display:inline-block; flex-shrink:0; white-space:nowrap; font:inherit; vertical-align:middle; }
            .see-settings-entry button { appearance:none; background:none; border:0; border-radius:0; padding:0; margin:0; height:24px; font:inherit; letter-spacing:inherit; line-height:24px; color:#ebebeb; cursor:pointer; }
            .see-settings-entry button:hover:not(:disabled) { color:#fff; }
            .see-settings-entry button:disabled { opacity:.5; cursor:default; }
            .see-settings-entry button:focus-visible { outline:2px solid #66c0f4; outline-offset:2px; }

            /* Steam inventory's native newmodal appearance, scoped to our SSR fallback. */
            dialog.see-settings-dialog { position:fixed; inset:0; margin:auto; padding:0; border:0; border-radius:0; width:max-content; min-width:min(500px, calc(100vw - 32px)); max-width:min(900px, calc(100vw - 32px)); max-height:calc(100vh - 48px); background:radial-gradient(circle at top left, rgba(74,81,92,.4) 0%, rgba(75,81,92,0) 60%), #25282e; box-shadow:0 0 10px #000; color:#acb2b8; font-family:"Motiva Sans",Arial,sans-serif; font-weight:400; }
            dialog.see-settings-dialog[open] { display:flex; flex-direction:column; }
            .see-settings-dialog::backdrop { background:rgba(0,0,0,.8); }
            .see-settings-dialog .modal_top_bar { height:1px; flex-shrink:0; background:linear-gradient(to right, #00ccff, #3366ff); }
            .see-settings-dialog .newmodal_header_border { flex-shrink:0; }
            .see-settings-dialog .newmodal_header { position:relative; text-align:left; font-size:22px; font-weight:700; color:#fff; }
            .see-settings-dialog .title_text { display:block; padding:24px 24px 0; }
            .see-settings-dialog .newmodal_close { position:absolute; top:9px; right:9px; width:16px; height:16px; margin:0; padding:0; border:0; background:none; color:#fff; font:20px/16px Arial,sans-serif; cursor:pointer; opacity:.7; }
            .see-settings-dialog .newmodal_close:hover { opacity:1; }
            .see-settings-dialog .newmodal_content_border { display:flex; min-height:0; padding:0 1px 1px; }
            .see-settings-dialog .newmodal_content { box-sizing:border-box; width:100%; padding:24px; overflow:auto; overflow-wrap:break-word; font-size:16px; line-height:21px; }
            .see-settings-dialog .newmodal_content p { font-size:16px; line-height:19px; color:#acb2b8; }
            .see-settings-dialog .newmodal_buttons { text-align:right; }
            .see-settings-dialog .newmodal_buttons button { appearance:none; display:inline-block; padding:1px; border:0; border-radius:2px; margin:12px 0 0 12px; background:transparent; font:inherit; cursor:pointer; }
            .see-settings-dialog .newmodal_buttons button > span { display:block; border-radius:2px; padding:0 15px; font-size:15px; line-height:30px; }
            .see-settings-dialog .btn_green_steamui { color:#d2efa9; text-shadow:1px 1px 0 rgba(0,0,0,.3); }
            .see-settings-dialog .btn_green_steamui > span { background:linear-gradient(to right, #75b022 5%, #588a1b 95%); }
            .see-settings-dialog .btn_green_steamui:hover > span { background:linear-gradient(to right, #8ed629 5%, #6aa621 95%); }
            .see-settings-dialog .btn_grey_steamui { color:#dfe3e6; }
            .see-settings-dialog .btn_grey_steamui > span { background:#32363f; box-shadow:2px 2px 5px rgba(0,0,0,.2); }
            .see-settings-dialog .btn_grey_steamui:hover > span { background:#464d58; box-shadow:2px 2px 15px rgba(0,0,0,.5); }
            .see-settings-dialog .newmodal_buttons button:hover { color:#fff; }
            .see-settings-dialog button:focus-visible { outline:2px solid #66c0f4; outline-offset:2px; }
        `);
    }

    function createSettingsForm() {
        const template = document.createElement('template');
        template.innerHTML = `<div id="see_settings_modal">
            <div>
                ${t('Calculate prices as the:')}&nbsp;
                <select id="${SETTING_PRICE_ALGORITHM}">
                    <option value="1"${getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 1 ? 'selected="selected"' : ''}>${t('Maximum of the average history and lowest sell listing')}</option>
                    <option value="2" ${getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 2 ? 'selected="selected"' : ''}>${t('Lowest sell listing')}</option>
                    <option value="3" ${getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 3 ? 'selected="selected"' : ''}>${t('Highest current buy order or lowest sell listing')}</option>
                    <option value="4" ${getSettingWithDefault(SETTING_PRICE_ALGORITHM) == 4 ? 'selected="selected"' : ''}>${t('Average history only')}</option>
                </select>
            </div>
            <div style="margin-top:6px;">
                ${t('Hours to use for the average history calculated price:')}&nbsp;
                <input type="number" min="0" step="2" id="${SETTING_PRICE_HISTORY_HOURS}">
            </div>
            <div style="margin-top:6px;">
                ${t('The value to add to the calculated price (minimum and maximum are respected):')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_PRICE_OFFSET}">
            </div>
            <div style="margin-top:6px">
                ${t('Use the second lowest sell listing when the lowest sell listing has a low quantity:')}&nbsp;
                <input type="checkbox" id="${SETTING_PRICE_IGNORE_LOWEST_Q}" ${getSettingWithDefault(SETTING_PRICE_IGNORE_LOWEST_Q) == 1 ? 'checked' : ''}>
            </div>
            <div style="margin-top:6px;">
                ${t('Don\'t list market listings with prices of and below:')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_PRICE_MIN_LIST_PRICE}">
            </div>
            <div style="margin-top:24px">
                ${t('Show sell-listing price colors:')}&nbsp;
                <input type="checkbox" id="${SETTING_MARKET_PRICE_COLORS}" ${getSettingWithDefault(SETTING_MARKET_PRICE_COLORS) == 1 ? 'checked' : ''}>
            </div>
            <div style="margin-top:6px">
                ${t('Show price labels in inventory:')}&nbsp;
                <input type="checkbox" id="${SETTING_INVENTORY_PRICE_LABELS}" ${getSettingWithDefault(SETTING_INVENTORY_PRICE_LABELS) == 1 ? 'checked' : ''}>
            </div>
            <div style="margin-top:6px">
                ${t('Show price labels in trade offers:')}&nbsp;
                <input type="checkbox" id="${SETTING_TRADEOFFER_PRICE_LABELS}" ${getSettingWithDefault(SETTING_TRADEOFFER_PRICE_LABELS) == 1 ? 'checked' : ''}>
            </div>
            <div style="margin-top:6px">
                ${t('Show quick sell info and buttons:')}&nbsp;
                <input type="checkbox" id="${SETTING_QUICK_SELL_BUTTONS}" ${getSettingWithDefault(SETTING_QUICK_SELL_BUTTONS) == 1 ? 'checked' : ''}>
            </div>
            <div style="margin-top:24px;">
                ${t('Minimum:')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_MIN_NORMAL_PRICE}">
                &nbsp;${t('and maximum:')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_MAX_NORMAL_PRICE}">
                &nbsp;${t('price for normal cards')}
            </div>
            <div style="margin-top:6px;">
                ${t('Minimum:')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_MIN_FOIL_PRICE}">
                &nbsp;${t('and maximum:')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_MAX_FOIL_PRICE}">
                &nbsp;${t('price for foil cards')}
            </div>
            <div style="margin-top:6px;">
                ${t('Minimum:')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_MIN_MISC_PRICE}">
                &nbsp;${t('and maximum:')}&nbsp;
                <input type="number" step="0.01" id="${SETTING_MAX_MISC_PRICE}">
                &nbsp;${t('price for other items')}
            </div>
        </div>`;
        const form = template.content.firstElementChild;

        const visibility = document.createElement('fieldset');
        visibility.className = 'see-button-settings';
        const legend = document.createElement('legend');
        legend.textContent = t('Inventory action buttons');
        const help = document.createElement('p');
        help.textContent = t('Bulk sell is always available when items are selected.');
        visibility.append(legend, help);
        for (const setting of inventoryButtonSettings) {
            const label = document.createElement('label');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = setting.key;
            checkbox.checked = getSettingWithDefault(setting.key) == 1;
            label.append(checkbox, document.createTextNode(` ${setting.label}`));
            visibility.append(label);
        }
        form.append(visibility);
        for (const field of form.querySelectorAll('input[type=number]')) {
            field.required = true;
            if (field.id !== SETTING_PRICE_OFFSET) {
                field.min = '0';
            }
            field.value = getSettingWithDefault(field.id);
        }
        return form;
    }

    function saveSettingsForm(form) {
        for (const field of form.querySelectorAll('input, select')) {
            if (field.id in settingDefaults) {
                setSetting(field.id, field.type === 'checkbox' ? Number(field.checked) : field.value);
            }
        }
    }

    function openSettings() {
        const form = createSettingsForm();
        unsafeWindow.ShowConfirmDialog('Steam-Economy-Enhancer-Upgraded', $(form)).done(() => {
            saveSettingsForm(form);
            applyInventoryButtonSettings();
            window.location.reload();
        });
    }
    //#endregion

    //#region UI
    injectCss(`
        .ui-selected { outline: 2px dashed #FFFFFF; }
        #logger { color: #767676; font-size: 12px;margin-top:16px; max-height: 200px; overflow-y: auto; }
        .trade_offer_sum { color: #767676; font-size: 12px; margin-top:8px; user-select: text; }
        .trade_offer_buttons { margin-top: 12px; }
        .market_commodity_orders_table { font-size:12px; font-family: "Motiva Sans", Sans-serif; font-weight: 300; }
        .market_commodity_orders_table th { padding-left: 10px; }
        #listings_group { display: flex; justify-content: space-between; margin-bottom: 8px; }
        #listings_sell { text-align: right; color: #589328; font-weight:600; }
        #listings_buy { text-align: right; color: #589328; font-weight:600; }
        .quick_sell { margin-right: 4px; }

        .spinner {margin:10px auto;width:50px;height:40px;text-align:center;font-size:10px;}
        .spinner > div {background-color:#ccc;height:100%;width:6px;display:inline-block;animation:sk-stretchdelay 1.2s infinite ease-in-out}
        .spinner .rect2 {animation-delay:-1.1s}
        .spinner .rect3 {animation-delay:-1s}
        .spinner .rect4 {animation-delay:-.9s}
        .spinner .rect5 {animation-delay:-.8s}
        @keyframes sk-stretchdelay {
            0%,40%,100% {transform:scaleY(0.4);}
            20% {transform:scaleY(1.0);}
        }

        .inventory_item_price { top: 0px;position: absolute;right: 0;background: #3571a5;padding: 2px;color: white; font-size:11px; border: 1px solid #666666;}

        .see_inventory_buttons {display:flex;flex-wrap:wrap;gap:10px;align-items:start;}
        [data-see-inventory-hidden] { display:none !important; }
        .sell_manual { border:0; padding:0; font:inherit; text-align:center; cursor:pointer; }
        .sell_manual:disabled { opacity:.45; cursor:default; }
        .see_inventory_buttons > .see_inventory_buttons, .see_inventory_buttons > #inventory_items_spinner {flex-basis: 100%;}

    `);

    $(document).ready(() => {
        // Make sure the user is logged in, there's not much we can do otherwise.
        if (!isLoggedIn) {
            return;
        }

        if (currentPage == PAGE_INVENTORY) {
            initializeInventoryUI();
        }

        if (currentPage == PAGE_TRADEOFFER) {
            initializeTradeOfferUI();
        }
    });

    function injectCss(css) {
        const head = document.getElementsByTagName('head')[0];
        if (!head) {
            return;
        }
        const style = document.createElement('style');
        style.type = 'text/css';
        style.innerHTML = css;
        head.appendChild(style);
    }

    function renderSpinner(text) {
        const { container, spinnerid } = getSpinnerContext();
        if (container == null || spinnerid == null) {
            return;
        }

        text = (text || '').trim();
        removeSpinner();

        container.append(`
            <div id="${spinnerid}">
                <div class="spinner">
                    <div class="rect1"></div>
                    <div class="rect2"></div>
                    <div class="rect3"></div>
                    <div class="rect4"></div>
                    <div class="rect5"></div>
                </div>
                ${text ? `<div style="text-align:center">${text}</div>` : ''}
            </div>`);
    }

    function removeSpinner() {
        const { container, spinnerid } = getSpinnerContext();
        if (container == null || spinnerid == null) {
            return;
        }

        $(`#${spinnerid}`, container).remove();
    }

    function getSpinnerContext() {
        let container = null;
        let spinnerid = null;

        switch (currentPage) {
            case PAGE_INVENTORY:
                container = $('#inventory_sell_buttons');
                spinnerid = 'inventory_items_spinner';
                break;
            default:
                break;
        }

        container = container && container.length > 0 ? container : null;
        return { container, spinnerid };
    }

    $.fn.delayedEach = function (timeout, callback, continuous) {
        const $els = this;
        const iterator = function (index) {
            if (index >= $els.length) {
                if (!continuous) {
                    return;
                }
                index = 0;
            }

            const cur = $els[index];
            callback.call(cur, index, cur);

            setTimeout(() => {
                iterator(++index);
            }, timeout);
        };

        iterator(0);
    };
    //#endregion
}(jQuery, async));
