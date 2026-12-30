// Makes the tasks. No screen code here, so tests can check thousands of tasks for mistakes.
import { ITEMS, STORIES } from './items.js';
export const LEVELS = 5;
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const some = (r, a, n) => shuffle(r, a).slice(0, n);
export const word = id => ITEMS.find(i => i.id === id);

// ---------- bakery: build the cake from the order, bottom to top ----------
export const CREAMS = [{ id: 'pink', c: '#F792B4', ru: 'розовый', en: 'pink' }, { id: 'choco', c: '#8A5336', ru: 'шоколадный', en: 'chocolate' }, { id: 'mint', c: '#7FD6B4', ru: 'мятный', en: 'mint' }, { id: 'lemon', c: '#FFD84D', ru: 'лимонный', en: 'lemon' }, { id: 'berry', c: '#9B7BE0', ru: 'черничный', en: 'blueberry' }];
export const TOPS = ['strawberry', 'cherries', 'lemon', 'banana', 'cookie'];
function bake(r, lv) {
  const tiers = Array.from({ length: [2, 3, 3, 4, 4][lv - 1] }, () => pick(r, CREAMS).id), top = pick(r, TOPS), candles = lv < 2 ? 0 : int(r, 1, [0, 3, 4, 5, 6][lv - 1]);
  if (new Set(tiers).size === 1) tiers[0] = CREAMS.find(c => c.id !== tiers[0]).id;
  return { say: lv < 3 ? ['Испеки такой же торт. Начинай снизу', 'Bake the same cake. Start from the bottom'] : ['Запомни торт и испеки такой же', 'Remember the cake and bake the same one'], bake: { tiers, top, candles }, hide: lv >= 3 };
}

// ---------- delivery van: a little program made of arrows ----------
export const DIRS = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
export function drive(m, prog) { // where the van is after every command; stops at a crash
  let [x, y] = [m.start % m.n, Math.floor(m.start / m.n)]; const path = [m.start]; let star = m.star == null;
  for (const c of prog) { const [dx, dy] = DIRS[c]; x += dx; y += dy; const k = y * m.n + x; if (x < 0 || y < 0 || x >= m.n || y >= m.n || m.trees.includes(k)) return { path, crash: true, ok: false }; path.push(k); if (k === m.star) star = true; if (k === m.end && star) return { path, ok: true, crash: false }; }
  return { path, ok: false, crash: false };
}
export function solve(m) { // shortest program, through the star if there is one
  const legs = m.star == null ? [[m.start, m.end]] : [[m.start, m.star], [m.star, m.end]]; let out = '';
  for (const [a, b] of legs) { const from = new Map([[a, '']]), q = [a]; while (q.length && !from.has(b)) { const k = q.shift(), x = k % m.n, y = Math.floor(k / m.n); for (const d in DIRS) { const X = x + DIRS[d][0], Y = y + DIRS[d][1], n = Y * m.n + X; if (X < 0 || Y < 0 || X >= m.n || Y >= m.n || m.trees.includes(n) || from.has(n)) continue; from.set(n, from.get(k) + d); q.push(n); } } if (!from.has(b)) return null; out += from.get(b); }
  return out;
}
function van(r, lv) {
  const n = [3, 4, 5, 5, 6][lv - 1], [lo, hi] = [[2, 3], [3, 5], [4, 7], [6, 9], [7, 12]][lv - 1];
  for (;;) { const c = shuffle(r, Array.from({ length: n * n }, (_, i) => i)), m = { n, start: c[0], end: c[1], star: lv > 3 ? c[2] : null, trees: c.slice(3, 3 + [1, 3, 6, 6, 10][lv - 1]) }, s = solve(m); if (s && s.length >= lo && s.length <= hi && (lv < 2 || new Set(s).size > 1)) return { say: lv > 3 ? ['Забери звезду и довези посылку до дома', 'Pick up the star and take the parcel to the house'] : ['Составь путь стрелками и нажми «Поехали»', 'Plan the way with arrows and press Go'], van: m, max: hi + 4 }; }
}

