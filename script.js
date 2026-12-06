/* ==================================================
   Gokul S — portfolio script
   1. Scroll progress
   2. Mobile navigation
   3. Active-section nav pill
   4. Scroll reveal
   5. Hero card tilt + project spotlight
   6. Ambient neural background
   The page is fully readable without JavaScript.
   ================================================== */

'use strict';

document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* --------------------------------------------------
   1. Scroll progress
   -------------------------------------------------- */

const progressEl = document.getElementById('scrollProgress');

if (progressEl) {
    let ticking = false;

    function updateProgress() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
        progressEl.style.transform = 'scaleX(' + ratio + ')';
        ticking = false;
    }

    function requestProgressUpdate() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateProgress);
    }

    window.addEventListener('scroll', requestProgressUpdate, { passive: true });
    window.addEventListener('resize', requestProgressUpdate);
    updateProgress();
}

/* --------------------------------------------------
   2. Mobile navigation
   -------------------------------------------------- */

const navWrap = document.querySelector('.topnav-links');
const navPill = document.querySelector('.nav-pill');
const navToggle = document.querySelector('.nav-toggle');
const navLinks = navWrap ? Array.from(navWrap.querySelectorAll('a[href^="#"]')) : [];

if (navToggle && navWrap) {
    const mobileQuery = window.matchMedia('(max-width: 760px)');

    function setMenuOpen(open) {
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        navWrap.classList.toggle('is-open', open);
    }

    navToggle.addEventListener('click', function () {
        setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    navWrap.addEventListener('click', function (event) {
        const link = event.target instanceof Element ? event.target.closest('a') : null;
        if (link && mobileQuery.matches) setMenuOpen(false);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && navWrap.classList.contains('is-open')) {
            setMenuOpen(false);
            navToggle.focus();
        }
    });

    document.addEventListener('pointerdown', function (event) {
        if (!navWrap.classList.contains('is-open')) return;
        if (navWrap.contains(event.target) || navToggle.contains(event.target)) return;
        setMenuOpen(false);
    });

    window.addEventListener('resize', function () {
        if (!mobileQuery.matches) setMenuOpen(false);
    });
}

/* --------------------------------------------------
   3. Active-section nav pill
   -------------------------------------------------- */

function movePillTo(link) {
    if (!navPill) return;
    if (!link) {
        navPill.style.opacity = '0';
        return;
    }
    navPill.style.opacity = '1';
    navPill.style.width = link.offsetWidth + 'px';
    navPill.style.transform = 'translate3d(' + link.offsetLeft + 'px, -50%, 0)';
}

function ensureNavLinkVisible(link) {
    if (!navWrap || !link) return;
    if (navWrap.scrollWidth <= navWrap.clientWidth) return;
    const viewLeft = navWrap.scrollLeft;
    const viewRight = viewLeft + navWrap.clientWidth;
    if (link.offsetLeft >= viewLeft && link.offsetLeft + link.offsetWidth <= viewRight) return;
    navWrap.scrollTo({
        left: link.offsetLeft - navWrap.clientWidth / 2 + link.offsetWidth / 2,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
}

function setActiveSection(sectionId) {
    const matching = navLinks.find(function (link) {
        return link.getAttribute('href') === '#' + sectionId;
    }) || null;

    navLinks.forEach(function (link) {
        const isActive = link === matching;
        link.classList.toggle('on', isActive);
        if (isActive) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });

    movePillTo(matching);
    ensureNavLinkVisible(matching);
}

if (navWrap && navLinks.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActiveSection(entry.target.id);
            });
        },
        { rootMargin: '-32% 0px -58% 0px' }
    );

    document.querySelectorAll('main section[id]').forEach(function (section) {
        navObserver.observe(section);
    });

    window.addEventListener('resize', function () {
        movePillTo(navWrap.querySelector('a.on'));
    });

    window.addEventListener('load', function () {
        movePillTo(navWrap.querySelector('a.on'));
    });

    if (document.fonts && typeof document.fonts.ready.then === 'function') {
        document.fonts.ready.then(function () {
            movePillTo(navWrap.querySelector('a.on'));
        });
    }
}

