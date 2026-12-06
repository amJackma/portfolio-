// Portfolio interactions + Motion (https://motion.dev) animations.
// Loaded as a module, so it runs after the HTML is parsed.

const MOTION_URL = 'https://cdn.jsdelivr.net/npm/motion@15.0.1/+esm';

// Visitors who ask their OS for less motion get a still page.
// Add ?motion to the URL to preview animations anyway.
const reduceMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !new URLSearchParams(location.search).has('motion');

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const root = document.documentElement;

// ─── Footer year ──────────────────────────────────
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ─── Summary "reading tunnel" lines (CSS-driven) ──
const revealLines = $$('.reveal-line');
if (reduceMotion) {
    revealLines.forEach(line => line.classList.add('visible'));
} else {
    const lineObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseFloat(entry.target.dataset.delay || 0) * 120;
                setTimeout(() => entry.target.classList.add('visible'), delay);
            } else {
                entry.target.classList.remove('visible');
            }
        });
    }, { rootMargin: '-10% 0px -10% 0px', threshold: 0.15 });
    revealLines.forEach(line => lineObserver.observe(line));
}

// ─── Background orbs follow the mouse (desktop only) ──
const orbs = $$('.glow-orb');
if (orbs.length >= 2 && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 40;
        const y = (e.clientY / window.innerHeight - 0.5) * 40;
        orbs[0].style.transform = `translate(${x}px, ${y}px)`;
        orbs[1].style.transform = `translate(${-x * 1.5}px, ${-y * 1.5}px)`;
    }, { passive: true });
}

// ─── Motion ───────────────────────────────────────
if (!reduceMotion) {
    try {
        const motion = await import(MOTION_URL);
        initMotion(motion);
    } catch (err) {
        // CDN unreachable: everything stays visible, just without animation.
        root.classList.remove('motion-pending');
        startPlainRoleCycler();
    }
}