// ---------- jigsaw ----------
export const SCENES = ['farm', 'sea', 'space', 'forest', 'winter', 'city', 'garden', 'party'];
function puzzle(r, lv) { const [cols, rows] = [[2, 2], [3, 2], [3, 3], [3, 4], [4, 4]][lv - 1]; let order; do order = shuffle(r, Array.from({ length: cols * rows }, (_, i) => i)); while (order.every((x, i) => x === i)); return { say: ['Собери картинку', 'Put the picture together'], puzzle: { scene: pick(r, SCENES), cols, rows, order, ghost: lv < 4 } }; }

// ---------- painting: like the sample, later by numbers ----------
export const PAINTS = [{ id: 'red', c: '#E8453C', ru: 'красный', en: 'red' }, { id: 'yellow', c: '#FFC928', ru: 'жёлтый', en: 'yellow' }, { id: 'green', c: '#4CAF50', ru: 'зелёный', en: 'green' }, { id: 'blue', c: '#3D8BE8', ru: 'синий', en: 'blue' }, { id: 'purple', c: '#9A5BD0', ru: 'фиолетовый', en: 'purple' }, { id: 'orange', c: '#FF8A2B', ru: 'оранжевый', en: 'orange' }, { id: 'brown', c: '#8A5A36', ru: 'коричневый', en: 'brown' }];
export const PICTURES = { // name: parts from back to front; each part is one place to paint
  ball: ['M50 8a42 42 0 1 1 0 84a42 42 0 1 1 0-84z', 'M50 8c-26 20-26 64 0 84c26-20 26-64 0-84z'],
  house: ['M20 46h60v44H20z', 'M10 48L50 12L90 48z', 'M42 62h16v28H42z'],
  flower: ['M46 52h8v42h-8z', 'M50 80c10-18 24-16 30-14c-4 12-16 20-30 14z', 'M50 8c10 0 14 10 11 18c8-4 18 0 18 10s-10 14-18 10c3 8-1 18-11 18s-14-10-11-18c-8 4-18 0-18-10s10-14 18-10c-3-8 1-18 11-18z', 'M50 26a10 10 0 1 1 0 20a10 10 0 1 1 0-20z'],
  boat: ['M12 66h76l-12 24H24z', 'M46 8h5v58h-5z', 'M55 12l30 44H55z', 'M42 22v34H18z'],
  fish: ['M66 50L94 26v48z', 'M10 50c12-30 44-34 62 0c-18 34-50 30-62 0z', 'M40 24c8-14 20-14 26-10l-6 18z', 'M36 34c8 8 8 24 0 32c-10-4-10-28 0-32z', 'M24 40a5 5 0 1 1 0 10a5 5 0 1 1 0-10z'],
  car: ['M8 48h84v24H8z', 'M24 48l12-22h30l14 22z', 'M38 32h12v16H29z', 'M54 32h9l10 16H54z', 'M28 62a11 11 0 1 1 0 22a11 11 0 1 1 0-22z', 'M72 62a11 11 0 1 1 0 22a11 11 0 1 1 0-22z'],
  rocket: ['M36 74h28l-14 22z', 'M34 52L16 78l20-4z', 'M66 52l18 26l-20-4z', 'M34 74V40C34 22 50 6 50 6s16 16 16 34v34z', 'M50 6s-13 12-15.500 28h31C63 18 50 6 50 6z', 'M50 42a8 8 0 1 1 0 16a8 8 0 1 1 0-16z'],
  butterfly: ['M48 44C30 6 4 14 10 36c4 14 24 18 38 14z', 'M52 44C70 6 96 14 90 36c-4 14-24 18-38 14z', 'M48 52C22 48 14 66 22 80c10 14 26 0 26-20z', 'M52 52c26-4 34 14 26 28c-10 14-26 0-26-20z', 'M24 26a7 7 0 1 1 0 14a7 7 0 1 1 0-14z', 'M76 26a7 7 0 1 1 0 14a7 7 0 1 1 0-14z', 'M50 26c5 0 5 8 4 14l1 40c0 10-10 10-10 0l1-40c-1-6-1-14 4-14z'],
  castle: ['M26 44h48v48H26z', 'M8 34h20v58H8z', 'M72 34h20v58H72z', 'M4 34L18 10l14 24z', 'M68 34l14-24l14 24z', 'M34 44V30h8v7h16v-7h8v14z', 'M41 92V72c0-12 18-12 18 0v20z', 'M14 48h8v12h-8z', 'M78 48h8v12h-8z'],
  train: ['M8 34h34v40H8z', 'M42 46h44v28H42z', 'M4 26h42v9H4z', 'M66 24h12v22H66z', 'M15 42h18v14H15z', 'M22 66a10 10 0 1 1 0 20a10 10 0 1 1 0-20z', 'M50 66a10 10 0 1 1 0 20a10 10 0 1 1 0-20z', 'M76 66a10 10 0 1 1 0 20a10 10 0 1 1 0-20z', 'M86 58h8v10h-8z'],
};
const BY_LEVEL = [['ball', 'house', 'boat'], ['house', 'flower', 'boat', 'fish'], ['fish', 'car', 'rocket'], ['car', 'rocket', 'butterfly'], ['butterfly', 'castle', 'train']];
function paint(r, lv) {
  const pic = pick(r, BY_LEVEL[lv - 1]), parts = PICTURES[pic].length, colors = some(r, PAINTS, [3, 4, 4, 5, 6][lv - 1]).map(c => c.id); let goal;
  do goal = Array.from({ length: parts }, () => pick(r, colors)); while (new Set(goal).size < Math.min(parts, 2) || goal.some((c, i) => i && c === goal[i - 1]));
  return { say: lv > 3 ? ['Раскрась по номерам', 'Paint by numbers'] : ['Раскрась так же, как на картинке', 'Paint it just like the little picture'], paint: { pic, colors, goal, numbers: lv > 3 } };
}

