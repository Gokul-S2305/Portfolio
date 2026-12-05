/* ==================================================
   Gokul S — portfolio script
   1. Scroll progress
   2. Typewriter (hero)
   3. 3D Magnetic hero buttons
   4. Model-card 3D levitation, tilt + holographic sheen
   5. 3D Interactive tilt cards (projects, facts, credentials)
   6. 3D Scroll reveal
   7. Active-nav pill (IntersectionObserver)
   8. Fact count-up
   9. 3D Neural network & latent-space canvas
   10. Contact form (Formspree, or mailto fallback)
   ================================================== */

'use strict';

// Gate the model-card entrance styles on JS being available
document.documentElement.classList.add('js');

/*
 * Formspree: paste your form ID between the quotes below to send
 * messages through Formspree instead of the visitor's email app.
 * You can find/create one at https://formspree.io — a form's ID
 * looks like "xabcdeyz", and messages post to
 * https://formspree.io/f/<that ID>.
 * Leave it as '' to fall back to opening a mailto: message.
 */
const FORMSPREE_ID = '';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* --------------------------------------------------
   1. Scroll progress line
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
   2. Typewriter (hero "Currently:" line)
   -------------------------------------------------- */

const typedEl = document.getElementById('typedText');

if (typedEl) {
    const phrases = [
        'building AI & ML systems',
        'analyzing data for insights',
        'shipping full-stack AI apps',
        'exploring RAG applications'
    ];

    if (prefersReducedMotion) {
        typedEl.textContent = phrases[0];
    } else {
        let phraseIndex = 0;
        let charIndex = 0;
        let deleting = false;

        function typeStep() {
            const current = phrases[phraseIndex];
            if (deleting) {
                charIndex--;
            } else {
                charIndex++;
            }
            typedEl.textContent = current.slice(0, charIndex);

            let delay = deleting ? 32 : 58;

            if (!deleting && charIndex === current.length) {
                deleting = true;
                delay = 1650;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                delay = 350;
            }

            setTimeout(typeStep, delay);
        }

        typedEl.textContent = '';
        setTimeout(typeStep, 500);
    }
}

/* --------------------------------------------------
   3. 3D Magnetic hero buttons
   -------------------------------------------------- */

if (!prefersReducedMotion && finePointer) {
    document.querySelectorAll('.magnetic').forEach(function (btn) {
        btn.addEventListener('pointermove', function (event) {
            if (event.pointerType && event.pointerType !== 'mouse') return;
            const rect = btn.getBoundingClientRect();
            const relX = (event.clientX - rect.left) / rect.width - 0.5;
            const relY = (event.clientY - rect.top) / rect.height - 0.5;
            let x = relX * 2 * 6;
            let y = relY * 2 * 6;
            const length = Math.hypot(x, y);
            if (length > 6) {
                x = (x / length) * 6;
                y = (y / length) * 6;
            }
            const rotX = (-relY * 14).toFixed(2);
            const rotY = (relX * 14).toFixed(2);
            btn.style.transform =
                'perspective(500px) translate3d(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px, 8px) ' +
                'rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg)';
        });
        btn.addEventListener('pointerleave', function () {
            btn.style.transform = '';
        });
    });
}

/* --------------------------------------------------
   4. Spotlight + 3D levitation / tilt for Model Card
   -------------------------------------------------- */

function trackPointer(event, el) {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
    el.style.setProperty('--my', (event.clientY - rect.top) + 'px');
}

/* Model-card 3D ambient levitation + pointer tilt + sheen */
const modelCard = document.getElementById('modelCard');

