// =============================================
// GOKUL S — AURORA PORTFOLIO JS
// =============================================

/* ---- SVG Gradients (needed for ring & preloader) ---- */
const svgNS = 'http://www.w3.org/2000/svg';
const defs = document.createElementNS(svgNS, 'svg');
defs.setAttribute('style', 'position:absolute;width:0;height:0');
defs.innerHTML = `<defs>
  <linearGradient id="rg" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#7c3aed"/>
    <stop offset="100%" stop-color="#c026d3"/>
  </linearGradient>
  <linearGradient id="plGrad" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#7c3aed"/>
    <stop offset="50%" stop-color="#c026d3"/>
    <stop offset="100%" stop-color="#06b6d4"/>
  </linearGradient>
</defs>`;
document.body.prepend(defs);

/* ---- Preloader ---- */
const PL = document.getElementById('preloader');
const CIRC = document.getElementById('plCircle');
const PCT = document.getElementById('plPct');
const CIRC_LEN = 251;
let prog = 0;
const loadTick = setInterval(() => {
    prog += Math.random() * 16;
    if (prog >= 100) { prog = 100; clearInterval(loadTick); setTimeout(() => PL.classList.add('gone'), 400); }
    CIRC.style.strokeDashoffset = CIRC_LEN - (CIRC_LEN * prog / 100);
    PCT.textContent = Math.round(prog) + '%';
}, 70);

/* ---- Custom Cursor ---- */
const cDot = document.getElementById('cDot');
const cRing = document.getElementById('cRing');
let rx = 0, ry = 0, dx = 0, dy = 0;
document.addEventListener('mousemove', e => { dx = e.clientX; dy = e.clientY; });
(function moveCursor() {
    rx += (dx - rx) * .1; ry += (dy - ry) * .1;
    cDot.style.left = dx + 'px'; cDot.style.top = dy + 'px';
    cRing.style.left = rx + 'px'; cRing.style.top = ry + 'px';
    requestAnimationFrame(moveCursor);
})();
document.querySelectorAll('a,button,.proj-card,.cb,.ev,.et-card,.ct-card,.fact').forEach(el => {
    el.addEventListener('mouseenter', () => cRing.classList.add('big'));
    el.addEventListener('mouseleave', () => cRing.classList.remove('big'));
});

/* ---- Scroll Progress ---- */
const SB = document.getElementById('scrollBar');
const NAV = document.getElementById('nav');
window.addEventListener('scroll', () => {
    const max = document.body.scrollHeight - window.innerHeight;
    SB.style.width = (window.scrollY / max * 100) + '%';
    NAV.classList.toggle('scrolled', window.scrollY > 50);
    updateNav();
});

/* ---- Burger ---- */
document.getElementById('burger').addEventListener('click', () => {
    document.getElementById('mobNav').classList.toggle('open');
});
document.querySelectorAll('.mob-nav a').forEach(a =>
    a.addEventListener('click', () => document.getElementById('mobNav').classList.remove('open'))
);

/* ---- Typed Text ---- */
const roles = ['Python & AI', 'Machine Learning', 'Data Science', 'Deep Learning', 'IoT Systems', 'Gen AI Apps'];
let ri = 0, ci = 0, del = false;
const TYPED = document.getElementById('typed');
const TYPE_SPD = 85, DEL_SPD = 45;
function typeLoop() {
    const cur = roles[ri];
    TYPED.textContent = del ? cur.slice(0, ci - 1) : cur.slice(0, ci + 1);
    del ? ci-- : ci++;
    if (!del && ci === cur.length) { del = true; setTimeout(typeLoop, 2000); return; }
    if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; setTimeout(typeLoop, 400); return; }
    setTimeout(typeLoop, del ? DEL_SPD : TYPE_SPD);
}
setTimeout(typeLoop, 1400);