/* --------------------------------------------------
   4. Scroll reveal
   -------------------------------------------------- */

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealSelector = [
        '.main section > h2',
        '.hero-card',
        '.about-lede',
        '.skills-groups > div',
        '.project-feature',
        '.mini-project',
        '.tl-item',
        '.education-feature',
        '.education-schools article',
        '.cred-list li',
        '.contact-lede',
        '.contact-email-row',
        '.contact-links'
    ].join(', ');

    const revealObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('is-visible');
                revealObserver.unobserve(el);
                const delay = parseInt(el.style.getPropertyValue('--reveal-delay') || '0', 10);
                window.setTimeout(function () {
                    el.classList.remove('reveal', 'is-visible');
                    el.style.removeProperty('--reveal-delay');
                }, 800 + delay);
            });
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    document.querySelectorAll(revealSelector).forEach(function (el, index) {
        el.classList.add('reveal');
        el.style.setProperty('--reveal-delay', Math.min((index % 5) * 55, 220) + 'ms');
        revealObserver.observe(el);
    });
}

/* --------------------------------------------------
   5. Hero card tilt + project spotlight
   -------------------------------------------------- */

if (!prefersReducedMotion && finePointer) {
    const heroCard = document.getElementById('heroCard');

    if (heroCard) {
        heroCard.addEventListener('pointermove', function (event) {
            if (event.pointerType && event.pointerType !== 'mouse') return;
            const rect = heroCard.getBoundingClientRect();
            const px = (event.clientX - rect.left) / rect.width;
            const py = (event.clientY - rect.top) / rect.height;
            heroCard.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
            heroCard.style.setProperty('--my', (py * 100).toFixed(1) + '%');
            heroCard.style.transform =
                'perspective(900px) rotateX(' + ((0.5 - py) * 6).toFixed(2) + 'deg) ' +
                'rotateY(' + ((px - 0.5) * 8).toFixed(2) + 'deg)';
        });

        heroCard.addEventListener('pointerleave', function () {
            heroCard.style.transform = '';
            heroCard.style.removeProperty('--mx');
            heroCard.style.removeProperty('--my');
        });
    }

    document.querySelectorAll('.project-feature').forEach(function (card) {
        card.addEventListener('pointermove', function (event) {
            if (event.pointerType && event.pointerType !== 'mouse') return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', (((event.clientX - rect.left) / rect.width) * 100).toFixed(1) + '%');
            card.style.setProperty('--my', (((event.clientY - rect.top) / rect.height) * 100).toFixed(1) + '%');
        });

        card.addEventListener('pointerleave', function () {
            card.style.removeProperty('--mx');
            card.style.removeProperty('--my');
        });
    });
}

/* --------------------------------------------------
   6. Ambient neural background
   -------------------------------------------------- */

const neuralCanvas = document.getElementById('neuralBg');

