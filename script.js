const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const timerFill = document.getElementById('timer-fill');
const overlay = document.getElementById('overlay');

canvas.width = 600;
canvas.height = 400;

let score = 0;
let health = 100;
let gameActive = false;
let particles = [];
let mouse = { x: canvas.width / 2, y: canvas.height / 2 };

// --- SOUND ENGINE ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'collect') {
    // High pitched "ding"
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      1200,
      audioCtx.currentTime + 0.1
    );
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } else if (type === 'hit') {
    // Low "thud/explosion"
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      0.01,
      audioCtx.currentTime + 0.5
    );
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  }
}

// --- GAME LOGIC ---
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

class Particle {
  constructor(isEnemy) {
    this.reset(isEnemy);
  }

  reset(isEnemy) {
    this.isEnemy = isEnemy;
    this.x = Math.random() * canvas.width;
    this.y = -20;
    this.size = isEnemy ? 15 : 10;
    this.speed = Math.random() * 3 + 2;
    this.color = isEnemy ? '#ff3366' : '#00ffcc';
  }

  update() {
    this.y += this.speed;
    if (this.y > canvas.height) this.reset(this.isEnemy);

    const dx = this.x - mouse.x;
    const dy = this.y - mouse.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < this.size + 10) {
      if (this.isEnemy) {
        playSound('hit');
        endGame();
      } else {
        playSound('collect');
        score += 10;
        health = Math.min(100, health + 15);
        scoreEl.innerText = `Score: ${score}`;
        this.reset(false);
      }
    }
  }

  draw() {
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

function startGame() {
  // Resume audio context (browsers block sound until a user clicks)
  if (audioCtx.state === 'suspended') audioCtx.resume();

  score = 0;
  health = 100;
  gameActive = true;
  particles = [];
  scoreEl.innerText = `Score: 0`;
  overlay.style.display = 'none';

  for (let i = 0; i < 10; i++) particles.push(new Particle(true));
  for (let i = 0; i < 3; i++) particles.push(new Particle(false));

  animate();
}

function endGame() {
  gameActive = false;
  overlay.style.display = 'block';
  overlay.querySelector('h1').innerText = `GAME OVER\nScore: ${score}`;
}

function animate() {
  if (!gameActive) return;
  ctx.fillStyle = 'rgba(5, 5, 5, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI * 2);
  ctx.fill();

  particles.forEach((p) => {
    p.update();
    p.draw();
  });

  health -= 0.15;
  timerFill.style.width = `${health}%`;
  if (health <= 0) {
    playSound('hit');
    endGame();
  }

  requestAnimationFrame(animate);
}

// --- UPDATED SOUND ENGINE ---
function playSound(type) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'collect') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      1200,
      audioCtx.currentTime + 0.1
    );
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } else if (type === 'hit') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      0.01,
      audioCtx.currentTime + 0.5
    );
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  }
  // NEW: Snappy UI Click Sound
  else if (type === 'ui') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      200,
      audioCtx.currentTime + 0.05
    );
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.05);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  }
}

// --- ADD THIS AT THE BOTTOM OF YOUR SCRIPT ---
// This finds the button and adds the sound when clicked
document.querySelector('button').addEventListener('mousedown', () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playSound('ui');
});
