// Little toys, one for each stage. Uses the helpers and constants from script.js.

const playLayer = document.createElement("div");
playLayer.className = "play-layer";
playLayer.setAttribute("aria-hidden", "true");
document.querySelector("main").after(playLayer);

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function setHint(stageId, text) {
  document.querySelector(`#${stageId} .hint`).textContent = text;
}

// Calls onTap for taps on a stage, except on its buttons.
function onStageTap(stageId, onTap) {
  document.getElementById(stageId).addEventListener("click", (event) => {
    if (!event.target.closest("button")) onTap(event);
  });
}

// Sends a heart flying from a point, then removes it.
function flyHeart(x, y, dx, dy, { color = "#c92f55", size = 22, duration = 1200 } = {}) {
  const heart = document.querySelector(".next .heart").cloneNode(true);
  heart.style.cssText = `left: ${x}px; top: ${y}px; width: ${size}px; color: ${color}`;
  playLayer.append(heart);

  const start = "translate(-50%, -50%)";
  const end = reducedMotion.matches ? start : `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  heart.animate(
    [
      { transform: `${start} scale(0.3)`, opacity: 1 },
      { transform: `${end} scale(1)`, opacity: 1, offset: 0.6 },
      { transform: `${end} scale(0.8)`, opacity: 0 },
    ],
    { duration, easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" }
  ).onfinish = () => heart.remove();
}

function floatHearts(x, y, count) {
  for (let i = 0; i < count; i++) {
    flyHeart(x, y, (Math.random() - 0.5) * 120, -50 - Math.random() * 90, {
      color: pick(["#ff8fa8", "#ffe6ea", "#ffb3c1"]),
      size: 14 + Math.random() * 14,
      duration: 1100 + Math.random() * 700,
    });
  }
}

/* Start: shooting stars. Each tap also leaves a new star in the sky. */

const sky = document.querySelector("#start .stars");
let wishes = 0;

onStageTap("start", ({ clientX, clientY }) => {
  const star = document.createElement("i");
  star.style.cssText = `left: ${clientX}px; top: ${clientY}px; --size: 1.6; animation-duration: 3s`;
  sky.append(star);
  if (++wishes > 80) sky.querySelector("i").remove();

  if (!reducedMotion.matches) {
    const streak = document.createElement("div");
    streak.className = "shooting-star";
    playLayer.append(streak);
    const at = (dx, dy) => `translate(${clientX + dx}px, ${clientY + dy}px) rotate(-30deg)`;
    streak.animate(
      [
        { transform: at(0, 0), opacity: 1 },
        { transform: at(-320, 185), opacity: 0 },
      ],
      { duration: 900, easing: "ease-out" }
    ).onfinish = () => streak.remove();
  }
});

/* Letter: a garden that grows wherever she taps. */

const garden = document.createElement("div");
garden.className = "backdrop garden";
garden.setAttribute("aria-hidden", "true");
document.querySelector("#letter").append(garden);

const flowerColors = ["#e8436b", "#ff8fa8", "#fffaf7", "#ffb347", "#b98be0"];
let flowersPlanted = 0;

function flowerSvg() {
  const petals = pick([5, 6, 8]);
  const color = pick(flowerColors);
  let head = "";
  for (let i = 0; i < petals; i++) {
    head += `<ellipse cx="30" cy="17" rx="${petals === 8 ? 5 : 7}" ry="11" transform="rotate(${(360 / petals) * i} 30 28)"/>`;
  }
  return `<svg viewBox="0 0 60 100">
    <path d="M30 100Q${pick([24, 36])} 65 30 30" fill="none" stroke="#6f9f6a" stroke-width="3"/>
    <path d="M30 75Q46 72 48 58Q32 58 30 75M30 85Q14 82 12 68Q28 68 30 85" fill="#86b67f"/>
    <g class="bloom" fill="${color}" stroke="#430b20" stroke-opacity="0.12">${head}<circle cx="30" cy="28" r="6" fill="#ffd45e"/></g>
  </svg>`;
}

onStageTap("letter", ({ clientX, clientY }) => {
  const flower = document.createElement("div");
  flower.className = "flower";
  flower.innerHTML = flowerSvg();
  flower.style.cssText = `left: ${clientX}px; top: ${clientY}px; width: ${3 + Math.random() * 2}rem`;
  garden.append(flower);
  if (garden.children.length > 80) garden.firstElementChild.remove();

  flowersPlanted++;
  if (flowersPlanted === 5) setHint("letter", "Wahh dah berbunga!");
  if (flowersPlanted === 12) setHint("letter", "Cantiknya taman sayang ^_^");
  if (flowersPlanted === 25) setHint("letter", "Tapi sayang lagi cantik hehehe");
});

/* Photos: tap to leave a kiss. Kisses fade so the photos stay visible. */

let kisses = 0;

document.querySelectorAll(".photo img").forEach((image) => {
  image.addEventListener("click", (event) => {
    const kiss = document.createElement("div");
    kiss.className = "kiss";
    kiss.innerHTML = `<svg viewBox="0 0 60 40">
      <path d="M2 18Q14 2 23 3Q28 4 30 8Q32 4 37 3Q46 2 58 18Q44 14 30 18Q16 14 2 18Z"/>
      <path d="M4 21Q17 19 30 22Q43 19 56 21Q46 38 30 38Q14 38 4 21Z"/>
    </svg>`;
    kiss.style.left = `${(event.offsetX / image.offsetWidth) * 100}%`;
    kiss.style.top = `${(event.offsetY / image.offsetHeight) * 100}%`;
    kiss.style.rotate = `${Math.random() * 50 - 25}deg`;
    image.after(kiss);
    setTimeout(() => kiss.remove(), 4000);

    floatHearts(event.clientX, event.clientY, 4);
    kisses++;
    setHint("photos", kisses < 15 ? `${kisses} kiss! Lagi, lagi!` : `${kisses} kiss! Malu saya hehehe`);
  });
});

/* Question: hold the heart to fill the love meter, all the way past 100%. */

const meter = document.querySelector("#meter");
const meterText = document.querySelector("#meter-text");
const secondsToFill = 7;
let love = 0;
let holding = false;
let lastFrame = 0;

function showLove() {
  meter.style.setProperty("--love", love);
  meterText.textContent = love >= 1 ? "Infiniti!!! Tak muat meter ni ^_^" : `${Math.round(love ** 3 * 3000)}% sayang`;
}

function fillMeter(now) {
  if (!holding) return;
  const before = love;
  love = Math.min(1, love + (now - lastFrame) / 1000 / secondsToFill);
  lastFrame = now;
  showLove();

  const box = meter.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  if (Math.floor(love * 25) > Math.floor(before * 25)) floatHearts(x, y, 1);
  if (love === 1) {
    holding = false;
    burstHeart(x, y, 9);
    return;
  }
  requestAnimationFrame(fillMeter);
}

function startHolding() {
  if (holding) return;
  if (love === 1) love = 0;
  holding = true;
  lastFrame = performance.now();
  requestAnimationFrame(fillMeter);
}

function stopHolding() {
  holding = false;
}

meter.addEventListener("pointerdown", startHolding);
["pointerup", "pointercancel", "pointerleave", "keyup", "blur"].forEach((type) =>
  meter.addEventListener(type, stopHolding)
);
meter.addEventListener("keydown", (event) => {
  if (!event.repeat && (event.key === " " || event.key === "Enter")) startHolding();
});
meter.addEventListener("contextmenu", (event) => event.preventDefault());

/* Finale: heart-shaped fireworks. */

let rockets = 0;

function burstHeart(x, y, scale) {
  const count = 26;
  const color = pick(["#c92f55", "#ff6f91", "#f2994a", "#b98be0"]);
  for (let i = 0; i < count; i++) {
    const point = swell.getPointAtLength((i / count) * swell.getTotalLength());
    flyHeart(x, y, point.x * scale, point.y * scale, { color, size: 16, duration: 1700 });
  }
}

onStageTap("finale", async ({ clientX, clientY }) => {
  if (rockets >= 8) return;
  rockets++;

  if (!reducedMotion.matches) {
    const rocket = document.createElement("div");
    rocket.className = "rocket";
    playLayer.append(rocket);
    await rocket.animate(
      [
        { transform: `translate(${clientX}px, ${innerHeight}px)` },
        { transform: `translate(${clientX}px, ${clientY}px)` },
      ],
      { duration: 550, easing: "ease-out" }
    ).finished;
    rocket.remove();
  }

  burstHeart(clientX, clientY, 7 + Math.random() * 5);
  setTimeout(() => rockets--, 1700);
});

/* Love letter: a cat that likes being petted. */

const cat = document.querySelector("#cat");
const catSays = document.querySelector("#cat-says");
const catWords = ["meow~", "prrr prrr...", "lagi, lagi!", "sedapnyaaa", "sayang nabila!!"];
let pets = 0;
let lastPet = 0;
let catNap;

function petCat(event) {
  if (event.timeStamp - lastPet < 250) return;
  lastPet = event.timeStamp;

  const box = cat.getBoundingClientRect();
  floatHearts(box.left + box.width / 2, box.top + box.height * 0.3, 3);
  catSays.textContent = catWords[Math.floor(pets++ / 3) % catWords.length];
  cat.classList.add("happy");
  clearTimeout(catNap);
  catNap = setTimeout(() => cat.classList.remove("happy"), 1200);
}

cat.addEventListener("click", petCat);
cat.addEventListener("pointermove", petCat);
