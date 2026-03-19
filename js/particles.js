// Particle system
class Particle {
    constructor(x, y, vx, vy, color, life, size) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.life = life;
        this.maxLife = life;
        this.size = size;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.1;
        this.life--;
    }

    draw(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        ctx.globalAlpha = 1;
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, count, color, spread, speed, life, size) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = (Math.random() * 0.7 + 0.3) * speed;
            const vx = Math.cos(angle) * spd * spread;
            const vy = Math.sin(angle) * spd * spread - Math.random() * 2;
            const s = (Math.random() * 0.5 + 0.5) * size;
            const l = Math.floor((Math.random() * 0.5 + 0.5) * life);
            this.particles.push(new Particle(x, y, vx, vy, color, l, s));
        }
    }

    hitEffect(x, y, damage) {
        const count = Math.min(damage * 2, 30);
        this.emit(x, y, count, '#ffd166', 1.5, 4, 25, 4);
        this.emit(x, y, Math.floor(count/2), '#ff6b35', 1, 3, 20, 3);
    }

    deathEffect(x, y, color) {
        this.emit(x, y, 40, color, 2, 6, 40, 5);
        this.emit(x, y, 20, '#fff', 1.5, 5, 30, 3);
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
            p.draw(ctx);
        }
    }
}
