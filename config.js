/* TRAX configuration page.
 *
 * Controls are generated from FIELDS so their ranges live in exactly one place
 * on the client; config-store.js clamps to the same ranges server-side, which is
 * the authoritative check.
 *
 * Saving POSTs the whole config and the server broadcasts `configChanged`. The
 * preview iframe is an ordinary overlay client, so it picks that up like OBS
 * would — there is no separate preview code path to drift out of sync.
 */

(function () {
    'use strict';

    const FIELDS = [
        // group, key, label, type, options
        ['layout', 'position', 'Position', 'select', {
            options: ['top-left', 'top-center', 'top-right', 'middle-left', 'middle-center',
                'middle-right', 'bottom-left', 'bottom-center', 'bottom-right']
        }],
        ['layout', 'offsetX', 'X offset', 'range', { min: 0, max: 600, step: 1, unit: 'px' }],
        ['layout', 'offsetY', 'Y offset', 'range', { min: 0, max: 600, step: 1, unit: 'px' }],
        ['layout', 'scale', 'Scale', 'range', { min: 0.25, max: 3, step: 0.05, unit: '×' }],
        ['layout', 'maxWidth', 'Maximum width', 'range', { min: 260, max: 1200, step: 10, unit: 'px' }],

        ['timing', 'holdSeconds', 'Show for', 'range', { min: 1, max: 30, step: 0.5, unit: 's', hint: 'How long the full card stays up after a track change.' }],
        ['timing', 'alwaysVisible', 'Show always', 'check', { hint: 'Keep the full card or mini strip on screen.' }],
        ['timing', 'compactMode', 'Collapse to mini strip', 'check', { hint: 'After the hold, shrink to a compact strip and stay. Expands again on the next track.' }],
        ['timing', 'collapseDirection', 'Collapse direction', 'select', { options: ['down', 'up'], hint: '"down" keeps the full card’s bottom edge fixed. "up" keeps its top edge fixed.' }],
        ['timing', 'miniSeconds', 'Then collapse after', 'range', { min: 0, max: 60, step: 0.5, unit: 's', hint: 'Only with the mini strip. 0 = stay in mini. Otherwise it collapses on to "When hiding" after this long.' }],
        ['timing', 'exitStyle', 'When hiding', 'select', {
            options: ['retract', 'logo'],
            hint: '"retract" wipes away to nothing. "logo" slides the panel left and leaves a badge behind.'
        }],
        ['timing', 'badgeMark', 'Badge rests on', 'select', { options: ['eq', 'speaker', 'note'], hint: 'The "logo" exit cycles bars -> note -> speaker, then settles on this.' }],
        ['timing', 'badgeDropY', 'Badge drops by', 'range', { min: 0, max: 200, step: 5, unit: 'px', hint: 'Once collapsed, the whole badge slides down by this much to tuck into the corner.' }],
        ['timing', 'badgeDropDelay', 'Badge drops after', 'range', { min: 0, max: 20, step: 0.5, unit: 's', hint: 'How long the badge sits in place before sliding down.' }],
        ['timing', 'badgeTitle', 'Show title on the badge', 'check', { hint: 'Keeps a truncated track title under the collapsed logo.' }],
        ['timing', 'logoUrl', 'Badge image', 'text', { hint: 'Optional. Relative filename next to the overlay, e.g. "assets/logo.png". Overrides the mark.' }],
        ['timing', 'animSpeed', 'Animation speed', 'range', { min: 0.4, max: 3, step: 0.05, unit: '×', hint: 'At 1× the card opens in about a second.' }],
        ['timing', 'showWhenPaused', 'Stay visible when paused', 'check'],
        ['timing', 'retriggerOnResume', 'Replay on resume', 'check'],
        ['timing', 'minPauseSeconds', 'Minimum pause before replay', 'range', { min: 0, max: 300, step: 5, unit: 's' }],

        ['content', 'showArt', 'Album art', 'check'],
        ['content', 'showArtist', 'Artist', 'check'],
        ['content', 'showAlbum', 'Album', 'check'],
        ['content', 'showSource', 'Source app', 'check'],
        ['content', 'showProgress', 'Progress bar', 'check'],
        ['content', 'showTime', 'Elapsed / total time', 'check'],
        ['content', 'textCase', 'Text case', 'select', { options: ['none', 'upper', 'lower', 'title'] }],
        ['content', 'marquee', 'Scroll long titles', 'check', { hint: 'When off, long titles are truncated instead.' }],
        ['content', 'titleMaxLength', 'Truncate title at', 'range', { min: 10, max: 120, step: 1, unit: ' chars' }],

        ['look', 'accent', 'Accent colour', 'color'],
        ['look', 'accent2', 'Secondary accent', 'color'],
        ['look', 'artAccent', 'Derive accents from artwork', 'check', { hint: 'Overrides the colours above while art is available.' }],
        ['look', 'opaqueBackground', 'Keep background opaque', 'check', { hint: 'Keep the music card solid. Uncheck to use Panel opacity.' }],
        ['look', 'panelOpacity', 'Panel opacity', 'range', { min: 0.1, max: 1, step: 0.02, hint: 'Used when Keep background opaque is unchecked.' }],
        ['look', 'scanlines', 'Scanline intensity', 'range', { min: 0, max: 1, step: 0.02 }],
        ['look', 'noise', 'CRT noise intensity', 'range', { min: 0, max: 0.5, step: 0.01 }],
        ['look', 'shake', 'UI shake strength', 'range', { min: 0, max: 3, step: 0.1, unit: '×' }],
        ['look', 'fontFamily', 'Font family', 'text', { hint: 'CSS font stack. Bahnschrift Condensed ships with Windows 10/11.' }],

        ['session', 'preferredApp', 'Pin to app', 'text', { hint: 'Substring match, e.g. "Spotify". Blank = follow whatever is playing.' }],
        ['session', 'ignoredApps', 'Ignore apps', 'text', { hint: 'Comma separated, e.g. "chrome, msedge".', list: true }],

        ['audio', 'audioReactive', 'Bars react to OBS audio', 'check', { hint: 'Drives the equalizer from obs-websocket levels. Enable the WebSocket Server in OBS under Tools.' }],
        ['audio', 'obsPort', 'obs-websocket port', 'text', { hint: 'Default 4455.' }],
        ['audio', 'obsPassword', 'obs-websocket password', 'text', { hint: 'Leave blank if authentication is disabled in OBS.' }],
        ['audio', 'obsSource', 'Meter this source', 'text', { hint: 'Exact OBS input name, e.g. "Desktop Audio". Blank = loudest of all inputs.' }],

        ['advanced', 'debug', 'Debug readout on overlay', 'check'],
        ['advanced', 'bind', 'Open to the LAN', 'bind', { hint: 'Off = 127.0.0.1 only (recommended).' }]
    ];

    let config = null;
    let revision = 0;
    let saveTimer = null;
    const inputs = {};

    const $ = (sel) => document.querySelector(sel);
    const toast = $('#toast');
    const statusEl = $('#status');
    const npEl = $('#np');

    // ---------------------------------------------------------------- controls
    function buildRow(group, key, label, type, opts) {
        opts = opts || {};
        const host = document.querySelector(`.rows[data-group="${group}"]`);
        if (!host) return;

        const row = document.createElement('div');
        row.className = 'row';

        const lab = document.createElement('label');
        lab.setAttribute('for', 'f-' + key);
        lab.textContent = label;
        if (opts.hint) {
            const hint = document.createElement('span');
            hint.className = 'hint';
            hint.textContent = opts.hint;
            lab.appendChild(hint);
        }
        row.appendChild(lab);

        const ctl = document.createElement('div');
        ctl.className = 'ctl';
        let input;
        let readout = null;

        if (type === 'select') {
            input = document.createElement('select');
            opts.options.forEach((o) => {
                const opt = document.createElement('option');
                opt.value = o;
                opt.textContent = o === 'eq' ? 'Equalizer' : o[0].toUpperCase() + o.slice(1).replace('-', ' ');
                input.appendChild(opt);
            });
        } else if (type === 'range') {
            input = document.createElement('input');
            input.type = 'range';
            input.min = opts.min; input.max = opts.max; input.step = opts.step;
            readout = document.createElement('span');
            readout.className = 'val';
        } else if (type === 'check' || type === 'bind') {
            input = document.createElement('input');
            input.type = 'checkbox';
        } else if (type === 'color') {
            input = document.createElement('input');
            input.type = 'color';
        } else {
            input = document.createElement('input');
            input.type = key === 'obsPassword' ? 'password' : 'text';
        }

        input.id = 'f-' + key;
        ctl.appendChild(input);
        if (readout) ctl.appendChild(readout);
        row.appendChild(ctl);
        host.appendChild(row);

        inputs[key] = { input, readout, type, opts };

        const evt = (type === 'text') ? 'input' : (type === 'range' ? 'input' : 'change');
        input.addEventListener(evt, () => {
            if (!config) return;
            collect(key);
            revision++;
            if (readout) readout.textContent = fmt(key);
            // Ranges and text fire per keystroke/drag; debounce the write.
            scheduleSave(type === 'range' || type === 'text' ? 220 : 0);
        });
    }

    function fmt(key) {
        const f = inputs[key];
        const v = config[key];
        const unit = f.opts.unit || '';
        const step = parseFloat(f.opts.step);
        const decimals = step < 1 ? (String(step).split('.')[1] || '').length : 0;
        return (typeof v === 'number' ? v.toFixed(decimals) : v) + (unit === 'px' ? ' px' : unit);
    }

    /** Read one control into `config`. */
    function collect(key) {
        const f = inputs[key];
        const el = f.input;
        if (f.type === 'check') config[key] = el.checked;
        else if (f.type === 'bind') config[key] = el.checked ? '0.0.0.0' : '127.0.0.1';
        else if (f.type === 'range') config[key] = parseFloat(el.value);
        else if (f.opts.list) config[key] = el.value.split(',').map((s) => s.trim()).filter(Boolean);
        else config[key] = el.value;
    }

    /** Write `config` into all controls. */
    function fill() {
        Object.keys(inputs).forEach((key) => {
            const f = inputs[key];
            const v = config[key];
            if (f.type === 'check') f.input.checked = !!v;
            else if (f.type === 'bind') f.input.checked = v === '0.0.0.0';
            else if (f.opts.list) f.input.value = (v || []).join(', ');
            else f.input.value = v;
            if (f.readout) f.readout.textContent = fmt(key);
        });
    }

    // -------------------------------------------------------------------- save
    function scheduleSave(delay) {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(save, delay);
    }

    let saving = false;
    async function save() {
        if (saving) return;
        saving = true;
        const sent = revision;
        try {
            const saved = await post('/api/config', config);
            if (sent === revision) {
                config = saved;
                fill();
                showToast('Saved');
            }
        } catch (e) {
            showToast('Save failed: ' + e.message);
        } finally {
            // An edit made during this request must win over its response.
            if (sent !== revision) scheduleSave(220);
            saving = false;
        }
    }

    let toastTimer = null;
    function showToast(text) {
        toast.textContent = text;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 1400);
    }

    // ----------------------------------------------------------------- preview
    function fitPreview() {
        const scene = $('#scene');
        const frame = $('#frame');
        const scale = scene.clientWidth / 1920;
        frame.style.transform = 'scale(' + scale + ')';
    }
    window.addEventListener('resize', fitPreview);

    // ------------------------------------------------------------------- tests
    const TESTS = {
        track: () => ({
            title: 'Riders On The Storm', artist: 'Snoop Dogg vs The Doors',
            album: 'Need For Speed', sourceApp: 'Spotify', durationSeconds: 244
        }),
        noart: () => ({
            title: 'Get Low', artist: 'Lil Jon & The East Side Boyz',
            album: '', sourceApp: 'Chrome', durationSeconds: 218, artworkUrl: ''
        }),
        long: () => ({
            title: 'This Is An Extremely Long Track Title Intended To Exercise Truncation And The Scrolling Marquee Behaviour',
            artist: 'An Artist With A Similarly Excessive And Unreasonable Name',
            album: 'A Very Long Album Name As Well', sourceApp: 'MusicBee', durationSeconds: 300
        }),
        unicode: () => ({
            title: '極彩色のクロスロード', artist: '中田ヤスタカ feat. きゃりーぱみゅぱみゅ',
            album: 'ナカタ・コレクション', sourceApp: 'Media Player', durationSeconds: 197
        })
    };

    async function post(path, body) {
        const response = await fetch(path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body || {})
        });
        const result = await response.json();
        if (!response.ok || result.error) throw new Error(result.error || response.statusText);
        return result;
    }

    async function command(btn) {
        if (btn.dataset.test) {
            if (btn.dataset.test === 'sample') {
                const sample = TESTS[$('#sample').value]();
                if (sample.artworkUrl !== '') {
                    // Reuse the scene as a square cover so artwork and accent
                    // tests work offline and exercise the real artwork cache.
                    const image = new Image();
                    image.src = 'sunset.svg';
                    await image.decode();
                    const canvas = document.createElement('canvas');
                    canvas.width = canvas.height = 240;
                    canvas.getContext('2d').drawImage(image, 306, 0, 540, 540, 0, 0, 240, 240);
                    const art = await post('/api/artwork', { data: canvas.toDataURL() });
                    sample.artworkUrl = art.url;
                }
                await post('/api/test', sample);
                showToast('Test track sent');
            } else {
                const current = await fetch('/api/now-playing').then((r) => r.json());
                if (!current.title || current.playbackStatus === 'stopped') return showToast('Send a test track first');
                const timestamp = new Date().toISOString();
                if (btn.dataset.test === 'playpause') {
                    const pause = current.playbackStatus === 'playing';
                    await post('/api/send', {
                        type: 'playbackChanged', positionSeconds: current.positionSeconds,
                        playbackStatus: pause ? 'paused' : 'playing',
                        resumedAfterPauseSeconds: pause ? 0 : 999, timestamp
                    });
                    showToast(pause ? 'Paused' : 'Playing');
                } else {
                    if (!current.durationSeconds) return showToast('Track duration unavailable');
                    await post('/api/send', { type: 'timeline', positionSeconds: current.durationSeconds / 2, timestamp });
                    showToast('Jumped to 50%');
                }
            }
            refreshStatus();
        }

        if (btn.dataset.cmd) {
            await post('/api/command', { command: btn.dataset.cmd });
            showToast('Command sent');
        }
        if (btn.dataset.act === 'copy') {
            await navigator.clipboard.writeText($('#overlay-url').textContent);
            showToast('Source URL copied');
        }

        if (btn.dataset.act === 'reload') {
            $('#frame').src = 'overlay?t=' + Date.now();
            showToast('Preview reloaded');
        }
        if (btn.dataset.act === 'scene') {
            btn.setAttribute('aria-pressed', $('#scene').classList.toggle('plain'));
        }
    }

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (btn) command(btn).catch((err) => showToast(err.message));
    });

    // ------------------------------------------------------------------ status
    function refreshStatus() {
        fetch('/api/health').then((r) => r.json()).then((h) => {
            statusEl.innerHTML = '<b>● Online</b> &nbsp; · &nbsp; '
                + (h.poller ? 'Media connected' : 'Waiting for media') + ' &nbsp; · &nbsp; ' + h.clients + ' client'
                + (h.clients === 1 ? '' : 's');
        }).catch(() => {
            statusEl.innerHTML = '<b class="bad">● Offline</b>';
        });

        fetch('/api/now-playing').then((r) => r.json()).then((s) => {
            if (!s.title || s.playbackStatus === 'stopped') {
                npEl.textContent = 'Play music or send a test track to see the overlay.';
                return;
            }
            const title = document.createElement('strong');
            title.textContent = [s.title, s.artist].filter(Boolean).join(' — ');
            const time = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
            const progress = s.durationSeconds ? time(s.positionSeconds) + ' / ' + time(s.durationSeconds) : '';
            npEl.replaceChildren(title, [s.album, s.sourceApp, s.playbackStatus, progress].filter(Boolean).join(' · '));
        }).catch(() => { npEl.textContent = '—'; });

        fetch('/api/sessions').then((r) => r.json()).then((d) => {
            const note = $('#session-note');
            if (!d.sessions || !d.sessions.length) {
                note.textContent = 'No media sessions detected. Start playing something, then reload.';
                return;
            }
            note.textContent = 'Detected: ' + d.sessions.map((s) => `${s.app} (${s.status})`).join(', ')
                + (d.following ? ' · following: ' + d.following : '');
        }).catch(() => { });
    }

    // -------------------------------------------------------------------- init
    FIELDS.forEach((f) => buildRow(f[0], f[1], f[2], f[3], f[4]));
    $('#overlay-url').textContent = location.origin + '/overlay';

    fetch('/api/config')
        .then((r) => r.json())
        .then((c) => {
            config = c;
            fill();
            fitPreview();
        })
        .catch(() => showToast('Could not load config'));

    refreshStatus();
    setInterval(refreshStatus, 3000);
    // The iframe lays out after its own load; refit then too.
    $('#frame').addEventListener('load', fitPreview);
})();
