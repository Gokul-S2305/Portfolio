/* ==================================================
   Gokul S — portfolio script
   1. Scroll progress
   2. Typewriter (hero)
   3. Magnetic hero buttons
   4. Model-card tilt + card spotlight/glow
   5. Active-nav pill (IntersectionObserver)
   6. Fact count-up
   7. Contact form (Formspree, or mailto fallback)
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
        'building ranking engines',
        'shipping full-stack AI apps',
        'working with IoT data',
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
   3. Magnetic hero buttons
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
            btn.style.transform = 'translate(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px)';
        });
        btn.addEventListener('pointerleave', function () {
            btn.style.transform = '';
        });
    });
}

/* --------------------------------------------------
   4. Spotlight variables (--mx / --my) for cards
   -------------------------------------------------- */

function trackPointer(event, el) {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
    el.style.setProperty('--my', (event.clientY - rect.top) + 'px');
}

document.querySelectorAll('.proj').forEach(function (card) {
    card.addEventListener('pointermove', function (event) {
        trackPointer(event, card);
    });
});

/* Model-card tilt + glow (mouse only, motion allowed) */
const modelCard = document.getElementById('modelCard');

if (modelCard) {
    // Entry animation: rows stagger in once on load (the page's only entrance)
    requestAnimationFrame(function () {
        modelCard.classList.add('card-in');
    });

    modelCard.addEventListener('pointermove', function (event) {
        trackPointer(event, modelCard);
        if (prefersReducedMotion || !finePointer) return;
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const rect = modelCard.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rotateY = (px - 0.5) * 16;
        const rotateX = (0.5 - py) * 16;
        modelCard.style.transform =
            'rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg)';
    });

    modelCard.addEventListener('pointerleave', function () {
        modelCard.style.transform = '';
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
   7. Contact form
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