/* ---- Particle Canvas ---- */
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let W, H, parts = [];
function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
resize(); window.addEventListener('resize', resize);
class P {
    constructor() { this.r(); }
    r() {
        this.x = Math.random() * W; this.y = Math.random() * H;
        this.vx = (Math.random() - .5) * .3; this.vy = (Math.random() - .5) * .3;
        this.sz = Math.random() * 1.5 + .3;
        this.a = Math.random() * .3 + .05;
        this.c = ['124,58,237', '192,38,211', '6,182,212'][Math.floor(Math.random() * 3)];
    }
    step() {
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.r();
    }
    draw() {
        ctx.beginPath(); ctx.arc(this.x, this.y, this.sz, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.c},${this.a})`; ctx.fill();
    }
}
for (let i = 0; i < 60; i++) parts.push(new P());
let mx = -999, my = -999;
window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
(function frame() {
    ctx.clearRect(0, 0, W, H);
    parts.forEach(p => {
        const mdx = p.x - mx, mdy = p.y - my, md = Math.hypot(mdx, mdy);
        if (md < 90) { p.vx += mdx / md * .25; p.vy += mdy / md * .25; }
        p.step(); p.draw();
    });
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
        const d = Math.hypot(parts[i].x - parts[j].x, parts[i].y - parts[j].y);
        if (d < 100) {
            ctx.beginPath(); ctx.moveTo(parts[i].x, parts[i].y); ctx.lineTo(parts[j].x, parts[j].y);
            ctx.strokeStyle = `rgba(124,58,237,${.06 * (1 - d / 100)})`; ctx.lineWidth = .5; ctx.stroke();
        }
    }
    requestAnimationFrame(frame);
})();

/* ---- Intersection Observer ---- */
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('vis');
        // skill bars
        e.target.querySelectorAll && e.target.querySelectorAll('.skb').forEach(b => b.classList.add('vis'));
        e.target.querySelectorAll && e.target.querySelectorAll('.ring-item').forEach(r => r.classList.add('vis'));
        e.target.querySelectorAll && e.target.querySelectorAll('.ssl').forEach(s => s.classList.add('vis'));
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal,.sk-block,.et-card,.exp-card,.proj-card,.cb,.ev,.ct-card,.ct-form,.fact,.about-card-left,.about-body').forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 0.1 + 's';
    io.observe(el);
});

// individual skill items
document.querySelectorAll('.skb,.ring-item,.ssl').forEach(el => io.observe(el));

// score fills
document.querySelectorAll('.et-card').forEach(el => io.observe(el));

/* ---- 3D Tilt on project cards ---- */
document.querySelectorAll('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `translateY(-10px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg)`;
        card.style.transition = 'box-shadow .4s,border-color .4s';
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'all .4s cubic-bezier(.4,0,.2,1)';
    });
});

/* ---- Cert Tabs ---- */
function tab(t) {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.getElementById('tab' + (t === 'certs' ? 'Certs' : 'Events')).classList.add('active');
    document.getElementById('pane' + (t === 'certs' ? 'Certs' : 'Events')).classList.add('active');
}

/* ---- Contact form → Gmail ---- */
function sendMsg(e) {
    e.preventDefault();
    const name = document.getElementById('fi-name').value.trim();
    const subj = document.getElementById('fi-subj').value.trim() || 'Portfolio Contact';
    const msg = document.getElementById('fi-msg').value.trim();
    const url = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent('gokul.sakunthala@gmail.com')}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(`Hi Gokul,\n\nMy name is ${name}.\n\n${msg}\n\n— ${name}`)}`;
    window.open(url, '_blank', 'noopener');
    const ok = document.getElementById('ctOk');
    ok.style.display = 'block'; e.target.reset();
    setTimeout(() => ok.style.display = 'none', 5000);
}

/* ---- Active nav ---- */
const secs = document.querySelectorAll('section[id]');
const nls = document.querySelectorAll('.nav-list a');
function updateNav() {
    let cur = '';
    secs.forEach(s => { if (window.scrollY >= s.offsetTop - 80) cur = s.id; });
    nls.forEach(l => l.style.color = l.getAttribute('href') === '#' + cur ? 'var(--v)' : '');
}

/* ---- Button ripple ---- */
document.querySelectorAll('.btn-glow,.btn-ghost').forEach(btn => {
    btn.addEventListener('click', e => {
        const r = btn.getBoundingClientRect();
        const sz = Math.max(r.width, r.height) * 2;
        const span = document.createElement('span');
        Object.assign(span.style, {
            position: 'absolute', borderRadius: '50%', transform: 'scale(0)',
            animation: 'ripple .6s linear', pointerEvents: 'none',
            background: 'rgba(255,255,255,.2)', width: sz + 'px', height: sz + 'px',
            left: (e.clientX - r.left - sz / 2) + 'px', top: (e.clientY - r.top - sz / 2) + 'px'
        });
        btn.style.position = 'relative'; btn.style.overflow = 'hidden';
        btn.appendChild(span);
        setTimeout(() => span.remove(), 700);
    });
});

/* ---- Count-up for hero stats ---- */
function countUp(el, target, suffix = '') {
    let start = 0, dur = 1800, step = target / dur * 16;
    const tick = () => {
        start = Math.min(start + step, target);
        el.textContent = (Number.isInteger(target) ? Math.round(start) : start.toFixed(1)) + suffix;
        if (start < target) requestAnimationFrame(tick);
    };
    tick();
}

const hsIO = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    document.querySelectorAll('.hs-n').forEach(el => {
        const raw = el.textContent;
        const num = parseFloat(raw);
        const suf = raw.replace(/[\d.]/g, '');
        countUp(el, num, suf);
    });
    hsIO.disconnect();
}, { threshold: .5 });
const statsEl = document.querySelector('.hero-stats');
if (statsEl) hsIO.observe(statsEl);

/* ---- inject ripple keyframe ---- */
const st = document.createElement('style');
st.textContent = '@keyframes ripple{to{transform:scale(1.5);opacity:0}}';
document.head.appendChild(st);
