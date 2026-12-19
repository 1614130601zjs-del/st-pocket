(() => {
    'use strict';

    const APP = 'STPocket';
    if (window[APP]?.initialized) return;

    const state = {
        initialized: true,
        overlay: null,
        activePage: 'home',
        inlineRoots: new WeakSet(),
    };

    const bus = (() => {
        const listeners = new Map();
        return {
            on(type, callback) {
                if (!listeners.has(type)) listeners.set(type, new Set());
                listeners.get(type).add(callback);
                return () => listeners.get(type)?.delete(callback);
            },
            emit(type, payload) {
                listeners.get(type)?.forEach(callback => callback(payload));
            },
        };
    })();

    const storage = {
        get(key, fallback = null) {
            try {
                const value = localStorage.getItem('st-pocket:' + key);
                return value === null ? fallback : JSON.parse(value);
            } catch {
                return fallback;
            }
        },
        set(key, value) {
            try { localStorage.setItem('st-pocket:' + key, JSON.stringify(value)); }
            catch (error) { console.warn('[ST Pocket] Storage write failed', error); }
        },
    };

    function phoneMarkup(compact = false) {
        return `
            <section class="stp-phone ${compact ? 'stp-phone--inline' : ''}" aria-label="小手机">
                <div class="stp-island"></div>
                <header class="stp-status"><span>9:41</span><span>▮ ▮ ▰</span></header>
                <div class="stp-screen">
                    <div class="stp-topbar">
                        <div><div class="stp-eyebrow">YOUR POCKET</div><h2>手机</h2></div>
                        <button class="stp-icon-button" data-stp-action="close" aria-label="关闭">×</button>
                    </div>
                    <div class="stp-date" data-stp-date></div>
                    <div class="stp-widget">
                        <span class="stp-widget-label">今日</span>
                        <strong>把故事装进口袋。</strong>
                        <small>你的独立手机空间已经准备好了</small>
                    </div>
                    <div class="stp-section-title">应用</div>
                    <div class="stp-app-grid">
                        <button class="stp-app" data-stp-app="messages"><span class="stp-app-icon stp-app-icon--messages">✉</span><span>消息</span></button>
                        <button class="stp-app" data-stp-app="contacts"><span class="stp-app-icon stp-app-icon--contacts">♙</span><span>联系人</span></button>
                        <button class="stp-app" data-stp-app="gallery"><span class="stp-app-icon stp-app-icon--gallery">▧</span><span>相册</span></button>
                        <button class="stp-app" data-stp-app="settings"><span class="stp-app-icon stp-app-icon--settings">⚙</span><span>设置</span></button>
                    </div>
                    <div class="stp-page" hidden></div>
                    <footer class="stp-dock"><span>●</span><span>●</span><span>●</span><span>●</span></footer>
                </div>
                <div class="stp-home-indicator"></div>
            </section>`;
    }

    function mount(target, compact = false) {
        if (!target || state.inlineRoots.has(target)) return;
        state.inlineRoots.add(target);
        target.innerHTML = phoneMarkup(compact);
        target.classList.add('stp-mount');
        bindPhone(target);
        updateDate(target);
    }

    function updateDate(root) {
        const node = root.querySelector('[data-stp-date]');
        if (!node) return;
        node.textContent = new Intl.DateTimeFormat(undefined, {
            weekday: 'long', month: 'long', day: 'numeric',
        }).format(new Date());
    }

    function showPage(root, name) {
        const page = root.querySelector('.stp-page');
        const grid = root.querySelector('.stp-app-grid');
        const widget = root.querySelector('.stp-widget');
        const section = root.querySelector('.stp-section-title');
        if (!page || !grid) return;
        const labels = {
            messages: ['消息', '聊天记录将在这里汇集。'],
            contacts: ['联系人', '你的联系人列表将在这里展示。'],
            gallery: ['相册', '手机中的图片与附件将在这里展示。'],
            settings: ['设置', '皮肤、显示与数据管理入口。'],
        };
        const item = labels[name];
        if (!item) return;
        grid.hidden = true;
        widget.hidden = true;
        section.hidden = true;
        page.hidden = false;
        page.innerHTML = `<button class="stp-back" data-stp-action="back">‹ 返回</button><h3>${item[0]}</h3><p>${item[1]}</p>`;
        state.activePage = name;
        bus.emit('page:change', { page: name });
    }

    function bindPhone(root) {
        root.addEventListener('click', event => {
            const app = event.target.closest('[data-stp-app]');
            if (app) return showPage(root, app.dataset.stpApp);
            const action = event.target.closest('[data-stp-action]')?.dataset.stpAction;
            if (action === 'close') root.dispatchEvent(new CustomEvent('stp:close', { bubbles: true }));
            if (action === 'back') {
                root.querySelector('.stp-page').hidden = true;
                root.querySelector('.stp-app-grid').hidden = false;
                root.querySelector('.stp-widget').hidden = false;
                root.querySelector('.stp-section-title').hidden = false;
                state.activePage = 'home';
            }
        });
    }

    function openStandalone() {
        if (state.overlay?.isConnected) {
            state.overlay.classList.add('stp-overlay--open');
            return;
        }
        const overlay = document.createElement('div');
        overlay.className = 'stp-overlay stp-overlay--open';
        overlay.innerHTML = '<div class="stp-overlay-backdrop" data-stp-dismiss></div><div class="stp-overlay-content"></div>';
        document.body.appendChild(overlay);
        state.overlay = overlay;
        mount(overlay.querySelector('.stp-overlay-content'));
        overlay.addEventListener('click', event => {
            if (event.target.matches('[data-stp-dismiss]')) closeStandalone();
        });
        overlay.addEventListener('stp:close', closeStandalone);
        document.addEventListener('keydown', onEscape);
        bus.emit('phone:open', { mode: 'standalone' });
    }

    function closeStandalone() {
        state.overlay?.remove();
        state.overlay = null;
        document.removeEventListener('keydown', onEscape);
        bus.emit('phone:close', { mode: 'standalone' });
    }

    function onEscape(event) {
        if (event.key === 'Escape') closeStandalone();
    }

    function installLauncher() {
        if (document.querySelector('.stp-launcher')) return;
        const button = document.createElement('button');
        button.className = 'stp-launcher';
        button.type = 'button';
        button.title = '打开小手机';
        button.setAttribute('aria-label', '打开小手机');
        button.textContent = '▣';
        button.addEventListener('click', openStandalone);
        document.body.appendChild(button);
    }

    function installQuickReplyShortcut() {
        const api = window.quickReplyApi;
        if (!api) return false;

        const setName = '小手机';
        const label = '打开小手机';
        let set = api.getSetByName(setName);

        const prepare = async () => {
            if (!set) set = await api.createSet(setName);
            let quickReply = api.getQrByLabel(setName, label);
            if (!quickReply) {
                quickReply = api.createQuickReply(setName, label, {
                    icon: 'fa-solid fa-mobile-screen-button',
                    showLabel: true,
                    title: '打开独立小手机窗口',
                    message: '',
                });
            }
            quickReply.onExecute = openStandalone;
            quickReply.onUpdate?.();
            if (!api.listGlobalSets().includes(setName)) api.addGlobalSet(setName);
            console.info('[ST Pocket] Quick Reply shortcut registered');
        };

        prepare().catch(error => console.warn('[ST Pocket] Quick Reply registration failed', error));
        return true;
    }

    function waitForQuickReply(attempt = 0) {
        if (installQuickReplyShortcut()) return;
        if (attempt < 30) setTimeout(() => waitForQuickReply(attempt + 1), 1000);
    }

    function scanInline(root = document) {
        const markers = [];
        if (root.matches?.('st-pocket')) markers.push(root);
        root.querySelectorAll?.('st-pocket').forEach(marker => markers.push(marker));
        markers.forEach(marker => {
            if (marker.dataset.stpMounted) return;
            marker.dataset.stpMounted = 'true';
            const host = document.createElement('div');
            host.className = 'stp-inline-host';
            marker.replaceWith(host);
            mount(host, true);
        });
    }

    function installInlineAdapter() {
        scanInline();
        const observer = new MutationObserver(records => {
            for (const record of records) {
                record.addedNodes.forEach(node => {
                    if (node.nodeType === Node.ELEMENT_NODE) scanInline(node);
                });
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    function start() {
        installLauncher();
        installInlineAdapter();
        window[APP] = {
            initialized: true,
            open: openStandalone,
            close: closeStandalone,
            events: bus,
            storage,
            version: '0.1.1',
        };
        waitForQuickReply();
        console.info('[ST Pocket] Base scaffold loaded');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
