const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake;
let food;
let direction;
let nextDirection;
let gameRunning;
let gameOver;
let gameLoop;

const message = document.getElementById("message");
const restartButton = document.getElementById("restart");

function startGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direction = null;
    nextDirection = null;
    gameRunning = false;
    gameOver = false;

    spawnFood();

    message.textContent = "Press an arrow key to start";

    clearInterval(gameLoop);
    draw();
}

function startMoving() {
    if (!gameRunning && !gameOver) {
        gameRunning = true;
        message.textContent = "";

        gameLoop = setInterval(update, 100);
    }
}

function update() {
    if (nextDirection) {
        direction = nextDirection;
        nextDirection = null;
    }

    if (!direction) return;

    const head = { ...snake[0] };

    head.x += direction.x;
    head.y += direction.y;

    // Wall collision
    if (
        head.x < 0 ||
        head.x >= tileCount ||
        head.y < 0 ||
        head.y >= tileCount
    ) {
        endGame();
        return;
    }

    // Snake collision
    for (const segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            endGame();
            return;
        }
    }

    snake.unshift(head);

    // Food
    if (head.x === food.x && head.y === food.y) {
        spawnFood();
    } else {
        snake.pop();
    }

    draw();
}

function spawnFood() {
    do {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    } while (
        snake &&
        snake.some(segment => segment.x === food.x && segment.y === food.y)
    );
}

function endGame() {
    gameRunning = false;
    gameOver = true;

    clearInterval(gameLoop);

    message.textContent = "Game over!";
    draw();
}

function draw() {
    // Background
    ctx.fillStyle = "#181818";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Food
    ctx.fillStyle = "#ff4444";

    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Snake
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? "#7CFF6B" : "#39d353";

        ctx.fillRect(
            segment.x * gridSize + 1,
            segment.y * gridSize + 1,
            gridSize - 2,
            gridSize - 2
        );
    });
}

document.addEventListener("keydown", event => {
    let newDirection;

    switch (event.key) {
        case "ArrowUp":
            newDirection = { x: 0, y: -1 };
            break;

        case "ArrowDown":
            newDirection = { x: 0, y: 1 };
            break;

        case "ArrowLeft":
            newDirection = { x: -1, y: 0 };
            break;

        case "ArrowRight":
            newDirection = { x: 1, y: 0 };
            break;

        default:
            return;
    }

    event.preventDefault();

    // Don't allow instant 180-degree turns
    if (
        direction &&
        newDirection.x === -direction.x &&
        newDirection.y === -direction.y
    ) {
        return;
    }

    nextDirection = newDirection;
    startMoving();
});

restartButton.addEventListener("click", startGame);

startGame();