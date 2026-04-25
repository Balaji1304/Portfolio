/* ═══════════════════════════════════════════════════════════
   BALAJI LOGANATHAN — PORTFOLIO SCRIPTS
   Features: Scroll animations, typing, GitHub terminal,
   particle canvas, navigation, stat counters
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    initParticleCanvas();
    initScrollReveal();
    initNavigation();
    initTypingEffect();
    initStatCounters();
    initGitHubTerminal();
    initMeterNeedles();
    initToggleSwitches();
    initDynamicYear();
});

/* ═══════════════════════
   PARTICLE CANVAS
   ═══════════════════════ */
function initParticleCanvas() {
    // Respect reduced motion preferences
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouseX = -1000, mouseY = -1000;
    let animId = null;
    let isVisible = true;

    // Pause when canvas is not visible
    const visObs = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !animId) animate();
    }, { threshold: 0 });
    visObs.observe(canvas);

    // Debounced resize
    let resizeTimer;
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 200);
    });

    // Track mouse (passive)
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    }, { passive: true });

    // Fewer particles — 40 max (was 80)
    const PARTICLE_COUNT = Math.min(40, Math.floor(window.innerWidth / 40));
    const CONN_DIST_SQ = 120 * 120;  // squared — no sqrt needed
    const MOUSE_DIST_SQ = 150 * 150;
    const MAX_CONNS = 3; // cap connections per particle

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            size: Math.random() * 2 + 0.5,
            opacity: Math.random() * 0.4 + 0.1,
        });
    }

    function animate() {
        if (!isVisible) { animId = null; return; }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const w = canvas.width, h = canvas.height;

        // --- Draw connections (batch strokes) ---
        ctx.lineWidth = 0.5;
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            let conns = 0;
            for (let j = i + 1; j < particles.length && conns < MAX_CONNS; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const distSq = dx * dx + dy * dy;

                if (distSq < CONN_DIST_SQ) {
                    const alpha = 0.04 * (1 - distSq / CONN_DIST_SQ);
                    ctx.strokeStyle = `rgba(180,180,180,${alpha})`;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                    conns++;
                }
            }
        }

        // --- Update & draw particles ---
        ctx.fillStyle = 'rgba(200,200,200,0.25)';
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            // Move
            p.x += p.vx;
            p.y += p.vy;

            // Wrap
            if (p.x < 0) p.x = w;
            else if (p.x > w) p.x = 0;
            if (p.y < 0) p.y = h;
            else if (p.y > h) p.y = 0;

            // Mouse repel (squared distance — no sqrt)
            const mdx = p.x - mouseX;
            const mdy = p.y - mouseY;
            const mdistSq = mdx * mdx + mdy * mdy;
            if (mdistSq < MOUSE_DIST_SQ && mdistSq > 1) {
                const invDist = 1 / Math.sqrt(mdistSq); // only sqrt when needed
                const force = (1 - mdistSq / MOUSE_DIST_SQ) * 0.02;
                p.vx += mdx * invDist * force;
                p.vy += mdy * invDist * force;
            }

            // Dampen
            p.vx *= 0.99;
            p.vy *= 0.99;

            // Batch draw — single arc per particle
            ctx.moveTo(p.x + p.size, p.y);
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        }
        ctx.fill();

        animId = requestAnimationFrame(animate);
    }

    animate();
}

/* ═══════════════════════
   SCROLL REVEAL
   ═══════════════════════ */
function initScrollReveal() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    // Don't unobserve to allow re-animation if needed
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.scroll-reveal').forEach((el) => {
        observer.observe(el);
    });
}

/* ═══════════════════════
   NAVIGATION
   ═══════════════════════ */
