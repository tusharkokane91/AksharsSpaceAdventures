/**
 * Akshar's Space Adventure — Particle System
 */

class ParticleLayer {
    constructor(canvas, type) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.type = type;
        this.particles = [];
        this.running = false;
    }
    init() {
        const dpr = window.devicePixelRatio || 2;
        // Fall back to StPageFlip config when canvas parent is hidden
        const W = this.canvas.offsetWidth  || 550;
        const H = this.canvas.offsetHeight || 700;
        this.canvas.width = W * dpr;
        this.canvas.height = H * dpr;
        this.ctx.scale(dpr, dpr);
        this.W = W; this.H = H;
        const configs = {
            twinkle: { count:35, colors:['#fff','#fffde7'], sizeRange:[0.5,2], speed:0.005 },
            sparkle: { count:40, colors:['#ffd54f','#fff8e1','#ffab00'], sizeRange:[0.8,2.5], speed:0.01 },
            magic:   { count:50, colors:['#ffd700','#ff9800','#fff176'], sizeRange:[1,3], speed:0.012 },
            streak:  { count:30, colors:['#fff','#ffcc00'], sizeRange:[0.5,1.5], speed:0.04, streaks:true },
            stars:   { count:60, colors:['#fff','#e1bee7','#81d4fa'], sizeRange:[0.5,2], speed:0.004 },
            dust:    { count:20, colors:['#c8c0b0','#e8e0d0'], sizeRange:[0.5,1.5], speed:0.003 },
            rainbow: { count:55, colors:['#f48fb1','#81d4fa','#a5d6a7','#fff176','#ce93d8'], sizeRange:[0.8,2.5], speed:0.008 },
            firefly: { count:15, colors:['#b39ddb','#e1bee7','#ffd54f'], sizeRange:[1,2.5], speed:0.003 },
        };
        const cfg = configs[this.type] || configs.twinkle;
        this.particles = [];
        for (let i = 0; i < cfg.count; i++) {
            this.particles.push({
                x: Math.random()*W, y: Math.random()*H,
                r: cfg.sizeRange[0]+Math.random()*(cfg.sizeRange[1]-cfg.sizeRange[0]),
                color: cfg.colors[Math.floor(Math.random()*cfg.colors.length)],
                phase: Math.random()*Math.PI*2,
                speed: cfg.speed*(0.5+Math.random()),
                vy: cfg.streaks ? 1+Math.random()*3 : 0,
            });
        }
        this.cfg = cfg;
    }
    start() { this.running = true; this.animate(); }
    stop() { this.running = false; }
    animate() {
        if (!this.running) return;
        const ctx = this.ctx;
        ctx.clearRect(0,0,this.W,this.H);
        const t = Date.now()*0.001;
        this.particles.forEach(p => {
            const f = Math.sin(t*p.speed*100+p.phase)*0.4+0.6;
            if (this.cfg.streaks) {
                p.y += p.vy;
                if (p.y > this.H) { p.y=-5; p.x=Math.random()*this.W; }
                ctx.strokeStyle=p.color; ctx.globalAlpha=f*0.5; ctx.lineWidth=p.r*0.5;
                ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x, p.y+6+p.vy*3); ctx.stroke();
            } else {
                ctx.globalAlpha=f; ctx.fillStyle=p.color;
                ctx.beginPath(); ctx.arc(p.x,p.y, p.r*f, 0,Math.PI*2); ctx.fill();
            }
        });
        ctx.globalAlpha=1;
        requestAnimationFrame(() => this.animate());
    }
}
