// Game constants
const CANVAS_W = 1200;
const CANVAS_H = 700;
const GRAVITY = 0.55;
const MAX_FALL_SPEED = 15;
const GROUND_FRICTION = 0.85;
const AIR_FRICTION = 0.95;
const KNOCKBACK_DECAY = 0.92;
const HITSTUN_MULTIPLIER = 0.4;
const BASE_KNOCKBACK = 3;
const KNOCKBACK_SCALING = 0.12;
const BLAST_ZONE_MARGIN = 150;
const MAX_JUMPS = 2;
const STOCK_COUNT = 3;
const RESPAWN_TIME = 90; // frames
const INVINCIBILITY_TIME = 120; // frames after respawn

// Game states
const STATE = {
    TITLE: 'title',
    SELECT: 'select',
    BATTLE: 'battle',
    RESULT: 'result'
};

// Fighter states
const FSTATE = {
    IDLE: 'idle',
    RUN: 'run',
    JUMP: 'jump',
    FALL: 'fall',
    ATTACK: 'attack',
    HURT: 'hurt',
    DEAD: 'dead'
};
