// Main game logic
class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.input = new InputManager();
        this.particles = new ParticleSystem();
        this.ui = new BattleUI();
        this.stage = new Stage();
        this.state = STATE.TITLE;
        this.fighters = [];
        this.countdown = 0;
        this.countdownTimer = 0;
        this.battleTimer = 0;
        this.winner = null;
        this.p1Char = null;
        this.p2Char = null;
        this.slowMotion = 0;
        this.slowMotionFrame = 0;
    }

    startBattle() {
        this.fighters = [
            new Fighter(this.p1Char, 1, 400),
            new Fighter(this.p2Char, 2, 800)
        ];
        this.countdown = 3;
        this.countdownTimer = 60;
        this.battleTimer = 0;
        this.winner = null;
        this.particles = new ParticleSystem();
        this.ui = new BattleUI();
        this.state = STATE.BATTLE;
    }

    update() {
        this.input.update();

        if (this.state !== STATE.BATTLE) return;

        // Slow motion effect
        if (this.slowMotion > 0) {
            this.slowMotion--;
            this.slowMotionFrame++;
            if (this.slowMotionFrame % 3 !== 0) return; // Skip frames for slow-mo
        }

        // Countdown
        if (this.countdown > 0) {
            this.countdownTimer--;
            if (this.countdownTimer <= 0) {
                this.countdown--;
                this.countdownTimer = 60;
            }
            return;
        }

        this.battleTimer++;
        const p1 = this.fighters[0];
        const p2 = this.fighters[1];

        // Get input
        const p1Input = this.input.getP1();
        const p2Input = this.input.getP2();

        // Update fighters
        p1.update(p1Input, this.stage, p2);
        p2.update(p2Input, this.stage, p1);

        // Check melee attacks
        this.checkAttackCollision(p1, p2);
        this.checkAttackCollision(p2, p1);

        // Check projectile collisions
        this.checkProjectileCollisions(p1, p2);
        this.checkProjectileCollisions(p2, p1);

        // Update stage, particles, UI
        this.stage.update();
        this.particles.update();
        this.ui.update();

        // Check win condition
        if (p1.stocks <= 0) {
            this.winner = 2;
            this.state = STATE.RESULT;
            this.showResult();
        } else if (p2.stocks <= 0) {
            this.winner = 1;
            this.state = STATE.RESULT;
            this.showResult();
        }
    }

    checkAttackCollision(attacker, defender) {
        const hitbox = attacker.getAttackHitbox();
        if (!hitbox) return;
        const hurtbox = defender.getHurtbox();

        if (this.boxOverlap(hitbox, hurtbox)) {
            const atk = attacker.char.attacks[attacker.attackType];
            const didHit = defender.takeHit(atk.damage, atk.knockback, attacker.x);
            attacker.hasHit = true;

            if (didHit) {
                // Hit effects
                const hitX = (hitbox.x + hitbox.w/2 + hurtbox.x + hurtbox.w/2) / 2;
                const hitY = (hitbox.y + hitbox.h/2 + hurtbox.y + hurtbox.h/2) / 2;
                this.particles.hitEffect(hitX, hitY, atk.damage);
                this.ui.screenShake(atk.knockback * 5);
                this.ui.addComboText(`${atk.damage}%`, hitX, hitY - 30, attacker.char.accentColor);

                // Slow motion for strong hits
                if (atk.knockback >= 1.5 && defender.damage > 80) {
                    this.slowMotion = 8;
                    this.slowMotionFrame = 0;
                }
            }
        }
    }

    checkProjectileCollisions(attacker, defender) {
        const hurtbox = defender.getHurtbox();
        for (let i = attacker.projectiles.length - 1; i >= 0; i--) {
            const proj = attacker.projectiles[i];
            const projBox = proj.hitBox();

            if (this.boxOverlap(projBox, hurtbox)) {
                const didHit = defender.takeHit(proj.damage, proj.knockback, proj.x);
                if (didHit) {
                    this.particles.hitEffect(proj.x, proj.y, proj.damage);
                    this.ui.screenShake(proj.knockback * 3);
                    this.ui.addComboText(`${proj.damage}%`, proj.x, proj.y - 30, attacker.char.accentColor);
                }
                attacker.projectiles.splice(i, 1);
            }
        }
    }

    boxOverlap(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x &&
               a.y < b.y + b.h && a.y + a.h > b.y;
    }

    showResult() {
        const winChar = this.winner === 1 ? this.p1Char : this.p2Char;
        document.getElementById('result-text').textContent =
            `Player ${this.winner} WIN!`;
        document.getElementById('result-character').textContent = winChar.name;
        document.getElementById('result-screen').classList.add('active');
    }

    draw() {
        const ctx = this.ctx;

        if (this.state !== STATE.BATTLE && this.state !== STATE.RESULT) return;

        ctx.save();
        ctx.translate(this.ui.shakeX, this.ui.shakeY);

        // Draw stage
        this.stage.draw(ctx);

        // Draw fighters
        for (const f of this.fighters) {
            f.draw(ctx);
        }

        // Draw particles
        this.particles.draw(ctx);

        // Draw HUD
        if (this.fighters.length === 2) {
            this.ui.drawHUD(ctx, this.fighters[0], this.fighters[1]);
        }

        // Countdown overlay
        if (this.countdown > 0) {
            this.ui.drawCountdown(ctx, this.countdown);
        } else if (this.countdown === 0 && this.countdownTimer > 30) {
            this.ui.drawCountdown(ctx, 0); // Show "GO!"
        }

        ctx.restore();
    }
}
