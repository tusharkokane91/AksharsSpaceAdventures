/**
 * Akshar's Space Adventure — Book Engine, Ambient Background & Loading
 */

function initAmbient() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let shootingStars = [];

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        stars = [];
        for (let i = 0; i < 120; i++) {
            stars.push({
                x: Math.random()*canvas.width, y: Math.random()*canvas.height,
                r: Math.random()*1.5+0.2,
                alpha: Math.random()*0.5+0.1,
                speed: Math.random()*0.005+0.002,
                phase: Math.random()*Math.PI*2,
                color: ['255,255,245','255,240,200','200,210,255','255,220,180'][Math.floor(Math.random()*4)],
            });
        }
    }

    function maybeShootingStar() {
        if (Math.random() < 0.003 && shootingStars.length < 2) {
            shootingStars.push({
                x: Math.random()*canvas.width*0.8,
                y: Math.random()*canvas.height*0.4,
                vx: 4+Math.random()*4, vy: 2+Math.random()*2,
                life: 1, decay: 0.015+Math.random()*0.01,
            });
        }
    }

    function draw() {
        ctx.clearRect(0,0,canvas.width,canvas.height);
        const t = Date.now()*0.001;

        // Stars with warm/cool color variation
        stars.forEach(s => {
            const a = s.alpha*(Math.sin(t*s.speed*50+s.phase)*0.35+0.65);
            ctx.fillStyle=`rgba(${s.color},${a})`;
            ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
        });

        // Shooting stars
        maybeShootingStar();
        shootingStars = shootingStars.filter(ss => {
            ss.x += ss.vx; ss.y += ss.vy; ss.life -= ss.decay;
            if (ss.life <= 0) return false;
            ctx.save();
            const g = ctx.createLinearGradient(ss.x-ss.vx*8, ss.y-ss.vy*8, ss.x, ss.y);
            g.addColorStop(0, `rgba(255,255,255,0)`);
            g.addColorStop(1, `rgba(255,255,220,${ss.life*0.6})`);
            ctx.strokeStyle = g; ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(ss.x-ss.vx*8, ss.y-ss.vy*8);
            ctx.lineTo(ss.x, ss.y);
            ctx.stroke();
            ctx.beginPath(); ctx.arc(ss.x, ss.y, 1.5*ss.life, 0, Math.PI*2);
            ctx.fillStyle = `rgba(255,255,220,${ss.life*0.8})`; ctx.fill();
            ctx.restore();
            return true;
        });

        requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener('resize', resize);
    draw();
}


/* ═══════════════════════════════════════
   5. BOOK ENGINE
   ═══════════════════════════════════════ */

const CORNER_SVG = '<svg viewBox="0 0 30 30"><path d="M2 28 Q2 2 28 2" stroke-linecap="round"/><path d="M6 28 Q6 6 28 6" stroke-linecap="round" opacity=".5"/><circle cx="4" cy="4" r="1.5" fill="#ffd54f" opacity=".3"/></svg>';

function injectPageFrames() {
    document.querySelectorAll('.page:not(.page-cover)').forEach(page => {
        const frame = document.createElement('div');
        frame.className = 'page-frame';
        frame.innerHTML = ['tl','tr','bl','br'].map(pos =>
            `<div class="corner corner-${pos}">${CORNER_SVG}</div>`
        ).join('');
        page.appendChild(frame);
    });
}

let pageFlip = null;
let currentPage = 0;
let particleLayers = new Map();

