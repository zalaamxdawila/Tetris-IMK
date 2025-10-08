// Game variables
const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-piece');
const nextContext = nextCanvas.getContext('2d');
const grid = 32;
const tetrominoSequence = [];

// Stats elements
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const linesElement = document.getElementById('lines');
const finalScoreElement = document.getElementById('final-score');
const finalLinesElement = document.getElementById('final-lines');

// Control buttons
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const restartBtn = document.getElementById('restart-btn');

// Game over screen
const gameOverScreen = document.getElementById('game-over');

// Animations
const clearAnimation = document.getElementById('clear-animation');
const levelUpElement = document.getElementById('level-up');
const comboElement = document.getElementById('combo-text');

// Game state
let count = 0;
let score = 0;
let level = 1;
let lines = 0;
let gameOver = false;
let isPaused = false;
let dropCounter = 0;
let dropInterval = 1000; // milliseconds
let lastTime = 0;
let rAF = null;
let tetromino = null;
let nextTetromino = null;

// keep track of what is in every cell of the game using a 2d array
const playfield = [];

// populate the empty state
for (let row = -2; row < 20; row++) {
    playfield[row] = [];
    for (let col = 0; col < 10; col++) {
        playfield[row][col] = 0;
    }
}

// how to draw each tetromino
const tetrominos = {
    'I': [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    'J': [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
    ],
    'L': [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0],
    ],
    'O': [
        [1, 1],
        [1, 1],
    ],
    'S': [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0],
    ],
    'Z': [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0],
    ],
    'T': [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0],
    ]
};

// colors for each tetromino with gradient effects
const colors = {
    'I': { main: '#00ffff', glow: 'rgba(0, 255, 255, 0.8)' },
    'O': { main: '#ffff00', glow: 'rgba(255, 255, 0, 0.8)' },
    'T': { main: '#800080', glow: 'rgba(128, 0, 128, 0.8)' },
    'S': { main: '#00ff00', glow: 'rgba(0, 255, 0, 0.8)' },
    'Z': { main: '#ff0000', glow: 'rgba(255, 0, 0, 0.8)' },
    'J': { main: '#0000ff', glow: 'rgba(0, 0, 255, 0.8)' },
    'L': { main: '#ffa500', glow: 'rgba(255, 165, 0, 0.8)' }
};

// Scoring system
const lineClearScores = {
    1: 40,
    2: 100,
    3: 300,
    4: 1200  // Tetris bonus
};

// optimized random sequence generator using Fisher-Yates shuffle
function generateSequence() {
    const sequence = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
    
    // Fisher-Yates shuffle algorithm
    for (let i = sequence.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [sequence[i], sequence[j]] = [sequence[j], sequence[i]];
    }
    
    // Add shuffled sequence to main sequence
    tetrominoSequence.push(...sequence);
}

// get the next tetromino in the sequence
function getNextTetromino() {
    if (tetrominoSequence.length === 0) {
        generateSequence();
    }

    const name = tetrominoSequence.pop();
    const matrix = tetrominos[name];

    // I and O start centered, all others start in left-middle
    const col = Math.floor(playfield[0].length / 2 - Math.ceil(matrix[0].length / 2));

    // I starts on row 21 (-1), all others start on row 22 (-2)
    const row = name === 'I' ? -1 : -2;

    return {
        name: name,
        matrix: matrix,
        row: row,
        col: col
    };
}

// rotate an NxN matrix 90deg
function rotate(matrix) {
    const N = matrix.length - 1;
    const result = matrix.map((row, i) =>
        row.map((val, j) => matrix[N - j][i])
    );

    return result;
}

// check to see if the new matrix/row/col is valid
function isValidMove(matrix, cellRow, cellCol) {
    for (let row = 0; row < matrix.length; row++) {
        for (let col = 0; col < matrix[row].length; col++) {
            if (matrix[row][col] && (
                // outside the game bounds
                cellCol + col < 0 ||
                cellCol + col >= playfield[0].length ||
                cellRow + row >= playfield.length ||
                // collides with another piece
                (playfield[cellRow + row] && playfield[cellRow + row][cellCol + col])
            )) {
                return false;
            }
        }
    }

    return true;
}

