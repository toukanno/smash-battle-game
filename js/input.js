// Input handler
class InputManager {
    constructor() {
        this.keys = {};
        this.justPressed = {};
        this.prevKeys = {};

        window.addEventListener('keydown', (e) => {
            e.preventDefault();
            this.keys[e.key.toLowerCase()] = true;
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            e.preventDefault();
            this.keys[e.key.toLowerCase()] = false;
            this.keys[e.code] = false;
        });
    }

    update() {
        // Track just-pressed keys (pressed this frame but not last)
        for (const key in this.keys) {
            this.justPressed[key] = this.keys[key] && !this.prevKeys[key];
        }
        this.prevKeys = { ...this.keys };
    }

    isDown(key) {
        return !!this.keys[key];
    }

    isJustPressed(key) {
        return !!this.justPressed[key];
    }

    // Player 1: WASD + F/G/R
    getP1() {
        return {
            left: this.isDown('a'),
            right: this.isDown('d'),
            jump: this.isJustPressed('w'),
            attack: this.isJustPressed('f'),
            strong: this.isJustPressed('g'),
            special: this.isJustPressed('r')
        };
    }

    // Player 2: Arrow keys + L/K/O
    getP2() {
        return {
            left: this.isDown('ArrowLeft'),
            right: this.isDown('ArrowRight'),
            jump: this.isJustPressed('ArrowUp'),
            attack: this.isJustPressed('KeyL'),
            strong: this.isJustPressed('KeyK'),
            special: this.isJustPressed('KeyO')
        };
    }
}