// ---------- shop ----------
function shop(r, lv) {
  const goods = ITEMS.slice(0, 20), kinds = [[1], [1, 2], [1, 2, 5], [1, 2, 5, 10], [1, 2, 5, 10]][lv - 1], items = some(r, goods, lv > 4 ? 2 : 1).map(i => i.id), hi = [5, 6, 12, 20, 14][lv - 1], prices = items.map(() => int(r, lv > 2 ? 3 : 2, hi)), total = prices.reduce((a, b) => a + b, 0);
  return { say: lv > 4 ? ['Сколько стоит всё вместе? Заплати', 'How much is it together? Pay for it'] : [`Заплати ${total}`, `Pay ${total}`], shop: { items, prices, total, kinds } };
}

// ---------- water pipes. A tile is a set of open sides: 1 up, 2 right, 4 down, 8 left ----------
export const turn = p => ((p << 1) & 15) | (p >> 3);
export function flow({ n, from }, tiles) { // cells the water reaches, starting left of row [from]
  const wet = []; let k = from * n, inn = 8;
  while (k >= 0 && tiles[k] & inn && !wet.includes(k)) { wet.push(k); const out = tiles[k] & ~inn, x = k % n; if (out === 1) { k -= n; inn = 4; } else if (out === 4) { k += n; inn = 1; if (k >= n * n) k = -1; } else if (out === 2) { if (x === n - 1) return { wet, out: Math.floor(k / n) }; k++; inn = 8; } else if (out === 8) { if (!x) k = -1; else k--; inn = 2; } else break; }
  return { wet, out: -1 };
}
function pipes(r, lv) {
  const n = [3, 3, 4, 5, 6][lv - 1], from = int(r, 0, n - 1); let path;
  for (;;) { path = [from * n]; let x = 0, y = from, ok = false; for (let i = 0; i < n * n; i++) { const go = shuffle(r, [[1, 0], [1, 0], [0, 1], [0, -1]]).find(([a, b]) => { const X = x + a, Y = y + b; return Y >= 0 && Y < n && (X === n || !path.includes(Y * n + X)); }); if (!go) break; x += go[0]; y += go[1]; if (x === n) { ok = true; break; } path.push(y * n + x); } if (ok && path.length >= n + [0, 2, 2, 4, 6][lv - 1]) break; }
  const right = Array(n * n).fill(0), side = (a, b) => (b === a - n ? 1 : b === a + 1 ? 2 : b === a + n ? 4 : 8);
  path.forEach((k, i) => { right[k] = (i ? side(k, path[i - 1]) : 8) | (i < path.length - 1 ? side(k, path[i + 1]) : 2); });
  const to = Math.floor(path.at(-1) / n), full = right.map(p => p || pick(r, [5, 3])); let tiles; do tiles = full.map(p => { for (let i = int(r, 0, 3); i--;) p = turn(p); return p; }); while (flow({ n, from }, tiles).out === to);
  return { say: ['Поверни трубы, чтобы вода дошла до цветка', 'Turn the pipes so the water reaches the flower'], pipes: { n, from, to, tiles, right: full } };
}

