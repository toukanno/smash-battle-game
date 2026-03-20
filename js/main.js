// Main entry point - ties everything together
(function() {
    const canvas = document.getElementById('game-canvas');
    const game = new Game(canvas);

    // Screen references
    const titleScreen = document.getElementById('title-screen');
    const selectScreen = document.getElementById('select-screen');
    const resultScreen = document.getElementById('result-screen');

    // Title screen
    document.getElementById('start-btn').addEventListener('click', () => {
        titleScreen.classList.remove('active');
        selectScreen.classList.add('active');
        game.state = STATE.SELECT;
        buildCharacterSelect();
    });

    // Character select
    function buildCharacterSelect() {
        const p1Grid = document.getElementById('p1-chars');
        const p2Grid = document.getElementById('p2-chars');
        p1Grid.innerHTML = '';
        p2Grid.innerHTML = '';
        game.p1Char = null;
        game.p2Char = null;
        document.getElementById('p1-selected').textContent = '未選択';
        document.getElementById('p2-selected').textContent = '未選択';
        document.getElementById('fight-btn').disabled = true;

        for (const char of CHARACTERS) {
            // P1 card
            const card1 = createCharCard(char, 1);
            p1Grid.appendChild(card1);
            // P2 card
            const card2 = createCharCard(char, 2);
            p2Grid.appendChild(card2);
        }
    }

    function createCharCard(char, player) {
        const card = document.createElement('div');
        card.className = 'char-card';
        card.innerHTML = `
            <div class="char-icon" style="color:${char.color}">&#9876;</div>
            <div class="char-name">${char.name}</div>
        `;
        card.addEventListener('click', () => {
            // Deselect siblings
            const grid = card.parentElement;
            grid.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            if (player === 1) {
                game.p1Char = char;
                document.getElementById('p1-selected').textContent = char.name;
                document.getElementById('p1-selected').style.color = char.color;
            } else {
                game.p2Char = char;
                document.getElementById('p2-selected').textContent = char.name;
                document.getElementById('p2-selected').style.color = char.color;
            }

            // Enable fight button if both selected
            document.getElementById('fight-btn').disabled = !(game.p1Char && game.p2Char);
        });
        return card;
    }

    // Fight button
    document.getElementById('fight-btn').addEventListener('click', () => {
        selectScreen.classList.remove('active');
        game.startBattle();
    });

    // Result screen buttons
    document.getElementById('rematch-btn').addEventListener('click', () => {
        resultScreen.classList.remove('active');
        game.startBattle();
    });

    document.getElementById('menu-btn').addEventListener('click', () => {
        resultScreen.classList.remove('active');
        titleScreen.classList.add('active');
        game.state = STATE.TITLE;
    });

    // Game loop
    function gameLoop() {
        game.update();
        game.draw();
        requestAnimationFrame(gameLoop);
    }

    gameLoop();
})();