// place the tetromino on the playfield
function placeTetromino() {
    for (let row = 0; row < tetromino.matrix.length; row++) {
        for (let col = 0; col < tetromino.matrix[row].length; col++) {
            if (tetromino.matrix[row][col]) {
                // game over if piece has any part offscreen
                if (tetromino.row + row < 0) {
                    return showGameOver();
                }

                playfield[tetromino.row + row][tetromino.col + col] = tetromino.name;
            }
        }
    }

    // check for line clears starting from the bottom and working our way up
    let linesCleared = 0;
    for (let row = playfield.length - 1; row >= 0;) {
        if (playfield[row] && playfield[row].every(cell => !!cell)) {
            // Remove the line
            playfield.splice(row, 1);
            // Add new empty line at the top
            playfield.unshift(new Array(10).fill(0));
            linesCleared++;
        } else {
            row--;
        }
    }

    if (linesCleared > 0) {
        // Update score based on lines cleared
        const baseScore = lineClearScores[linesCleared] || 0;
        const scoreIncrease = baseScore * level;
        score += scoreIncrease;
        lines += linesCleared;

        // Update level every 10 lines
        const newLevel = Math.floor(lines / 10) + 1;
        if (newLevel > level) {
            level = newLevel;
            levelUp();
        }

        // Update UI
        scoreElement.textContent = score;
        levelElement.textContent = level;
        linesElement.textContent = lines;

        // Show line clear animation
        clearLineAnimation(linesCleared);
    }

    // Get next tetromino
    tetromino = nextTetromino;
    nextTetromino = getNextTetromino();
    drawNextTetromino();
}

// Show level up animation
function levelUp() {
    levelUpElement.style.transform = 'translate(-50%, -50%) scale(1)';
    levelUpElement.style.opacity = '1';

    setTimeout(() => {
        levelUpElement.style.transform = 'translate(-50%, -50%) scale(0)';
        levelUpElement.style.opacity = '0';
    }, 1000);

    // Increase game speed
    dropInterval = Math.max(100, 1000 - (level - 1) * 50);
}

// Show line clear animation
function clearLineAnimation(linesCleared) {
    clearAnimation.style.opacity = '0.7';
    clearAnimation.style.animation = 'none';
    clearAnimation.offsetHeight; // Trigger reflow
    clearAnimation.style.animation = 'clearFlash 0.5s';

    setTimeout(() => {
        clearAnimation.style.opacity = '0';
    }, 500);

    // Show combo text if multiple lines cleared
    if (linesCleared > 1) {
        comboElement.textContent = linesCleared === 4 ? 'TETRIS!' : `${linesCleared}x COMBO!`;
        comboElement.style.transform = 'translate(-50%, -50%) scale(1)';
        comboElement.style.opacity = '1';

        setTimeout(() => {
            comboElement.style.transform = 'translate(-50%, -50%) scale(0)';
            comboElement.style.opacity = '0';
        }, 1000);
    }
}

// show the game over screen
function showGameOver() {
    cancelAnimationFrame(rAF);
    gameOver = true;
    gameOverScreen.style.display = 'flex';
    finalScoreElement.textContent = score;
    finalLinesElement.textContent = lines;
}

// Draw next tetromino preview
function drawNextTetromino() {
    nextContext.clearRect(0, 0, nextCanvas.width, nextCanvas.height);

    if (nextTetromino) {
        const matrix = nextTetromino.matrix;
        const color = colors[nextTetromino.name];

        nextContext.fillStyle = color.main;

        for (let row = 0; row < matrix.length; row++) {
            for (let col = 0; col < matrix[row].length; col++) {
                if (matrix[row][col]) {
                    const x = (nextCanvas.width / 2 - (matrix[0].length * 10) / 2) + col * 10;
                    const y = (nextCanvas.height / 2 - (matrix.length * 10) / 2) + row * 10;

                    nextContext.fillRect(x, y, 9, 9);

                    // Add glow effect
                    nextContext.strokeStyle = color.glow;
                    nextContext.lineWidth = 2;
                    nextContext.strokeRect(x, y, 9, 9);
                }
            }
        }
    }
}

