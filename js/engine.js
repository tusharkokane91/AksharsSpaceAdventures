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

        stars.forEach(s => {
            const a = s.alpha*(Math.sin(t*s.speed*50+s.phase)*0.35+0.65);
            ctx.fillStyle=`rgba(${s.color},${a})`;
            ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
        });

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
   BOOK ENGINE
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
let visitedPages = new Set([0]);
let animatedPages = new Set();

function initBook() {
    const bookEl = document.getElementById('book');
    const pages = bookEl.querySelectorAll('.page');

    // Initialize StPageFlip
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

    // Handle image loading states for smooth fade-in
    document.querySelectorAll('.scene-img').forEach(img => {
        img.classList.add('loading');

        if (img.complete && img.naturalHeight !== 0) {
            img.classList.remove('loading');
            img.classList.add('loaded');
        }

        img.addEventListener('load', () => {
            img.classList.remove('loading');
            img.classList.add('loaded');
        });

        img.addEventListener('error', () => {
            img.classList.remove('loading');
            img.classList.add('error');
        });
    });

    // Init particles after layout is stable
    requestAnimationFrame(() => requestAnimationFrame(() => {
        document.querySelectorAll('.particle-canvas').forEach(c => {
            const layer = new ParticleLayer(c, c.dataset.particles);
            layer.init();
            particleLayers.set(c, layer);
        });

        activateParticles(0);

        // Mark cover as content-visible immediately
        const firstPage = document.querySelector('.page');
        if (firstPage) firstPage.classList.add('content-visible');
    }));

    // Page flip events
    pageFlip.on('flip', (e) => {
        currentPage = e.data;
        visitedPages.add(currentPage);
        updateProgressDots();
        activateParticles(currentPage);

        // Animate BOTH pages of the visible spread
        // With showCover:true — page 0 is cover (single), then 1-2, 3-4, 5-6… spreads
        const totalPages = pages.length;
        animatePageContent(currentPage);
        if (currentPage > 0 && currentPage < totalPages - 1) {
            // Odd page = left side → partner is +1 (right side)
            // Even page = right side → partner is -1 (left side)
            const partner = currentPage % 2 === 1 ? currentPage + 1 : currentPage - 1;
            if (partner >= 0 && partner < totalPages) {
                animatePageContent(partner);
            }
        }

        hideSwipeHint();
    });

    // Navigation buttons
    document.getElementById('start-btn').addEventListener('click', () => pageFlip.flipNext());
    document.getElementById('restart-btn').addEventListener('click', () => pageFlip.flip(0));
    document.getElementById('nav-prev').addEventListener('click', () => pageFlip.flipPrev());
    document.getElementById('nav-next').addEventListener('click', () => pageFlip.flipNext());

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); pageFlip.flipNext(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); pageFlip.flipPrev(); }
        if (e.key === 'f' || e.key === 'F') { toggleFullscreen(); }
        if (e.key === 'Escape' && document.fullscreenElement) { exitFullscreen(); }
    });

    // Re-init particles on resize
    window.addEventListener('resize', () => {
        particleLayers.forEach(layer => layer.init());
    });

    // Initialize controls
    initFullscreenButton();
    initProgressDots();
    initSwipeHint();
}

/* ═══════════════════════════════════════
   PROGRESS DOTS
   ═══════════════════════════════════════ */

function initProgressDots() {
    const dots = document.querySelectorAll('.progress-dots .dot');
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const pageNum = parseInt(dot.dataset.page);
            if (pageFlip && !isNaN(pageNum)) {
                pageFlip.flip(pageNum);
            }
        });
    });
    updateProgressDots();
}

function updateProgressDots() {
    const dots = document.querySelectorAll('.progress-dots .dot');
    dots.forEach(dot => {
        const pageNum = parseInt(dot.dataset.page);
        dot.classList.remove('active');
        if (pageNum === currentPage) {
            dot.classList.add('active');
        }
        if (visitedPages.has(pageNum)) {
            dot.classList.add('visited');
        }
    });
}

/* ═══════════════════════════════════════
   FULLSCREEN
   ═══════════════════════════════════════ */

