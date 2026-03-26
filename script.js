document.addEventListener('DOMContentLoaded', () => {

    // ─── Role Cycler ───────────────────────────────
    const roles = [
        'AI/ML Engineer',
        'LLM Systems Architect',
        'Generative AI Developer',
        'MLOps Specialist'
    ];
    let roleIndex = 0;
    const roleCycler = document.getElementById('roleCycler');

    if (roleCycler) {
        setInterval(() => {
            roleCycler.style.opacity = '0';
            setTimeout(() => {
                roleIndex = (roleIndex + 1) % roles.length;
                roleCycler.textContent = roles[roleIndex];
                roleCycler.style.opacity = '1';
            }, 400);
        }, 2800);
    }

    // ─── Smooth scroll for CTA ────────────────────
    const viewProjectsBtn = document.getElementById('viewProjectsBtn');
    if (viewProjectsBtn) {
        viewProjectsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
        });
    }


    // Abstract observer for fading in elements slightly as they come into view
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const sceneObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const scenes = document.querySelectorAll('.scene');
    scenes.forEach(scene => {
        if(scene.id !== 'hero') {
            scene.style.opacity = '0';
            scene.style.transform = 'translateY(40px)';
            scene.style.transition = 'all 1s cubic-bezier(0.25, 1, 0.5, 1)';
            sceneObserver.observe(scene);
        }
    });

    // ─── Summary scroll-reveal lines ──────────────
    const revealLines = document.querySelectorAll('.reveal-line');
    const lineObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseFloat(entry.target.dataset.delay || 0) * 120;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
            } else {
                // Remove visible when scrolled past (creates "reading tunnel" feel)
                entry.target.classList.remove('visible');
            }
        });
    }, { root: null, rootMargin: '-10% 0px -10% 0px', threshold: 0.15 });

    revealLines.forEach(line => lineObserver.observe(line));


    // Sub-elements observer (e.g., timeline items)
    const elementsToReveal = document.querySelectorAll('.timeline-item, .project-card');
    elementsToReveal.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.8s ease-out';
        
        const elObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if(entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    // If it has delayed shift behavior (shifted-down class), re-apply it based on standard CSS
                    if(entry.target.classList.contains('shifted-down') && window.innerWidth >= 900) {
                        entry.target.style.transform = 'translateY(40px)';
                    }
                    elObserver.unobserve(entry.target);
                }
            })
        }, { threshold: 0.2 });
        elObserver.observe(el);
    });

    // Dynamic Parallax-ish Effect for background orbs on mousemove
    const orbs = document.querySelectorAll('.glow-orb');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        const xOffset = (mouseX / window.innerWidth - 0.5) * 40;
        const yOffset = (mouseY / window.innerHeight - 0.5) * 40;

        orbs[0].style.transform = `translate(${xOffset}px, ${yOffset}px)`;
        orbs[1].style.transform = `translate(${-xOffset * 1.5}px, ${-yOffset * 1.5}px)`;
    });

    // Add glowing trail effect dynamically if needed (Optional subtle touch)
    console.log("AI Portfolio Environment Initialized.");
});
