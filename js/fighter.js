// Fighter class - handles each player character
class Projectile {
    constructor(x, y, vx, damage, knockback, size, color, owner) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.damage = damage;
        this.knockback = knockback;
        this.size = size;
        this.color = color;
        this.owner = owner;
        this.life = 120;
        this.active = true;
    }

    update() {
        this.x += this.vx;
        this.life--;
        if (this.life <= 0 || this.x < -50 || this.x > CANVAS_W + 50) {
            this.active = false;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size/2, 0, Math.PI * 2);
        ctx.fill();
        // Glow
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    hitBox() {
        return {
            x: this.x - this.size/2,
            y: this.y - this.size/2,
            w: this.size,
            h: this.size
        };
    }
}

class Fighter {
    constructor(charData, playerNum, startX) {
        this.char = charData;
        this.playerNum = playerNum;
        this.x = startX;
        this.y = 520;
        this.vx = 0;
        this.vy = 0;
        this.facing = playerNum === 1 ? 1 : -1;
        this.state = FSTATE.IDLE;
        this.damage = 0;
        this.stocks = STOCK_COUNT;
        this.jumpsLeft = MAX_JUMPS;
        this.onGround = false;
        this.frame = 0;
        this.attackFrame = 0;
        this.attackType = null;
        this.hasHit = false;
        this.hitstun = 0;
        this.respawnTimer = 0;
        this.invincible = 0;
        this.shielding = false;
        this.shieldHP = 0;
        this.animFrame = 0;
        this.projectiles = [];
    }

    get w() { return this.char.size.w; }
    get h() { return this.char.size.h; }

    reset(startX) {
        this.x = startX;
        this.y = 300;
        this.vx = 0;
        this.vy = 0;
        this.damage = 0;
        this.state = FSTATE.FALL;
        this.attackFrame = 0;
        this.attackType = null;
        this.hitstun = 0;
        this.invincible = INVINCIBILITY_TIME;
        this.jumpsLeft = MAX_JUMPS;
        this.onGround = false;
        this.shielding = false;
    }

    respawn() {
        this.stocks--;
        if (this.stocks > 0) {
            this.respawnTimer = RESPAWN_TIME;
            this.state = FSTATE.DEAD;
        }
    }

    update(input, stage, opponent) {
        this.frame++;
        this.animFrame++;

        if (this.invincible > 0) this.invincible--;

        // Update projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            this.projectiles[i].update();
            if (!this.projectiles[i].active) {
                this.projectiles.splice(i, 1);
            }
        }

        // Dead / respawning
        if (this.state === FSTATE.DEAD) {
            this.respawnTimer--;
            if (this.respawnTimer <= 0 && this.stocks > 0) {
                this.reset(this.playerNum === 1 ? 400 : 800);
            }
            return;
        }

        // Hitstun
        if (this.hitstun > 0) {
            this.hitstun--;
            this.state = FSTATE.HURT;
            this.applyPhysics(stage);
            return;
        }

        // Attack state
        if (this.state === FSTATE.ATTACK) {
            this.attackFrame++;
            const atk = this.char.attacks[this.attackType];

            // Handle dash attacks (samurai special)
            if (atk.dashSpeed && this.attackFrame >= atk.startup && this.attackFrame < atk.startup + atk.duration) {
                this.vx = this.facing * atk.dashSpeed;
            }

            // Handle shield (knight special)
            if (atk.isShield) {
                this.shielding = this.attackFrame >= atk.startup && this.attackFrame < atk.startup + atk.duration;
                if (this.shielding) {
                    this.shieldHP = atk.shieldHP;
                    this.vx *= 0.5;
                }
            }

            // End attack
            if (this.attackFrame >= atk.startup + atk.duration + atk.endlag) {
                this.state = this.onGround ? FSTATE.IDLE : FSTATE.FALL;
                this.attackType = null;
                this.shielding = false;
            }
            this.applyPhysics(stage);
            return;
        }

        this.shielding = false;

        // Movement
        const speed = this.char.speed;
        if (input.left) {
            this.vx -= this.onGround ? speed * 0.3 : speed * 0.15;
            this.facing = -1;
        }
        if (input.right) {
            this.vx += this.onGround ? speed * 0.3 : speed * 0.15;
            this.facing = 1;
        }

        // Clamp horizontal speed
        const maxSpeed = speed;
        if (Math.abs(this.vx) > maxSpeed) {
            this.vx = Math.sign(this.vx) * maxSpeed;
        }

        // Jump
        if (input.jump && this.jumpsLeft > 0) {
            this.vy = -this.char.jumpForce;
            this.jumpsLeft--;
            this.onGround = false;
        }

        // Attacks
        if (input.attack) {
            this.startAttack('normal');
        } else if (input.strong) {
            this.startAttack('strong');
        } else if (input.special) {
            this.startAttack('special');
        }