// ---------- post: find the house by its address ----------
export const HOUSES = [{ id: 'red', c: '#E8453C', ru: ['красный', 'красного', 'красным'], en: 'red' }, { id: 'yellow', c: '#FFC928', ru: ['жёлтый', 'жёлтого', 'жёлтым'], en: 'yellow' }, { id: 'green', c: '#4CAF50', ru: ['зелёный', 'зелёного', 'зелёным'], en: 'green' }, { id: 'blue', c: '#3D8BE8', ru: ['синий', 'синего', 'синим'], en: 'blue' }, { id: 'purple', c: '#9A5BD0', ru: ['фиолетовый', 'фиолетового', 'фиолетовым'], en: 'purple' }, { id: 'white', c: '#FFFFFF', ru: ['белый', 'белого', 'белым'], en: 'white' }];
const NTH = [['первый', 'first'], ['второй', 'second'], ['третий', 'third'], ['четвёртый', 'fourth'], ['пятый', 'fifth'], ['шестой', 'sixth']];
function post(r, lv) {
  const n = [3, 4, 5, 5, 6][lv - 1], hs = some(r, HOUSES, n), first = int(r, 1, [1, 5, 9, 14, 40][lv - 1]), street = hs.map((h, i) => ({ id: h.id, no: first + i })), kind = pick(r, [['colour'], ['colour', 'no'], ['no', 'left', 'nextR', 'nextL'], ['left', 'right', 'nextR', 'nextL'], ['right', 'between', 'nextR', 'nextL', 'between']][lv - 1]);
  let a = int(r, 0, n - 1), t; const c = i => hs[i];
  if (kind === 'colour') t = [`в ${c(a).ru[0]} дом`, `to the ${c(a).en} house`];
  if (kind === 'no') t = [`в дом номер ${street[a].no}`, `to house number ${street[a].no}`];
  if (kind === 'left') t = [`в ${NTH[a][0]} дом слева`, `to the ${NTH[a][1]} house from the left`];
  if (kind === 'right') t = [`в ${NTH[n - 1 - a][0]} дом справа`, `to the ${NTH[n - 1 - a][1]} house from the right`];
  if (kind === 'nextR') { a = int(r, 1, n - 1); t = [`в дом справа от ${c(a - 1).ru[1]}`, `to the house on the right of the ${c(a - 1).en} one`]; }
  if (kind === 'nextL') { a = int(r, 0, n - 2); t = [`в дом слева от ${c(a + 1).ru[1]}`, `to the house on the left of the ${c(a + 1).en} one`]; }
  if (kind === 'between') { a = int(r, 1, n - 2); t = [`в дом между ${c(a - 1).ru[2]} и ${c(a + 1).ru[2]}`, `to the house between the ${c(a - 1).en} and ${c(a + 1).en} ones`]; }
  return { say: [`Отнеси письмо ${t[0]}`, `Take the letter ${t[1]}`], street, answer: a, kind };
}

