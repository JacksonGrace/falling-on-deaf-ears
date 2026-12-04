const PAPERS = ["#5bbcf2", "#ff8a3d", "#58ce92", "#ff92be", "#ffd400"];
const $ = (id) => document.getElementById(id);

let schedule = [];
let startedAt = 0;
let shown = null;
let ticker = null;
let wakeLock = null;

// Setup

$("seed").addEventListener("input", () => {
  $("seed").value = $("seed").value.replace(/\D/g, "");
  $("seed-error").textContent = "";
});

$("random-seed").addEventListener("click", () => {
  $("seed").value = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join("");
  $("seed-error").textContent = "";
});

$("seed-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const seed = $("seed").value;
  if (seed.length !== 10) {
    $("seed-error").textContent = `The seed needs 10 digits. This has ${seed.length}.`;
    $("seed").focus();
    return;
  }
  start(seed);
});

// Performance

function start(seed) {
  schedule = [{ at: 0, text: "Repeat this idea or one of your own", score: true }, ...createSchedule(seed)];
  shown = null;
  $("setup").hidden = true;
  $("stage").hidden = false;
  $("stop").textContent = "Stop";
  startedAt = performance.now();
  tick();
  ticker = setInterval(tick, 50);
  keepScreenOn();
}

function tick() {
  const seconds = (performance.now() - startedAt) / 1000;
  const index = schedule.findLastIndex((step) => step.at <= seconds);
  if (schedule[index] !== shown) show(index);

  const time = formatTime(seconds);
  if ($("timer").textContent !== time) $("timer").innerHTML = time.replace(/\d/g, "<span>$&</span>");

  const next = schedule[index + 1];
  if (next) {
    const left = (next.at - seconds) / (next.at - shown.at);
    $("bar-fill").style.transform = `scaleX(${left})`;
  }
}

function show(index) {
  shown = schedule[index];
  const isOpening = index === 0;
  const isEnding = index === schedule.length - 1;
  const paper = isOpening ? "#fff" : isEnding ? "#000" : PAPERS[(index - 1) % PAPERS.length];

  $("stage").style.color = isEnding ? "#fff" : "#000";
  $("bar").style.visibility = isEnding ? "hidden" : "visible";
  $("cue-text").innerHTML = shown.text.replace(/[♭♯]/g, '<span class="accidental">$&</span>');
  $("cue").classList.toggle("with-picture", hasPicture(shown));
  $("cue-score").hidden = !shown.score;
  $("cue-shape").toggleAttribute("hidden", !shown.lines);
  if (shown.lines) drawShape(shown.lines);
  fitText();

  // The new paper floods out from the corner where the bar ran out, and the type springs up with it.
  $("stage").style.background = isOpening ? paper : $("flood").style.background;
  $("flood").style.background = paper;
  if (!isOpening && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("flood").animate(
      { clipPath: ["circle(0 at 0 100%)", "circle(150% at 0 100%)"] },
      { duration: 450, easing: "ease-out" });
    $("cue").animate(
      { transform: ["scale(0.6)", "scale(1.03)", "scale(1)"] },
      { duration: 500, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" });
  }

  if (isEnding) {
    $("stop").textContent = "Finish";
    $("stop").focus();
  }
}

function hasPicture(step) {
  return Boolean(step.lines || step.score);
}

// Makes the instruction as large as the space allows without breaking words.
function fitText() {
  const text = $("cue-text");
  text.style.fontSize = "";
  if (!shown || hasPicture(shown)) return;
  let low = 16;
  let high = $("cue").clientHeight;
  while (high - low > 1) {
    const size = (low + high) / 2;
    text.style.fontSize = `${size}px`;
    const fits = text.scrollWidth <= $("cue").clientWidth && text.offsetHeight <= $("cue").clientHeight;
    if (fits) low = size;
    else high = size;
  }
  text.style.fontSize = `${low}px`;
}

function drawShape(lines) {
  const last = lines[lines.length - 1];
  $("cue-shape").setAttribute("viewBox", `-0.5 -0.5 ${last.x + last.length + 1} 5`);
  $("cue-shape").innerHTML = lines.map((line) =>
    `<line x1="${line.x}" y1="${4 - line.from}" x2="${line.x + line.length}" y2="${4 - line.to}"/>`).join("");
}

$("stop").addEventListener("click", () => {
  const seconds = (performance.now() - startedAt) / 1000;
  clearInterval(ticker);
  if (wakeLock) wakeLock.release();
  wakeLock = null;
  $("stage").hidden = true;
  $("setup").hidden = false;
  $("result").hidden = false;
  $("result").textContent = `You played for ${formatTime(seconds)}. Stop the recording and listen.`;
  window.scrollTo(0, 0);
});

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// Nobody touches the screen for 5 minutes, so stop it from going to sleep.
async function keepScreenOn() {
  try {
    wakeLock = await navigator.wakeLock.request("screen");
  } catch {
    // Not supported here. The game still works.
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !$("stage").hidden) keepScreenOn();
});
window.addEventListener("resize", fitText);
document.fonts.addEventListener("loadingdone", fitText);
