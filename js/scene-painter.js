/**
 * Akshar's Space Adventure — ScenePainter Core
 * Background helpers: glow, stars, sparkle, blob, speedLines, halftone
 */


/* ═══════════════════════════════════════
   2. SCENE PAINTER
   ═══════════════════════════════════════ */

const ScenePainter = {
    // Cache for preloaded AI images
    _imageCache: {},
    _imageFailed: new Set(),

    paint(canvas, sceneName) {
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 2;

        // StPageFlip hides non-active pages (display:none), making
        // offsetWidth/Height 0. Fall back to the StPageFlip config
        // dimensions so hidden canvases still get painted correctly.
        const w = canvas.offsetWidth  || 550;
        const h = canvas.offsetHeight || 700;

        canvas.width  = w * dpr;
        canvas.height = h * dpr;
        ctx.scale(dpr, dpr);

        // Try AI-generated image first, fall back to canvas painting
        const imgPath = `images/generated/${sceneName}.png`;
        if (!this._imageFailed.has(sceneName)) {
            if (this._imageCache[sceneName]) {
                this._drawImage(ctx, this._imageCache[sceneName], w, h);
                return;
            }
            const img = new Image();
            img.onload = () => {
                this._imageCache[sceneName] = img;
                this._drawImage(ctx, img, w, h);
            };
            img.onerror = () => {
                this._imageFailed.add(sceneName);
                this._paintCanvas(ctx, sceneName, w, h);
            };
            img.src = imgPath;
            return;
        }

        this._paintCanvas(ctx, sceneName, w, h);
    },

    _drawImage(ctx, img, w, h) {
        // Cover the canvas while preserving aspect ratio (object-fit: cover)
        const scale = Math.max(w / img.width, h / img.height);
        const sw = w / scale, sh = h / scale;
        const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    },

    _paintCanvas(ctx, sceneName, w, h) {
        const painters = {
            cover: () => this.paintCover(ctx, w, h),
            bedroom: () => this.paintBedroom(ctx, w, h),
            star: () => this.paintStar(ctx, w, h),
            jet: () => this.paintJet(ctx, w, h),
            cockpit: () => this.paintCockpit(ctx, w, h),
            liftoff: () => this.paintLiftoff(ctx, w, h),
            space: () => this.paintSpace(ctx, w, h),
            moon: () => this.paintMoon(ctx, w, h),
            ellie: () => this.paintEllie(ctx, w, h),
            gigi: () => this.paintGigi(ctx, w, h),
            nebula: () => this.paintNebula(ctx, w, h),
            goodnight: () => this.paintGoodnight(ctx, w, h),
            back: () => this.paintBack(ctx, w, h),
        };
        if (painters[sceneName]) painters[sceneName]();
    },

    // ── BG helpers ──
    glow(ctx, x, y, r, color, a) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, this.rgba(color, a));
        g.addColorStop(1, this.rgba(color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
    },
    rgba(hex, a) {
        const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r},${g},${b},${a})`;
    },
    stars(ctx, W, H, n, bright) {
        for (let i = 0; i < n; i++) {
            const x = Math.random() * W, y = Math.random() * H;
            const r = Math.random() * (bright ? 2.2 : 1.4) + 0.3;
            const a = Math.random() * 0.6 + 0.3;
            ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,245,${a})`; ctx.fill();
        }
    },
    sparkle(ctx, x, y, size, color) {
        ctx.save(); ctx.translate(x, y); ctx.fillStyle = color || '#ffd54f';
        ctx.beginPath();
        for (let i = 0; i < 4; i++) { ctx.lineTo(0, -size); ctx.lineTo(size * 0.2, -size * 0.2); ctx.rotate(Math.PI / 2); }
        ctx.closePath(); ctx.fill(); ctx.restore();
    },
    blob(ctx, x, y, rx, ry, color, a) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
        g.addColorStop(0, this.rgba(color, a)); g.addColorStop(0.6, this.rgba(color, a * 0.4)); g.addColorStop(1, this.rgba(color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    },
    speedLines(ctx, cx, cy, W, H, count, len) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const r1 = 60 + Math.random() * 40;
            const r2 = r1 + len + Math.random() * len;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
            ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
            ctx.stroke();
        }
        ctx.restore();
    },
    halftone(ctx, x, y, w, h, color, density) {
        ctx.save();
        ctx.fillStyle = color;
        const step = density || 6;
        for (let hy = y; hy < y + h; hy += step) {
            for (let hx = x; hx < x + w; hx += step) {
                const dist = Math.sqrt((hx - x - w / 2) ** 2 + (hy - y - h / 2) ** 2);
                const maxDist = Math.sqrt((w / 2) ** 2 + (h / 2) ** 2);
                const r = (1 - dist / maxDist) * step * 0.3;
                if (r > 0.3) { ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill(); }
            }
        }
        ctx.restore();
    },

};
