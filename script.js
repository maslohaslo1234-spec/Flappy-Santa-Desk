// 1. Płynny śnieg na canvasie
const canvas = document.querySelector("#snow-canvas");
const ctx = canvas.getContext("2d");
let flakes = [];

function initSnow() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    flakes = [];
    for (let i = 0; i < 80; i++) {
        flakes.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 2.5 + 1,
            speed: Math.random() * 1.2 + 0.5,
            drift: Math.random() * 0.6 - 0.3
        });
    }
}

function drawSnow() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    for (const f of flakes) {
        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        f.y += f.speed;
        f.x += f.drift;
        if (f.y > canvas.height) {
            f.y = -5;
            f.x = Math.random() * canvas.width;
        }
    }
    ctx.fill();
    requestAnimationFrame(drawSnow);
}

window.addEventListener("resize", initSnow);
initSnow();
drawSnow();

// 2. Elementy strony i stan gry
const glass = document.querySelector(".magnifying-glass");
const objects = document.querySelectorAll(".object");
const stage = document.querySelector(".stage");
const desk = document.querySelector(".desk");
const counterText = document.querySelector("#counter");
const lampBtn = document.querySelector("#lamp-btn");
const ringBellBtn = document.querySelector("#ring-bell");

let x = 0;
let y = 0;
let currentOpen = null;
const discovered = new Set();

// Krótki dźwięk dzwonków sań
const jingleAudio = new Audio("sounds/jingle-bells.mp3");
jingleAudio.volume = 0.5;

function playJingle() {
    jingleAudio.currentTime = 0;
    jingleAudio.play();
}

// Cichy dźwięk szuranego drewna szuflady
let audioCtx = null;
function playDrawerSlide() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }

    const duration = 0.22;
    const bufferSize = Math.floor(audioCtx.sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(320, audioCtx.currentTime);
    filter.Q.setValueAtTime(1.5, audioCtx.currentTime);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start();
}

function updateCounter() {
    if (discovered.size === 5) {
        counterText.textContent = "5 / 5 found! Merry Christmas!";
    } else {
        counterText.textContent = discovered.size + " / 5 found";
    }
}

lampBtn.onclick = function () {
    desk.classList.toggle("dark-mode");
    const isDark = desk.classList.contains("dark-mode");
    lampBtn.textContent = isDark ? "Lamp: OFF" : "Lamp: ON";
    lampBtn.classList.toggle("off", isDark);
    lampBtn.blur();
};

ringBellBtn.onclick = function () {
    playJingle();
    ringBellBtn.blur();
};

// 3. Ruch lupy strzałkami
document.onkeydown = function (event) {
    if (!event.key.includes("Arrow")) return;
    event.preventDefault();

    if (event.key === "ArrowUp") y -= 10;
    if (event.key === "ArrowDown") y += 10;
    if (event.key === "ArrowLeft") x -= 10;
    if (event.key === "ArrowRight") x += 10;

    if (x < 0) x = 0;
    if (x > 600) x = 600;
    if (y < 0) y = 0;
    if (y > 300) y = 300;

    glass.style.left = x - 10 + "px";
    glass.style.top = y - 10 + "px";

    stage.className = "stage";
    let activeId = null;

    for (const item of objects) {
        if (x === item.offsetLeft && y === item.offsetTop) {
            item.classList.add("big");
            stage.classList.add("open-" + item.id);
            activeId = item.id;
        } else {
            item.classList.remove("big");
        }
    }

    if (activeId !== currentOpen) {
        if (activeId) {
            discovered.add(activeId);
            updateCounter();
            if (activeId === "bell") {
                playJingle();
            } else {
                playDrawerSlide();
            }
        }
    }
    currentOpen = activeId;
};