function initNavigation() {
    const nav = document.getElementById('main-nav');
    const toggle = document.getElementById('nav-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.querySelectorAll('.nav-link, .mobile-link');
    const sections = document.querySelectorAll('.section');

    // Scroll effect — throttled via rAF
    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(() => {
                const scrollY = window.scrollY;

                if (scrollY > 50) {
                    nav.classList.add('scrolled');
                } else {
                    nav.classList.remove('scrolled');
                }

                // Active section tracking
                let current = '';
                sections.forEach((section) => {
                    const sectionTop = section.offsetTop - 150;
                    if (scrollY >= sectionTop) {
                        current = section.getAttribute('id');
                    }
                });

                navLinks.forEach((link) => {
                    link.classList.remove('active');
                    if (link.dataset.section === current) {
                        link.classList.add('active');
                    }
                });

                scrollTicking = false;
            });
        }
    }, { passive: true });

    // Mobile toggle
    if (toggle && mobileMenu) {
        toggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('open');
            toggle.classList.toggle('active');
        });

        // Close on link click
        mobileMenu.querySelectorAll('.mobile-link').forEach((link) => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
                toggle.classList.remove('active');
            });
        });
    }
}

/* ═══════════════════════
   TYPING EFFECT
   ═══════════════════════ */
function initTypingEffect() {
    const typedEl = document.getElementById('typed-hero');
    if (!typedEl) return;

    const phrases = [
        'Agentic AI Engineer',
        'AI Automation Expert',
        'Full Stack Developer',
        'MCP Server Builder',
        'Workflow Architect',
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 80;

    function type() {
        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            typedEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 40;
        } else {
            typedEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 80;
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            typeSpeed = 2500; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typeSpeed = 400; // Pause before typing
        }

        setTimeout(type, typeSpeed);
    }

    // Start after a delay
    setTimeout(type, 1000);
}

/* ═══════════════════════
   STAT COUNTERS
   ═══════════════════════ */
function initStatCounters() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.5 }
    );

    document.querySelectorAll('.stat-number').forEach((el) => {
        observer.observe(el);
    });
}

function animateCounter(el) {
    const target = parseInt(el.dataset.count);
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = current;

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            el.textContent = target;
        }
    }

    requestAnimationFrame(update);
}

/* ═══════════════════════
   GITHUB TERMINAL
   ═══════════════════════ */
function initGitHubTerminal() {
    const outputEl = document.getElementById('terminal-output');
    if (!outputEl) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    fetchGitHubData(outputEl);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.3 }
    );

    observer.observe(outputEl.closest('.terminal-window'));
}

async function fetchGitHubData(outputEl) {
    // Prepare terminal content (static fallback + live data attempt)
    const lines = [];

    try {
        const response = await fetch('https://api.github.com/users/Balaji1304');

        // Handle rate limiting gracefully
        if (response.status === 403 || response.status === 429) {
            throw new Error('Rate limited');
        }

        const userData = await response.json();

        const reposResponse = await fetch('https://api.github.com/users/Balaji1304/repos?sort=updated&per_page=6');
        const repos = await reposResponse.json();

        if (!Array.isArray(repos)) {
            throw new Error('Invalid repos response');
        }

        lines.push(
            { type: 'bracket', text: '{' },
            { type: 'kv', key: 'login', value: `"${userData.login}"`, vtype: 'string' },
            { type: 'kv', key: 'name', value: `"${userData.name}"`, vtype: 'string' },
            { type: 'kv', key: 'bio', value: `"${userData.bio}"`, vtype: 'string' },
            { type: 'kv', key: 'public_repos', value: userData.public_repos, vtype: 'number' },
            { type: 'kv', key: 'followers', value: userData.followers, vtype: 'number' },
            { type: 'kv', key: 'following', value: userData.following, vtype: 'number' },
            { type: 'kv', key: 'created_at', value: `"${userData.created_at}"`, vtype: 'string' },
            { type: 'bracket', text: '}' },
            { type: 'empty' },
            { type: 'prompt', text: 'balaji@mainframe:~$ curl -s api.github.com/users/Balaji1304/repos?sort=updated | jq ".[].name"' },
            { type: 'empty' },
        );

        repos.forEach((repo) => {
            const lang = repo.language || 'N/A';
            const stars = repo.stargazers_count;
            lines.push({
                type: 'repo',
                name: repo.name,
                lang: lang,
                stars: stars,
                url: repo.html_url,
            });
        });

        lines.push(
            { type: 'empty' },
            { type: 'comment', text: `// Last updated: ${new Date().toISOString()}` },
            { type: 'comment', text: '// Connection to github.com/Balaji1304 — STATUS: OK ✓' }
        );
    } catch (e) {
        // Fallback to static data
        lines.push(
            { type: 'bracket', text: '{' },
            { type: 'kv', key: 'login', value: '"Balaji1304"', vtype: 'string' },
            { type: 'kv', key: 'name', value: '"Balaji Loganathan"', vtype: 'string' },
            { type: 'kv', key: 'bio', value: '"Agentic AI Engineer & Automation Expert"', vtype: 'string' },
            { type: 'kv', key: 'public_repos', value: 18, vtype: 'number' },
            { type: 'kv', key: 'followers', value: 3, vtype: 'number' },
            { type: 'bracket', text: '}' },
            { type: 'empty' },
            { type: 'comment', text: '// Offline mode — cached data' }
        );
    }

    // Animate lines appearing one by one
    typeTerminalLines(outputEl, lines);
}