        // State updates
        if (this.onGround) {
            if (Math.abs(this.vx) > 0.5) {
                this.state = FSTATE.RUN;
            } else {
                this.state = FSTATE.IDLE;
            }
        } else {
            this.state = this.vy < 0 ? FSTATE.JUMP : FSTATE.FALL;
        }

        this.applyPhysics(stage);
    }

    startAttack(type) {
        this.state = FSTATE.ATTACK;
        this.attackType = type;
        this.attackFrame = 0;
        this.hasHit = false;

        const atk = this.char.attacks[type];
        // Fire projectile if applicable
        if (atk.isProjectile && atk.projSpeed) {
            // Delay projectile spawn to after startup
            this._pendingProjectile = type;
        }
    }

    applyPhysics(stage) {
        // Gravity
        if (!this.onGround) {
            this.vy += GRAVITY;
            if (this.vy > MAX_FALL_SPEED) this.vy = MAX_FALL_SPEED;
        }

        // Friction
        this.vx *= this.onGround ? GROUND_FRICTION : AIR_FRICTION;

        // Knockback decay
        if (this.hitstun > 0) {
            this.vx *= KNOCKBACK_DECAY;
        }

        // Apply velocity
        this.x += this.vx;
        this.y += this.vy;

        // Platform collision
        const platY = stage.checkCollision(this.x, this.y, this.w, this.h, this.vy);
        if (platY !== null) {
            this.y = platY;
            this.vy = 0;
            this.onGround = true;
            this.jumpsLeft = MAX_JUMPS;
        } else {
            this.onGround = false;
        }

        // Fire pending projectile at the right frame
        if (this._pendingProjectile) {
            const atk = this.char.attacks[this._pendingProjectile];
            if (this.attackFrame >= atk.startup) {
                this.projectiles.push(new Projectile(
                    this.x + this.facing * 30,
                    this.y - this.h / 2,
                    this.facing * atk.projSpeed,
                    atk.damage,
                    atk.knockback,
                    atk.projSize,
                    this.char.accentColor,
                    this.playerNum
                ));
                this._pendingProjectile = null;
            }
        }

        // Blast zone check
        if (stage.isInBlastZone(this.x, this.y)) {
            this.respawn();
        }
    }

    getAttackHitbox() {
        if (this.state !== FSTATE.ATTACK || !this.attackType) return null;
        const atk = this.char.attacks[this.attackType];
        if (this.attackFrame < atk.startup || this.attackFrame >= atk.startup + atk.duration) return null;
        if (this.hasHit) return null;
        if (atk.isShield) return null;

        return {
            x: this.x + (this.facing === 1 ? 0 : -atk.range),
            y: this.y - this.h,
            w: atk.range,
            h: this.h
        };
    }

    getHurtbox() {
        return {
            x: this.x - this.w/2,
            y: this.y - this.h,
            w: this.w,
            h: this.h
        };
    }

    takeHit(damage, knockback, attackerX) {
        if (this.invincible > 0) return false;
        if (this.shielding) {
            this.shieldHP -= damage;
            if (this.shieldHP <= 0) {
                this.shielding = false;
                this.hitstun = 30; // Shield break stun
            }
            return false;
        }

        this.damage += damage;
        const direction = this.x > attackerX ? 1 : -1;
        const totalKB = (BASE_KNOCKBACK + this.damage * KNOCKBACK_SCALING) * knockback;
        this.vx = direction * totalKB;
        this.vy = -totalKB * 0.6;
        this.hitstun = Math.floor(totalKB * HITSTUN_MULTIPLIER * 5);
        this.onGround = false;
        return true;
    }

    draw(ctx) {
        if (this.state === FSTATE.DEAD) return;

        // Invincibility flicker
        if (this.invincible > 0 && Math.floor(this.invincible / 4) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        // Hurt flash
        if (this.hitstun > 0 && this.hitstun % 3 === 0) {
            ctx.globalAlpha = 0.6;
        }

        // Draw character
        this.char.drawBody(ctx, this.x, this.y, this.w, this.h, this.facing, this.animFrame, this.state);

        ctx.globalAlpha = 1;

        // Shield visual
        if (this.shielding) {
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = '#82ccdd';
            ctx.beginPath();
            ctx.arc(this.x, this.y - this.h/2, this.h * 0.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        // Attack visual effect
        if (this.state === FSTATE.ATTACK && this.attackType) {
            const atk = this.char.attacks[this.attackType];
            if (this.attackFrame >= atk.startup && this.attackFrame < atk.startup + atk.duration && !atk.isShield && !atk.isProjectile) {
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = this.char.accentColor;
                const hitbox = this.getAttackHitbox();
                if (hitbox) {
                    ctx.fillRect(hitbox.x, hitbox.y, hitbox.w, hitbox.h);
                }
                ctx.globalAlpha = 1;
            }
        }

        // Draw projectiles
        for (const proj of this.projectiles) {
            proj.draw(ctx);
        }
    }
}
