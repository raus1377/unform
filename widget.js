(() => {
    'use strict';
    const script = document.currentScript, cfg = script.dataset, api = cfg.unformApi?.replace(/\/$/, '') || (cfg.unformDemo === 'true' && new URLSearchParams(location.search).get('storage') === 'server' ? location.origin : ''), demo = cfg.unformDemo === 'true', key = 'unform-v2:' + location.origin, review = new URLSearchParams(location.search).get('unform') === 'review';
    const page = location.origin + location.pathname.replace(/\/index\.html$/, '/'), privateSelector = 'input,textarea,select,[contenteditable],[data-unform-private],iframe,video,audio', own = '[data-unform-ui]';
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const safeData = (s, type) => typeof s === 'string' && new RegExp('^data:' + type + '/[a-zA-Z0-9.+-]+(?:;[a-zA-Z0-9=.+-]+)*;base64,').test(s) ? s : '';
    const css = document.createElement('style');
    css.textContent = `[data-unform-ui]{font:14px/1.5 system-ui,sans-serif;color:#252923;box-sizing:border-box} .uf-launch,.uf-toast,.uf-tools{position:fixed;z-index:2147483645;right:18px;bottom:18px;background:#252923;color:#fff;border:0;border-radius:24px;padding:12px 18px;cursor:pointer;box-shadow:0 5px 24px #0003}.uf-toast{bottom:76px;max-width:calc(100vw - 36px);cursor:default}.uf-tools{top:14px;bottom:auto;display:flex;flex-wrap:wrap;gap:6px;max-width:calc(100vw - 36px)}.uf-tools button,.uf-dialog button{font:inherit;cursor:pointer;border:1px solid #ccd1c3;border-radius:9px;background:white;color:#252923;padding:8px 12px}.uf-dialog button.uf-primary{background:#d5fa70;border-color:#b5d94d;font-weight:700}.uf-overlay{position:fixed;inset:0;background:#17201388;z-index:2147483647;display:grid;place-items:center;padding:12px}.uf-dialog{background:#fafbf7;border:1px solid #dfe3d7;border-radius:16px;padding:22px;width:min(620px,100%);max-height:92vh;overflow:auto;box-shadow:0 18px 60px #0004}.uf-dialog h2,.uf-dialog h3{margin:0 0 8px;line-height:1.2;color:#252923}.uf-dialog p{margin:8px 0;color:#56604d}.uf-dialog textarea,.uf-dialog input{box-sizing:border-box;width:100%;font:inherit;padding:10px;border:1px solid #cdd3c4;border-radius:8px;background:white;color:#252923}.uf-dialog textarea{min-height:80px;resize:vertical}.uf-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;align-items:center}.uf-dialog canvas,.uf-dialog img{display:block;max-width:100%;height:auto;border:1px solid #d7dacf;border-radius:7px;touch-action:none}.uf-dialog audio{max-width:100%}.uf-dialog article{padding:12px 0;border-top:1px solid #ddd}.uf-dialog small{overflow-wrap:anywhere;color:#62685d}.uf-outline{outline:3px solid #86a923!important;outline-offset:2px!important;cursor:crosshair!important}.uf-pin{position:fixed;z-index:2147483644;border:2px solid #fff;border-radius:50%;background:#b73535;color:white;font:bold 13px system-ui;width:30px;height:30px;cursor:pointer;box-shadow:0 2px 8px #0004}.uf-heat{position:fixed;pointer-events:none;z-index:2147483643;border-radius:12px;background:#e34b26;box-shadow:0 0 24px #e34b26}.uf-dialog button:focus-visible,.uf-launch:focus-visible,.uf-pin:focus-visible{outline:3px solid #719900}.uf-stat{flex:1;min-width:85px;padding:12px;border:1px solid #d7dacf;border-radius:9px;background:white}.uf-stat strong{display:block;font-size:25px}.uf-dialog a{color:#315800;text-decoration:underline}`;
    document.head.append(css);
    function ui(tag, cls, txt) { const el = document.createElement(tag); el.dataset.unformUi = ''; if (cls)
        el.className = cls; if (txt)
        el.textContent = txt; return el; }
    function button(text, fn, cls = '') { let b = ui('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
    let toastTimer;
    function toast(text) { document.querySelector('.uf-toast')?.remove(); let t = ui('div', 'uf-toast', text); t.setAttribute('role', 'status'); document.body.append(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 4200); }
    function privateEl(el) { return !(el instanceof Element) || !!el.closest(privateSelector) || !!el.closest(own); }
    function selector(el) {
        if (privateEl(el))
            throw Error('This element is private');
        const parts = [];
        for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
            let stable = '';
            for (const attr of ['data-uf-target', 'data-testid', 'id', 'data-unform-label']) {
                const value = n.getAttribute(attr);
                if (!value)
                    continue;
                const candidate = attr === 'id' ? '#' + CSS.escape(value) : `[${attr}="${CSS.escape(value)}"]`;
                if (document.querySelectorAll(candidate).length === 1) {
                    stable = candidate;
                    break;
                }
            }
            if (stable) {
                parts.unshift(stable);
                break;
            }
            let tag = CSS.escape(n.localName);
            if (n.parentElement) {
                const peers = [...n.parentElement.children].filter(x => x.localName === n.localName);
                if (peers.length > 1)
                    tag += `:nth-of-type(${peers.indexOf(n) + 1})`;
            }
            parts.unshift(tag);
        }
        return parts.join(' > ');
    }
    function label(el) { return el.getAttribute('data-unform-label') || el.getAttribute('data-uf-target') || el.getAttribute('aria-label') || el.localName + (el.id ? ' #' + el.id : ''); }
    function target(el) { return { selector: selector(el), element: label(el), page }; }
    // IndexedDB transactions preserve attachments without localStorage's small quota.
    let dbPromise;
    function database() {
        if (!dbPromise)
            dbPromise = new Promise((resolve, reject) => {
                const r = indexedDB.open('unform-v3', 1);
                r.onupgradeneeded = () => r.result.createObjectStore('feedback', { keyPath: 'id' });
                r.onsuccess = () => resolve(r.result);
                r.onerror = () => reject(r.error);
                r.onblocked = () => reject(Error('Close other Unform tabs and retry'));
            });
        return dbPromise;
    }
    async function transaction(mode, work) {
        const db = await database();
        return new Promise((resolve, reject) => {
            const tx = db.transaction('feedback', mode);
            let result;
            tx.oncomplete = () => resolve(result?.result);
            tx.onabort = () => reject(tx.error || Error('Storage transaction aborted'));
            tx.onerror = () => reject(tx.error);
            try {
                result = work(tx.objectStore('feedback'));
            }
            catch (e) {
                tx.abort();
                reject(e);
            }
        });
    }
    let migration;
    async function migrate() {
        if (!migration)
            migration = (async () => {
                let raw;
                try {
                    raw = localStorage.getItem(key);
                }
                catch {
                    return;
                }
                if (!raw)
                    return;
                const rows = JSON.parse(raw);
                await transaction('readwrite', store => { for (const row of rows) {
                    const r = store.get(row.id);
                    r.onsuccess = () => { if (!r.result)
                        store.put(row); };
                } });
                try {
                    localStorage.removeItem(key);
                }
                catch { }
            })();
        return migration;
    }
    const updates = typeof BroadcastChannel === 'function' ? new BroadcastChannel('unform-v3') : null;
    async function req(path, opts = {}) { const r = await fetch(api + path, { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } }); if (!r.ok)
        throw Error('Server error ' + r.status); return r.json(); }
    async function list() { if (api)
        return (await req('/api/feedback')).items; await migrate(); return (await transaction('readonly', s => s.getAll())).sort((a, b) => b.created_at.localeCompare(a.created_at)); }
    async function save(item) { item = { ...item, id: crypto.randomUUID?.() || Date.now() + '-' + Math.random(), created_at: new Date().toISOString(), status: 'open' }; if (api)
        await req('/api/feedback', { method: 'POST', body: JSON.stringify(item) });
    else {
        await migrate();
        await transaction('readwrite', s => s.add(item));
        updates?.postMessage('changed');
    } return item; }
    async function setStatus(item, status) { if (api)
        await req('/api/feedback/' + encodeURIComponent(item.id), { method: 'PATCH', body: JSON.stringify({ status }) });
    else {
        await migrate();
        await transaction('readwrite', s => { const r = s.get(item.id); r.onsuccess = () => { if (r.result)
            s.put({ ...r.result, status }); }; });
        updates?.postMessage('changed');
    } }
    let active = null, hovered = null, armed = false, recording = null, stream = null;
    function close() { if (recording && recording.state !== 'inactive')
        recording.stop(); stream?.getTracks().forEach(t => t.stop()); recording = null; stream = null; active?.remove(); active = null; }
    function modal(title) { close(); const o = ui('div', 'uf-overlay'), d = ui('section', 'uf-dialog'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', title); const head = ui('div', 'uf-row'); head.style.justifyContent = 'space-between'; head.append(ui('h2', '', title), button('Close', close)); d.append(head); o.append(d); document.body.append(o); active = o; o.addEventListener('click', e => { if (e.target === o)
        close(); }); head.querySelector('button').focus(); return d; }
    function disarm() { armed = false; hovered?.classList.remove('uf-outline'); hovered = null; document.removeEventListener('pointerover', over, true); document.removeEventListener('click', pick, true); }
    function over(e) { if (!armed)
        return; hovered?.classList.remove('uf-outline'); hovered = null; if (!privateEl(e.target)) {
        hovered = e.target;
        hovered.classList.add('uf-outline');
    } }
    function pick(e) { if (!armed)
        return; if (e.target.closest(own))
        return; e.preventDefault(); e.stopImmediatePropagation(); if (privateEl(e.target)) {
        toast('Choose a non-sensitive element.');
        return;
    } const el = e.target; disarm(); compose(el, 'point'); }
    function point() { close(); disarm(); armed = true; document.addEventListener('pointerover', over, true); document.addEventListener('click', pick, true); toast('Click a non-sensitive element. Press Esc to cancel.'); }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') {
        disarm();
        close();
    } if (e.key === 'Tab' && active) {
        let a = [...active.querySelectorAll('button:not([disabled]),input,textarea,a[href],audio[controls]')];
        if (!a.length)
            return;
        if (e.shiftKey && document.activeElement === a[0]) {
            e.preventDefault();
            a.at(-1).focus();
        }
        else if (!e.shiftKey && document.activeElement === a.at(-1)) {
            e.preventDefault();
            a[0].focus();
        }
    } });
    let captureLoader;
    async function capture(el) { if (!window.html2canvas) {
        captureLoader ??= new Promise((resolve, reject) => { let s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'; s.onload = resolve; s.onerror = () => reject(Error('Screenshot library unavailable')); document.head.append(s); });
        await captureLoader;
    } const b = el.getBoundingClientRect(), pad = 110, x = Math.max(0, b.left + scrollX - pad), y = Math.max(0, b.top + scrollY - pad), w = Math.min(document.documentElement.scrollWidth - x, Math.max(240, Math.min(900, b.width + 2 * pad))), h = Math.min(document.documentElement.scrollHeight - y, Math.max(160, Math.min(650, b.height + 2 * pad))); return window.html2canvas(document.body, { x, y, width: w, height: h, scale: 1, backgroundColor: '#fff', logging: false, useCORS: true, allowTaint: false, ignoreElements: n => !!n.closest?.(own), onclone: doc => { doc.querySelectorAll(privateSelector).forEach(n => { n.style.setProperty('visibility', 'hidden', 'important'); }); doc.querySelectorAll('.uf-outline').forEach(n => n.classList.remove('uf-outline')); } }); }
    async function compose(el, mode = 'point', prompt = '') {
        if (privateEl(el))
            return;
        const context = target(el);
        const d = modal(mode === 'rage' ? 'Was this interaction frustrating?' : mode === 'peak' ? 'How did that go?' : 'Point at a problem');
        d.append(ui('p', '', prompt || context.element), ui('small', '', context.selector));
        let msg = ui('textarea');
        msg.placeholder = 'Tell us what happened or what should change…';
        msg.setAttribute('aria-label', 'Feedback');
        d.append(msg);
        const quick = ui('div', 'uf-row');
        for (const t of ['Confusing', 'Not working', 'Too slow', 'Looks good'])
            quick.append(button(t, () => { msg.value += (msg.value ? ' — ' : '') + t; }));
        d.append(quick);
        let screenshot = '', voice = '', canvas = null, base = null, draw = false, ready = false;
        const media = ui('div', '');
        const note = ui('p', '', 'Screenshot is optional. Sensitive fields and marked private regions are excluded. Review before submitting.');
        const controls = ui('div', 'uf-row');
        const shot = button('Capture & draw', async () => { shot.disabled = true; note.textContent = 'Capturing page area…'; try {
            canvas = await capture(el);
            if (!d.isConnected)
                return;
            canvas.dataset.unformUi = '';
            canvas.setAttribute('aria-label', 'Draw on the captured page area');
            base = canvas.toDataURL('image/png');
            screenshot = base;
            media.replaceChildren(canvas);
            const ctx = canvas.getContext('2d');
            let prev;
            const position = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
            canvas.onpointerdown = e => { draw = true; prev = position(e); canvas.setPointerCapture(e.pointerId); };
            canvas.onpointermove = e => { if (!draw)
                return; const next = position(e); ctx.strokeStyle = '#da2424'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...prev); ctx.lineTo(...next); ctx.stroke(); prev = next; };
            canvas.onpointerup = canvas.onpointercancel = () => { draw = false; screenshot = canvas.toDataURL('image/png'); };
            const reset = button('Undo all marks', () => { let im = new Image(); im.onload = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(im, 0, 0); screenshot = base; }; im.src = base; });
            media.append(reset, button('Remove screenshot', () => { screenshot = ''; canvas = null; media.replaceChildren(); shot.disabled = false; note.textContent = 'Screenshot removed.'; }));
            note.textContent = 'Draw on the screenshot with your mouse or finger. Inspect it before sending.';
        }
        catch (e) {
            note.textContent = 'Screenshot unavailable: ' + e.message + '. Text and voice still work.';
            shot.disabled = false;
        } });
        controls.append(shot);
        let audioBox = ui('div', '');
        const rec = button('Record voice', async () => { if (recording?.state === 'recording') {
            recording.stop();
            rec.textContent = 'Processing…';
            rec.disabled = true;
            return;
        } try {
            if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
                throw Error('Voice needs HTTPS or localhost and browser permission');
            const st = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (!d.isConnected) {
                st.getTracks().forEach(t => t.stop());
                return;
            }
            stream = st;
            const r = new MediaRecorder(st);
            recording = r;
            let chunks = [];
            r.ondataavailable = e => { if (e.data.size)
                chunks.push(e.data); };
            r.onstop = () => { st.getTracks().forEach(t => t.stop()); clearTimeout(limit); if (!d.isConnected)
                return; const blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' }); const reader = new FileReader(); reader.onload = () => { voice = reader.result; const a = ui('audio'); a.controls = true; a.src = voice; audioBox.replaceChildren(a, button('Remove voice', () => { voice = ''; audioBox.replaceChildren(); })); rec.textContent = 'Record again'; rec.disabled = false; }; reader.onerror = () => { rec.disabled = false; rec.textContent = 'Record voice'; note.textContent = 'Could not read audio'; }; reader.readAsDataURL(blob); };
            r.start();
            rec.textContent = 'Stop recording';
            const limit = setTimeout(() => { if (r.state === 'recording')
                r.stop(); }, 30000);
        }
        catch (e) {
            note.textContent = e.message;
        } });
        controls.append(rec);
        d.append(controls, note, media, audioBox);
        const consent = ui('label');
        const checkbox = ui('input');
        checkbox.type = 'checkbox';
        checkbox.style.width = 'auto';
        consent.append(checkbox, document.createTextNode(' I reviewed the content and agree to submit it.'));
        d.append(consent);
        const send = button('Submit feedback', async () => { if (recording?.state === 'recording' || rec.disabled) {
            note.textContent = 'Finish recording first.';
            return;
        } if (!checkbox.checked) {
            note.textContent = 'Please confirm before submitting.';
            return;
        } if (!msg.value.trim() && !screenshot && !voice) {
            note.textContent = 'Add text, a screenshot or a voice note.';
            return;
        } send.disabled = true; try {
            await save({ ...context, mode, message: msg.value.trim(), screenshot, voice });
            close();
            toast('Feedback saved.');
            if (review)
                renderPins();
        }
        catch (e) {
            note.textContent = 'Could not save: ' + e.message + ' (browser storage may be full).';
            send.disabled = false;
        } }, 'uf-primary');
        const actions = ui('div', 'uf-row');
        actions.append(send);
        d.append(actions);
    }
    function issue(item, repo) { if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
        toast('Enter owner/repository first.');
        return;
    } const body = `## Feedback\n${item.message || '(Media-only feedback)'}\n\nPage: ${item.page}\nSelector: ${item.selector}\nMode: ${item.mode}\nFeedback ID: ${item.id}\n\n${item.screenshot ? 'Screenshot available in Unform; download and attach it here.\n' : ''}${item.voice ? 'Voice note available in Unform.' : ''}`; const u = new URL('https://github.com/' + repo + '/issues/new'); u.searchParams.set('title', 'Feedback: ' + item.element); u.searchParams.set('body', body); window.open(u.href, '_blank', 'noopener,noreferrer'); }
    function download(data, name) { let a = document.createElement('a'); a.href = data; a.download = name; a.click(); }
    let heat = false, tools = null, pinNodes = [];
    function clearPins() { pinNodes.forEach(n => n.remove()); pinNodes = []; }
    function groups(rows) { const m = new Map(); for (const x of rows) {
        const k = x.page + '\n' + x.selector;
        if (!m.has(k))
            m.set(k, []);
        m.get(k).push(x);
    } return [...m.values()]; }
    function exportCSV(rows) {
        const headers = ['id', 'created_at', 'status', 'mode', 'page', 'selector', 'element', 'message', 'has_screenshot', 'has_voice'];
        const cell = value => { let t = String(value ?? ''); if (/^[\s]*[=+@-]/.test(t) || /^[\t\r\n]/.test(t))
            t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
        const csv = [headers.join(','), ...rows.map(x => headers.map(k => cell(k === 'has_screenshot' ? !!x.screenshot : k === 'has_voice' ? !!x.voice : x[k])).join(','))].join('\r\n');
        const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
        download(url, 'unform-feedback.csv');
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    function metrics(d, rows) {
        const open = rows.filter(x => x.status === 'open');
        const grid = ui('div', 'uf-row');
        for (const [label, count] of [['Total', rows.length], ['Open', open.length], ['Fixed', rows.filter(x => x.status === 'fixed').length]]) {
            const card = ui('div', 'uf-stat');
            card.append(ui('small', '', label), ui('strong', '', String(count)));
            grid.append(card);
        }
        d.append(grid, ui('h3', '', 'Top 3 elements by open feedback'));
        const top = groups(open).sort((a, b) => b.length - a.length).slice(0, 3);
        for (const g of top)
            d.append(ui('p', '', `${g[0].element} — ${g.length} open · ${g[0].page}`));
        if (!top.length)
            d.append(ui('p', '', 'No open feedback.'));
        d.append(button('Export CSV', () => exportCSV(rows)));
    }
    function showItems(rows, title = 'Feedback dashboard') { const d = modal(title); metrics(d, rows); let repo = ui('input'); repo.placeholder = 'GitHub owner/repository'; repo.value = cfg.unformRepo || ''; repo.setAttribute('aria-label', 'GitHub repository'); d.append(repo); for (const group of groups(rows)) {
        d.append(ui('h3', '', `${group[0].element} · ${group.length} feedback`));
        for (const item of group) {
            const a = ui('article');
            a.append(ui('small', '', `${item.status.toUpperCase()} · ${item.mode} · ${new Date(item.created_at).toLocaleString()}`), ui('p', '', item.message || 'Media feedback'), ui('small', '', item.page + ' · ' + item.selector));
            const s = safeData(item.screenshot, 'image'), v = safeData(item.voice, 'audio');
            if (s) {
                const im = ui('img');
                im.src = s;
                im.alt = 'Submitted screenshot';
                a.append(im, button('Download screenshot', () => download(s, 'unform-' + item.id + '.png')));
            }
            if (v) {
                const au = ui('audio');
                au.controls = true;
                au.src = v;
                a.append(au);
            }
            const row = ui('div', 'uf-row');
            row.append(button('Create GitHub issue draft', () => issue(item, repo.value.trim())), button(item.status === 'open' ? 'Mark fixed' : 'Reopen', async () => { try {
                await setStatus(item, item.status === 'open' ? 'fixed' : 'open');
                await dashboard();
                if (review)
                    await renderPins();
            }
            catch (e) {
                toast(e.message);
            } }));
            a.append(row);
            d.append(a);
        }
    } if (!rows.length)
        d.append(ui('p', '', 'No feedback yet. Submit feedback from the page first.')); }
    async function dashboard() { try {
        showItems(await list());
    }
    catch (e) {
        toast('Cannot load feedback: ' + e.message);
    } }
    let renderVersion = 0;
    async function renderPins() { const version = ++renderVersion; try {
        const rows = (await list()).filter(x => x.page === page && x.status === 'open');
        if (version !== renderVersion)
            return;
        clearPins();
        for (const group of groups(rows)) {
            let el;
            try {
                el = document.querySelector(group[0].selector);
            }
            catch { }
            if (!el || privateEl(el))
                continue;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight)
                continue;
            if (heat) {
                const h = ui('div', 'uf-heat');
                Object.assign(h.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', opacity: Math.min(.48, .09 + group.length * .07) });
                document.body.append(h);
                pinNodes.push(h);
            }
            const p = button(String(group.length), () => showItems(group, group[0].element), 'uf-pin');
            p.setAttribute('aria-label', `${group.length} open feedback items on ${group[0].element}`);
            Object.assign(p.style, { left: Math.max(0, Math.min(innerWidth - 32, r.right - 15)) + 'px', top: Math.max(0, r.top - 15) + 'px' });
            document.body.append(p);
            pinNodes.push(p);
        }
    }
    catch (e) {
        toast('Review unavailable: ' + e.message);
    } }
    function celebrate(prompt, el) { if (!review && el && !armed && !active)
        compose(el, 'peak', prompt); }
    const clickHistory = new WeakMap();
    if (cfg.unformDetect === 'true' && !review)
        document.addEventListener('click', e => { if (armed || active || privateEl(e.target))
            return; const el = e.target.closest('button,a,[role=button]') || e.target; if (privateEl(el))
            return; const now = Date.now(), times = (clickHistory.get(el) || []).filter(t => now - t < 1600); times.push(now); clickHistory.set(el, times); if (times.length === 3) {
            clickHistory.delete(el);
            compose(el, 'rage', 'Several rapid clicks detected. Was something wrong? Nothing is sent automatically.');
        } }, true);
    window.Unform = { point, open: point, dashboard, celebrate };
    const launch = button('✳ Give feedback', point, 'uf-launch');
    document.body.append(launch);
    if (review) {
        tools = ui('div', 'uf-tools');
        tools.append(button('Open feedback', dashboard), button('Toggle heatmap', () => { heat = !heat; renderPins(); }), button('Refresh pins', renderPins), button('Exit review', () => { let u = new URL(location.href); u.searchParams.delete('unform'); location.href = u.href; }));
        document.body.append(tools);
        renderPins();
        let pending;
        const reposition = () => { clearTimeout(pending); pending = setTimeout(renderPins, 100); };
        window.addEventListener('scroll', reposition, true);
        window.addEventListener('resize', reposition);
        window.addEventListener('storage', reposition);
        if (updates)
            updates.onmessage = reposition;
    }
})();
