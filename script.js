const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Game variables
let jet = {
    x: canvas.width / 2,
    y: canvas.height * 0.75,
    width: 60,
    height: 30,
    speed: 7,
    ammo: []
};

let stars = [];
let starSpeed = 1;
let starSpawnInterval = 4000; // milliseconds
let lastStarTime = 0;

let score = 0;
let startTime = Date.now();
let gameOver = false;

// Controls
let keys = {};
document.addEventListener('keydown', e => keys[e.code] = true);
document.addEventListener('keyup', e => keys[e.code] = false);

// Jet shooting
function shootAmmo() {
    jet.ammo.push({
        x: jet.x + jet.width / 2 - 5,
        y: jet.y,
        width: 10,
        height: 10,
        speed: 16
    });
}

// Draw jet
function drawJet() {
    ctx.fillStyle = 'lime';
    ctx.fillRect(jet.x, jet.y, jet.width, jet.height);
}

// Draw stars
function drawStars() {
    ctx.fillStyle = 'white';
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Draw ammo
function drawAmmo() {
    ctx.fillStyle = 'red';
    jet.ammo.forEach(a => ctx.fillRect(a.x, a.y, a.width, a.height));
}

// Update jet
function updateJet() {
    if (keys['ArrowLeft'] && jet.x > 0) jet.x -= jet.speed;
    if (keys['ArrowRight'] && jet.x + jet.width < canvas.width) jet.x += jet.speed;
    if (keys['Space']) shootAmmo();
}
// Increase Jet Speed
function increaseJetSpeed() {
    let elapsed = (Date.now() - startTime) / 1000; // time in seconds
    jet.speed = 7 + elapsed * 0.02; // starts at 7, gradually increases
}

// Update ammo
function updateAmmo() {
    jet.ammo.forEach((a, index) => {
        a.y -= a.speed;
        // Remove ammo if off-screen
        if (a.y + a.height < 0) jet.ammo.splice(index, 1);
    });
}

// Update stars
function updateStars() {
    stars.forEach((star, index) => {
        star.y += starSpeed;

        // Check collision with jet
        if (star.y + star.radius >= jet.y && star.y - star.radius <= jet.y + jet.height) {
            gameOver = true;
        }

        // Check collision with ammo
        jet.ammo.forEach((a, aIndex) => {
            if (
                a.x < star.x + star.radius &&
                a.x + a.width > star.x - star.radius &&
                a.y < star.y + star.radius &&
                a.y + a.height > star.y - star.radius
            ) {
                stars.splice(index, 1);
                jet.ammo.splice(aIndex, 1);
                score += 10;
            }
        });

        // Remove if off-screen
        if (star.y - star.radius > canvas.height) stars.splice(index, 1);
    });
}

// Spawn stars
function spawnStars(timestamp) {
    if (timestamp - lastStarTime > starSpawnInterval) {
        stars.push({
            x: Math.random() * (canvas.width - 20) + 10,
            y: -20,
            radius: Math.random() * 15 + 5
        });
        lastStarTime = timestamp;
    }
}

// Draw scoreboard
function drawScoreboard() {
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('time').textContent = `Time: ${Math.floor((Date.now() - startTime) / 1000)}s`;
}

// Increase difficulty over time
function increaseDifficulty() {
    let elapsed = (Date.now() - startTime) / 1000;
    starSpeed = 2 + elapsed * 0.05; // Gradual speed increase
    starSpawnInterval = Math.max(500, 2000 - elapsed * 20); // Gradual spawn increase
}

// Game loop
function gameLoop(timestamp) {
    if (gameOver) {
        ctx.fillStyle = 'red';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    updateJet();
    updateAmmo();
    updateStars();
    spawnStars(timestamp);
    increaseDifficulty();
    increaseJetSpeed();

    drawJet();
    drawAmmo();
    drawStars();
    drawScoreboard();

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

// Resize canvas dynamically
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    jet.y = canvas.height * 0.75;
});