function initMotion({ animate, scroll, inView, stagger, press }) {
    const ease = [0.22, 1, 0.36, 1];
    const spring = { type: 'spring', stiffness: 400, damping: 22 };

    // Hide an element until it is animated in.
    const prep = (els) => els.forEach(el => { el.style.opacity = '0'; });
    // After a reveal, hand transform back to CSS so :hover effects still work.
    const release = (els) => els.forEach(el => {
        el.style.transform = '';
        el.style.filter = '';
    });
    const reveal = (els, keyframes, options = {}) => {
        if (!els.length) return;
        animate(els, { opacity: [0, 1], ...keyframes }, { duration: 0.8, ease, ...options })
            .then(() => release(els));
    };
    const onEnter = (target, fn, amount = 0.2) =>
        inView(target, () => { fn(); }, { amount, margin: '0px 0px -8% 0px' });

    // 1. Hero entrance: staggered rise with a blur-to-sharp focus.
    const heroBits = [...$$('.hero-content-center > *'), $('.hero-role-strip')].filter(Boolean);
    reveal(heroBits,
        { y: [28, 0], filter: ['blur(10px)', 'blur(0px)'] },
        { duration: 0.9, delay: stagger(0.12, { startDelay: 0.1 }) });
    root.classList.remove('motion-pending');

    const scrollHint = $('.scroll-indicator');
    if (scrollHint) animate(scrollHint, { opacity: [0, 1] }, { delay: 1.2, duration: 0.8 });

    // Hero content drifts up and fades as you scroll away.
    const hero = $('#hero');
    const heroContent = $('.hero-content-center');
    if (hero && heroContent) {
        scroll(animate(heroContent, { y: [0, -140], opacity: [1, 0], scale: [1, 0.96] }, { ease: 'linear' }),
            { target: hero, offset: ['start start', 'end start'] });
    }

    // 2. Reading progress bar along the top.
    const bar = $('.scroll-progress');
    if (bar) scroll(animate(bar, { scaleX: [0, 1] }, { ease: 'linear' }));

    // 3. Section headings slide in, underline draws itself.
    $$('.section-header, .summary-header').forEach(header => {
        const fromRight = header.classList.contains('right-align');
        const title = $('h2', header);
        const line = $('.header-line', header);
        const sub = $('.section-subtitle', header);
        prep([title, sub].filter(Boolean));
        if (line) {
            line.style.transformOrigin = fromRight ? '100% 50%' : '0% 50%';
            line.style.transform = 'scaleX(0)';
        }
        onEnter(header, () => {
            if (title) reveal([title], { x: [fromRight ? 40 : -40, 0] });
            if (line) animate(line, { scaleX: [0, 1] }, { duration: 1, delay: 0.2, ease });
            if (sub) reveal([sub], { y: [12, 0] }, { delay: 0.35 });
        }, 0.5);
    });

    // 4. Banner images: soft zoom-out parallax while scrolling past.
    $$('.summary-hero-img img, .ai-banner-img img').forEach(img => {
        scroll(animate(img, { scale: [1.18, 1], y: [-20, 20] }, { ease: 'linear' }),
            { target: img.parentElement, offset: ['start end', 'end start'] });
    });

    // 5. Skills: panels rise in, then their chips pop in one by one.
    const skillGrid = $('.skills-grid-container');
    if (skillGrid) {
        const groups = $$('.skill-group', skillGrid);
        const chips = $$('.glass-chip', skillGrid);
        prep([...groups, ...chips]);
        onEnter(skillGrid, () => {
            reveal(groups, { y: [50, 0] }, { delay: stagger(0.12) });
            reveal(chips, { scale: [0.6, 1], y: [10, 0] },
                { type: 'spring', stiffness: 300, damping: 18, delay: stagger(0.035, { startDelay: 0.35 }) });
        });
    }

    // 6. Projects carousel fades and lifts in as one strip.
    const carousel = $('.carousel-container');
    if (carousel) {
        prep([carousel]);
        onEnter(carousel, () => reveal([carousel], { y: [60, 0] }, { duration: 1 }));
    }

    // 7. AI systems cards: staggered rise, each card on its own trigger
    //    so the grid also works when it wraps to one column on phones.
    $$('.ai-sys-card').forEach((card, i) => {
        prep([card]);
        onEnter(card, () => reveal([card], { y: [70, 0], scale: [0.94, 1] }, { delay: (i % 3) * 0.1 }));
    });

    // 8. Timeline: the line draws as you scroll, entries slide in from the side.
    const timeline = $('.timeline-container');
    const tLine = $('.timeline-line');
    if (timeline && tLine) {
        tLine.style.transformOrigin = '50% 0%';
        scroll(animate(tLine, { scaleY: [0, 1] }, { ease: 'linear' }),
            { target: timeline, offset: ['start 85%', 'end 55%'] });
    }
    $$('.timeline-item').forEach(item => {
        const dot = $('.timeline-dot', item);
        prep([item]);
        onEnter(item, () => {
            reveal([item], { x: [60, 0] });
            if (dot) animate(dot, { scale: [0, 1.4, 1] }, { duration: 0.7, delay: 0.25 });
        }, 0.35);
    });

    // 9. Résumé button and closing call-to-action.
    const resume = $('.resume-download-wrapper');
    if (resume) {
        prep([resume]);
        onEnter(resume, () => reveal([resume], { y: [30, 0], scale: [0.9, 1] }, { type: 'spring', stiffness: 260, damping: 20 }));
    }
    const contact = $('.contact-container');
    if (contact) {
        const parts = $$('.final-cta, .contact-sub, .action-buttons > *', contact);
        prep([contact, ...parts]);
        onEnter(contact, () => {
            reveal([contact], { scale: [0.92, 1], y: [40, 0] }, { duration: 0.9 });
            reveal(parts, { y: [20, 0] }, { delay: stagger(0.1, { startDelay: 0.25 }) });
        }, 0.35);
    }

    // 10. Tactile press feedback on every button-like link.
    press('.btn-glow, .explore-btn, .contact-chip, .view-all-repos', (el) => {
        animate(el, { scale: 0.94 }, spring);
        return () => animate(el, { scale: 1 }, spring);
    });

    // 11. Role cycler: words slide up and out, next one slides in.
    const roleEl = $('#roleCycler');
    if (roleEl) {
        const roles = ['AI/ML Engineer', 'LLM Systems Architect', 'Generative AI Developer', 'MLOps Specialist'];
        let i = 0;
        roleEl.style.display = 'inline-block';
        setInterval(async () => {
            await animate(roleEl, { opacity: 0, y: -12, filter: 'blur(4px)' }, { duration: 0.3 });
            i = (i + 1) % roles.length;
            roleEl.textContent = roles[i];
            await animate(roleEl, { opacity: [0, 1], y: [12, 0], filter: ['blur(4px)', 'blur(0px)'] }, { duration: 0.4, ease });
        }, 2800);
    }
}

function startPlainRoleCycler() {
    const roleEl = $('#roleCycler');
    if (!roleEl) return;
    const roles = ['AI/ML Engineer', 'LLM Systems Architect', 'Generative AI Developer', 'MLOps Specialist'];
    let i = 0;
    setInterval(() => {
        roleEl.style.opacity = '0';
        setTimeout(() => {
            i = (i + 1) % roles.length;
            roleEl.textContent = roles[i];
            roleEl.style.opacity = '1';
        }, 400);
    }, 2800);
}
