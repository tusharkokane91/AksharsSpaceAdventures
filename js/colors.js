/**
 * Akshar's Space Adventure — Color Constants & Drawing Utilities
 */

const C = {
    // Character colors
    skin: '#D4A574', skinS: '#B8885A', skinH: '#E8C9A0',
    hair: '#1a0f08', hairH: '#3d2815',
    suit: '#FF7F11', suitS: '#CC5500', suitH: '#FFa040',
    white: '#fff', black: '#0a0500',
    outline: '#1a0a00', outlineW: 2,
    // Robot
    metal: '#D8D8D8', metalS: '#A8A8A8', metalH: '#F0F0F0',
    teal: '#4DD0E1', tealS: '#00ACC1', tealH: '#80DEEA',
    // Elephant
    gray: '#A0A0A0', grayS: '#787878', grayH: '#C0C0C0',
    vest: '#4DB6AC', vestS: '#00897B',
    // Giraffe
    giraffe: '#F4A460', giraffeS: '#D4854A', giraffeH: '#FFBE88',
    spots: '#A0622A',
    purple: '#CE93D8', purpleS: '#AB47BC',
    // Jet
    red: '#EE2222', redS: '#AA0000', redH: '#FF5555',
};

function outlined(ctx, pathFn, fill, s, strokeW) {
    const w = (strokeW || C.outlineW) * s;
    ctx.beginPath();
    pathFn();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = C.outline;
    ctx.lineWidth = w;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
}

function shade(ctx, pathFn, color, alpha) {
    ctx.beginPath();
    pathFn();
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha || 0.18;
    ctx.fill();
    ctx.globalAlpha = 1;
}
