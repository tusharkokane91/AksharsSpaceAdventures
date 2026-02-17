/**
 * Akshar's Space Adventure — Space Scene Painters
 * Moon, Ellie, Gigi, Nebula, Goodnight, Back Cover
 */

Object.assign(ScenePainter, {
    // ──────────────────────────────────────
    //  SPACE (Deep Space Vista)
    // ──────────────────────────────────────
    paintSpace(ctx, W, H) {
        ctx.fillStyle='#030310'; ctx.fillRect(0,0,W,H);

        // Multi-layer nebulae for depth
        this.blob(ctx, W*0.2, H*0.25, W*0.35, H*0.3,  '#9c27b0', 0.12);
        this.blob(ctx, W*0.7, H*0.45, W*0.3,  H*0.25, '#1565c0', 0.1);
        this.blob(ctx, W*0.45,H*0.65, W*0.25, H*0.2,  '#e040fb', 0.07);
        this.blob(ctx, W*0.1, H*0.7,  W*0.2,  H*0.15, '#00bcd4', 0.05);
        this.blob(ctx, W*0.85,H*0.2,  W*0.15, H*0.12, '#ff5722', 0.04);

        // Dense starfield
        this.stars(ctx,W,H,60);
        this.stars(ctx,W,H,80,true);

        // Distant planet with ring (Saturn-like)
        const px=W*0.82, py=H*0.65;
        const pg = ctx.createRadialGradient(px-4,py-4,0, px,py,32);
        pg.addColorStop(0,'#d1c4e9'); pg.addColorStop(0.5,'#9575cd'); pg.addColorStop(1,'#512da8');
        this.glow(ctx, px, py, 45, '#b39ddb', 0.08);
        ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(px,py,30,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle=C.outline; ctx.lineWidth=1.5; ctx.stroke();
        // Ring (layered)
        ctx.strokeStyle='rgba(206,147,216,0.3)'; ctx.lineWidth=5;
        ctx.beginPath(); ctx.ellipse(px,py, 52,9, -0.25, 0,Math.PI*2); ctx.stroke();
        ctx.strokeStyle='rgba(206,147,216,0.15)'; ctx.lineWidth=3;
        ctx.beginPath(); ctx.ellipse(px,py, 60,11, -0.25, 0,Math.PI*2); ctx.stroke();

        // Jet with trail
        ctx.save();
        const trailG = ctx.createLinearGradient(W*0.15, H*0.38, W*0.4, H*0.38);
        trailG.addColorStop(0, 'rgba(255,200,50,0)'); trailG.addColorStop(1, 'rgba(255,200,50,0.1)');
        ctx.strokeStyle = trailG; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(W*0.15, H*0.4); ctx.quadraticCurveTo(W*0.28, H*0.37, W*0.4, H*0.38); ctx.stroke();
        ctx.restore();
        this.redJet(ctx, W*0.42, H*0.38, Math.min(W,H)*0.0045, -0.08);

        this.sparkle(ctx, W*0.12,H*0.15, 6,'#e1bee7');
        this.sparkle(ctx, W*0.6, H*0.1, 5,'#81d4fa');
        this.sparkle(ctx, W*0.25,H*0.8, 4,'#fff176');
    },

    // ──────────────────────────────────────
    //  MOON (Cinematic Lunar Landscape)
    // ──────────────────────────────────────
    paintMoon(ctx, W, H) {
        // Deep space above
        ctx.fillStyle='#050510'; ctx.fillRect(0,0,W,H);
        this.stars(ctx,W,H,80);

        // Earth in the sky (beautiful blue marble, bigger)
        const ex=W*0.78, ey=H*0.12;
        const eg = ctx.createRadialGradient(ex-4,ey-3,0, ex,ey,30);
        eg.addColorStop(0,'#90caf9'); eg.addColorStop(0.4,'#42a5f5'); eg.addColorStop(1,'#0d47a1');
        this.glow(ctx, ex, ey, 50,'#42a5f5',0.08);
        ctx.fillStyle=eg; ctx.beginPath(); ctx.arc(ex,ey,28,0,Math.PI*2); ctx.fill();
        ctx.fillStyle='rgba(76,175,80,0.3)';
        ctx.beginPath(); ctx.ellipse(ex-4,ey-3,8,6,0.3,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex,ey,28.5,0,Math.PI*2);
        ctx.strokeStyle='rgba(100,181,246,0.25)'; ctx.lineWidth=2; ctx.stroke();

        // Moon surface (rich textured terrain)
        const mg = ctx.createLinearGradient(0,H*0.5,0,H);
        mg.addColorStop(0,'#ddd5c5'); mg.addColorStop(0.3,'#c8c0b0');
        mg.addColorStop(0.7,'#b0a898'); mg.addColorStop(1,'#908880');
        ctx.fillStyle=mg;
        ctx.beginPath(); ctx.moveTo(0,H*0.56);
        ctx.quadraticCurveTo(W*0.15,H*0.52, W*0.3,H*0.54);
        ctx.quadraticCurveTo(W*0.5,H*0.5, W*0.7,H*0.53);
        ctx.quadraticCurveTo(W*0.85,H*0.5, W,H*0.52);
        ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.fill();
        ctx.strokeStyle='rgba(80,70,60,0.3)'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.moveTo(0,H*0.56);
        ctx.quadraticCurveTo(W*0.15,H*0.52, W*0.3,H*0.54);
        ctx.quadraticCurveTo(W*0.5,H*0.5, W*0.7,H*0.53);
        ctx.quadraticCurveTo(W*0.85,H*0.5, W,H*0.52); ctx.stroke();

        // Craters with depth shadows
        const craters=[[0.18,0.7,24,9],[0.55,0.78,30,11],[0.82,0.65,18,7],[0.4,0.62,14,5],[0.7,0.88,20,8]];
        craters.forEach(([cx,cy,rx,ry]) => {
            ctx.fillStyle='rgba(140,130,116,0.3)';
            ctx.beginPath(); ctx.ellipse(W*cx,H*cy,rx,ry,0,0,Math.PI*2); ctx.fill();
            ctx.strokeStyle='rgba(120,110,96,0.25)'; ctx.lineWidth=1.5; ctx.stroke();
            // Shadow inside crater
            ctx.fillStyle='rgba(100,90,76,0.15)';
            ctx.beginPath(); ctx.ellipse(W*cx+2,H*cy+1,rx*0.7,ry*0.6,0,0,Math.PI*2); ctx.fill();
        });

        // Akshar bouncing (hero shot!)
        this.akshar(ctx, W*0.38, H*0.32, Math.min(W,H)*0.005, { helmet:true, wave:true });

        // Footprints trail
        ctx.fillStyle='rgba(140,130,116,0.25)';
        for(let i=0;i<6;i++) {
            const fx = W*(0.2+i*0.03), fy = H*(0.58+Math.sin(i)*0.01);
            ctx.beginPath(); ctx.ellipse(fx,fy, 3,1.5,0.2+i*0.1,0,Math.PI*2); ctx.fill();
        }

        // Parked jet
        this.redJet(ctx, W*0.78, H*0.5, Math.min(W,H)*0.0025);
    },

    // ──────────────────────────────────────
    //  ELLIE (Asteroid Meeting)
    // ──────────────────────────────────────
    paintEllie(ctx, W, H) {
        ctx.fillStyle='#040310'; ctx.fillRect(0,0,W,H);
        this.stars(ctx,W,H,80);
        this.blob(ctx, W*0.25,H*0.2, W*0.25,H*0.18, '#80cbc4', 0.07);
        this.blob(ctx, W*0.75,H*0.35, W*0.2,H*0.15, '#7c4dff', 0.05);

        // Asteroid (detailed, rocky)
        const ag = ctx.createRadialGradient(W*0.45,H*0.75,0, W*0.5,H*0.8,H*0.3);
        ag.addColorStop(0,'#a09080'); ag.addColorStop(0.5,'#807060');
        ag.addColorStop(1,'#504840');
        ctx.fillStyle=ag;
        ctx.beginPath(); ctx.ellipse(W*0.5,H*0.82, W*0.45,H*0.2,0,0,Math.PI*2); ctx.fill();
        ctx.strokeStyle='rgba(60,50,40,0.4)'; ctx.lineWidth=2; ctx.stroke();
        // Rocky texture
        for(let i=0;i<8;i++) {
            ctx.fillStyle='rgba(80,70,60,0.2)';
            ctx.beginPath(); ctx.ellipse(W*(0.25+Math.random()*0.5), H*(0.75+Math.random()*0.12), 8+Math.random()*12, 4+Math.random()*6, Math.random(), 0, Math.PI*2);
            ctx.fill();
        }

        // Characters (bigger, more prominent)
        const cs = Math.min(W,H)*0.0045;
        this.ellie(ctx, W*0.6, H*0.35, cs);
        this.akshar(ctx, W*0.25, H*0.45, cs*0.95, { helmet:true, wave:true });

        this.sparkle(ctx, W*0.12,H*0.15, 6,'#80cbc4');
        this.sparkle(ctx, W*0.88,H*0.28, 5,'#fff8e1');
        this.sparkle(ctx, W*0.5, H*0.08, 4,'#b39ddb');
    },

    // ──────────────────────────────────────
    //  GIGI (Sunset Planet)
    // ──────────────────────────────────────
    paintGigi(ctx, W, H) {
        // Gorgeous sunset gradient
        const bg = ctx.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,'#1a0a25'); bg.addColorStop(0.2,'#2d1040');
        bg.addColorStop(0.4,'#6a2080'); bg.addColorStop(0.55,'#ff6e40');
        bg.addColorStop(0.7,'#ff8a65'); bg.addColorStop(0.85,'#ffab91');
        bg.addColorStop(1,'#d84315');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
        this.stars(ctx,W,H,20);

        // Cotton candy clouds (fluffy, layered)
        const candyColors = ['rgba(248,187,208,0.5)','rgba(206,147,216,0.4)','rgba(255,183,77,0.35)'];
        const candyClouds = [[0.15,0.18,75,22],[0.42,0.14,95,28],[0.72,0.19,65,20],[0.9,0.16,55,18],[0.3,0.22,60,16]];
        candyClouds.forEach(([cx,cy,rx,ry],i) => {
            ctx.fillStyle=candyColors[i%3];
            ctx.beginPath(); ctx.ellipse(W*cx,H*cy,rx,ry,0,0,Math.PI*2); ctx.fill();
            // Cloud highlight
            ctx.fillStyle='rgba(255,255,255,0.1)';
            ctx.beginPath(); ctx.ellipse(W*cx,H*cy-ry*0.3,rx*0.6,ry*0.5,0,0,Math.PI*2); ctx.fill();
        });

        // Planet surface
        const surfG = ctx.createLinearGradient(0,H*0.6,0,H);
        surfG.addColorStop(0,'#d84315'); surfG.addColorStop(0.5,'#bf360c'); surfG.addColorStop(1,'#8d2408');
        outlined(ctx, () => {
            ctx.moveTo(0,H*0.62);
            ctx.quadraticCurveTo(W*0.3,H*0.57, W*0.5,H*0.59);
            ctx.quadraticCurveTo(W*0.75,H*0.55, W,H*0.58);
            ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath();
        }, surfG, 1, 2);

        // Characters
        const cs = Math.min(W,H)*0.004;
        this.gigi(ctx, W*0.62, H*0.12, cs);
        this.akshar(ctx, W*0.2, H*0.5, cs*0.9, { helmet:true });
        this.ellie(ctx, W*0.42, H*0.44, cs*0.8);
    },

    // ──────────────────────────────────────
    //  RAINBOW NEBULA (Magical Swirl)
    // ──────────────────────────────────────
    paintNebula(ctx, W, H) {
        ctx.fillStyle='#080420'; ctx.fillRect(0,0,W,H);

        // Rich multi-color nebula layers
        this.blob(ctx, W*0.15,H*0.2,  W*0.3,  H*0.25, '#f06292', 0.18);
        this.blob(ctx, W*0.6, H*0.15, W*0.28, H*0.22, '#42a5f5', 0.16);
        this.blob(ctx, W*0.35,H*0.5,  W*0.25, H*0.2,  '#66bb6a', 0.14);
        this.blob(ctx, W*0.8, H*0.45, W*0.22, H*0.18, '#ffd54f', 0.12);
        this.blob(ctx, W*0.25,H*0.38, W*0.18, H*0.15, '#ce93d8', 0.15);
        this.blob(ctx, W*0.5, H*0.7,  W*0.2,  H*0.12, '#80deea', 0.1);
        this.blob(ctx, W*0.7, H*0.3,  W*0.15, H*0.12, '#ff8a65', 0.08);

        this.stars(ctx,W,H,60);
        this.stars(ctx,W,H,50,true);

        // Three friends floating (bigger, hero shot)
        const cs = Math.min(W,H)*0.0035;
        this.akshar(ctx, W*0.5,  H*0.3,  cs, { helmet:true });
        this.ellie(ctx,  W*0.22, H*0.36, cs*0.9);
        this.gigi(ctx,   W*0.74, H*0.1,  cs*0.85);

        // Rainbow sparkles scattered everywhere
        const cols=['#f48fb1','#81d4fa','#a5d6a7','#fff176','#ce93d8','#ffab91','#80deea'];
        for(let i=0;i<20;i++){
            this.sparkle(ctx, Math.random()*W, Math.random()*H, 2+Math.random()*5, cols[Math.floor(Math.random()*cols.length)]);
        }
    },

    // ──────────────────────────────────────
    //  GOODNIGHT (Warm, Tender)
    // ──────────────────────────────────────
    paintGoodnight(ctx, W, H) {
        const bg = ctx.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,'#08081a'); bg.addColorStop(0.5,'#141235');
        bg.addColorStop(1,'#1e1845');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

        // Warm lamp glow (cozy)
        this.glow(ctx, W*0.12, H*0.4, H*0.4, '#fff3cd', 0.05);

        // Window with moonlight
        ctx.fillStyle='#5d4e37'; ctx.fillRect(W*0.61,H*0.02, W*0.3+4, H*0.44+4);
        const skyG = ctx.createLinearGradient(W*0.63,H*0.04,W*0.63,H*0.46);
        skyG.addColorStop(0,'#060420'); skyG.addColorStop(1,'#0a0830');
        ctx.fillStyle=skyG; ctx.fillRect(W*0.63,H*0.04,W*0.28,H*0.42);
        ctx.strokeStyle='#6b5b47'; ctx.lineWidth=3;
        ctx.beginPath(); ctx.moveTo(W*0.77,H*0.04); ctx.lineTo(W*0.77,H*0.46); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W*0.63,H*0.25); ctx.lineTo(W*0.91,H*0.25); ctx.stroke();

        // Moon through window
        this.glow(ctx, W*0.73,H*0.13, 28,'#fffde7',0.2);
        ctx.beginPath(); ctx.arc(W*0.73,H*0.13, 13,0,Math.PI*2); ctx.fillStyle='#fffef0'; ctx.fill();
        // Stars through window
        for(let i=0;i<12;i++){
            ctx.beginPath(); ctx.arc(W*0.64+Math.random()*W*0.26, H*0.05+Math.random()*H*0.4, 0.8,0,Math.PI*2);
            ctx.fillStyle=`rgba(255,255,245,${Math.random()*0.4+0.2})`; ctx.fill();
        }

        // Moonbeam across room (atmospheric!)
        ctx.save();
        const beamG = ctx.createLinearGradient(W*0.7,H*0.46, W*0.7,H);
        beamG.addColorStop(0,'rgba(200,210,240,0.06)'); beamG.addColorStop(1,'rgba(200,210,240,0)');
        ctx.fillStyle=beamG;
        ctx.beginPath(); ctx.moveTo(W*0.65,H*0.46); ctx.lineTo(W*0.45,H); ctx.lineTo(W*0.95,H); ctx.closePath(); ctx.fill();
        ctx.restore();

        // Bed
        outlined(ctx, () => { ctx.rect(W*0.02,H*0.56, W*0.6,H*0.38); }, '#5b3a7a', 1, 2);
        // Blanket
        const blanketG = ctx.createLinearGradient(W*0.02,H*0.64,W*0.62,H*0.64);
        blanketG.addColorStop(0,'#8b62bb'); blanketG.addColorStop(1,'#6b429b');
        outlined(ctx, () => {
            ctx.moveTo(W*0.02,H*0.65);
            ctx.bezierCurveTo(W*0.2,H*0.61, W*0.45,H*0.63, W*0.62,H*0.65);
            ctx.lineTo(W*0.62,H*0.94); ctx.lineTo(W*0.02,H*0.94); ctx.closePath();
        }, blanketG, 1, 1.5);
        // Pillow
        outlined(ctx, () => { ctx.ellipse(W*0.2,H*0.57, W*0.1,H*0.035, -0.08, 0,Math.PI*2); }, '#e8dff5', 1, 1.5);

        // Sleeping Akshar (precious)
        this.aksharSleeping(ctx, W*0.3, H*0.5, Math.min(W,H)*0.0045);

        // Red jet tucked under arm
        this.redJet(ctx, W*0.44, H*0.58, Math.min(W,H)*0.0012, 0.1);

        // Zzz floating up (dreamy)
        ctx.font="bold 16px 'Fredoka', sans-serif";
        ctx.fillStyle='rgba(179,157,219,0.5)'; ctx.fillText('z', W*0.38, H*0.42);
        ctx.font="bold 12px 'Fredoka', sans-serif";
        ctx.fillStyle='rgba(179,157,219,0.38)'; ctx.fillText('z', W*0.44, H*0.33);
        ctx.font="bold 9px 'Fredoka', sans-serif";
        ctx.fillStyle='rgba(179,157,219,0.25)'; ctx.fillText('z', W*0.49, H*0.26);
    },

    // ──────────────────────────────────────
    //  BACK COVER
    // ──────────────────────────────────────
    paintBack(ctx, W, H) {
        const bg = ctx.createRadialGradient(W*0.5,H*0.4,0, W*0.5,H*0.5,H);
        bg.addColorStop(0,'#1e1268'); bg.addColorStop(0.5,'#0d0840');
        bg.addColorStop(1,'#040310');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

        this.blob(ctx, W*0.3,H*0.55, W*0.25,H*0.18, '#7c4dff', 0.08);
        this.blob(ctx, W*0.7,H*0.45, W*0.2,H*0.14, '#e040fb', 0.06);
        this.stars(ctx,W,H,80);
        this.stars(ctx,W,H,40,true);

        // Big sparkle at top
        this.sparkle(ctx, W*0.5,H*0.2, 14,'#ffd54f');
        this.glow(ctx, W*0.5,H*0.2, 30,'#ffd54f',0.1);

        // Characters at bottom (all friends together)
        const cs = Math.min(W,H)*0.0025;
        this.akshar(ctx, W*0.35, H*0.72, cs);
        this.zyro(ctx,  W*0.45, H*0.72, cs*0.9);
        this.ellie(ctx, W*0.55, H*0.7,  cs*0.85);
        this.gigi(ctx,  W*0.65, H*0.58, cs*0.8);
    },

});
