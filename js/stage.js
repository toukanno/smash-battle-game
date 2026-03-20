// Stage definition and rendering
class Stage {
    constructor() {
        this.platforms = [
            // Main platform
            { x: 200, y: 520, w: 800, h: 30, isMain: true },
            // Side platforms
            { x: 150, y: 400, w: 200, h: 15, isMain: false },
            { x: 850, y: 400, w: 200, h: 15, isMain: false },
            // Top platform
            { x: 475, y: 300, w: 250, h: 15, isMain: false }
        ];

        // Blast zones
        this.blastZones = {
            left: -BLAST_ZONE_MARGIN,
            right: CANVAS_W + BLAST_ZONE_MARGIN,
            top: -BLAST_ZONE_MARGIN - 50,
            bottom: CANVAS_H + BLAST_ZONE_MARGIN
        };

        // Background stars
        this.stars = [];
        for (let i = 0; i < 80; i++) {
            this.stars.push({
                x: Math.random() * CANVAS_W,
                y: Math.random() * CANVAS_H,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 0.3 + 0.1
            });
        }

        this.frame = 0;
    }

    update() {
        this.frame++;
        for (const star of this.stars) {
            star.y += star.speed;
            if (star.y > CANVAS_H) {
                star.y = 0;
                star.x = Math.random() * CANVAS_W;
            }
        }
    }

    draw(ctx) {
        // Background gradient
        const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        grad.addColorStop(0, '#0d1b2a');
        grad.addColorStop(0.5, '#1b2838');
        grad.addColorStop(1, '#0d1b2a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Stars
        for (const star of this.stars) {
            const alpha = 0.3 + Math.sin(this.frame * 0.02 + star.x) * 0.3;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#fff';
            ctx.fillRect(star.x, star.y, star.size, star.size);
        }
        ctx.globalAlpha = 1;

        // Platforms
        for (const plat of this.platforms) {
            if (plat.isMain) {
                // Main platform
                const pgrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
                pgrd.addColorStop(0, '#4a4e69');
                pgrd.addColorStop(1, '#22223b');
                ctx.fillStyle = pgrd;
                ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
                // Top edge highlight
                ctx.fillStyle = '#9a8c98';
                ctx.fillRect(plat.x, plat.y, plat.w, 3);
                // Pillars
                ctx.fillStyle = '#22223b';
                ctx.fillRect(plat.x + 50, plat.y + plat.h, 25, 180);
                ctx.fillRect(plat.x + plat.w - 75, plat.y + plat.h, 25, 180);
            } else {
                // Floating platform
                const pgrd = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.h);
                pgrd.addColorStop(0, '#6c757d');
                pgrd.addColorStop(1, '#495057');
                ctx.fillStyle = pgrd;
                ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
                ctx.fillStyle = '#adb5bd';
                ctx.fillRect(plat.x, plat.y, plat.w, 2);
            }
        }
    }

    checkCollision(x, y, w, h, vy) {
        for (const plat of this.platforms) {
            // Only collide when falling down and feet are near platform top
            if (vy >= 0 &&
                x + w/2 > plat.x && x - w/2 < plat.x + plat.w &&
                y >= plat.y && y - vy <= plat.y + 2) {
                return plat.y;
            }
        }
        return null;
    }

    isInBlastZone(x, y) {
        return x < this.blastZones.left || x > this.blastZones.right ||
               y < this.blastZones.top || y > this.blastZones.bottom;
    }
}