if (modelCard) {
    // Entry animation: rows stagger in once on load
    requestAnimationFrame(function () {
        modelCard.classList.add('card-in');
    });

    if (!prefersReducedMotion) {
        let mcHovered = false;
        let mcVisible = true;
        let curRx = 0;
        let curRy = 0;
        let curTz = 0;
        let curTy = 0;
        let targetRx = 0;
        let targetRy = 0;
        let targetTz = 0;
        let mcRafId = null;

        modelCard.addEventListener('pointerenter', function (event) {
            if (!finePointer || (event.pointerType && event.pointerType !== 'mouse')) return;
            mcHovered = true;
        });

        modelCard.addEventListener('pointermove', function (event) {
            trackPointer(event, modelCard);
            if (!finePointer || (event.pointerType && event.pointerType !== 'mouse')) return;
            const rect = modelCard.getBoundingClientRect();
            const px = (event.clientX - rect.left) / rect.width;
            const py = (event.clientY - rect.top) / rect.height;
            targetRy = (px - 0.5) * 18;
            targetRx = (0.5 - py) * 16;
            targetTz = 14;
            modelCard.style.setProperty('--tilt-deg', ((px - 0.5) * 45).toFixed(1) + 'deg');
        });

        modelCard.addEventListener('pointerleave', function () {
            mcHovered = false;
            targetTz = 0;
            modelCard.style.setProperty('--tilt-deg', '0deg');
        });

        function tickModelCard(now) {
            if (!mcVisible || document.hidden) {
                mcRafId = null;
                return;
            }
            const t = now * 0.001;
            const idleRx = Math.sin(t * 0.85) * 2.2;
            const idleRy = Math.cos(t * 0.65) * 2.8;
            const idleTy = Math.sin(t * 1.05) * 4.5;

            const goalRx = mcHovered ? targetRx : idleRx;
            const goalRy = mcHovered ? targetRy : idleRy;
            const goalTz = mcHovered ? targetTz : 0;
            const goalTy = mcHovered ? 0 : idleTy;

            curRx += (goalRx - curRx) * 0.1;
            curRy += (goalRy - curRy) * 0.1;
            curTz += (goalTz - curTz) * 0.1;
            curTy += (goalTy - curTy) * 0.08;

            modelCard.style.transform =
                'translate3d(0, ' + curTy.toFixed(2) + 'px, ' + curTz.toFixed(2) + 'px) ' +
                'rotateX(' + curRx.toFixed(2) + 'deg) rotateY(' + curRy.toFixed(2) + 'deg)';

            mcRafId = requestAnimationFrame(tickModelCard);
        }

        const mcObserver = new IntersectionObserver(
            function (entries) {
                mcVisible = entries[0].isIntersecting;
                if (mcVisible && !mcRafId && !document.hidden) {
                    mcRafId = requestAnimationFrame(tickModelCard);
                }
            },
            { threshold: 0.05 }
        );
        mcObserver.observe(modelCard);

        document.addEventListener('visibilitychange', function () {
            if (!document.hidden && mcVisible && !mcRafId) {
                mcRafId = requestAnimationFrame(tickModelCard);
            }
        });

        mcRafId = requestAnimationFrame(tickModelCard);
    }
}

/* --------------------------------------------------
   5. 3D Interactive tilt cards (projects, facts, credentials)
   -------------------------------------------------- */

function bindTilt3D(selector, maxDeg, liftPx) {
    document.querySelectorAll(selector).forEach(function (card) {
        card.addEventListener('pointerenter', function (event) {
            if (prefersReducedMotion || !finePointer) return;
            if (event.pointerType && event.pointerType !== 'mouse') return;
            card.classList.remove('reveal-3d', 'is-visible');
            card.style.removeProperty('--reveal-delay');
            card.classList.add('is-tilting');
        });

        card.addEventListener('pointermove', function (event) {
            trackPointer(event, card);
            if (prefersReducedMotion || !finePointer) return;
            if (event.pointerType && event.pointerType !== 'mouse') return;
            const rect = card.getBoundingClientRect();
            const px = (event.clientX - rect.left) / rect.width;
            const py = (event.clientY - rect.top) / rect.height;
            const rx = ((0.5 - py) * 2 * maxDeg).toFixed(2);
            const ry = ((px - 0.5) * 2 * maxDeg).toFixed(2);
            card.style.transform =
                'perspective(1000px) translate3d(0, -4px, ' + liftPx + 'px) ' +
                'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
        });

        card.addEventListener('pointerleave', function () {
            card.classList.remove('is-tilting');
            card.style.transform = '';
        });
    });
}

bindTilt3D('.proj-featured', 4.5, 8);
bindTilt3D('.proj-grid .proj', 7.5, 10);
bindTilt3D('.fact-tile', 10, 10);
bindTilt3D('.cred-card', 6.5, 8);

/* --------------------------------------------------
   6. 3D Scroll reveal
   -------------------------------------------------- */

if (!prefersReducedMotion) {
    const revealGroups = [
        '.fact-tile',
        '.proj',
        '.stack-cell',
        '.tl-item',
        '.cred-card',
        '.contact-form'
    ];
    const revealEls = document.querySelectorAll(revealGroups.join(', '));

    revealEls.forEach(function (el) {
        const parent = el.parentElement;
        const siblings = parent ? Array.from(parent.children).filter(function (c) {
            return c.matches(revealGroups.join(', '));
        }) : [];
        const index = Math.max(0, siblings.indexOf(el));
        el.style.setProperty('--reveal-delay', Math.min(index * 70, 280) + 'ms');
        el.classList.add('reveal-3d');
    });

    const revealObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('is-visible');
                revealObserver.unobserve(el);

                const delay = parseInt(el.style.getPropertyValue('--reveal-delay') || '0', 10);
                setTimeout(function () {
                    el.classList.remove('reveal-3d', 'is-visible');
                    el.style.removeProperty('--reveal-delay');
                }, 800 + delay);
            });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach(function (el) {
        revealObserver.observe(el);
    });
}

