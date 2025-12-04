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

    // Tips toggling and generation
    if (showTipsBtn && tipsList) {
        showTipsBtn.addEventListener('click', () => {
            const showing = !tipsList.hidden;
            if (showing) {
                tipsList.hidden = true; showTipsBtn.textContent = 'View Wellbeing Tips';
            } else {
                tipsList.innerHTML = '';
                TIPS.forEach(t => {
                    const li = document.createElement('li');
                    li.textContent = t;
                    tipsList.appendChild(li);
                });
                tipsList.hidden = false; showTipsBtn.textContent = 'Hide Tips';
                tipsList.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
    }

    // lightweight reveal on scroll for cards
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('reveal'); obs.unobserve(e.target); }
            });
        }, { threshold: 0.12 });
        document.querySelectorAll('.card').forEach(c => obs.observe(c));
    }

    // expose for debugging
    window.PeerSupportSite = { TIPS, MOOD_RESPONSES };

})();