function typeTerminalLines(container, lines) {
    let lineIndex = 0;

    function addLine() {
        if (lineIndex >= lines.length) return;

        const line = lines[lineIndex];
        const div = document.createElement('div');
        div.style.opacity = '0';
        div.style.transform = 'translateY(4px)';
        div.style.transition = 'all 0.3s ease';

        switch (line.type) {
            case 'bracket':
                div.innerHTML = `<span class="t-bracket">${line.text}</span>`;
                break;
            case 'kv':
                const vClass = line.vtype === 'string' ? 't-string' : 't-number';
                div.innerHTML = `  <span class="t-key">"${line.key}"</span>: <span class="${vClass}">${line.value}</span>,`;
                break;
            case 'repo':
                div.innerHTML = `<span class="t-string">"${line.name}"</span> <span class="t-comment">// ${line.lang} ★${line.stars}</span>`;
                break;
            case 'prompt':
                div.innerHTML = `<span class="t-prompt">${line.text.split('$')[0]}$</span><span class="t-command">${line.text.split('$')[1] || ''}</span>`;
                break;
            case 'comment':
                div.innerHTML = `<span class="t-comment">${line.text}</span>`;
                break;
            case 'empty':
                div.innerHTML = '&nbsp;';
                break;
        }

        container.appendChild(div);

        // Animate in
        requestAnimationFrame(() => {
            div.style.opacity = '1';
            div.style.transform = 'translateY(0)';
        });

        lineIndex++;
        setTimeout(addLine, 60 + Math.random() * 40);
    }

    addLine();
}

/* ═══════════════════════
   METER NEEDLES
   ═══════════════════════ */
function initMeterNeedles() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateNeedles();
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.3 }
    );

    const metersRow = document.querySelector('.meters-row');
    if (metersRow) observer.observe(metersRow);
}

function animateNeedles() {
    document.querySelectorAll('.meter-needle').forEach((needle) => {
        const angle = parseInt(needle.dataset.angle);
        // Map 0-100 to -90deg to +90deg
        const rotation = -90 + (angle / 100) * 180;
        needle.style.transform = `rotate(${rotation}deg)`;
    });
}

/* ═══════════════════════
   TOGGLE SWITCHES
   ═══════════════════════ */
function initToggleSwitches() {
    document.querySelectorAll('.toggle-switch').forEach((toggle) => {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
        });
    });
}

/* ═══════════════════════
   DYNAMIC YEAR
   ═══════════════════════ */
function initDynamicYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}