/* --------------------------------------------------
   5. Active-nav pill (IntersectionObserver)
   -------------------------------------------------- */

const navLinksWrap = document.querySelector('.topnav-links');
const navPill = document.querySelector('.nav-pill');
const navLinks = navLinksWrap ? navLinksWrap.querySelectorAll('a') : [];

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

function currentNavLink() {
    return navLinksWrap ? navLinksWrap.querySelector('a.on') : null;
}

function ensureNavLinkVisible(link) {
    if (!navLinksWrap || !link) return;
    if (navLinksWrap.scrollWidth <= navLinksWrap.clientWidth) return;
    const viewLeft = navLinksWrap.scrollLeft;
    const viewRight = viewLeft + navLinksWrap.clientWidth;
    if (link.offsetLeft >= viewLeft && link.offsetLeft + link.offsetWidth <= viewRight) return;
    navLinksWrap.scrollTo({
        left: link.offsetLeft - navLinksWrap.clientWidth / 2 + link.offsetWidth / 2,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
}

const navObserver = new IntersectionObserver(
    function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            let matching = null;
            navLinks.forEach(function (link) {
                const isMatch = link.getAttribute('href') === '#' + entry.target.id;
                link.classList.toggle('on', isMatch);
                if (isMatch) matching = link;
            });
            movePillTo(matching);
            ensureNavLinkVisible(matching);
        });
    },
    { rootMargin: '-35% 0px -60% 0px' }
);

document.querySelectorAll('main section[id]').forEach(function (section) {
    navObserver.observe(section);
});

window.addEventListener('resize', function () {
    movePillTo(currentNavLink());
});
window.addEventListener('load', function () {
    movePillTo(currentNavLink());
});
if (document.fonts && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(function () {
        movePillTo(currentNavLink());
    });
}

/* --------------------------------------------------
   6. Fact count-up ("5+" projects, once in view)
   -------------------------------------------------- */

const projectsCountEl = document.getElementById('projectsCount');

if (projectsCountEl && !prefersReducedMotion) {
    const countObserver = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                countObserver.disconnect();
                const target = 5;
                const duration = 1400;
                const startTime = performance.now();

                function tick(now) {
                    const elapsed = now - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    // ease-out so it settles on the final value
                    const eased = 1 - Math.pow(1 - progress, 3);
                    projectsCountEl.textContent = Math.round(target * eased) + '+';
                    if (progress < 1) requestAnimationFrame(tick);
                }

                requestAnimationFrame(tick);
            });
        },
        { threshold: 0.4 }
    );
    countObserver.observe(projectsCountEl);
}

/* --------------------------------------------------
   9. 3D Neural network & latent-space canvas
   -------------------------------------------------- */

const neuralCanvas = document.getElementById('neuralBg');

