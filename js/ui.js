// UI rendering for battle HUD
class BattleUI {
    constructor() {
        this.shakeX = 0;
        this.shakeY = 0;
        this.shakeDecay = 0.9;
        this.comboText = [];
    }

    screenShake(intensity) {
        this.shakeX = (Math.random() - 0.5) * intensity;
        this.shakeY = (Math.random() - 0.5) * intensity;
    }

    addComboText(text, x, y, color) {
        this.comboText.push({ text, x, y, color, life: 60, vy: -2 });
    }

    update() {
        this.shakeX *= this.shakeDecay;
        this.shakeY *= this.shakeDecay;
        if (Math.abs(this.shakeX) < 0.1) this.shakeX = 0;
        if (Math.abs(this.shakeY) < 0.1) this.shakeY = 0;

        for (let i = this.comboText.length - 1; i >= 0; i--) {
            this.comboText[i].y += this.comboText[i].vy;
            this.comboText[i].life--;
            if (this.comboText[i].life <= 0) {
                this.comboText.splice(i, 1);
            }
        }
    }

    drawHUD(ctx, p1, p2) {
        // Player 1 HUD (left)
        this.drawPlayerHUD(ctx, p1, 30, 'Player 1');
        // Player 2 HUD (right)
        this.drawPlayerHUD(ctx, p2, CANVAS_W - 280, 'Player 2');

        // Combo text
        for (const ct of this.comboText) {
            const alpha = ct.life / 60;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = ct.color;
            ctx.font = 'bold 28px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(ct.text, ct.x, ct.y);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = 'left';
    }

    drawPlayerHUD(ctx, fighter, x, label) {
        // Background panel
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(x, 15, 250, 75);
        ctx.strokeStyle = fighter.char.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, 15, 250, 75);

        // Player label
        ctx.fillStyle = '#aaa';
        ctx.font = '12px sans-serif';
        ctx.fillText(label, x + 10, 32);

        // Character name
        ctx.fillStyle = fighter.char.accentColor;
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(fighter.char.name, x + 70, 32);

        // Damage percentage
        const dmgColor = fighter.damage < 50 ? '#fff' :
                         fighter.damage < 100 ? '#ffd166' :
                         fighter.damage < 150 ? '#ff6b35' : '#e63946';
        ctx.fillStyle = dmgColor;
        ctx.font = `bold ${Math.min(36 + fighter.damage * 0.05, 42)}px sans-serif`;
        ctx.fillText(`${Math.floor(fighter.damage)}%`, x + 10, 72);

        // Stocks
        for (let i = 0; i < STOCK_COUNT; i++) {
            ctx.fillStyle = i < fighter.stocks ? fighter.char.color : '#333';
            ctx.beginPath();
            ctx.arc(x + 160 + i * 25, 65, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawCountdown(ctx, count) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 120px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(count > 0 ? count : 'GO!', CANVAS_W/2, CANVAS_H/2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }
}