function initBook() {
    const bookEl = document.getElementById('book');
    const pages = bookEl.querySelectorAll('.page');

    // Initialize StPageFlip FIRST so pages get their final dimensions
    pageFlip = new St.PageFlip(bookEl, {
        width: 550, height: 700, size: 'stretch',
        minWidth: 280, maxWidth: 900, minHeight: 400, maxHeight: 1200,
        showCover: true, mobileScrollSupport: false, swipeDistance: 30,
        useMouseEvents: true, flippingTime: 700, startZIndex: 0,
        autoSize: true, drawShadow: true, maxShadowOpacity: 0.3,
    });
    pageFlip.loadFromHTML(pages);

    // Inject decorative golden frames into story pages
    injectPageFrames();

    // Paint scenes AFTER page-flip has laid out pages (so canvases have real dimensions)
    // Use double-rAF to ensure layout has been fully calculated
    requestAnimationFrame(() => requestAnimationFrame(() => {
        document.querySelectorAll('.scene-canvas').forEach(c => {
            ScenePainter.paint(c, c.dataset.bg);
        });

        // Init particles after layout is stable
        document.querySelectorAll('.particle-canvas').forEach(c => {
            const layer = new ParticleLayer(c, c.dataset.particles);
            layer.init();
            particleLayers.set(c, layer);
        });

        activateParticles(0);
    }));

    pageFlip.on('flip', (e) => {
        currentPage = e.data;
        updatePageIndicator();
        activateParticles(currentPage);
        animatePageContent(currentPage);
    });

    document.getElementById('start-btn').addEventListener('click', () => pageFlip.flipNext());
    document.getElementById('restart-btn').addEventListener('click', () => pageFlip.flip(0));
    document.getElementById('nav-prev').addEventListener('click', () => pageFlip.flipPrev());
    document.getElementById('nav-next').addEventListener('click', () => pageFlip.flipNext());

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); pageFlip.flipNext(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); pageFlip.flipPrev(); }
    });

    // Repaint canvases on resize (resizing clears canvas buffers)
    window.addEventListener('resize', () => {
        document.querySelectorAll('.scene-canvas').forEach(c => {
            ScenePainter.paint(c, c.dataset.bg);
        });
        particleLayers.forEach(layer => layer.init());
    });
}

function updatePageIndicator() {
    const el = document.getElementById('current-page-num');
    if (!el) return;
    const total = document.querySelectorAll('.page').length;
    if (currentPage === 0) el.textContent = 'Cover';
    else if (currentPage >= total - 1) el.textContent = 'Back';
    else el.textContent = `Page ${currentPage} of 11`;
}

function activateParticles(pageIndex) {
    particleLayers.forEach(layer => layer.stop());
    const pages = document.querySelectorAll('.page');
    if (pages[pageIndex]) {
        const pc = pages[pageIndex].querySelector('.particle-canvas');
        if (pc && particleLayers.has(pc)) particleLayers.get(pc).start();
    }
}

function animatePageContent(pageIndex) {
    const pages = document.querySelectorAll('.page');
    const page = pages[pageIndex];
    if (!page) return;
    const textArea = page.querySelector('.page-text');
    if (textArea) anime({ targets:textArea, opacity:[0,1], translateY:[15,0], duration:600, delay:300, easing:'easeOutQuad' });
    page.querySelectorAll('.speech-bubble').forEach(bubble => {
        const delay = parseInt(bubble.dataset.delay)||500;
        anime({ targets:bubble, opacity:[0,1], scale:[0.5,1], duration:500, delay, easing:'easeOutBack' });
    });
    const theEnd = page.querySelector('.the-end');
    if (theEnd) anime({ targets:theEnd, opacity:[0,1], scale:[0.7,1], duration:800, delay:800, easing:'easeOutBack' });
    if (page.dataset.scene === 'liftoff') runCountdown(page);
}

function runCountdown(page) {
    const el = page.querySelector('.countdown-num');
    if (!el) return;
    const nums = ['3','2','1','GO!'];
    let i = 0;
    const iv = setInterval(() => {
        if (i < nums.length) {
            el.textContent = nums[i];
            anime({ targets:el, opacity:[1, i<3?0.3:1], scale:[2.5,1], duration:750, easing:'easeOutExpo' });
            i++;
        } else {
            clearInterval(iv);
            anime({ targets:el, opacity:0, duration:400, easing:'easeOutQuad' });
        }
    }, 850);
}


/* ═══════════════════════════════════════
   6. LOADING + INIT
   ═══════════════════════════════════════ */

function showLoading() {
    const fill = document.querySelector('.loader-fill');
    let progress = 0;
    const iv = setInterval(() => {
        progress += Math.random()*25+10;
        if (progress >= 100) {
            progress = 100; clearInterval(iv);
            fill.style.width = '100%';
            setTimeout(() => { document.getElementById('loading-screen').classList.add('hidden'); }, 400);
        } else {
            fill.style.width = progress+'%';
        }
    }, 200);
}

document.addEventListener('DOMContentLoaded', () => {
    initAmbient();
    showLoading();
    setTimeout(() => { initBook(); }, 1200);
});