// ---------- train: couple the carriages in order ----------
function train(r, lv) {
  const n = [3, 4, 5, 5, 6][lv - 1], step = lv > 4 ? pick(r, [2, 5, 10]) : 1, down = lv === 4 || (lv > 4 && step === 1); let nums;
  if (lv === 3) nums = some(r, Array.from({ length: 20 }, (_, i) => i + 1), n).sort((a, b) => a - b); else { const a = step > 1 ? step : int(r, 1, [1, 4, 0, 12][lv - 1]); nums = Array.from({ length: n }, (_, i) => a + i * step); }
  if (down) nums.reverse(); let mixed; do mixed = shuffle(r, nums); while (mixed.every((x, i) => x === nums[i]));
  return { say: down ? ['Прицепи вагоны от большего числа к меньшему', 'Couple the carriages from the biggest number to the smallest'] : ['Прицепи вагоны от меньшего числа к большему', 'Couple the carriages from the smallest number to the biggest'], train: { nums, mixed } };
}

// ---------- building site: copy the wall, later finish the mirror half ----------
function mosaic(r, lv) {
  const w = [3, 3, 4, 5, 6][lv - 1], h = [2, 3, 4, 4, 5][lv - 1], colors = some(r, PAINTS.slice(0, 6), [2, 3, 3, 4, 4][lv - 1]).map(c => c.id), mirror = lv > 4;
  let goal; do goal = Array.from({ length: w * h }, () => pick(r, colors)); while (new Set(goal).size < 2);
  if (mirror) goal = goal.map((_, k) => { const x = k % w, y = Math.floor(k / w); return goal[y * w + Math.min(x, w - 1 - x)]; });
  if (new Set(goal).size < 2) goal[0] = goal[w - 1] = colors.find(c => c !== goal[0]);
  return { say: mirror ? ['Дострой стену: правая половина как в зеркале', 'Finish the wall: the right half is a mirror'] : ['Построй такую же стену', 'Build the same wall'], mosaic: { w, h, colors, goal, given: goal.map((_, k) => mirror && k % w < w / 2) } };
}

// ---------- find the differences ----------
const THINGS = ['elephant', 'cat', 'rabbit', 'bear', 'cow', 'fox', 'frog', 'house', 'deciduous-tree', 'evergreen-tree', 'sunflower', 'tulip', 'mushroom', 'butterfly', 'bird', 'duck', 'sailboat', 'automobile', 'rocket', 'star', 'tractor', 'pig', 'turtle', 'snail', 'hedgehog', 'owl', 'cactus', 'rose', 'teddy-bear', 'balloon', 'kite', 'soccer-ball'];
const FLIP = new Set(['elephant', 'automobile', 'tractor', 'duck', 'snail', 'bird', 'turtle', 'sailboat']);
function diff(r, lv) {
  const [cols, rows] = [[3, 2], [3, 3], [4, 3], [4, 3], [4, 4]][lv - 1], n = cols * rows, d = [2, 3, 3, 4, 5][lv - 1], ids = some(r, THINGS, n + 6), spare = ids.slice(n), a = Array.from({ length: n }, (_, k) => ({ id: ids[k], x: (k % cols + .5 + (r() - .5) * .2) / cols * 100, y: (Math.floor(k / cols) + .5 + (r() - .5) * .16) / rows * 100, s: .82 + r() * .16, f: 0 })), b = a.map(x => ({ ...x })), at = some(r, a.map((_, i) => i), d);
  at.forEach((k, i) => { const how = lv < 2 ? 'gone' : lv < 3 ? pick(r, ['gone', 'other']) : pick(r, ['gone', 'other', 'small', 'flip']); if (how === 'flip' && FLIP.has(b[k].id)) b[k].f = 1; else if (how === 'small') b[k].s *= .55; else if (how === 'gone') b[k].gone = true; else b[k].id = spare[i]; });
  return { say: [`Найди отличия: ${d}`, `Find ${d} differences`], diff: { a, b, at, cols, rows, sky: pick(r, ['#DDF1FF', '#E7F8D9', '#FFF0CF', '#F1E6FF']) } };
}