// game loop
function loop(timestamp = 0) {
    if (isPaused || gameOver) return;

    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    rAF = requestAnimationFrame(loop);
    context.clearRect(0, 0, canvas.width, canvas.height);

    // Draw the grid background
    context.strokeStyle = 'rgba(100, 100, 100, 0.1)';
    context.lineWidth = 0.5;

    for (let row = 0; row < 20; row++) {
        for (let col = 0; col < 10; col++) {
            context.strokeRect(col * grid, row * grid, grid, grid);
        }
    }

    // Draw the playfield
    for (let row = 0; row < 20; row++) {
        for (let col = 0; col < 10; col++) {
            if (playfield[row] && playfield[row][col]) {
                const name = playfield[row][col];
                const color = colors[name];

                context.fillStyle = color.main;
                context.fillRect(col * grid, row * grid, grid - 1, grid - 1);

                // Add glow effect
                context.strokeStyle = color.glow;
                context.lineWidth = 3;
                context.strokeRect(col * grid, row * grid, grid - 1, grid - 1);

                // Add inner highlight
                context.fillStyle = 'rgba(255, 255, 255, 0.2)';
                context.fillRect(col * grid + 2, row * grid + 2, (grid - 1) / 3, (grid - 1) / 3);
            }
        }
    }

    // Draw the active tetromino
    if (tetromino) {
        dropCounter += deltaTime;
        if (dropCounter > dropInterval) {
            tetromino.row++;
            dropCounter = 0;

            // place piece if it runs into anything
            if (!isValidMove(tetromino.matrix, tetromino.row, tetromino.col)) {
                tetromino.row--;
                placeTetromino();
            }
        }

        const color = colors[tetromino.name];
        context.fillStyle = color.main;

        for (let row = 0; row < tetromino.matrix.length; row++) {
            for (let col = 0; col < tetromino.matrix[row].length; col++) {
                if (tetromino.matrix[row][col]) {
                    // drawing 1 px smaller than the grid creates a grid effect
                    context.fillRect((tetromino.col + col) * grid, (tetromino.row + row) * grid, grid - 1, grid - 1);

                    // Add glow effect
                    context.strokeStyle = color.glow;
                    context.lineWidth = 3;
                    context.strokeRect((tetromino.col + col) * grid, (tetromino.row + row) * grid, grid - 1, grid - 1);

                    // Add inner highlight
                    context.fillStyle = 'rgba(255, 255, 255, 0.2)';
                    context.fillRect((tetromino.col + col) * grid + 2, (tetromino.row + row) * grid + 2, (grid - 1) / 3, (grid - 1) / 3);

                    // Reset fill style for next iteration
                    context.fillStyle = color.main;
                }
            }
        }
    }
}

// Optimized initialization
function initGame() {
    // Reset game state - only set values that need resetting
    score = 0;
    level = 1;
    lines = 0;
    gameOver = false;
    isPaused = false;
    dropInterval = 1000;

    // Reset playfield efficiently - only reset the visible playfield
    for (let row = 0; row < 20; row++) {
        for (let col = 0; col < 10; col++) {
            playfield[row][col] = 0;
        }
    }

    // Don't need to reset off-screen rows (-2, -1) unless piece is placed there

    // Update UI
    scoreElement.textContent = score;
    levelElement.textContent = level;
    linesElement.textContent = lines;

    // Hide game over screen
    gameOverScreen.style.display = 'none';

    // Pre-generate tetromino sequence to avoid generation delays during gameplay
    if (tetrominoSequence.length === 0) generateSequence();
    
    // Generate first tetromino
    tetromino = getNextTetromino();
    nextTetromino = getNextTetromino();
    drawNextTetromino();

    // Start game loop
    lastTime = 0;
    rAF = requestAnimationFrame(loop);
}

// Start the game
startBtn.addEventListener('click', () => {
    if (gameOver) {
        initGame();
    } else {
        isPaused = false;
        rAF = requestAnimationFrame(loop);
    }
});

// Pause the game
pauseBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    if (!isPaused) {
        lastTime = 0;
        rAF = requestAnimationFrame(loop);
    }
});

// Reset the game
resetBtn.addEventListener('click', initGame);

// Restart game from game over screen
restartBtn.addEventListener('click', initGame);

// Listen to keyboard events to move the active tetromino
document.addEventListener('keydown', function (e) {
    if (gameOver || isPaused) return;

    // left and right arrow keys (move)
    if (e.which === 37 || e.which === 39) {
        const col = e.which === 37
            ? tetromino.col - 1
            : tetromino.col + 1;

        if (isValidMove(tetromino.matrix, tetromino.row, col)) {
            tetromino.col = col;
        }
    }

    // up arrow key (rotate)
    if (e.which === 38) {
        const matrix = rotate(tetromino.matrix);
        if (isValidMove(matrix, tetromino.row, tetromino.col)) {
            tetromino.matrix = matrix;
        }
    }

    // down arrow key (drop faster)
    if (e.which === 40) {
        tetromino.row++;
        if (!isValidMove(tetromino.matrix, tetromino.row, tetromino.col)) {
            tetromino.row--;
            placeTetromino();
        }
    }

    // space bar (hard drop)
    if (e.which === 32) {
        while (isValidMove(tetromino.matrix, tetromino.row + 1, tetromino.col)) {
            tetromino.row++;
        }
        placeTetromino();
    }
});

// Start game immediately after page loads to improve perceived performance
window.addEventListener('load', initGame);