if (neuralCanvas && !prefersReducedMotion) {
    const ctx = neuralCanvas.getContext('2d');
    if (ctx) {
        let width = 0;
        let height = 0;
        let dpr = 1;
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
                coral: parseColor(styles.getPropertyValue('--coral').trim(), '#F2552F'),
                muted: parseColor(styles.getPropertyValue('--muted').trim(), '#566075')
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

        const nodes = [];
        const edges = [];
        const pulses = [];

        function buildNetwork() {
            nodes.length = 0;
            edges.length = 0;
            pulses.length = 0;

            const isCompact = width < 768;
            const count = isCompact ? 34 : 64;
            const spreadX = Math.max(width * 0.62, 420);
            const spreadY = Math.max(height * 0.58, 360);
            const spreadZ = 340;

            for (let i = 0; i < count; i++) {
                // Bias a portion of nodes into a structured multi-layer neural cluster
                const isStructured = i < count * 0.55;
                let x, y, z;
                if (isStructured) {
                    const layer = i % 4; // 4-layer neural depth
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
                    radius: 1.6 + Math.random() * 2.0,
                    accent: Math.random() < 0.22 ? 'coral' : 'blue',
                    flash: 0
                });
            }

            const maxDist = isCompact ? 175 : 210;
            for (let i = 0; i < nodes.length; i++) {
                let connections = 0;
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].bx - nodes[j].bx;
                    const dy = nodes[i].by - nodes[j].by;
                    const dz = nodes[i].bz - nodes[j].bz;
                    const dist = Math.hypot(dx, dy, dz);
                    if (dist < maxDist && connections < 4) {
                        edges.push({ a: i, b: j, dist: dist });
                        connections++;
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
            if (!edges.length || pulses.length > 18) return;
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

        let bgRafId = null;
        let lastPulseAt = 0;

        function renderNeural(now) {
            if (document.hidden) {
                bgRafId = null;
                return;
            }

            const t = now * 0.001;
            if (now - lastPulseAt > 240) {
                spawnPulse();
                lastPulseAt = now;
            }

            smoothX += (pointerX - smoothX) * 0.04;
            smoothY += (pointerY - smoothY) * 0.04;

            const scrollRatio = Math.min(window.scrollY / Math.max(document.documentElement.scrollHeight - height, 1), 1);
            const rotY = t * 0.08 + smoothX * 0.28 + scrollRatio * 0.65;
            const rotX = Math.sin(t * 0.14) * 0.09 - smoothY * 0.22 + scrollRatio * 0.25;

            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);

            const focal = 720;
            const cx = width * 0.54;
            const cy = height * 0.46;

            ctx.clearRect(0, 0, width, height);

            const projected = new Array(nodes.length);
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                const driftX = n.bx + Math.sin(t * n.speed + n.phase) * 9;
                const driftY = n.by + Math.cos(t * n.speed * 0.9 + n.phase) * 9;
                const driftZ = n.bz + Math.sin(t * n.speed * 0.7 + n.phase) * 12;

                // 3D rotation around Y then X
                const x1 = driftX * cosY - driftZ * sinY;
                const z1 = driftX * sinY + driftZ * cosY;
                const y2 = driftY * cosX - z1 * sinX;
                const z2 = driftY * sinX + z1 * cosX;

                const depth = focal + z2 + 240;
                const scale = depth > 40 ? focal / depth : 0.01;
                const sx = cx + x1 * scale;
                const sy = cy + y2 * scale;
                const depthAlpha = Math.max(0.12, Math.min(1, (320 - z2) / 540));

                n.flash *= 0.93;
                projected[i] = { x: sx, y: sy, z: z2, scale: scale, alpha: depthAlpha };
            }

            const baseEdgeAlpha = palette.dark ? 0.16 : 0.11;
            const baseNodeAlpha = palette.dark ? 0.55 : 0.42;

            // Draw 3D synaptic edges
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

            // Draw traveling 3D neural activation pulses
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

                // Soft glowing trail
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

            // Draw 3D nodes (back-to-front sorted by z)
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
                    ctx.strokeStyle = rgba(rgb, n.flash * p.alpha * 0.55);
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

            bgRafId = requestAnimationFrame(renderNeural);
        }

        resizeCanvas();
        let resizeTimer = null;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resizeCanvas, 160);
        });

        document.addEventListener('visibilitychange', function () {
            if (!document.hidden && !bgRafId) {
                bgRafId = requestAnimationFrame(renderNeural);
            }
        });

        bgRafId = requestAnimationFrame(renderNeural);
    }
}

/* --------------------------------------------------
   10. Contact form
   -------------------------------------------------- */

const contactForm = document.getElementById('ctForm');

if (contactForm) {
    const submitBtn = document.getElementById('ctSubmit');
    const statusEl = document.getElementById('ctStatus');
    const nameInput = document.getElementById('fi-name');
    const emailInput = document.getElementById('fi-email');
    const messageInput = document.getElementById('fi-msg');

    function setStatus(message, kind) {
        if (!statusEl) return;
        statusEl.textContent = message;
        statusEl.className = kind ? 'form-status ' + kind : 'form-status';
    }

    contactForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const message = messageInput.value.trim();

        if (!name) {
            setStatus('Please enter your name.', 'error');
            nameInput.focus();
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setStatus('Please enter a valid email address.', 'error');
            emailInput.focus();
            return;
        }
        if (!message) {
            setStatus('Please enter a message.', 'error');
            messageInput.focus();
            return;
        }

        if (!FORMSPREE_ID) {
            const subject = encodeURIComponent('Portfolio message from ' + name);
            const body = encodeURIComponent(message + '\n\nFrom: ' + name + ' <' + email + '>');
            setStatus('Opening your email app — press send there to deliver the message.', 'success');
            window.location.href = 'mailto:gokul.sakunthala@gmail.com?subject=' + subject + '&body=' + body;
            return;
        }

        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        setStatus('', '');

        try {
            const response = await fetch('https://formspree.io/f/' + FORMSPREE_ID, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ name: name, email: email, message: message })
            });

            if (!response.ok) {
                throw new Error('Formspree returned status ' + response.status);
            }

            setStatus('Thanks — your message has been sent.', 'success');
            contactForm.reset();
        } catch (error) {
            setStatus('Sorry, the message could not be sent. Please email me directly instead.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}
