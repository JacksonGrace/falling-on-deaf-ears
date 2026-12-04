// Turns a 10-digit seed into the full list of what is shown and when.
// Nothing here reads the clock or Math.random, so a seed always gives the same result.

const FIRST_MODIFIER_AT = 20;
const ENDING_AT = 300;
const MIN_GAP = 20;
const MAX_GAP = 40;
const MAX_PER_CATEGORY = 2;

// Melody shapes are one entry but look different every time, so they come up more often.
const MELODY_SHAPE_WEIGHT = 6;

function createSchedule(seed) {
  const random = createRandom(seed);
  const times = pickTimes(random);
  const chosen = pickModifiers(random, times);

  const schedule = times.map((at, i) => {
    const step = { at, category: chosen[i].category, text: fillOptions(random, chosen[i].text) };
    if (chosen[i].text === MELODY_SHAPE) step.lines = createMelodyShape(random);
    return step;
  });
  schedule.push({ at: ENDING_AT, category: "Ending", text: random.pick(ENDINGS) });
  return schedule;
}

// Whole-second start times, each 20-40 seconds apart, with the last gap landing on the ending.
function pickTimes(random) {
  const times = [];
  let at = FIRST_MODIFIER_AT;
  while (at < ENDING_AT) {
    times.push(at);
    const left = ENDING_AT - at;
    const gaps = [];
    for (let gap = MIN_GAP; gap <= MAX_GAP; gap++) {
      if (gap === left || left - gap >= MIN_GAP) gaps.push(gap);
    }
    at += random.pick(gaps);
  }
  return times;
}

function pickModifiers(random, times) {
  const pool = Object.entries(MODIFIERS).flatMap(([category, texts]) =>
    texts.map((text) => ({ category, text })));
  const chosen = new Array(times.length);

  const secondHalf = times.map((_, i) => i).filter((i) => times[i] >= ENDING_AT / 2);
  chosen[random.pick(secondHalf)] = { category: "Melody", text: REFERENCE_ORIGINAL };

  for (let i = 0; i < chosen.length; i++) {
    if (chosen[i]) continue;
    const neighbours = [chosen[i - 1], chosen[i + 1]].map((m) => m && m.category);
    const options = pool.filter((m) =>
      !chosen.includes(m)
      && !neighbours.includes(m.category)
      && chosen.filter((c) => c && c.category === m.category).length < MAX_PER_CATEGORY);
    const weighted = options.flatMap((m) =>
      new Array(m.text === MELODY_SHAPE ? MELODY_SHAPE_WEIGHT : 1).fill(m));
    chosen[i] = random.pick(weighted);
  }
  return chosen;
}

function fillOptions(random, text) {
  return text.replace(/\[([^\]]+)\]/g, (_, options) => random.pick(options.split("|")));
}

// 3-6 different lines with at most 3 spaces. Heights run from 0 (low) to 4 (high).
function createMelodyShape(random) {
  const count = 3 + random.below(4);
  const joints = Array.from({ length: count - 1 }, (_, i) => i + 1);
  const spaces = new Set();
  for (let left = random.below(Math.min(3, joints.length) + 1); left > 0; left--) {
    spaces.add(joints.splice(random.below(joints.length), 1)[0]);
  }

  const lines = [];
  let x = 0;
  for (let i = 0; i < count; i++) {
    const previous = lines[i - 1];
    if (spaces.has(i)) x += 2;

    let from, to, repeated, blendsIn;
    do {
      const continues = previous && !spaces.has(i) && random.below(3) > 0;
      from = continues ? previous.to : random.below(5);
      to = random.below(5);
      repeated = lines.some((line) => line.from === from && line.to === to);
      // Two touching lines heading the same way would read as a single line.
      blendsIn = previous && !spaces.has(i) && previous.to === from
        && Math.sign(previous.to - previous.from) === Math.sign(to - from);
    } while (repeated || blendsIn);

    const length = 2 + random.below(3);
    lines.push({ x, length, from, to });
    x += length;
  }
  return lines;
}

// Seeded random numbers (sfc32). Ten digits need 34 bits, so the seed is split across two
// 32-bit numbers, which gives every seed its own starting state.
function createRandom(seed) {
  let a = Number(seed) | 0;
  let b = Math.floor(Number(seed) / 4294967296);
  let c = 0x9e3779b9 | 0;
  let d = 1;

  function next() {
    const result = (a + b + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + result) | 0;
    return (result >>> 0) / 4294967296;
  }
  for (let i = 0; i < 20; i++) next();

  const below = (limit) => Math.floor(next() * limit);
  return { below, pick: (list) => list[below(list.length)] };
}
