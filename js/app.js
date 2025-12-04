/* App behaviors for PeerSupportSite
   - Mood selector (persists to localStorage)
   - Show wellbeing tips (JS-generated)
   - Lightweight accessibility and simple animations
*/
(function () {
    const moodOptions = document.getElementById('moodOptions');
    const moodMessage = document.getElementById('moodMessage');
    const showTipsBtn = document.getElementById('showTips');
    const tipsList = document.getElementById('tipsList');
    const themeToggle = document.getElementById('themeToggle');
    const navToggle = document.getElementById('navToggle');
    const siteNav = document.querySelector('.site-nav');
    const journalInput = document.getElementById('journalInput');
    const saveEntry = document.getElementById('saveEntry');
    const moodHistory = document.getElementById('moodHistory');
    const clearHistory = document.getElementById('clearHistory');
    const breathBtn = document.getElementById('breathBtn');
    const breathModal = document.getElementById('breathModal');
    const breathText = document.getElementById('breathText');
    const breathCounter = document.getElementById('breathCounter');
    const stopBreath = document.getElementById('stopBreath');
    const exportBtn = document.getElementById('exportData');
    const importInput = document.getElementById('importData');

    const TIPS = [
        'Take a 5-minute breathing break: inhale slowly for 4, exhale for 6.',
        'Try the 5-4-3-2-1 grounding exercise: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.',
        'Break tasks into smaller steps and celebrate each small win.',
        'Reach out to a friend or study buddy — sharing can make things feel lighter.',
        'If feelings feel overwhelming, consider contacting campus counselling or a trusted person.'
    ];

    const MOOD_RESPONSES = {
        calm: 'Nice — it sounds like you are feeling steady. Maintain small, positive routines.',
        sad: 'I hear you. It can help to name one small thing that feels manageable right now.',
        anxious: 'When anxiety rises, try a grounding exercise or slow breaths for a minute.',
        stressed: 'Stress can build up. Short breaks and micro-rests can reduce pressure.',
        neutral: 'Thanks for checking in. Small self-care steps can shift your day.'
    };

    /* Toast / temporary messages + undo support */
    const toastContainer = document.getElementById('toastContainer');
    function showToast(message, opts = {}) {
        if (!toastContainer) {
            // fallback
            try { alert(message); } catch (e) { console.log(message); }
            return;
        }
        const ttl = opts.ttl || 7000;
        const toast = document.createElement('div'); toast.className = 'toast';
        const msg = document.createElement('div'); msg.className = 'msg'; msg.textContent = message;
        toast.appendChild(msg);
        if (opts.actionLabel && typeof opts.action === 'function') {
            const btn = document.createElement('button'); btn.className = 'undo'; btn.textContent = opts.actionLabel;
            btn.addEventListener('click', () => { try { opts.action(); } catch (e) { /* ignore */ } finally { toast.remove(); } });
            toast.appendChild(btn);
        }
        const close = document.createElement('button'); close.className = 'close'; close.innerHTML = '✕';
        close.addEventListener('click', () => toast.remove());
        toast.appendChild(close);
        toastContainer.appendChild(toast);
        if (ttl > 0) setTimeout(() => { try { toast.remove(); } catch (e) { } }, ttl);
        return toast;
    }

    function saveMood(mood) {
        try { localStorage.setItem('peersupport:mood', mood); }
        catch (e) { }
    }
    function loadMood() {
        try { return localStorage.getItem('peersupport:mood'); }
        catch (e) { return null }
    }

    function setSelected(button) {
        // clear previous
        Array.from(moodOptions.querySelectorAll('.mood')).forEach(b => {
            b.classList.remove('selected');
            b.setAttribute('aria-pressed', 'false');
        });
        if (button) {
            button.classList.add('selected');
            button.setAttribute('aria-pressed', 'true');
        }
    }

    function renderMoodMessage(mood) {
        const text = MOOD_RESPONSES[mood] || '';
        moodMessage.textContent = text;
    }

    // attach events to mood buttons
    if (moodOptions) {
        moodOptions.addEventListener('click', (e) => {
            const btn = e.target.closest('.mood');
            if (!btn) return;
            const mood = btn.dataset.mood;
            setSelected(btn);
            renderMoodMessage(mood);
            saveMood(mood);
        });

        // keyboard support
        moodOptions.addEventListener('keydown', (e) => {
            const focused = document.activeElement;
            if (!focused.classList || !focused.classList.contains('mood')) return;
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault(); const next = focused.nextElementSibling || moodOptions.firstElementChild; next.focus();
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault(); const prev = focused.previousElementSibling || moodOptions.lastElementChild; prev.focus();
            } else if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault(); focused.click();
            }
        });

        // restore mood
        const prev = loadMood();
        if (prev) {
            const btn = moodOptions.querySelector(`.mood[data-mood="${prev}"]`);
            if (btn) setSelected(btn), renderMoodMessage(prev);
        }
    }

    // Tips toggling and random tip generation (show one random tip)
    if (showTipsBtn && tipsList) {
        showTipsBtn.addEventListener('click', () => {
            const showing = !tipsList.hidden;
            if (showing) {
                tipsList.hidden = true;
                showTipsBtn.textContent = 'View Wellbeing Tips';
            } else {
                // choose a random tip
                const idx = Math.floor(Math.random() * TIPS.length);
                const tip = TIPS[idx];
                tipsList.innerHTML = '';
                const li = document.createElement('li');
                li.textContent = tip;
                tipsList.appendChild(li);
                tipsList.hidden = false;
                showTipsBtn.textContent = 'Hide Tip';
                // smooth reveal and move into view
                tipsList.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
        // keyboard: Enter/Space on button already handled by browser
    }

    // Mobile nav toggle
    if (navToggle && siteNav) {
        navToggle.addEventListener('click', () => {
            const open = siteNav.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(open));
        });
        // close menu when a nav link is clicked
        siteNav.addEventListener('click', (e) => { if (e.target.tagName === 'A') { siteNav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); } });
        // close on escape
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { siteNav.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); } });
    }

    /* Theme (dark) */
    function saveTheme(t) {
        try { localStorage.setItem('peersupport:theme', t); } catch (e) { }
    }
    function loadTheme() { try { return localStorage.getItem('peersupport:theme'); } catch (e) { return null } }
    function applyTheme(t) {
        const on = t === 'dark';
        document.documentElement.classList.toggle('dark', on);
        if (themeToggle) themeToggle.setAttribute('aria-pressed', String(on));
    }
    if (themeToggle) {
        const saved = loadTheme();
        applyTheme(saved || 'light');
        themeToggle.addEventListener('click', () => {
            const isDark = document.documentElement.classList.toggle('dark');
            saveTheme(isDark ? 'dark' : 'light');
            themeToggle.setAttribute('aria-pressed', String(isDark));
        });
    }

    /* Journal / history */
    function loadJournal() {
        try { const raw = localStorage.getItem('peersupport:journal'); if (!raw) return []; return JSON.parse(raw); } catch (e) { return [] }
    }
    function saveJournal(arr) {
        try { localStorage.setItem('peersupport:journal', JSON.stringify(arr)); } catch (e) { }
    }
    function renderHistory() {
        if (!moodHistory) return;
        const items = loadJournal();
        moodHistory.innerHTML = '';
        items.slice().reverse().forEach(it => {
            const li = document.createElement('li');
            const t = document.createElement('time'); t.textContent = new Date(it.when).toLocaleString();
            li.appendChild(t);
            const p = document.createElement('div'); p.textContent = `${it.mood ? '[' + it.mood + '] ' : ''}${it.note || ''}`;
            li.appendChild(p);
            moodHistory.appendChild(li);
        });
    }
    if (saveEntry) {
        saveEntry.addEventListener('click', () => {
            const note = (journalInput && journalInput.value || '').trim();
            const selected = moodOptions && moodOptions.querySelector('.mood.selected');
            const mood = selected ? selected.dataset.mood : 'unspecified';
            const arr = loadJournal();
            arr.push({ when: new Date().toISOString(), mood, note });
            // keep only recent 60
            if (arr.length > 60) arr.splice(0, arr.length - 60);
            saveJournal(arr);
            renderHistory();
            if (journalInput) journalInput.value = '';
            showToast('Entry saved', { ttl: 3000 });
        });
    }
    // Undoable clear for journal
    let lastClearedJournal = null;
    let lastClearedTimer = null;
    if (clearHistory) {
        clearHistory.addEventListener('click', () => {
            const arr = loadJournal();
            if (!arr || !arr.length) { showToast('No entries to clear', { ttl: 2500 }); return; }
            // backup
            lastClearedJournal = arr.slice();
            saveJournal([]);
            renderHistory();
            // offer undo
            if (lastClearedTimer) { clearTimeout(lastClearedTimer); lastClearedTimer = null; }
            lastClearedTimer = setTimeout(() => { lastClearedJournal = null; lastClearedTimer = null; }, 8000);
            showToast('History cleared', {
                actionLabel: 'Undo', action: () => {
                    if (lastClearedJournal) { saveJournal(lastClearedJournal); renderHistory(); lastClearedJournal = null; if (lastClearedTimer) { clearTimeout(lastClearedTimer); lastClearedTimer = null; } showToast('History restored', { ttl: 3000 }); }
                }, ttl: 8000
            });
        });
    }
    renderHistory();

    /* Testimonials (student stories) and Quotes (micro-blog) */
    const testimonialsList = document.getElementById('testimonialsList');
    const testimonialForm = document.getElementById('testimonialForm');
    const addTestimonialBtn = document.getElementById('addTestimonial');
    const testName = document.getElementById('testName');
    const testText = document.getElementById('testText');

    const quotesListEl = document.getElementById('quotesList');
    const quoteForm = document.getElementById('quoteForm');
    const addQuoteBtn = document.getElementById('addQuote');
    const quoteName = document.getElementById('quoteName');
    const quoteText = document.getElementById('quoteText');

    function loadTestimonials() { try { const raw = localStorage.getItem('peersupport:testimonials'); return raw ? JSON.parse(raw) : []; } catch (e) { return [] } }
    function saveTestimonials(arr) { try { localStorage.setItem('peersupport:testimonials', JSON.stringify(arr)); } catch (e) { } }
    function loadQuotes() { try { const raw = localStorage.getItem('peersupport:quotes'); return raw ? JSON.parse(raw) : []; } catch (e) { return [] } }
    function saveQuotes(arr) { try { localStorage.setItem('peersupport:quotes', JSON.stringify(arr)); } catch (e) { } }

    function createAvatar(name) {
        const initial = (name || '').trim().charAt(0).toUpperCase() || '?';
        const el = document.createElement('div'); el.className = 'avatar'; el.textContent = initial; return el;
    }

    function renderTestimonialItem(item) {
        const li = document.createElement('li'); li.className = 'testimonial';
        const avatar = createAvatar(item.name);
        const body = document.createElement('div'); body.className = 'body';
        const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = `${item.name ? item.name : 'Anonymous'} — ${new Date(item.when).toLocaleDateString()}`;
        const p = document.createElement('div'); p.textContent = item.text;
        body.appendChild(meta); body.appendChild(p);
        li.appendChild(avatar); li.appendChild(body);
        return li;
    }

    function renderQuoteItem(item) {
        const li = document.createElement('li'); li.className = 'quote';
        const avatar = createAvatar(item.name);
        const body = document.createElement('div'); body.className = 'body';
        const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = `${item.name ? item.name : 'Anonymous'} — ${new Date(item.when).toLocaleDateString()}`;
        const p = document.createElement('div'); p.textContent = item.text;
        body.appendChild(meta); body.appendChild(p);
        li.appendChild(avatar); li.appendChild(body);
        return li;
    }

    function renderTestimonials() {
        if (!testimonialsList) return;
        const arr = loadTestimonials(); testimonialsList.innerHTML = '';
        arr.slice().reverse().forEach(it => testimonialsList.appendChild(renderTestimonialItem(it)));
    }
    function renderQuotes() {
        if (!quotesListEl) return;
        const arr = loadQuotes(); quotesListEl.innerHTML = '';
        arr.slice().reverse().forEach(it => quotesListEl.appendChild(renderQuoteItem(it)));
    }

    if (addTestimonialBtn && testimonialForm) {
        testimonialForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = (testName.value || '').trim();
            const text = (testText.value || '').trim();
            if (!text) { showToast('Please enter a short message', { ttl: 2500 }); return; }
            if (text.length > 600) { showToast('Please shorten your testimonial to under 600 characters.', { ttl: 3500 }); return; }
            const arr = loadTestimonials(); arr.push({ when: new Date().toISOString(), name: name || 'Anonymous', text });
            saveTestimonials(arr);
            testText.value = '';
            testName.value = '';
            renderTestimonials();
            showToast('Thank you — story shared', { ttl: 3500 });
        });
    }
    if (addQuoteBtn && quoteForm) {
        quoteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = (quoteName.value || '').trim();
            const text = (quoteText.value || '').trim();
            if (!text) { showToast('Please enter a quote', { ttl: 2500 }); return; }
            if (text.length > 140) { showToast('Quote too long (max 140 characters).', { ttl: 3500 }); return; }
            const arr = loadQuotes(); arr.push({ when: new Date().toISOString(), name: name || 'Anonymous', text });
            saveQuotes(arr);
            quoteText.value = '';
            quoteName.value = '';
            renderQuotes();
            showToast('Quote posted', { ttl: 3000 });
        });
    }

    renderTestimonials(); renderQuotes();

    /* Guided breathing */
    let breathTimer = null;
    let breathPhase = 0;
    const BREATH_STEPS = [{ label: 'Breathe in', seconds: 4 }, { label: 'Breathe out', seconds: 6 }];
    const BREATH_CYCLES = 4;
    function showModal(show) { if (!breathModal) return; breathModal.setAttribute('aria-hidden', String(!show)); }
    function stopBreathingRoutine() { if (breathTimer) { clearTimeout(breathTimer); breathTimer = null; } showModal(false); if (breathCounter) breathCounter.textContent = ''; if (breathText) breathText.textContent = ''; }
    function startBreathing() {
        if (!breathModal) return; showModal(true); breathPhase = 0; let cycle = 0;
        function step() {
            const s = BREATH_STEPS[breathPhase % BREATH_STEPS.length];
            breathText.textContent = s.label;
            let sec = s.seconds;
            breathCounter.textContent = sec;
            function tick() {
                sec -= 1; if (sec >= 0) { breathCounter.textContent = sec; breathTimer = setTimeout(tick, 1000); } else {
                    breathPhase += 1; if (breathPhase % BREATH_STEPS.length === 0) cycle += 1;
                    if (cycle >= BREATH_CYCLES) { stopBreathingRoutine(); } else { step(); }
                }
            }
            breathTimer = setTimeout(tick, 1000);
        }
        step();
    }
    if (breathBtn) { breathBtn.addEventListener('click', () => startBreathing()); }
    if (stopBreath) { stopBreath.addEventListener('click', () => stopBreathingRoutine()); }
    if (breathModal) { breathModal.addEventListener('click', (e) => { if (e.target === breathModal) stopBreathingRoutine(); }); }

    // ensure breathing timer is cleared on page unload to avoid orphaned timers
    window.addEventListener('beforeunload', () => { if (breathTimer) { clearTimeout(breathTimer); breathTimer = null; } });

    // Export / Import user data (local only). Keys: journal, testimonials, quotes, mood, theme
    function gatherExport() {
        return {
            mood: loadMood(),
            theme: loadTheme(),
            journal: loadJournal(),
            testimonials: loadTestimonials(),
            quotes: loadQuotes(),
            exportedAt: new Date().toISOString()
        };
    }
    function doExport() {
        try {
            const data = gatherExport();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `peersupportsite-export-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            showToast('Export downloaded', { ttl: 3000 });
        } catch (err) { showToast('Export failed: ' + (err && err.message)); }
    }

    function handleImportFile(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const obj = JSON.parse(String(e.target.result || 'null'));
                if (!obj) { showToast('Imported file appears empty or invalid.'); return; }
                const proceed = confirm('Importing will overwrite local entries for journal, testimonials, quotes, mood and theme. Proceed?');
                if (!proceed) return;
                if (obj.journal) saveJournal(obj.journal);
                if (obj.testimonials) saveTestimonials(obj.testimonials);
                if (obj.quotes) saveQuotes(obj.quotes);
                if (obj.mood) saveMood(obj.mood);
                if (obj.theme) { saveTheme(obj.theme); applyTheme(obj.theme); }
                renderHistory(); renderTestimonials(); renderQuotes();
                // restore selected mood visually
                try {
                    const prev = loadMood();
                    if (prev && moodOptions) {
                        const btn = moodOptions.querySelector(`.mood[data-mood="${prev}"]`);
                        if (btn) setSelected(btn), renderMoodMessage(prev);
                    }
                } catch (er) { }
                showToast('Import complete', { ttl: 3500 });
            } catch (err) { showToast('Import failed: ' + (err && err.message)); }
        };
        reader.readAsText(file);
    }

    if (exportBtn) { exportBtn.addEventListener('click', doExport); }
    if (importInput) { importInput.addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) handleImportFile(f); e.target.value = ''; }); }

    // lightweight reveal on scroll for cards
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('reveal'); obs.unobserve(e.target); }
            });
        }, { threshold: 0.12 });
        document.querySelectorAll('.card').forEach(c => obs.observe(c));
    }

    // expose for debugging and small API
    window.PeerSupportSite = { TIPS, MOOD_RESPONSES, startBreathing, stopBreathingRoutine, renderHistory };

})();

