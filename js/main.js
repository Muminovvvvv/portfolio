/* ========== PARTICLE BACKGROUND ========== */
(function () {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W, H, particles = [];
    const COUNT = 90;
    const GOLD = 'rgba(180,130,255,';
    const WHITE = 'rgba(100,210,255,';

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = document.body.scrollHeight;
    }

    function mkParticle() {
        return {
            x: Math.random() * W,
            y: Math.random() * H,
            r: Math.random() * 1.6 + 0.4,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            alpha: Math.random() * 0.5 + 0.15,
            gold: Math.random() > 0.45,
        };
    }

    function init() {
        resize();
        particles = Array.from({ length: COUNT }, mkParticle);
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 130) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = GOLD + (0.12 * (1 - dist / 130)) + ')';
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = (p.gold ? GOLD : WHITE) + p.alpha + ')';
            ctx.fill();
        });
    }

    function update() {
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
        });
    }

    function loop() {
        update();
        draw();
        requestAnimationFrame(loop);
    }

    init();
    if (!reduced) loop(); else draw();
    window.addEventListener('resize', resize, { passive: true });
})();

/* ========== CUSTOM CURSOR ========== */
(function () {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const cursor = document.querySelector('.cursor-glow');
    document.addEventListener('mousemove', e => {
        cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    });
    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });
})();

/* ========== TYPEWRITER ========== */
(function () {
    const el = document.getElementById('typewriter');
    const roles = ['Web Developer', 'Node.js Engineer', 'React Specialist', 'Full-Stack Builder'];
    let ri = 0, ci = 0, deleting = false;

    function tick() {
        const word = roles[ri];
        if (!deleting) {
            el.textContent = word.slice(0, ++ci);
            if (ci === word.length) {
                deleting = true;
                setTimeout(tick, 1800);
                return;
            }
        } else {
            el.textContent = word.slice(0, --ci);
            if (ci === 0) {
                deleting = false;
                ri = (ri + 1) % roles.length;
            }
        }
        setTimeout(tick, deleting ? 55 : 95);
    }
    tick();
})();

/* ========== NAVBAR SCROLL EFFECT ========== */
(function () {
    const nav = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
})();

/* ========== 3D CARD TILT ========== */
document.querySelectorAll('.card-3d').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y - rect.height / 2) / rect.height) * -14;
        const ry = ((x - rect.width / 2) / rect.width) * 14;
        card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(12px)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
    });
});

/* ========== SCROLL REVEAL + GPA COUNTER ========== */
(function () {
    let gpaAnimated = false;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');

            const gpa = entry.target.querySelector('#gpa-counter');
            if (gpa && !gpaAnimated) {
                gpaAnimated = true;
                const target = parseFloat(gpa.dataset.target);
                const dur = 1200;
                const start = performance.now();
                function step(now) {
                    const t = Math.min((now - start) / dur, 1);
                    const ease = 1 - Math.pow(1 - t, 3);
                    gpa.textContent = (ease * target).toFixed(2);
                    if (t < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ========== SKILL BAR ANIMATION ON FLIP ========== */
(function () {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    if (isTouch) {
        const hint = document.querySelector('.section-hint');
        if (hint) hint.textContent = 'Tap cards to see details';
    }

    function showBars(card) {
        card.querySelectorAll('.skill-bar-fill').forEach(bar => {
            bar.style.width = bar.dataset.width + '%';
        });
    }
    function hideBars(card) {
        card.querySelectorAll('.skill-bar-fill').forEach(bar => {
            bar.style.width = '0%';
        });
    }

    document.querySelectorAll('.skill-flip-card').forEach(card => {
        if (isTouch) {
            card.addEventListener('click', () => {
                const opening = !card.classList.contains('active');
                card.classList.toggle('active');
                if (opening) {
                    setTimeout(() => showBars(card), 320);
                } else {
                    hideBars(card);
                }
            });
        } else {
            card.addEventListener('mouseenter', () => showBars(card));
            card.addEventListener('mouseleave', () => hideBars(card));
        }
    });
})();

/* ========== MOBILE NAV TOGGLE ========== */
document.querySelector('.nav-toggle').addEventListener('click', () => {
    document.querySelector('.nav-links').classList.toggle('open');
});