if (neuralCanvas && !prefersReducedMotion) {
    const ctx = neuralCanvas.getContext('2d');

    if (ctx) {
        let width = 0;
        let height = 0;
        let dpr = 1;
        const nodes = [];
        const edges = [];
        const pulses = [];
        let palette = readThemeColors();

        function parseColor(cssColor, fallback) {
            const temp = document.createElement('span');
            temp.style.color = cssColor || fallback;
            document.body.appendChild(temp);
            const computed = getComputedStyle(temp).color;
            document.body.removeChild(temp);
            const match = computed.match(/\d+/g);
            if (!match || match.length < 3) return [35, 64, 240];
            return [Number(match[0]), Number(match[1]), Number(match[2])];
        }

        function readThemeColors() {
            const styles = getComputedStyle(document.documentElement);
            const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            return {
                dark: dark,
                blue: parseColor(styles.getPropertyValue('--blue').trim(), '#2340F0'),
                coral: parseColor(styles.getPropertyValue('--coral').trim(), '#F2552F')
            };
        }

        function rgba(rgb, alpha) {
            return 'rgba(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ', ' + alpha.toFixed(3) + ')';
        }

        const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        if (typeof colorSchemeQuery.addEventListener === 'function') {
            colorSchemeQuery.addEventListener('change', function () {
                palette = readThemeColors();
            });
        }

        function buildNetwork() {
            nodes.length = 0;
            edges.length = 0;
            pulses.length = 0;

            const compact = width < 768;
            const count = compact ? 26 : 54;
            const spreadX = Math.max(width * 0.62, 420);
            const spreadY = Math.max(height * 0.58, 360);
            const spreadZ = 340;

            for (let i = 0; i < count; i++) {
                const structured = i < count * 0.55;
                let x, y, z;
                if (structured) {
                    const layer = i % 4;
                    const layerNorm = (layer - 1.5) / 1.5;
                    x = layerNorm * (spreadX * 0.42) + (Math.random() - 0.5) * 110;
                    y = (Math.random() - 0.5) * spreadY * 0.85;
                    z = (Math.random() - 0.5) * spreadZ;
                } else {
                    x = (Math.random() - 0.5) * spreadX * 1.15;
                    y = (Math.random() - 0.5) * spreadY * 1.15;
                    z = (Math.random() - 0.5) * spreadZ * 1.1;
                }

                nodes.push({
                    bx: x,
                    by: y,
                    bz: z,
                    phase: Math.random() * Math.PI * 2,
                    speed: 0.4 + Math.random() * 0.6,
                    radius: 1.5 + Math.random() * 1.9,
                    accent: Math.random() < 0.22 ? 'coral' : 'blue',
                    flash: 0
                });
            }

            const maxDist = compact ? 165 : 205;
            const degree = new Array(nodes.length).fill(0);

            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    if (degree[i] >= 4 || degree[j] >= 4) continue;
                    const dx = nodes[i].bx - nodes[j].bx;
                    const dy = nodes[i].by - nodes[j].by;
                    const dz = nodes[i].bz - nodes[j].bz;
                    const dist = Math.hypot(dx, dy, dz);
                    if (dist < maxDist) {
                        edges.push({ a: i, b: j, dist: dist });
                        degree[i]++;
                        degree[j]++;
                    }
                }
            }
        }

        function resizeCanvas() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            neuralCanvas.width = Math.floor(width * dpr);
            neuralCanvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            buildNetwork();
        }

        let pointerX = 0;
        let pointerY = 0;
        let smoothX = 0;
        let smoothY = 0;

        if (finePointer) {
            window.addEventListener('pointermove', function (event) {
                pointerX = (event.clientX / Math.max(width, 1) - 0.5) * 2;
                pointerY = (event.clientY / Math.max(height, 1) - 0.5) * 2;
            }, { passive: true });
        }

        function spawnPulse() {
            if (!edges.length || pulses.length > 16) return;
            const edge = edges[Math.floor(Math.random() * edges.length)];
            const reverse = Math.random() < 0.5;
            pulses.push({
                from: reverse ? edge.b : edge.a,
                to: reverse ? edge.a : edge.b,
                t: 0,
                speed: 0.012 + Math.random() * 0.014,
                color: Math.random() < 0.25 ? 'coral' : 'blue'
            });
        }

        let rafId = null;
        let lastPulseAt = 0;

        function renderNeural(now) {
            if (document.hidden) {
                rafId = null;
                return;
            }

            const t = now * 0.001;
            if (now - lastPulseAt > 320) {
                spawnPulse();
                lastPulseAt = now;
            }

            smoothX += (pointerX - smoothX) * 0.04;
            smoothY += (pointerY - smoothY) * 0.04;

            const scrollRatio = Math.min(
                window.scrollY / Math.max(document.documentElement.scrollHeight - height, 1),
                1
            );
            const rotY = t * 0.06 + smoothX * 0.24 + scrollRatio * 0.5;
            const rotX = Math.sin(t * 0.12) * 0.08 - smoothY * 0.2 + scrollRatio * 0.18;

            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);

            const focal = 720;
            const compact = width < 768;
            const cx = width * (compact ? 0.5 : 0.68);
            const cy = height * (compact ? 0.18 : 0.32);

            ctx.clearRect(0, 0, width, height);

            const projected = new Array(nodes.length);
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                const driftX = n.bx + Math.sin(t * n.speed + n.phase) * 9;
                const driftY = n.by + Math.cos(t * n.speed * 0.9 + n.phase) * 9;
                const driftZ = n.bz + Math.sin(t * n.speed * 0.7 + n.phase) * 12;

                const x1 = driftX * cosY - driftZ * sinY;
                const z1 = driftX * sinY + driftZ * cosY;
                const y2 = driftY * cosX - z1 * sinX;
                const z2 = driftY * sinX + z1 * cosX;

                const depth = focal + z2 + 240;
                const scale = depth > 40 ? focal / depth : 0.01;
                projected[i] = {
                    x: cx + x1 * scale,
                    y: cy + y2 * scale,
                    z: z2,
                    scale: scale,
                    alpha: Math.max(0.12, Math.min(1, (320 - z2) / 540))
                };

                n.flash *= 0.93;
            }

            const baseEdgeAlpha = palette.dark ? 0.2 : 0.13;
            const baseNodeAlpha = palette.dark ? 0.62 : 0.44;

            ctx.lineWidth = 1;
            for (let i = 0; i < edges.length; i++) {
                const e = edges[i];
                const pa = projected[e.a];
                const pb = projected[e.b];
                const avgAlpha = (pa.alpha + pb.alpha) * 0.5;
                ctx.strokeStyle = rgba(palette.blue, baseEdgeAlpha * avgAlpha);
                ctx.beginPath();
                ctx.moveTo(pa.x, pa.y);
                ctx.lineTo(pb.x, pb.y);
                ctx.stroke();
            }

            for (let i = pulses.length - 1; i >= 0; i--) {
                const p = pulses[i];
                p.t += p.speed;
                if (p.t >= 1) {
                    nodes[p.to].flash = 1;
                    pulses.splice(i, 1);
                    continue;
                }
                const pa = projected[p.from];
                const pb = projected[p.to];
                const px = pa.x + (pb.x - pa.x) * p.t;
                const py = pa.y + (pb.y - pa.y) * p.t;
                const pScale = pa.scale + (pb.scale - pa.scale) * p.t;
                const pAlpha = (pa.alpha + (pb.alpha - pa.alpha) * p.t) * (palette.dark ? 0.9 : 0.78);
                const rgb = p.color === 'coral' ? palette.coral : palette.blue;

                const tailT = Math.max(0, p.t - 0.18);
                const tx = pa.x + (pb.x - pa.x) * tailT;
                const ty = pa.y + (pb.y - pa.y) * tailT;
                ctx.strokeStyle = rgba(rgb, pAlpha * 0.65);
                ctx.lineWidth = 1.6 * pScale;
                ctx.beginPath();
                ctx.moveTo(tx, ty);
                ctx.lineTo(px, py);
                ctx.stroke();

                ctx.fillStyle = rgba(rgb, pAlpha);
                ctx.beginPath();
                ctx.arc(px, py, Math.max(1.2, 2.3 * pScale), 0, Math.PI * 2);
                ctx.fill();
            }

            const order = nodes.map(function (_, idx) { return idx; }).sort(function (i, j) {
                return projected[j].z - projected[i].z;
            });

            for (let k = 0; k < order.length; k++) {
                const idx = order[k];
                const n = nodes[idx];
                const p = projected[idx];
                const rgb = n.accent === 'coral' ? palette.coral : palette.blue;
                const r = Math.max(1, n.radius * p.scale);

                if (n.flash > 0.04) {
                    ctx.strokeStyle = rgba(rgb, n.flash * p.alpha * 0.5);
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, r + (1 - n.flash) * 9 * p.scale, 0, Math.PI * 2);
                    ctx.stroke();
                }

                ctx.fillStyle = rgba(rgb, (baseNodeAlpha + n.flash * 0.45) * p.alpha);
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx.fill();
            }

            rafId = requestAnimationFrame(renderNeural);
        }

        resizeCanvas();
        let resizeTimer = null;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resizeCanvas, 160);
        });

        document.addEventListener('visibilitychange', function () {
            if (!document.hidden && !rafId) {
                rafId = requestAnimationFrame(renderNeural);
            }
        });

        rafId = requestAnimationFrame(renderNeural);
    }
}
