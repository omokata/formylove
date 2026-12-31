const swell = document.querySelector(".swell path");
const yesButton = document.querySelector("#yes");
const noButton = document.querySelector("#no");
const song = document.querySelector("#song");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let changingStage = false;

// Grows a heart from the clicked button until it fills the screen with the next stage's color.
async function goToStage(id, button) {
  if (changingStage) return;
  changingStage = true;

  const current = document.querySelector(".stage:not([hidden])");
  const next = document.getElementById(id);

  if (!reducedMotion.matches) {
    const box = (button.querySelector(".heart") || button).getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const fullSize = Math.hypot(innerWidth, innerHeight) / 5;

    swell.style.fill = getComputedStyle(next).backgroundColor;
    await swell.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(0)` },
        { transform: `translate(${x}px, ${y}px) scale(${fullSize})` },
      ],
      { duration: 1000, easing: "cubic-bezier(0.7, 0, 0.6, 1)" }
    ).finished;
  }

  current.hidden = true;
  next.hidden = false;
  next.focus();
  changingStage = false;
}

function addHeart(parent, left, top, delay) {
  const heart = document.querySelector(".next .heart").cloneNode(true);
  heart.style.left = `${left}%`;
  heart.style.top = `${top}%`;
  heart.style.animationDelay = delay;
  parent.append(heart);
}

function surroundWithHearts(photo) {
  const across = 5;
  const down = 6;
  const points = [];

  for (let i = 0; i < across; i++) points.push([(i / across) * 100, 0]);
  for (let i = 0; i < down; i++) points.push([100, (i / down) * 100]);
  for (let i = 0; i < across; i++) points.push([100 - (i / across) * 100, 100]);
  for (let i = 0; i < down; i++) points.push([0, 100 - (i / down) * 100]);

  points.forEach(([left, top], i) => addHeart(photo, left, top, `${i * 0.11}s`));
}

function drawBigHeart(container) {
  const count = 28;

  for (let i = 0; i < count; i++) {
    const point = swell.getPointAtLength((i / count) * swell.getTotalLength());
    addHeart(container, 50 + point.x * 4.2, 50 + point.y * 4.2, `${i * 0.02}s, ${1.6 + i * 0.05}s`);
  }
}

// Fills a stage's background with petals, hearts or stars.
function decorate(id, kind, count) {
  const backdrop = document.createElement("div");
  backdrop.className = `backdrop ${kind}`;
  backdrop.setAttribute("aria-hidden", "true");

  for (let i = 0; i < count; i++) {
    const piece =
      kind === "hearts" ? document.querySelector(".next .heart").cloneNode(true) : document.createElement("i");
    // Spread evenly across the width, with a little randomness so it doesn't look like a grid.
    piece.style.left = `${((i + Math.random()) / count) * 100}%`;
    piece.style.setProperty("--size", Math.random().toFixed(2));
    if (kind === "stars") piece.style.top = `${Math.random() * 100}%`;

    const seconds = kind === "stars" ? 2 + Math.random() * 4 : 12 + Math.random() * 12;
    piece.style.animationDuration = `${seconds}s`;
    piece.style.animationDelay = `${-Math.random() * seconds}s`;
    backdrop.append(piece);
  }

  document.getElementById(id).append(backdrop);
}

function distanceToBox(x, y, box) {
  const dx = Math.max(box.left - x, 0, x - box.right);
  const dy = Math.max(box.top - y, 0, y - box.bottom);
  return Math.hypot(dx, dy);
}

function runAway(event) {
  const alreadyRunning = noButton.getAnimations().length > 0;
  if (alreadyRunning) return;

  const margin = 16;
  const width = noButton.offsetWidth;
  const height = noButton.offsetHeight;
  const yesBox = yesButton.getBoundingClientRect();
  let left, top;

  // Try random spots until one is clear of both the pointer and the yes button.
  for (let i = 0; i < 100; i++) {
    left = margin + Math.random() * (innerWidth - width - margin * 2);
    top = margin + Math.random() * (innerHeight - height - margin * 2);

    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const farFromPointer = Math.hypot(centerX - event.clientX, centerY - event.clientY) > 180;
    const farFromYes = distanceToBox(centerX, centerY, yesBox) > width / 2 + margin;
    if (farFromPointer && farFromYes) break;
  }

  noButton.style.translate = `${left - noButton.offsetLeft}px ${top - noButton.offsetTop}px`;
}

// Browsers only allow sound after a tap, so the song starts with the start button.
document.querySelector("#start .next").addEventListener("click", () => song.play());

document.querySelectorAll(".photo").forEach(surroundWithHearts);
drawBigHeart(document.querySelector(".big-heart"));

decorate("start", "stars", 70);
decorate("letter", "petals", 18);
decorate("photos", "hearts", 16);
decorate("question", "stars", 70);
decorate("finale", "petals", 24);
decorate("love-letter", "hearts", 16);

// Every stage after the first gets a button back to the one before it.
document.querySelectorAll(".stage").forEach((stage, i, stages) => {
  if (i === 0) return;
  const back = document.createElement("button");
  back.className = "back";
  back.dataset.next = stages[i - 1].id;
  back.setAttribute("aria-label", "Balik");
  back.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19"/></svg>`;
  stage.append(back);
});

document.querySelectorAll("[data-next]").forEach((button) => {
  button.addEventListener("click", () => goToStage(button.dataset.next, button));
});

noButton.addEventListener("pointermove", runAway);
noButton.addEventListener("click", runAway);
window.addEventListener("resize", () => (noButton.style.translate = ""));
