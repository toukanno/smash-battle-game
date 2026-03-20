// Character definitions
const CHARACTERS = [
    {
        id: 'samurai',
        name: 'サムライ',
        color: '#e63946',
        accentColor: '#ff6b6b',
        speed: 5.5,
        jumpForce: 13,
        weight: 1.0,
        size: { w: 44, h: 60 },
        attacks: {
            normal: { damage: 8, knockback: 1.0, range: 55, startup: 3, duration: 6, endlag: 8, name: '斬撃' },
            strong: { damage: 16, knockback: 1.8, range: 65, startup: 8, duration: 5, endlag: 16, name: '居合い' },
            special: { damage: 12, knockback: 1.4, range: 80, startup: 5, duration: 8, endlag: 12, name: '旋風斬', isProjectile: false, dashSpeed: 12 }
        },
        drawBody(ctx, x, y, w, h, facing, frame, state) {
            // Body
            ctx.fillStyle = this.color;
            ctx.fillRect(x - w/2, y - h, w, h);
            // Armor plate
            ctx.fillStyle = '#8b0000';
            ctx.fillRect(x - w/2 + 4, y - h + 15, w - 8, 25);
            // Head
            ctx.fillStyle = '#ffd4a3';
            ctx.fillRect(x - 10, y - h - 2, 20, 16);
            // Headband
            ctx.fillStyle = this.color;
            ctx.fillRect(x - 12, y - h + 2, 24, 5);
            // Eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(x + facing * 3 - 2, y - h + 7, 3, 3);
            // Sword
            if (state === FSTATE.ATTACK) {
                ctx.fillStyle = '#c0c0c0';
                ctx.fillRect(x + facing * 20, y - h + 10, facing * 45, 4);
                ctx.fillStyle = '#ffd700';
                ctx.fillRect(x + facing * 17, y - h + 7, 6, 10);
            } else {
                ctx.fillStyle = '#888';
                ctx.fillRect(x + facing * 15, y - h + 5, 4, 35);
            }
        }
    },
    {
        id: 'ninja',
        name: 'ニンジャ',
        color: '#2d3436',
        accentColor: '#6c5ce7',
        speed: 7,
        jumpForce: 14.5,
        weight: 0.8,
        size: { w: 38, h: 54 },
        attacks: {
            normal: { damage: 6, knockback: 0.7, range: 48, startup: 2, duration: 4, endlag: 5, name: '手裏剣斬り' },
            strong: { damage: 13, knockback: 1.5, range: 55, startup: 6, duration: 5, endlag: 12, name: '影縫い' },
            special: { damage: 5, knockback: 0.5, range: 300, startup: 4, duration: 3, endlag: 10, name: '手裏剣', isProjectile: true, projSpeed: 10, projSize: 12 }
        },
        drawBody(ctx, x, y, w, h, facing, frame, state) {
            // Body
            ctx.fillStyle = this.color;
            ctx.fillRect(x - w/2, y - h, w, h);
            // Scarf
            ctx.fillStyle = this.accentColor;
            const scarfWave = Math.sin(frame * 0.15) * 5;
            ctx.fillRect(x - facing * 10, y - h + 5, -facing * (20 + scarfWave), 6);
            // Head
            ctx.fillStyle = '#2d3436';
            ctx.fillRect(x - 10, y - h - 2, 20, 16);
            // Eyes
            ctx.fillStyle = '#e74c3c';
            ctx.fillRect(x + facing * 2 - 3, y - h + 5, 6, 3);
            // Kunai / attack
            if (state === FSTATE.ATTACK) {
                ctx.fillStyle = '#c0c0c0';
                ctx.fillRect(x + facing * 18, y - h + 20, facing * 30, 3);
            }
        }
    },
    {
        id: 'knight',
        name: 'ナイト',
        color: '#4a69bd',
        accentColor: '#82ccdd',
        speed: 4,
        jumpForce: 11.5,
        weight: 1.4,
        size: { w: 50, h: 64 },
        attacks: {
            normal: { damage: 10, knockback: 1.2, range: 60, startup: 5, duration: 7, endlag: 10, name: '剣撃' },
            strong: { damage: 22, knockback: 2.2, range: 70, startup: 12, duration: 6, endlag: 20, name: 'シールドバッシュ' },
            special: { damage: 5, knockback: 0.3, range: 40, startup: 3, duration: 30, endlag: 5, name: 'ガード', isShield: true, shieldHP: 30 }
        },
        drawBody(ctx, x, y, w, h, facing, frame, state) {
            // Body (armor)
            ctx.fillStyle = this.color;
            ctx.fillRect(x - w/2, y - h, w, h);
            // Chest plate
            ctx.fillStyle = '#3d5a99';
            ctx.fillRect(x - w/2 + 5, y - h + 15, w - 10, 30);
            ctx.fillStyle = this.accentColor;
            ctx.fillRect(x - 4, y - h + 18, 8, 24);
            // Helmet
            ctx.fillStyle = '#4a69bd';
            ctx.fillRect(x - 13, y - h - 4, 26, 20);
            // Visor
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(x + facing * 2 - 6, y - h + 4, 12, 6);
            // Plume
            ctx.fillStyle = '#e74c3c';
            ctx.fillRect(x - 3, y - h - 10, 6, 8);
            // Shield
            if (state === FSTATE.ATTACK && this.attacks.special.isShield) {
                ctx.fillStyle = this.accentColor;
                ctx.fillRect(x + facing * 25, y - h + 5, 10, 40);
            }
            // Sword
            ctx.fillStyle = '#ddd';
            ctx.fillRect(x + facing * 20, y - h + 10, facing * (state === FSTATE.ATTACK ? 40 : 5), state === FSTATE.ATTACK ? 5 : 30);
        }
    },
    {
        id: 'mage',
        name: 'メイジ',
        color: '#6c3483',
        accentColor: '#f39c12',
        speed: 4.5,
        jumpForce: 12,
        weight: 0.85,
        size: { w: 40, h: 58 },
        attacks: {
            normal: { damage: 7, knockback: 0.9, range: 50, startup: 4, duration: 5, endlag: 8, name: '杖撃' },
            strong: { damage: 18, knockback: 2.0, range: 200, startup: 15, duration: 8, endlag: 18, name: 'メテオ', isProjectile: true, projSpeed: 8, projSize: 25 },
            special: { damage: 10, knockback: 1.2, range: 250, startup: 6, duration: 5, endlag: 12, name: 'ファイアボール', isProjectile: true, projSpeed: 9, projSize: 16 }
        },
        drawBody(ctx, x, y, w, h, facing, frame, state) {
            // Robe
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(x - w/2, y);
            ctx.lineTo(x - w/2 - 5, y);
            ctx.lineTo(x - w/2 + 5, y - h);
            ctx.lineTo(x + w/2 - 5, y - h);
            ctx.lineTo(x + w/2 + 5, y);
            ctx.closePath();
            ctx.fill();
            // Belt
            ctx.fillStyle = this.accentColor;
            ctx.fillRect(x - w/2 + 3, y - h/2, w - 6, 5);
            // Head
            ctx.fillStyle = '#ffd4a3';
            ctx.fillRect(x - 9, y - h - 2, 18, 14);
            // Hat
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.moveTo(x - 15, y - h + 2);
            ctx.lineTo(x + 3, y - h - 25);
            ctx.lineTo(x + 15, y - h + 2);
            ctx.closePath();
            ctx.fill();
            // Hat star
            ctx.fillStyle = this.accentColor;
            ctx.fillRect(x, y - h - 14, 5, 5);
            // Eyes
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + facing * 2 - 2, y - h + 5, 4, 4);
            // Staff
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(x + facing * 15, y - h - 10, 4, h + 10);
            // Orb
            const orbGlow = Math.sin(frame * 0.1) * 0.3 + 0.7;
            ctx.fillStyle = `rgba(243, 156, 18, ${orbGlow})`;
            ctx.beginPath();
            ctx.arc(x + facing * 17, y - h - 14, 7, 0, Math.PI * 2);
            ctx.fill();
        }
    }
];
