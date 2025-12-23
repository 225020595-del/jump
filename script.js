const player = document.getElementById('player');
const obstacle = document.getElementById('obstacle');
const scoreElement = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

let score = 0;
let isGameRunning = false;
let gameLoop;
let scoreInterval;

// 初始化
function init() {
    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startGame();
    });
    restartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetGame();
    });

    // 绑定跳跃事件
    document.addEventListener('touchstart', handleInput);
    document.addEventListener('mousedown', handleInput);
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            jump();
        }
    });
    
    // 防止移动端双击缩放
    document.addEventListener('dblclick', function(event) {
        event.preventDefault();
    }, { passive: false });
}

function handleInput(e) {
    // 如果点击的是按钮，不触发跳跃
    if (e.target.tagName === 'BUTTON') return;
    jump();
}

function startGame() {
    startScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');
    isGameRunning = true;
    score = 0;
    scoreElement.innerText = score;

    // 重置障碍物动画速度
    nextDuration = 2;
    obstacle.style.animationDuration = '2s';
    
    // 启动障碍物动画
    obstacle.classList.remove('animate-obstacle');
    // 强制重绘以重置动画
    void obstacle.offsetWidth;
    obstacle.classList.add('animate-obstacle');
    
    // 监听动画循环，用于平滑变速
    obstacle.addEventListener('animationiteration', updateSpeed);

    // 开始计分
    scoreInterval = setInterval(() => {
        if (isGameRunning) {
            score++;
            scoreElement.innerText = score;
            
            // 简单的难度增加：每100分请求一次加速
            if (score % 100 === 0) {
                requestSpeedIncrease();
            }
        }
    }, 100);

    // 开始碰撞检测循环
    gameLoop = setInterval(checkCollision, 10);
}

let nextDuration = 2;

function requestSpeedIncrease() {
    if (nextDuration > 0.8) {
        nextDuration -= 0.1;
    }
}

function updateSpeed() {
    if (!isGameRunning) return;
    obstacle.style.animationDuration = `${nextDuration}s`;
}

function jump() {
    if (!isGameRunning) return;
    
    if (!player.classList.contains('animate-jump')) {
        player.classList.add('animate-jump');
        
        // 动画结束后移除 class，以便下次跳跃
        setTimeout(() => {
            player.classList.remove('animate-jump');
        }, 500);
    }
}

function checkCollision() {
    if (!isGameRunning) return;

    // 获取玩家和障碍物的实时位置
    const playerRect = player.getBoundingClientRect();
    const obstacleRect = obstacle.getBoundingClientRect();

    // 简单的矩形碰撞检测
    // 稍微缩小一点碰撞箱，让游戏手感更好（宽容度更高）
    const hitBoxPadding = 10;
    
    const playerHitRight = playerRect.right - hitBoxPadding;
    const playerHitLeft = playerRect.left + hitBoxPadding;
    const playerHitBottom = playerRect.bottom - hitBoxPadding;
    
    const obstacleHitLeft = obstacleRect.left + hitBoxPadding;
    const obstacleHitRight = obstacleRect.right - hitBoxPadding;
    const obstacleHitTop = obstacleRect.top + hitBoxPadding;

    if (
        playerHitRight > obstacleHitLeft &&
        playerHitLeft < obstacleHitRight &&
        playerHitBottom > obstacleHitTop
    ) {
        gameOver();
    }
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoop);
    clearInterval(scoreInterval);
    
    // 停止动画
    obstacle.classList.remove('animate-obstacle');
    
    // 显示游戏结束屏幕
    finalScoreElement.innerText = score;
    gameOverScreen.classList.add('active');
}

function resetGame() {
    gameOverScreen.classList.remove('active');
    startGame();
}

// 启动
init();
