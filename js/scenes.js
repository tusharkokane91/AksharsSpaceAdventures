/**
 * Akshar's Space Adventure — Scene Painters
 * Pixar/Marvel Cinematic Edition ✨
 * Rich layered backgrounds with depth, volumetric lighting & atmosphere
 */

Object.assign(ScenePainter, {

    // ──────────────────────────────────────
    //  COVER
    // ──────────────────────────────────────
    paintCover(ctx, W, H) {
        // Deep multi-layer space gradient
        const bg = ctx.createRadialGradient(W*0.5, H*0.25, 0, W*0.5, H*0.5, H*1.1);
        bg.addColorStop(0, '#1e1268'); bg.addColorStop(0.25, '#140a50');
        bg.addColorStop(0.5, '#0d0830'); bg.addColorStop(0.8, '#06031a');
        bg.addColorStop(1, '#020108');
        ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);

        // Distant nebula layers (depth)
        this.blob(ctx, W*0.15, H*0.55, W*0.35, H*0.25, '#7c4dff', 0.1);
        this.blob(ctx, W*0.8,  H*0.6,  W*0.3,  H*0.2,  '#e040fb', 0.07);
        this.blob(ctx, W*0.5,  H*0.25, W*0.25, H*0.18, '#304ffe', 0.06);
        this.blob(ctx, W*0.35, H*0.8,  W*0.2,  H*0.12, '#00bcd4', 0.04);

        // Dense starfield (3 layers for depth)
        this.stars(ctx, W, H, 40);           // distant dim
        this.stars(ctx, W, H, 60, true);     // medium bright
        this.stars(ctx, W, H, 20, true);     // close sparkly

        // Majestic moon with volumetric glow
        this.glow(ctx, W*0.5, H*0.2, H*0.35, '#fffde7', 0.08);
        this.glow(ctx, W*0.5, H*0.2, H*0.2,  '#fff8e1', 0.12);
        this.glow(ctx, W*0.5, H*0.2, H*0.12, '#ffffff', 0.06);
        // Moon body
        const moonG = ctx.createRadialGradient(W*0.47, H*0.18, 0, W*0.5, H*0.2, H*0.1);
        moonG.addColorStop(0, '#f5f0e0'); moonG.addColorStop(0.7, '#d8d0c0');
        moonG.addColorStop(1, '#b8b0a0');
        outlined(ctx, () => { ctx.arc(W*0.5, H*0.2, H*0.095, 0, Math.PI*2); }, moonG, 1, 1.5);
        // Craters with shadows
        ctx.fillStyle='rgba(160,150,136,0.3)';
        ctx.beginPath(); ctx.arc(W*0.48,H*0.18, H*0.018,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(W*0.54,H*0.22, H*0.012,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(W*0.46,H*0.23, H*0.008,0,Math.PI*2); ctx.fill();

        // Jet streaking across with trail
        ctx.save();
        const trailG = ctx.createLinearGradient(W*0.2, H*0.36, W*0.55, H*0.36);
        trailG.addColorStop(0, 'rgba(255,200,50,0)'); trailG.addColorStop(1, 'rgba(255,200,50,0.15)');
        ctx.strokeStyle = trailG; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(W*0.2, H*0.38); ctx.quadraticCurveTo(W*0.35, H*0.35, W*0.5, H*0.36);
        ctx.stroke();
        ctx.restore();
        const js = Math.min(W,H)*0.0045;
        this.redJet(ctx, W*0.52, H*0.36, js, -0.12);

        // Sparkle decorations
        this.sparkle(ctx, W*0.18, H*0.14, 8, '#ffd54f');
        this.sparkle(ctx, W*0.78, H*0.12, 6, '#fff8e1');
        this.sparkle(ctx, W*0.12, H*0.42, 5, '#ffd54f');
        this.sparkle(ctx, W*0.88, H*0.38, 4, '#b39ddb');
        this.sparkle(ctx, W*0.5,  H*0.08, 7, '#80deea');
    },

    // ──────────────────────────────────────
    //  BEDROOM (Warm, Cozy, Pixar-style)
    // ──────────────────────────────────────
    paintBedroom(ctx, W, H) {
        // Rich night-time room gradient
        const bg = ctx.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,'#0d0d28'); bg.addColorStop(0.6,'#161240');
        bg.addColorStop(1,'#1e1650');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

        // Warm lamp ambient wash
        this.glow(ctx, W*0.15, H*0.42, H*0.7, '#fff3cd', 0.06);
        this.glow(ctx, W*0.15, H*0.42, H*0.35, '#ffe082', 0.08);

        // Moonlight from window
        this.glow(ctx, W*0.74, H*0.25, H*0.5, '#c5cae9', 0.04);

        // Wall texture (subtle)
        for(let i=0;i<8;i++) {
            ctx.fillStyle = `rgba(30,25,60,${0.3+Math.random()*0.1})`;
            ctx.fillRect(0, i*H/8, W, H/8+1);
        }

        // ── Window with starry sky ──
        // Window frame (wood)
        ctx.fillStyle='#5d4e37'; ctx.fillRect(W*0.56,H*0.04, W*0.34+4, H*0.44+4);
        ctx.fillStyle='#4a3f2d'; ctx.fillRect(W*0.58,H*0.06, W*0.32, H*0.42);
        // Night sky through window
        const skyG = ctx.createLinearGradient(W*0.58,H*0.06,W*0.58,H*0.48);
        skyG.addColorStop(0,'#060420'); skyG.addColorStop(1,'#0a0830');
        ctx.fillStyle=skyG; ctx.fillRect(W*0.58,H*0.06,W*0.32,H*0.42);
        // Window panes
        ctx.strokeStyle='#6b5b47'; ctx.lineWidth=3;
        ctx.beginPath(); ctx.moveTo(W*0.74,H*0.06); ctx.lineTo(W*0.74,H*0.48); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W*0.58,H*0.27); ctx.lineTo(W*0.9,H*0.27); ctx.stroke();
        // Stars through window
        for(let i=0;i<25;i++){
            const sx=W*0.59+Math.random()*W*0.3, sy=H*0.07+Math.random()*H*0.4;
            const sr = Math.random()*1.2+0.4;
            ctx.beginPath(); ctx.arc(sx,sy,sr,0,Math.PI*2);
            ctx.fillStyle=`rgba(255,255,245,${Math.random()*0.6+0.3})`; ctx.fill();
        }
        // Moon through window
        this.glow(ctx, W*0.82,H*0.14, 18,'#fffde7',0.2);
        ctx.beginPath(); ctx.arc(W*0.82,H*0.14,9,0,Math.PI*2); ctx.fillStyle='#fffef0'; ctx.fill();

        // Curtains
        ctx.fillStyle='rgba(90,60,120,0.3)';
        ctx.beginPath(); ctx.moveTo(W*0.55,H*0.03); ctx.quadraticCurveTo(W*0.54,H*0.3,W*0.56,H*0.5);
        ctx.lineTo(W*0.58,H*0.5); ctx.lineTo(W*0.58,H*0.03); ctx.fill();
        ctx.beginPath(); ctx.moveTo(W*0.92,H*0.03); ctx.quadraticCurveTo(W*0.93,H*0.3,W*0.91,H*0.5);
        ctx.lineTo(W*0.9,H*0.5); ctx.lineTo(W*0.9,H*0.03); ctx.fill();

        // ── Bed frame ──
        // Headboard
        outlined(ctx, () => {
            ctx.moveTo(W*0.04, H*0.56);
            ctx.bezierCurveTo(W*0.04,H*0.5, W*0.08,H*0.45, W*0.14,H*0.44);
            ctx.bezierCurveTo(W*0.18,H*0.43, W*0.14,H*0.43, W*0.14,H*0.44);
            ctx.lineTo(W*0.14, H*0.94);
            ctx.lineTo(W*0.04, H*0.94); ctx.closePath();
        }, '#7B52AB', 1, 2);
        // Mattress
        outlined(ctx, () => { ctx.rect(W*0.04, H*0.62, W*0.56, H*0.3); }, '#5b3a7a', 1, 2);
        // Blanket with folds
        const blanketG = ctx.createLinearGradient(W*0.04,H*0.66,W*0.6,H*0.66);
        blanketG.addColorStop(0,'#8b62bb'); blanketG.addColorStop(0.5,'#7b52ab');
        blanketG.addColorStop(1,'#6b429b');
        outlined(ctx, () => {
            ctx.moveTo(W*0.04,H*0.68);
            ctx.bezierCurveTo(W*0.15,H*0.64, W*0.3,H*0.66, W*0.45,H*0.64);
            ctx.bezierCurveTo(W*0.52,H*0.65, W*0.58,H*0.67, W*0.6,H*0.68);
            ctx.lineTo(W*0.6,H*0.94); ctx.lineTo(W*0.04,H*0.94); ctx.closePath();
        }, blanketG, 1, 1.5);
        // Stars pattern on blanket
        ctx.fillStyle='rgba(255,213,79,0.08)';
        for(const[bx,by] of [[0.12,0.76],[0.25,0.82],[0.38,0.78],[0.5,0.85],[0.18,0.88]]) {
            this.sparkle(ctx, W*bx, H*by, 3, 'rgba(255,213,79,0.1)');
        }
        // Pillow
        const pillowG = ctx.createRadialGradient(W*0.22,H*0.58,0,W*0.22,H*0.58,W*0.1);
        pillowG.addColorStop(0,'#f0e8ff'); pillowG.addColorStop(1,'#d8c8f0');
        outlined(ctx, () => { ctx.ellipse(W*0.22,H*0.59, W*0.1,H*0.04, -0.08, 0,Math.PI*2); }, pillowG, 1, 1.5);

        // ── Shelf with toys ──
        outlined(ctx, () => { ctx.rect(W*0.1,H*0.35, W*0.2,H*0.018); }, '#7b6b5a', 1, 1.5);
        // Jet toy on shelf (hero item!)
        this.redJet(ctx, W*0.2, H*0.34, Math.min(W,H)*0.0015);
        // Little star beside jet
        this.sparkle(ctx, W*0.26, H*0.34, 2.5, '#ffd54f');

        // ── Lamp ──
        ctx.fillStyle='#8b7355'; ctx.fillRect(W*0.115,H*0.42,3,H*0.12);
        const lampG = ctx.createRadialGradient(W*0.12,H*0.39,0,W*0.12,H*0.39,W*0.04);
        lampG.addColorStop(0,'#ffe082'); lampG.addColorStop(1,'#ffcc33');
        outlined(ctx, () => {
            ctx.moveTo(W*0.085,H*0.42); ctx.lineTo(W*0.155,H*0.42);
            ctx.lineTo(W*0.145,H*0.37); ctx.lineTo(W*0.095,H*0.37); ctx.closePath();
        }, lampG, 1, 1.5);
        this.glow(ctx, W*0.12,H*0.37, 30,'#fff3cd',0.6);
        this.glow(ctx, W*0.12,H*0.37, 15,'#ffffff',0.3);

        // ── Rug on floor ──
        ctx.fillStyle='rgba(120,80,160,0.15)';
        ctx.beginPath(); ctx.ellipse(W*0.35,H*0.96, W*0.25,H*0.04,0,0,Math.PI*2); ctx.fill();

        // ── Akshar sitting on bed gazing at stars ──
        const as = Math.min(W,H)*0.004;
        this.akshar(ctx, W*0.42, H*0.4, as, { wave: false });

        // Moonbeam across floor (atmospheric)
        ctx.fillStyle='rgba(200,210,240,0.03)';
        ctx.beginPath(); ctx.moveTo(W*0.7,H*0.48); ctx.lineTo(W*0.5,H); ctx.lineTo(W*0.9,H); ctx.closePath(); ctx.fill();
    },

    // ──────────────────────────────────────
    //  STAR ARRIVES (Magical Golden Explosion)
    // ──────────────────────────────────────
    paintStar(ctx, W, H) {
        const bg = ctx.createRadialGradient(W*0.5,H*0.3,0, W*0.5,H*0.5,H);
        bg.addColorStop(0,'#3a2808'); bg.addColorStop(0.3,'#1a1005');
        bg.addColorStop(0.6,'#0f0d24'); bg.addColorStop(1,'#0a0a1a');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
        this.stars(ctx,W,H,30);

        // Massive golden glow — cinematic light burst
        this.glow(ctx, W*0.5,H*0.28, H*0.6, '#ffd54f', 0.12);
        this.glow(ctx, W*0.5,H*0.28, H*0.35, '#fff8e1', 0.2);
        this.glow(ctx, W*0.5,H*0.28, H*0.18, '#ffffff', 0.15);

        // Light rays radiating outward
        ctx.save();
        ctx.globalAlpha = 0.08;
        for(let i=0; i<16; i++) {
            const a = (i/16) * Math.PI * 2;
            const r1 = H*0.1, r2 = H*0.5;
            const spread = 0.03;
            ctx.beginPath();
            ctx.moveTo(W*0.5+Math.cos(a-spread)*r1, H*0.28+Math.sin(a-spread)*r1);
            ctx.lineTo(W*0.5+Math.cos(a)*r2, H*0.28+Math.sin(a)*r2);
            ctx.lineTo(W*0.5+Math.cos(a+spread)*r1, H*0.28+Math.sin(a+spread)*r1);
            ctx.fillStyle='#ffd54f'; ctx.fill();
        }
        ctx.restore();

        this.sparkle(ctx, W*0.5, H*0.28, 35,'#fff8e1');
        this.speedLines(ctx, W*0.5, H*0.28, W, H, 20, 80);

        // Akshar amazed, reaching up
        this.akshar(ctx, W*0.22, H*0.5, Math.min(W,H)*0.004, { wave:true });

        // Bed silhouette
        ctx.fillStyle='#3a2060';
        ctx.fillRect(W*0.02,H*0.72, W*0.55,H*0.28);
        ctx.fillStyle='#4a2d6a';
        ctx.beginPath(); ctx.ellipse(W*0.3,H*0.72,W*0.28,H*0.04,0,0,Math.PI*2); ctx.fill();
    },

    // ──────────────────────────────────────
    //  JET TRANSFORMS (Energy Burst)
    // ──────────────────────────────────────
    paintJet(ctx, W, H) {
        const bg = ctx.createRadialGradient(W*0.5,H*0.4,0, W*0.5,H*0.5,H);
        bg.addColorStop(0,'#2a1808'); bg.addColorStop(0.4,'#0f0d24'); bg.addColorStop(1,'#0a0a1a');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

        // Energy rings around the jet
        ctx.save();
        for(let ring=0; ring<4; ring++) {
            const r = H*0.12 + ring*H*0.08;
            ctx.beginPath(); ctx.arc(W*0.5, H*0.38, r, 0, Math.PI*2);
            ctx.strokeStyle = `rgba(255,200,50,${0.12 - ring*0.025})`;
            ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.restore();

        this.glow(ctx, W*0.5,H*0.38, H*0.5, '#ff9800', 0.1);
        this.glow(ctx, W*0.5,H*0.38, H*0.28, '#ffd700', 0.16);
        this.speedLines(ctx, W*0.5, H*0.38, W, H, 24, 100);

        // Big hero jet
        const js = Math.min(W,H)*0.007;
        this.redJet(ctx, W*0.5, H*0.38, js, -0.05);

        // Transformation sparkles
        const sparklePositions = [[0.2,0.25],[0.8,0.25],[0.12,0.55],[0.88,0.55],[0.5,0.12],[0.3,0.6],[0.7,0.6]];
        sparklePositions.forEach(([sx,sy]) => {
            this.sparkle(ctx, W*sx, H*sy, 3+Math.random()*6, '#ffd700');
        });

        this.akshar(ctx, W*0.18, H*0.65, Math.min(W,H)*0.0038, { point:true });
        this.stars(ctx,W,H,30);
    },

    // ──────────────────────────────────────
    //  COCKPIT (Sci-fi Interior)
    // ──────────────────────────────────────
    paintCockpit(ctx, W, H) {
        // Deep cockpit gradient
        const bg = ctx.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,'#040810'); bg.addColorStop(0.3,'#0c1422');
        bg.addColorStop(0.55,'#1a2538'); bg.addColorStop(0.75,'#2d3748');
        bg.addColorStop(1,'#3a4558');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

        // Windshield with beveled edge
        const shieldG = ctx.createLinearGradient(0,0,0,H*0.5);
        shieldG.addColorStop(0,'#050520'); shieldG.addColorStop(1,'#0a0a30');
        outlined(ctx, () => {
            ctx.moveTo(W*0.06,0); ctx.lineTo(W*0.94,0);
            ctx.quadraticCurveTo(W*0.97,H*0.3, W*0.88,H*0.54);
            ctx.lineTo(W*0.12,H*0.54);
            ctx.quadraticCurveTo(W*0.03,H*0.3, W*0.06,0);
        }, shieldG, 1, 2);

        // Stars through windshield
        for(let i=0;i<30;i++){
            ctx.beginPath(); ctx.arc(W*0.08+Math.random()*W*0.84, Math.random()*H*0.5, Math.random()*1.2+0.3, 0,Math.PI*2);
            ctx.fillStyle=`rgba(255,255,245,${Math.random()*0.5+0.3})`; ctx.fill();
        }

        // Earth (beautiful blue marble)
        const eg = ctx.createRadialGradient(W*0.72,H*0.16,0, W*0.72,H*0.16,30);
        eg.addColorStop(0,'#90caf9'); eg.addColorStop(0.4,'#42a5f5'); eg.addColorStop(1,'#0d47a1');
        ctx.fillStyle=eg; ctx.beginPath(); ctx.arc(W*0.72,H*0.16,28,0,Math.PI*2); ctx.fill();
        // Continents
        ctx.fillStyle='rgba(76,175,80,0.3)';
        ctx.beginPath(); ctx.ellipse(W*0.7,H*0.14,10,8,0.3,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(W*0.76,H*0.18,6,10,-0.2,0,Math.PI*2); ctx.fill();
        // Atmosphere glow
        this.glow(ctx, W*0.72,H*0.16, 42,'#64b5f6',0.1);
        ctx.beginPath(); ctx.arc(W*0.72,H*0.16,29,0,Math.PI*2);
        ctx.strokeStyle='rgba(100,181,246,0.3)'; ctx.lineWidth=2; ctx.stroke();

        // Console panel (curved, sci-fi)
        const consoleG = ctx.createLinearGradient(0,H*0.5,0,H*0.58);
        consoleG.addColorStop(0,'#4a5568'); consoleG.addColorStop(1,'#2d3748');
        outlined(ctx, () => {
            ctx.moveTo(0,H*0.53); ctx.quadraticCurveTo(W*0.5,H*0.49, W,H*0.53);
            ctx.lineTo(W,H*0.58); ctx.quadraticCurveTo(W*0.5,H*0.54, 0,H*0.58); ctx.closePath();
        }, consoleG, 1, 2);
        // Console trim line
        ctx.strokeStyle='rgba(77,208,225,0.3)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(0,H*0.535); ctx.quadraticCurveTo(W*0.5,H*0.495, W,H*0.535); ctx.stroke();

        // Screens with glow
        const screens=[{x:W*0.06,l:'ORBIT',v:'\u25CB',c:'#4dd0e1'},{x:W*0.27,l:'ALT',v:'384,400km',c:'#00e676'},{x:W*0.48,l:'O\u2082',v:'98%',c:'#00e676'},{x:W*0.69,l:'FUEL',v:'MAX',c:'#ffd700'}];
        screens.forEach(sc => {
            // Screen bg
            ctx.fillStyle='#0a1628'; ctx.fillRect(sc.x,H*0.59,W*0.18,H*0.17);
            // Screen border + glow
            ctx.strokeStyle=sc.c; ctx.lineWidth=1.5;
            ctx.strokeRect(sc.x,H*0.59,W*0.18,H*0.17);
            this.glow(ctx, sc.x+W*0.09, H*0.675, 25, sc.c, 0.05);
            // Labels
            ctx.fillStyle=sc.c; ctx.font=`bold ${Math.max(7,W*0.015)}px monospace`; ctx.textAlign='center';
            ctx.fillText(sc.l, sc.x+W*0.09, H*0.635);
            ctx.font=`bold ${Math.max(11,W*0.026)}px monospace`;
            ctx.fillText(sc.v, sc.x+W*0.09, H*0.72);
        });

        // Characters
        const cs = Math.min(W,H)*0.0038;
        this.zyro(ctx, W*0.22, H*0.3, cs);
        this.akshar(ctx, W*0.62, H*0.28, cs, { helmet:true });
    },

    // ──────────────────────────────────────
    //  LIFTOFF (Cinematic Launch)
    // ──────────────────────────────────────
    paintLiftoff(ctx, W, H) {
        // Dramatic sky gradient (space to atmosphere to sunset)
        const bg = ctx.createLinearGradient(0,0,0,H);
        bg.addColorStop(0,'#020510'); bg.addColorStop(0.1,'#0a1040');
        bg.addColorStop(0.25,'#1a237e'); bg.addColorStop(0.4,'#3949ab');
        bg.addColorStop(0.55,'#7986cb'); bg.addColorStop(0.7,'#ff8a65');
        bg.addColorStop(0.85,'#ffab91'); bg.addColorStop(1,'#ffe0b2');
        ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

        // Stars in upper sky
        for(let i=0;i<25;i++){
            ctx.beginPath(); ctx.arc(Math.random()*W, Math.random()*H*0.2, Math.random()+0.4,0,Math.PI*2);
            ctx.fillStyle=`rgba(255,255,245,${Math.random()*0.4+0.2})`; ctx.fill();
        }

        // Volumetric clouds
        const cloudColors = ['rgba(255,255,255,0.45)','rgba(255,255,255,0.3)','rgba(255,200,180,0.25)'];
        const clouds = [[0.1,0.68,100,28],[0.35,0.73,120,32],[0.65,0.7,90,26],[0.85,0.75,110,30],[0.2,0.82,130,25],[0.55,0.8,100,28],[0.8,0.84,80,22]];
        clouds.forEach(([cx,cy,rx,ry],i) => {
            ctx.fillStyle=cloudColors[i%3];
            ctx.beginPath(); ctx.ellipse(W*cx,H*cy,rx,ry,0,0,Math.PI*2); ctx.fill();
            // Cloud shadow
            ctx.fillStyle='rgba(0,0,0,0.05)';
            ctx.beginPath(); ctx.ellipse(W*cx,H*cy+4,rx*0.9,ry*0.8,0,0,Math.PI*2); ctx.fill();
        });

        // Speed lines
        ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=2;
        for(let i=0;i<16;i++){
            const lx=W*0.12+Math.random()*W*0.76;
            const ly=H*0.4+Math.random()*H*0.3;
            ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(lx+(Math.random()-0.5)*6, ly+30+Math.random()*35); ctx.stroke();
        }

        // Jet ascending with exhaust trail
        const jx=W*0.45, jy=H*0.3;
        // Exhaust plume
        for(let i=0;i<5;i++) {
            const py = jy + 40 + i*25;
            const pr = 8+i*6;
            ctx.fillStyle=`rgba(255,${200-i*30},${50-i*10},${0.2-i*0.03})`;
            ctx.beginPath(); ctx.ellipse(jx, py, pr, pr*0.6, 0, 0, Math.PI*2); ctx.fill();
        }
        this.redJet(ctx, jx, jy, Math.min(W,H)*0.0055, -Math.PI/2+0.15);
    },

});