function initFullscreenButton() {
    const btn = document.getElementById('fullscreen-btn');
    if (!btn) return;

    btn.addEventListener('click', toggleFullscreen);

    // Listen for fullscreen changes
    document.addEventListener('fullscreenchange', updateFullscreenUI);
    document.addEventListener('webkitfullscreenchange', updateFullscreenUI);
}

function toggleFullscreen() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        enterFullscreen();
    } else {
        exitFullscreen();
    }
}

function enterFullscreen() {
    const el = document.documentElement;
    if (el.requestFullscreen) {
        el.requestFullscreen();
    } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
    }
}

function exitFullscreen() {
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    }
}

function updateFullscreenUI() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        document.body.classList.add('fullscreen');
    } else {
        document.body.classList.remove('fullscreen');
    }
}

/* ═══════════════════════════════════════
   SWIPE HINT (Mobile)
   ═══════════════════════════════════════ */

function initSwipeHint() {
    const hint = document.getElementById('swipe-hint');
    if (!hint) return;

    // Only show on touch devices
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isTouchDevice) {
        setTimeout(() => {
            hint.classList.add('visible');
        }, 2000);
    }
}

function hideSwipeHint() {
    const hint = document.getElementById('swipe-hint');
    if (!hint) return;
    hint.classList.add('fade-out');
    setTimeout(() => {
        hint.classList.remove('visible');
    }, 500);
}

/* ═══════════════════════════════════════
   PARTICLE SYSTEM
   ═══════════════════════════════════════ */

function activateParticles(pageIndex) {
    particleLayers.forEach(layer => layer.stop());
    const pages = document.querySelectorAll('.page');
    if (pages[pageIndex]) {
        const pc = pages[pageIndex].querySelector('.particle-canvas');
        if (pc && particleLayers.has(pc)) particleLayers.get(pc).start();
    }
}

/* ═══════════════════════════════════════
   PAGE ANIMATIONS
   ═══════════════════════════════════════ */

function animatePageContent(pageIndex) {
    const pages = document.querySelectorAll('.page');
    const page = pages[pageIndex];
    if (!page) return;

    // Add content-visible class — CSS transition handles text fade-in
    // Class persists on the DOM element so revisits don't re-animate
    if (page.classList.contains('content-visible')) return;
    page.classList.add('content-visible');

    // Speech bubbles use anime.js (they need scale animation)
    page.querySelectorAll('.speech-bubble').forEach(bubble => {
        const delay = parseInt(bubble.dataset.delay) || 500;
        anime({ targets: bubble, opacity: [0, 1], scale: [0.5, 1], duration: 500, delay, easing: 'easeOutBack' });
    });

    const theEnd = page.querySelector('.the-end');
    if (theEnd) {
        anime({ targets: theEnd, opacity: [0, 1], scale: [0.7, 1], duration: 800, delay: 800, easing: 'easeOutBack' });
    }

    if (page.dataset.scene === 'liftoff') {
        runCountdown(page);
    }
}

function runCountdown(page) {
    const el = page.querySelector('.countdown-num');
    if (!el) return;
    const nums = ['3', '2', '1', 'GO!'];
    let i = 0;
    const iv = setInterval(() => {
        if (i < nums.length) {
            el.textContent = nums[i];
            anime({ targets: el, opacity: [1, i < 3 ? 0.3 : 1], scale: [2.5, 1], duration: 750, easing: 'easeOutExpo' });
            i++;
        } else {
            clearInterval(iv);
            anime({ targets: el, opacity: 0, duration: 400, easing: 'easeOutQuad' });
        }
    }, 850);
}

/* ═══════════════════════════════════════
   LOADING + INIT
   ═══════════════════════════════════════ */

function showLoading() {
    const fill = document.querySelector('.loader-fill');
    let progress = 0;
    const iv = setInterval(() => {
        progress += Math.random() * 25 + 10;
        if (progress >= 100) {
            progress = 100;
            clearInterval(iv);
            fill.style.width = '100%';
            setTimeout(() => {
                document.getElementById('loading-screen').classList.add('hidden');
            }, 400);
        } else {
            fill.style.width = progress + '%';
        }
    }, 200);
}

document.addEventListener('DOMContentLoaded', () => {
    initAmbient();
    showLoading();
    setTimeout(() => { initBook(); }, 1200);
});