// ---------- backpack ----------
export const TRIPS = [['на море', 'to the sea', ['one-piece-swimsuit', 'goggles', 'sunglasses', 'lotion-bottle', 'shorts', 'umbrella-on-ground']], ['в школу', 'to school', ['books', 'pencil', 'triangular-ruler', 'notebook', 'crayon']], ['гулять зимой', 'out in the snow', ['coat', 'scarf', 'gloves', 'ice-skate', 'skis', 'sled']], ['чинить машину', 'to repair the car', ['hammer', 'wrench', 'screwdriver', 'nut-and-bolt', 'carpentry-saw']], ['лечить зверей', 'to treat the animals', ['stethoscope', 'thermometer', 'adhesive-bandage', 'lab-coat']], ['готовить обед', 'to cook lunch', ['cooking', 'egg', 'spoon', 'salt', 'bowl-with-spoon']], ['в поход', 'camping', ['camping', 'flashlight', 'compass', 'world-map', 'fire']]];
function pack(r, lv) { const [a, ...rest] = shuffle(r, TRIPS), n = [2, 3, 3, 4, 4][lv - 1], m = [4, 6, 6, 8, 9][lv - 1], right = some(r, a[2], n), wrong = lv < 4 ? some(r, rest.slice(0, 3).flatMap(t => t[2]), m - n) : some(r, rest.flatMap(t => t[2]), m - n); return { say: [`Бобрик идёт ${a[0]}. Собери рюкзак: нужно вещей ${n}`, `Bobrik is going ${a[1]}. Pack ${n} things`], pack: { items: shuffle(r, [...right, ...wrong]), right } }; }

// ---------- join the stars ----------
export const FIGURES = {
  tent: [[50, 12], [90, 86], [10, 86]], kite: [[50, 6], [82, 40], [50, 94], [18, 40]], house: [[50, 8], [92, 46], [76, 46], [76, 92], [24, 92], [24, 46], [8, 46]], boat: [[46, 8], [80, 48], [57, 54], [94, 62], [78, 90], [22, 90], [6, 62], [42, 54]], star: [[50, 6], [62, 38], [95, 38], [68, 58], [79, 92], [50, 71], [21, 92], [32, 58], [5, 38], [38, 38]],
  fish: [[8, 50], [30, 26], [56, 26], [70, 42], [94, 24], [88, 50], [94, 76], [70, 58], [56, 74], [30, 74]], tree: [[50, 6], [76, 36], [62, 36], [88, 66], [60, 66], [60, 94], [40, 94], [40, 66], [12, 66], [38, 36], [24, 36]], crown: [[8, 28], [28, 52], [40, 14], [50, 48], [60, 14], [72, 52], [92, 28], [84, 86], [16, 86]], cat: [[18, 10], [38, 26], [62, 26], [82, 10], [88, 44], [80, 74], [60, 92], [40, 92], [20, 74], [12, 44]], rocket: [[50, 4], [66, 24], [68, 56], [86, 80], [66, 76], [58, 94], [42, 94], [34, 76], [14, 80], [32, 56], [34, 24]],
  heart: [[50, 28], [62, 12], [80, 10], [93, 24], [92, 44], [78, 66], [50, 92], [22, 66], [8, 44], [7, 24], [20, 10], [38, 12]], duck: [[30, 10], [48, 14], [54, 32], [50, 50], [74, 52], [94, 40], [88, 72], [70, 90], [36, 90], [18, 72], [27, 53], [20, 37], [4, 30], [18, 22]],
};
const FIGS = [['tent', 'kite', 'boat'], ['house', 'boat', 'kite', 'crown'], ['star', 'fish', 'crown', 'cat'], ['tree', 'rocket', 'cat', 'fish', 'heart'], ['heart', 'duck', 'rocket', 'tree']];
function stars(r, lv) { const fig = pick(r, FIGS[lv - 1]), step = lv > 4 ? pick(r, [2, 5]) : 1, pts = FIGURES[fig]; return { say: step > 1 ? [`Соединяй звёзды через ${step}: ${step}, ${step * 2}, ${step * 3}`, `Join the stars in steps of ${step}: ${step}, ${step * 2}, ${step * 3}`] : ['Соединяй звёзды по порядку', 'Join the stars in order'], stars: { fig, pts, nums: pts.map((_, i) => (i + 1) * step) } }; }

