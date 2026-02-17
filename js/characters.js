/**
 * Akshar's Space Adventure — Character Drawing Methods
 * Akshar, Zyro, Ellie, Gigi, Red Jet
 */

Object.assign(ScenePainter, {
    // ══════════════════════════════════════
    //  CHARACTER: AKSHAR
    // ══════════════════════════════════════
    akshar(ctx, x, y, s, opts) {
        opts = opts || {};
        ctx.save();
        ctx.translate(x, y);

        // ── Legs + boots ──
        outlined(ctx, () => {
            ctx.moveTo(-8 * s, 28 * s);
            ctx.lineTo(-8 * s, 42 * s);
            ctx.quadraticCurveTo(-8 * s, 46 * s, -12 * s, 46 * s);
            ctx.lineTo(-2 * s, 46 * s);
            ctx.lineTo(-2 * s, 28 * s);
            ctx.closePath();
        }, '#cc5500', s);
        outlined(ctx, () => {
            ctx.moveTo(2 * s, 28 * s);
            ctx.lineTo(2 * s, 42 * s);
            ctx.quadraticCurveTo(2 * s, 46 * s, 6 * s, 46 * s);
            ctx.lineTo(12 * s, 46 * s);
            ctx.quadraticCurveTo(13 * s, 46 * s, 13 * s, 44 * s);
            ctx.lineTo(8 * s, 44 * s);
            ctx.lineTo(8 * s, 28 * s);
            ctx.closePath();
        }, '#cc5500', s);

        // Boot soles
        outlined(ctx, () => { ctx.ellipse(-7 * s, 46 * s, 6 * s, 2.5 * s, 0, 0, Math.PI * 2); }, '#8B4513', s, 1.5);
        outlined(ctx, () => { ctx.ellipse(7 * s, 46 * s, 6 * s, 2.5 * s, 0, 0, Math.PI * 2); }, '#8B4513', s, 1.5);

        // ── Body (spacesuit torso) ──
        outlined(ctx, () => {
            ctx.moveTo(-14 * s, 8 * s);
            ctx.bezierCurveTo(-16 * s, 12 * s, -15 * s, 28 * s, -10 * s, 30 * s);
            ctx.lineTo(10 * s, 30 * s);
            ctx.bezierCurveTo(15 * s, 28 * s, 16 * s, 12 * s, 14 * s, 8 * s);
            ctx.closePath();
        }, C.suit, s);

        // Suit shadow (right side)
        shade(ctx, () => {
            ctx.moveTo(2 * s, 8 * s);
            ctx.bezierCurveTo(8 * s, 12 * s, 15 * s, 20 * s, 10 * s, 30 * s);
            ctx.lineTo(0, 30 * s);
            ctx.closePath();
        }, '#000', 0.12);

        // Zipper line
        ctx.beginPath();
        ctx.moveTo(0, 10 * s); ctx.lineTo(0, 28 * s);
        ctx.strokeStyle = '#E8A030'; ctx.lineWidth = 1.2 * s; ctx.stroke();

        // Collar
        outlined(ctx, () => {
            ctx.ellipse(0, 8 * s, 14 * s, 4 * s, 0, 0, Math.PI);
        }, '#FFa040', s, 1.5);

        // Mission patch (star on chest)
        ctx.save(); ctx.translate(-6 * s, 18 * s);
        ctx.fillStyle = '#ffd54f';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const r = 3 * s;
            ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();

        // ── Arms ──
        // Left arm (waving if opts.wave)
        ctx.save();
        ctx.translate(-14 * s, 14 * s);
        if (opts.wave) ctx.rotate(-0.8);
        outlined(ctx, () => {
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-4 * s, 2 * s, -10 * s, 8 * s, -12 * s, 14 * s);
            ctx.lineTo(-8 * s, 14 * s);
            ctx.bezierCurveTo(-6 * s, 10 * s, -2 * s, 4 * s, 0, 0);
        }, C.suit, s, 1.5);
        // Glove
        outlined(ctx, () => { ctx.arc(-10 * s, 15 * s, 4 * s, 0, Math.PI * 2); }, '#e8e8e8', s, 1.5);
        ctx.restore();

        // Right arm
        ctx.save();
        ctx.translate(14 * s, 14 * s);
        if (opts.point) ctx.rotate(0.6);
        outlined(ctx, () => {
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(4 * s, 2 * s, 10 * s, 8 * s, 12 * s, 14 * s);
            ctx.lineTo(8 * s, 14 * s);
            ctx.bezierCurveTo(6 * s, 10 * s, 2 * s, 4 * s, 0, 0);
        }, C.suit, s, 1.5);
        outlined(ctx, () => { ctx.arc(10 * s, 15 * s, 4 * s, 0, Math.PI * 2); }, '#e8e8e8', s, 1.5);
        ctx.restore();

        // ── Helmet (if space) ──
        if (opts.helmet) {
            outlined(ctx, () => {
                ctx.arc(0, -8 * s, 24 * s, 0, Math.PI * 2);
            }, 'rgba(200,230,255,0.12)', s, 1.5);
            // Visor reflection
            ctx.beginPath();
            ctx.arc(-8 * s, -14 * s, 8 * s, -0.8, 0.8);
            ctx.strokeStyle = 'rgba(255,255,255,0.2)';
            ctx.lineWidth = 2 * s;
            ctx.stroke();
        }

        // ── Head ──
        outlined(ctx, () => {
            ctx.moveTo(-14 * s, -6 * s);
            ctx.bezierCurveTo(-16 * s, -16 * s, -12 * s, -28 * s, 0, -30 * s);
            ctx.bezierCurveTo(12 * s, -28 * s, 16 * s, -16 * s, 14 * s, -6 * s);
            ctx.bezierCurveTo(12 * s, 4 * s, 6 * s, 8 * s, 0, 9 * s);
            ctx.bezierCurveTo(-6 * s, 8 * s, -12 * s, 4 * s, -14 * s, -6 * s);
        }, C.skin, s);

        // Face shadow
        shade(ctx, () => {
            ctx.moveTo(4 * s, -6 * s);
            ctx.bezierCurveTo(10 * s, -4 * s, 14 * s, -14 * s, 10 * s, -24 * s);
            ctx.bezierCurveTo(14 * s, -18 * s, 16 * s, -8 * s, 14 * s, -6 * s);
            ctx.bezierCurveTo(12 * s, 4 * s, 6 * s, 8 * s, 0, 9 * s);
            ctx.closePath();
        }, '#000', 0.08);

        // ── Ears ──
        outlined(ctx, () => { ctx.ellipse(-14 * s, -8 * s, 4 * s, 5 * s, -0.15, 0, Math.PI * 2); }, C.skin, s, 1.5);
        outlined(ctx, () => { ctx.ellipse(14 * s, -8 * s, 4 * s, 5 * s, 0.15, 0, Math.PI * 2); }, C.skin, s, 1.5);

        // ── Hair (layered wavy strands) ──
        outlined(ctx, () => {
            ctx.moveTo(-15 * s, -8 * s);
            ctx.bezierCurveTo(-17 * s, -18 * s, -14 * s, -30 * s, -4 * s, -33 * s);
            ctx.bezierCurveTo(2 * s, -35 * s, 10 * s, -33 * s, 14 * s, -28 * s);
            ctx.bezierCurveTo(18 * s, -22 * s, 17 * s, -14 * s, 15 * s, -8 * s);
            // Hairline across forehead
            ctx.bezierCurveTo(12 * s, -12 * s, 6 * s, -16 * s, 0, -15 * s);
            ctx.bezierCurveTo(-6 * s, -16 * s, -12 * s, -12 * s, -15 * s, -8 * s);
        }, C.hair, s);

        // Hair highlight strand
        ctx.beginPath();
        ctx.moveTo(-6 * s, -30 * s);
        ctx.bezierCurveTo(-2 * s, -32 * s, 4 * s, -30 * s, 6 * s, -26 * s);
        ctx.strokeStyle = C.hairH; ctx.lineWidth = 1.5 * s; ctx.stroke();

        // Wavy strand detail
        ctx.beginPath();
        ctx.moveTo(10 * s, -26 * s);
        ctx.bezierCurveTo(14 * s, -22 * s, 13 * s, -16 * s, 12 * s, -12 * s);
        ctx.strokeStyle = C.hairH; ctx.lineWidth = 1 * s; ctx.stroke();

        // ── Eyes (BIG, expressive) ──
        const eyeY = -10 * s;
        // White
        outlined(ctx, () => { ctx.ellipse(-6 * s, eyeY, 5.5 * s, 6.5 * s, 0, 0, Math.PI * 2); }, '#fff', s, 1.5);
        outlined(ctx, () => { ctx.ellipse(6 * s, eyeY, 5.5 * s, 6.5 * s, 0, 0, Math.PI * 2); }, '#fff', s, 1.5);
        // Iris
        ctx.beginPath(); ctx.arc(-5 * s, eyeY + s, 3.8 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#5D4037'; ctx.fill();
        ctx.beginPath(); ctx.arc(7 * s, eyeY + s, 3.8 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#5D4037'; ctx.fill();
        // Pupil
        ctx.beginPath(); ctx.arc(-5 * s, eyeY + 1.5 * s, 2.2 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#1a0a00'; ctx.fill();
        ctx.beginPath(); ctx.arc(7 * s, eyeY + 1.5 * s, 2.2 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#1a0a00'; ctx.fill();
        // Big highlights
        ctx.beginPath(); ctx.arc(-3.5 * s, eyeY - 1 * s, 1.8 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(8.5 * s, eyeY - 1 * s, 1.8 * s, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        // Small highlight
        ctx.beginPath(); ctx.arc(-6.5 * s, eyeY + 2.5 * s, 0.8 * s, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
        ctx.beginPath(); ctx.arc(5.5 * s, eyeY + 2.5 * s, 0.8 * s, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
        // Eyebrows
        ctx.beginPath();
        ctx.moveTo(-10 * s, eyeY - 7 * s);
        ctx.quadraticCurveTo(-5 * s, eyeY - 10 * s, -1 * s, eyeY - 7.5 * s);
        ctx.strokeStyle = C.hair; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round'; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(2 * s, eyeY - 7.5 * s);
        ctx.quadraticCurveTo(6 * s, eyeY - 10 * s, 11 * s, eyeY - 7 * s);
        ctx.stroke();

        // Eyelids (thin line at top of each eye)
        ctx.beginPath();
        ctx.arc(-6 * s, eyeY, 5.5 * s, -2.6, -0.5);
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.2 * s; ctx.stroke();
        ctx.beginPath();
        ctx.arc(6 * s, eyeY, 5.5 * s, -2.6, -0.5);
        ctx.stroke();

        // ── Nose ──
        ctx.beginPath();
        ctx.moveTo(0, -4 * s);
        ctx.quadraticCurveTo(2 * s, -1 * s, 0, 0);
        ctx.strokeStyle = '#A07050'; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round'; ctx.stroke();

        // ── Cheeks (rosy) ──
        ctx.beginPath(); ctx.ellipse(-10 * s, -2 * s, 4 * s, 2.5 * s, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(232,140,110,0.35)'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(10 * s, -2 * s, 4 * s, 2.5 * s, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(232,140,110,0.35)'; ctx.fill();

        // ── Mouth ──
        if (opts.smile !== false) {
            ctx.beginPath();
            ctx.arc(0.5 * s, 2 * s, 4.5 * s, 0.15, Math.PI - 0.15);
            ctx.strokeStyle = '#8B5E3C'; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round'; ctx.stroke();
            // Hint of open mouth
            ctx.beginPath();
            ctx.ellipse(0.5 * s, 4 * s, 3 * s, 1.5 * s, 0, 0, Math.PI);
            ctx.fillStyle = '#6D3A2A'; ctx.fill();
        }

        ctx.restore();
    },

    // Sleeping head only
    aksharSleeping(ctx, x, y, s) {
        ctx.save(); ctx.translate(x, y);
        // Head
        outlined(ctx, () => {
            ctx.moveTo(-14 * s, -4 * s);
            ctx.bezierCurveTo(-16 * s, -14 * s, -12 * s, -26 * s, 0, -28 * s);
            ctx.bezierCurveTo(12 * s, -26 * s, 16 * s, -14 * s, 14 * s, -4 * s);
            ctx.bezierCurveTo(12 * s, 4 * s, 6 * s, 8 * s, 0, 9 * s);
            ctx.bezierCurveTo(-6 * s, 8 * s, -12 * s, 4 * s, -14 * s, -4 * s);
        }, C.skin, s);
        // Hair
        outlined(ctx, () => {
            ctx.moveTo(-15 * s, -6 * s);
            ctx.bezierCurveTo(-17 * s, -16 * s, -14 * s, -28 * s, -4 * s, -31 * s);
            ctx.bezierCurveTo(2 * s, -33 * s, 10 * s, -31 * s, 14 * s, -26 * s);
            ctx.bezierCurveTo(18 * s, -20 * s, 17 * s, -12 * s, 15 * s, -6 * s);
            ctx.bezierCurveTo(12 * s, -10 * s, 6 * s, -14 * s, 0, -13 * s);
            ctx.bezierCurveTo(-6 * s, -14 * s, -12 * s, -10 * s, -15 * s, -6 * s);
        }, C.hair, s);
        // Closed eyes (curved lines)
        ctx.beginPath(); ctx.arc(-6 * s, -6 * s, 3.5 * s, 0.2, Math.PI - 0.2);
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round'; ctx.stroke();
        ctx.beginPath(); ctx.arc(6 * s, -6 * s, 3.5 * s, 0.2, Math.PI - 0.2);
        ctx.stroke();
        // Cheeks
        ctx.beginPath(); ctx.ellipse(-10 * s, 0, 3.5 * s, 2 * s, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(232,140,110,0.3)'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(10 * s, 0, 3.5 * s, 2 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        // Gentle smile
        ctx.beginPath(); ctx.arc(0, 3 * s, 3 * s, 0.2, Math.PI - 0.2);
        ctx.strokeStyle = '#8B5E3C'; ctx.lineWidth = 1.2 * s; ctx.stroke();
        ctx.restore();
    },

    // ══════════════════════════════════════
    //  CHARACTER: ZYRO (Robot)
    // ══════════════════════════════════════
    zyro(ctx, x, y, s) {
        ctx.save(); ctx.translate(x, y);

        // ── Legs ──
        outlined(ctx, () => { ctx.moveTo(-7*s,28*s); ctx.lineTo(-9*s,40*s); ctx.lineTo(-3*s,40*s); ctx.lineTo(-3*s,28*s); ctx.closePath(); }, C.metalS, s, 1.5);
        outlined(ctx, () => { ctx.moveTo(3*s,28*s); ctx.lineTo(3*s,40*s); ctx.lineTo(9*s,40*s); ctx.lineTo(7*s,28*s); ctx.closePath(); }, C.metalS, s, 1.5);
        // Feet
        outlined(ctx, () => { ctx.ellipse(-6*s,41*s, 6*s, 3*s, 0, 0, Math.PI*2); }, C.metal, s, 1.5);
        outlined(ctx, () => { ctx.ellipse(6*s,41*s, 6*s, 3*s, 0, 0, Math.PI*2); }, C.metal, s, 1.5);

        // ── Body ──
        outlined(ctx, () => {
            ctx.moveTo(-12*s, 6*s);
            ctx.bezierCurveTo(-13*s, 10*s, -13*s, 24*s, -10*s, 28*s);
            ctx.lineTo(10*s, 28*s);
            ctx.bezierCurveTo(13*s, 24*s, 13*s, 10*s, 12*s, 6*s);
            ctx.closePath();
        }, C.metal, s);
        // Chest panel
        outlined(ctx, () => {
            ctx.rect(-7*s, 10*s, 14*s, 12*s);
        }, '#2a3a4a', s, 1);
        // Panel lights
        const lightColors = ['#ff5252', '#69f0ae', '#448aff', '#ffd54f'];
        lightColors.forEach((c, i) => {
            ctx.beginPath(); ctx.arc((-5 + i * 3.3) * s, 15 * s, 1.5 * s, 0, Math.PI * 2);
            ctx.fillStyle = c; ctx.fill();
            ctx.strokeStyle = C.outline; ctx.lineWidth = 0.8 * s; ctx.stroke();
        });

        // ── Arms ──
        // Left
        ctx.save(); ctx.translate(-12*s, 12*s);
        outlined(ctx, () => {
            ctx.moveTo(0,0); ctx.lineTo(-4*s, 12*s);
            ctx.arc(-4*s, 14*s, 3.5*s, -Math.PI/2, Math.PI*1.5);
            ctx.lineTo(-4*s, 0);
        }, C.metalS, s, 1.5);
        // Claw
        ctx.beginPath(); ctx.moveTo(-7*s, 16*s); ctx.lineTo(-9*s, 20*s);
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.5*s; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-1*s, 16*s); ctx.lineTo(1*s, 20*s);
        ctx.stroke();
        ctx.restore();
        // Right
        ctx.save(); ctx.translate(12*s, 12*s);
        outlined(ctx, () => {
            ctx.moveTo(0,0); ctx.lineTo(4*s, 12*s);
            ctx.arc(4*s, 14*s, 3.5*s, -Math.PI/2, Math.PI*1.5);
            ctx.lineTo(4*s, 0);
        }, C.metalS, s, 1.5);
        ctx.beginPath(); ctx.moveTo(7*s, 16*s); ctx.lineTo(9*s, 20*s);
        ctx.strokeStyle = C.outline; ctx.lineWidth = 1.5*s; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(1*s, 16*s); ctx.lineTo(-1*s, 20*s); ctx.stroke();
        ctx.restore();

        // ── Head ──
        outlined(ctx, () => {
            ctx.moveTo(-12*s, -16*s);
            ctx.bezierCurveTo(-13*s, -20*s, -12*s, -28*s, -8*s, -30*s);
            ctx.lineTo(8*s, -30*s);
            ctx.bezierCurveTo(12*s, -28*s, 13*s, -20*s, 12*s, -16*s);
            ctx.bezierCurveTo(11*s, -12*s, 8*s, -10*s, 0, -10*s);
            ctx.bezierCurveTo(-8*s, -10*s, -11*s, -12*s, -12*s, -16*s);
        }, C.metalH, s);

        // Metal shine
        shade(ctx, () => {
            ctx.moveTo(-8*s, -28*s);
            ctx.bezierCurveTo(-4*s, -30*s, 2*s, -28*s, 4*s, -24*s);
            ctx.lineTo(-6*s, -24*s); ctx.closePath();
        }, '#fff', 0.15);

        // ── Eyes (teal screens) ──
        outlined(ctx, () => { ctx.ellipse(-5*s, -20*s, 5*s, 5.5*s, 0, 0, Math.PI*2); }, '#0a2a3a', s, 1.5);
        outlined(ctx, () => { ctx.ellipse(5*s, -20*s, 5*s, 5.5*s, 0, 0, Math.PI*2); }, '#0a2a3a', s, 1.5);
        // Teal glow
        ctx.beginPath(); ctx.ellipse(-5*s, -20*s, 3.5*s, 4*s, 0, 0, Math.PI*2);
        ctx.fillStyle = C.teal; ctx.fill();
        ctx.beginPath(); ctx.ellipse(5*s, -20*s, 3.5*s, 4*s, 0, 0, Math.PI*2);
        ctx.fill();
        // Highlights
        ctx.beginPath(); ctx.arc(-3.5*s, -22*s, 1.2*s, 0, Math.PI*2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(6.5*s, -22*s, 1.2*s, 0, Math.PI*2);
        ctx.fill();

        // Mouth (LED bar)
        outlined(ctx, () => { ctx.rect(-4*s, -14*s, 8*s, 2*s); }, C.tealS, s, 1);

        // ── Antenna ──
        ctx.beginPath(); ctx.moveTo(0, -30*s); ctx.lineTo(0, -40*s);
        ctx.strokeStyle = C.metalS; ctx.lineWidth = 2*s; ctx.stroke();
        outlined(ctx, () => { ctx.arc(0, -41*s, 3*s, 0, Math.PI*2); }, C.teal, s, 1.5);
        this.glow(ctx, 0, -41*s, 8*s, C.teal, 0.3);

        ctx.restore();
    },

    // ══════════════════════════════════════
    //  CHARACTER: ELLIE (Elephant)
    // ══════════════════════════════════════
    ellie(ctx, x, y, s) {
        ctx.save(); ctx.translate(x, y);

        // ── Legs ──
        for (const lx of [-16, -6, 6, 16]) {
            outlined(ctx, () => {
                ctx.moveTo((lx - 4) * s, 32 * s);
                ctx.lineTo((lx - 5) * s, 48 * s);
                ctx.quadraticCurveTo((lx) * s, 50 * s, (lx + 5) * s, 48 * s);
                ctx.lineTo((lx + 4) * s, 32 * s);
                ctx.closePath();
            }, C.gray, s, 1.5);
            // Toenails
            ctx.beginPath(); ctx.arc(lx * s, 49 * s, 2 * s, Math.PI, 0);
            ctx.strokeStyle = '#888'; ctx.lineWidth = s; ctx.stroke();
        }

        // ── Body ──
        outlined(ctx, () => { ctx.ellipse(0, 20 * s, 28 * s, 20 * s, 0, 0, Math.PI * 2); }, C.grayH, s);
        // Body shadow
        shade(ctx, () => { ctx.ellipse(5*s, 24*s, 20*s, 16*s, 0.2, 0, Math.PI*2); }, '#000', 0.1);

        // ── Vest ──
        outlined(ctx, () => {
            ctx.moveTo(-18 * s, 8 * s);
            ctx.bezierCurveTo(-22 * s, 14 * s, -22 * s, 28 * s, -15 * s, 32 * s);
            ctx.lineTo(15 * s, 32 * s);
            ctx.bezierCurveTo(22 * s, 28 * s, 22 * s, 14 * s, 18 * s, 8 * s);
            ctx.lineTo(6 * s, 4 * s);
            ctx.lineTo(-6 * s, 4 * s);
            ctx.closePath();
        }, C.vest, s);
        // Vest buttons
        for (let i = 0; i < 3; i++) {
            ctx.beginPath(); ctx.arc(0, (12 + i * 7) * s, 1.5 * s, 0, Math.PI * 2);
            ctx.fillStyle = '#ffd54f'; ctx.fill();
            ctx.strokeStyle = C.outline; ctx.lineWidth = 0.8*s; ctx.stroke();
        }

        // ── Head ──
        outlined(ctx, () => { ctx.arc(0, -10 * s, 20 * s, 0, Math.PI * 2); }, C.grayH, s);
        // Head shadow
        shade(ctx, () => { ctx.arc(5*s, -8*s, 16*s, 0, Math.PI*2); }, '#000', 0.08);

        // ── Ears (fan-shaped) ──
        outlined(ctx, () => {
            ctx.moveTo(-18 * s, -6 * s);
            ctx.bezierCurveTo(-30 * s, -20 * s, -38 * s, -6 * s, -34 * s, 8 * s);
            ctx.bezierCurveTo(-30 * s, 16 * s, -22 * s, 14 * s, -18 * s, 6 * s);
        }, C.grayH, s);
        // Inner ear pink
        ctx.beginPath();
        ctx.moveTo(-20 * s, -2 * s);
        ctx.bezierCurveTo(-28 * s, -12 * s, -32 * s, -2 * s, -30 * s, 6 * s);
        ctx.bezierCurveTo(-27 * s, 12 * s, -22 * s, 10 * s, -20 * s, 4 * s);
        ctx.fillStyle = 'rgba(240,165,175,0.4)'; ctx.fill();

        outlined(ctx, () => {
            ctx.moveTo(18 * s, -6 * s);
            ctx.bezierCurveTo(30 * s, -20 * s, 38 * s, -6 * s, 34 * s, 8 * s);
            ctx.bezierCurveTo(30 * s, 16 * s, 22 * s, 14 * s, 18 * s, 6 * s);
        }, C.grayH, s);
        ctx.beginPath();
        ctx.moveTo(20 * s, -2 * s);
        ctx.bezierCurveTo(28 * s, -12 * s, 32 * s, -2 * s, 30 * s, 6 * s);
        ctx.bezierCurveTo(27 * s, 12 * s, 22 * s, 10 * s, 20 * s, 4 * s);
        ctx.fillStyle = 'rgba(240,165,175,0.4)'; ctx.fill();

        // ── Trunk ──
        outlined(ctx, () => {
            ctx.moveTo(-3 * s, 0);
            ctx.bezierCurveTo(-4 * s, 8 * s, -8 * s, 16 * s, -12 * s, 22 * s);
            ctx.bezierCurveTo(-14 * s, 24 * s, -10 * s, 26 * s, -8 * s, 24 * s);
            ctx.bezierCurveTo(-4 * s, 18 * s, 0, 10 * s, 3 * s, 0);
        }, C.grayH, s, 1.5);

        // ── Eyes ──
        outlined(ctx, () => { ctx.ellipse(-8 * s, -14 * s, 5 * s, 6 * s, 0, 0, Math.PI * 2); }, '#fff', s, 1.5);
        outlined(ctx, () => { ctx.ellipse(8 * s, -14 * s, 5 * s, 6 * s, 0, 0, Math.PI * 2); }, '#fff', s, 1.5);
        ctx.beginPath(); ctx.arc(-7 * s, -13 * s, 3.2 * s, 0, Math.PI * 2); ctx.fillStyle = '#3e2723'; ctx.fill();
        ctx.beginPath(); ctx.arc(9 * s, -13 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-5.5 * s, -15 * s, 1.3 * s, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(10.5 * s, -15 * s, 1.3 * s, 0, Math.PI * 2); ctx.fill();

        // Smile
        ctx.beginPath(); ctx.arc(0, -4*s, 5*s, 0.1, Math.PI-0.1);
        ctx.strokeStyle = '#666'; ctx.lineWidth = 1.5*s; ctx.lineCap='round'; ctx.stroke();

        ctx.restore();
    },

    // ══════════════════════════════════════
    //  CHARACTER: GIGI (Giraffe)
    // ══════════════════════════════════════
    gigi(ctx, x, y, s) {
        ctx.save(); ctx.translate(x, y);

        // ── Legs ──
        for (const lx of [-12, -4, 4, 12]) {
            outlined(ctx, () => {
                ctx.moveTo((lx-2.5)*s, 52*s);
                ctx.lineTo((lx-3)*s, 70*s);
                ctx.quadraticCurveTo(lx*s, 72*s, (lx+3)*s, 70*s);
                ctx.lineTo((lx+2.5)*s, 52*s);
                ctx.closePath();
            }, C.giraffeS, s, 1.5);
            // Hooves
            outlined(ctx, () => { ctx.ellipse(lx*s, 71*s, 3.5*s, 2*s, 0, 0, Math.PI*2); }, '#8B6914', s, 1);
        }

        // ── Body ──
        outlined(ctx, () => { ctx.ellipse(0, 44*s, 22*s, 14*s, 0, 0, Math.PI*2); }, C.giraffe, s);

        // ── Vest ──
        outlined(ctx, () => {
            ctx.moveTo(-16*s, 34*s);
            ctx.bezierCurveTo(-20*s, 40*s, -18*s, 52*s, -12*s, 56*s);
            ctx.lineTo(12*s, 56*s);
            ctx.bezierCurveTo(18*s, 52*s, 20*s, 40*s, 16*s, 34*s);
            ctx.closePath();
        }, C.purple, s);

        // ── Neck (long!) ──
        outlined(ctx, () => {
            ctx.moveTo(-6*s, 34*s);
            ctx.bezierCurveTo(-7*s, 20*s, -7*s, -10*s, -6*s, -24*s);
            ctx.lineTo(6*s, -24*s);
            ctx.bezierCurveTo(7*s, -10*s, 7*s, 20*s, 6*s, 34*s);
            ctx.closePath();
        }, C.giraffe, s);

        // Spots on neck
        ctx.fillStyle = C.spots;
        const spotPositions = [[-2,0],[3,10],[-3,22],[2,32],[-1,-10],[3,-18]];
        spotPositions.forEach(([sx,sy]) => {
            ctx.beginPath();
            ctx.ellipse(sx*s, sy*s, 3*s, 2.5*s, Math.random()*0.5, 0, Math.PI*2);
            ctx.fill();
        });

        // ── Head ──
        outlined(ctx, () => { ctx.ellipse(0, -32*s, 11*s, 9*s, 0, 0, Math.PI*2); }, C.giraffeH, s);

        // ── Ossicones ──
        ctx.beginPath(); ctx.moveTo(-4*s, -40*s); ctx.lineTo(-5*s, -50*s);
        ctx.strokeStyle = C.giraffeS; ctx.lineWidth = 2.5*s; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4*s, -40*s); ctx.lineTo(5*s, -50*s);
        ctx.stroke();
        outlined(ctx, () => { ctx.arc(-5*s, -51*s, 2.5*s, 0, Math.PI*2); }, C.spots, s, 1);
        outlined(ctx, () => { ctx.arc(5*s, -51*s, 2.5*s, 0, Math.PI*2); }, C.spots, s, 1);

        // ── Eyes ──
        outlined(ctx, () => { ctx.ellipse(-4*s, -33*s, 3.5*s, 4.5*s, 0, 0, Math.PI*2); }, '#fff', s, 1.5);
        outlined(ctx, () => { ctx.ellipse(4*s, -33*s, 3.5*s, 4.5*s, 0, 0, Math.PI*2); }, '#fff', s, 1.5);
        ctx.beginPath(); ctx.arc(-3.5*s, -32.5*s, 2.5*s, 0, Math.PI*2); ctx.fillStyle='#3e2723'; ctx.fill();
        ctx.beginPath(); ctx.arc(4.5*s, -32.5*s, 2.5*s, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(-2.5*s, -34*s, 1*s, 0, Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(5.5*s, -34*s, 1*s, 0, Math.PI*2); ctx.fill();
        // Eyelashes
        ctx.beginPath(); ctx.moveTo(-7*s,-36*s); ctx.lineTo(-8*s,-38*s); ctx.strokeStyle=C.outline; ctx.lineWidth=s; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(7*s,-36*s); ctx.lineTo(8*s,-38*s); ctx.stroke();

        // Smile
        ctx.beginPath(); ctx.arc(0, -28*s, 4*s, 0.1, Math.PI-0.1);
        ctx.strokeStyle='#8B6914'; ctx.lineWidth=1.3*s; ctx.lineCap='round'; ctx.stroke();

        ctx.restore();
    },

    // ══════════════════════════════════════
    //  RED JET
    // ══════════════════════════════════════
    redJet(ctx, x, y, s, angle) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle || 0);

        // Engine flame
        const flameG = ctx.createRadialGradient(55*s,0,0, 55*s,0,30*s);
        flameG.addColorStop(0, 'rgba(255,240,100,0.9)');
        flameG.addColorStop(0.3, 'rgba(255,160,0,0.6)');
        flameG.addColorStop(1, 'rgba(255,80,0,0)');
        ctx.fillStyle = flameG;
        ctx.beginPath(); ctx.ellipse(65*s, 0, 28*s, 10*s, 0, 0, Math.PI*2); ctx.fill();

        // ── Tail fins ──
        outlined(ctx, () => {
            ctx.moveTo(35*s, -2*s);
            ctx.lineTo(52*s, -22*s);
            ctx.lineTo(56*s, -18*s);
            ctx.lineTo(42*s, -2*s);
            ctx.closePath();
        }, C.redS, s);
        outlined(ctx, () => {
            ctx.moveTo(35*s, 2*s);
            ctx.lineTo(52*s, 22*s);
            ctx.lineTo(56*s, 18*s);
            ctx.lineTo(42*s, 2*s);
            ctx.closePath();
        }, C.redS, s);

        // ── Wings ──
        outlined(ctx, () => {
            ctx.moveTo(-5*s, -10*s);
            ctx.lineTo(8*s, -38*s);
            ctx.lineTo(22*s, -36*s);
            ctx.lineTo(18*s, -10*s);
            ctx.closePath();
        }, C.red, s);
        outlined(ctx, () => {
            ctx.moveTo(-5*s, 10*s);
            ctx.lineTo(8*s, 38*s);
            ctx.lineTo(22*s, 36*s);
            ctx.lineTo(18*s, 10*s);
            ctx.closePath();
        }, C.red, s);

        // ── Fuselage ──
        const bodyG = ctx.createLinearGradient(0, -12*s, 0, 12*s);
        bodyG.addColorStop(0, C.redH);
        bodyG.addColorStop(0.5, C.red);
        bodyG.addColorStop(1, C.redS);
        outlined(ctx, () => {
            ctx.moveTo(-55*s, 0);
            ctx.bezierCurveTo(-52*s, -8*s, -40*s, -13*s, -20*s, -14*s);
            ctx.lineTo(30*s, -12*s);
            ctx.bezierCurveTo(42*s, -10*s, 50*s, -6*s, 52*s, 0);
            ctx.bezierCurveTo(50*s, 6*s, 42*s, 10*s, 30*s, 12*s);
            ctx.lineTo(-20*s, 14*s);
            ctx.bezierCurveTo(-40*s, 13*s, -52*s, 8*s, -55*s, 0);
        }, bodyG, s);

        // Racing stripe
        ctx.beginPath();
        ctx.moveTo(-45*s, 0); ctx.lineTo(45*s, 0);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3*s; ctx.stroke();

        // ── Cockpit canopy ──
        outlined(ctx, () => {
            ctx.ellipse(-25*s, -4*s, 14*s, 8*s, -0.1, 0, Math.PI*2);
        }, 'rgba(135,206,250,0.45)', s, 1.5);
        // Canopy reflection
        ctx.beginPath();
        ctx.ellipse(-28*s, -6*s, 6*s, 3*s, -0.3, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();

        // Nose cone highlight
        ctx.beginPath();
        ctx.moveTo(-52*s, -2*s);
        ctx.quadraticCurveTo(-48*s, -6*s, -40*s, -8*s);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.5*s; ctx.stroke();

        ctx.restore();
    },

});