// ---------- scales ----------
const WEIGHT = [['mouse', 'frog', 'butterfly', 'snail'], ['cat', 'rabbit', 'duck', 'chicken'], ['fox', 'goat'], ['bear', 'pig'], ['horse', 'cow'], ['elephant', 'hippopotamus']];
function scales(r, lv) {
  if (lv < 4) { const n = lv < 2 ? 2 : 3, lvls = some(r, WEIGHT.map((_, i) => i), n).sort((a, b) => a - b), ids = lvls.map(i => pick(r, WEIGHT[i])), light = lv > 1 && r() < .4, show = n === 2 ? [[ids[0], ids[1]]] : [[ids[0], ids[1]], [ids[1], ids[2]]]; return { say: light ? ['Кто самый лёгкий?', 'Who is the lightest?'] : n === 2 ? ['Кто тяжелее?', 'Who is heavier?'] : ['Кто самый тяжёлый?', 'Who is the heaviest?'], scales: shuffle(r, show).map(([a, b]) => (r() < .5 ? { l: [a], r: [b], t: 1 } : { l: [b], r: [a], t: -1 })), options: shuffle(r, ids), answer: light ? ids[0] : ids.at(-1) }; }
  // balance: one big thing weighs as much as k small ones; how many small ones balance several big ones?
  const [big, small] = some(r, ['watermelon', 'red-apple', 'lemon', 'pear', 'carrot'], 2), k = int(r, 2, lv > 4 ? 4 : 3), m = lv > 4 ? int(r, 2, 3) : 2, ans = k * m, o = new Set([ans]); while (o.size < 4) o.add(Math.max(1, ans + int(r, -3, 3)));
  return { say: ['Сколько нужно, чтобы весы стали ровно?', 'How many are needed to balance the scales?'], scales: [{ l: [big], r: Array(k).fill(small), t: 0 }, { l: Array(m).fill(big), r: ['?'], t: 0 }], small, options: shuffle(r, [...o]), answer: ans };
}

// ---------- in order ----------
function order(r, lv) { const s = pick(r, STORIES), back = lv > 3 && r() < .6, n = lv < 3 ? 3 : 4, from = lv < 3 ? int(r, 0, 1) : 0, right = s.slice(from, from + n); let mixed; if (back) right.reverse(); do mixed = shuffle(r, right); while (mixed.every((x, i) => x === right[i])); return { say: back ? ['А теперь наоборот: что было в конце, потом раньше', 'Now backwards: what came last goes first'] : ['Что сначала, что потом? Нажимай по порядку', 'What comes first, what comes next? Tap in order'], order: { right, mixed } }; }

const MAKERS = { bake, van, puzzle, paint, shop, pipes, post, train, mosaic, diff, pack, stars, scales, order };
export const makeTask = (game, lv, l, r) => MAKERS[game](r, Math.min(LEVELS, Math.max(1, lv)), l);
export const ROUNDS = 5, ROUNDS_OF = { bake: 3, van: 3, puzzle: 1, paint: 2, shop: 4, pipes: 3, post: 6, train: 4, mosaic: 2, diff: 2, pack: 3, stars: 3, order: 4 };
export const starsFor = (mistakes, rounds) => (mistakes <= Math.floor(rounds / 6) ? 3 : mistakes <= Math.ceil(rounds / 2) ? 2 : 1);
/** How many steps with a chance of a mistake a task has: long tasks forgive more. */
export const stepsOf = t => (t.bake ? t.bake.tiers.length + 1 + t.bake.candles : t.puzzle ? t.puzzle.order.length : t.paint ? t.paint.goal.length : t.mosaic ? t.mosaic.given.filter(g => !g).length : t.diff ? t.diff.at.length * 2 : t.pack ? t.pack.right.length : t.stars ? t.stars.nums.length : t.train ? t.train.nums.length : t.order ? t.order.right.length : t.van ? 3 : t.shop ? 2 : 1);
export const nextLevel = (lv, stars, before) => (stars === 3 && before === 3 ? Math.min(LEVELS, lv + 1) : stars === 1 ? Math.max(1, lv - 1) : lv);
