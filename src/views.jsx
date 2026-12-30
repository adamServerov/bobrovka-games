// The playing field of every game. Each view gets the task and calls ok() when it is solved, miss() for a mistake.
import { useState, useEffect, useRef } from 'preact/hooks';
import * as G from './games.js'; import { L, say, sound } from './store.js';
export const Art = ({ id, alt = '', ...p }) => <img src={`art/${id}.webp`} alt={alt} draggable={false} {...p} />;
export const nameOf = id => { const i = G.word(id); return i ? L(i.ru, i.en) : ''; };
const useShake = () => { const [bad, set] = useState(null); return [bad, k => { set(k); setTimeout(() => set(b => (b === k ? null : b)), 420); }]; };
const paintOf = id => G.PAINTS.find(p => p.id === id), colName = c => L(c.ru, c.en);

// ---------- bakery ----------
function CakePic({ tiers, top, candles, total }) {
  const h = 26, n = total, base = 150; return <svg viewBox="0 0 200 172" class="cake" aria-hidden="true"><ellipse cx="100" cy="160" rx="92" ry="10" fill="#E3D3EA" /><ellipse cx="100" cy="156" rx="92" ry="10" fill="#fff" />
    {tiers.map((t, i) => { const w = 150 - i * (n > 3 ? 18 : 28), y = base - (i + 1) * h, c = G.CREAMS.find(x => x.id === t).c; return <g key={i}><rect x={100 - w / 2} y={y} width={w} height={h} rx="7" fill="#F2C98B" /><path d={`M${100 - w / 2} ${y + 12}V${y + 6}q0 -6 7 -6H${100 + w / 2 - 7}q7 0 7 6V${y + 12}${Array.from({ length: 6 }, () => `q${-w / 24} 8 ${-w / 12} 0t${-w / 12} 0`).join('')}z`} fill={c} /></g>; })}
    {candles > 0 && Array.from({ length: candles }, (_, i) => { const half = (150 - (n - 1) * (n > 3 ? 18 : 28)) / 2 - 6, left = Math.ceil(candles / 2), a = i < left ? i : i - left, k = i < left ? left : candles - left, x = 100 + (i < left ? -1 : 1) * (half - a * (half - 20) / Math.max(1, k - 1)), y = base - n * h; return <g key={i}><rect x={x - 2} y={y - 17} width="4" height="17" fill="#6CB8F0" /><path d={`M${x} ${y - 27}q5 7 0 10q-5 -3 0 -10z`} fill="#FF9A2E" /></g>; })}
    {top && <image href={`art/${top}.webp`} x="82" y={base - n * h - 32} width="36" height="36" />}</svg>;
}
export function Bake({ task: { bake: b, hide }, ok, miss }) {
  const [i, setI] = useState(0), [n, setN] = useState(0), [seen, setSeen] = useState(true), [bad, shake] = useShake(), won = useRef(false), step = i < b.tiers.length ? 'cream' : i === b.tiers.length ? 'top' : 'candle';
  useEffect(() => { if (!hide || !seen) return; const t = setTimeout(() => setSeen(false), 1500 + b.tiers.length * 1300); return () => clearTimeout(t); }, [seen]);
  const win = () => { won.current = true; setSeen(true); ok(); };
  const put = x => { if (won.current) return; if (x !== (step === 'cream' ? b.tiers[i] : b.top)) { miss(); return shake(x); } sound('tap'); setI(i + 1); if (step === 'top' && !b.candles) win(); };
  const ready = () => { if (won.current) return; if (n === b.candles) win(); else { miss(); shake('ok'); } };
  return <><div class="two-cakes"><div class="stage order"><b>{L('Заказ', 'Order')}</b>{seen || !hide ? <CakePic {...b} total={b.tiers.length} /> : <button type="button" class="big soft" onClick={() => setSeen(true)}>{L('Посмотреть ещё раз', 'Look again')}</button>}</div>
    <div class="stage mine"><b>{L('Твой торт', 'Your cake')}</b><CakePic tiers={b.tiers.slice(0, i)} top={i > b.tiers.length ? b.top : null} candles={n} total={b.tiers.length} /></div></div>
    {step === 'candle' && b.candles ? <div class="row"><button type="button" class="big soft pm" aria-label={L('Убрать свечку', 'Take a candle away')} disabled={!n} onClick={() => { sound('tap'); setN(n - 1); }}>−</button><b class="num">{n}</b><button type="button" class="big soft pm" aria-label={L('Добавить свечку', 'Add a candle')} disabled={n > 6} onClick={() => { sound('tap'); setN(n + 1); }}>+</button><button type="button" class={'big' + (bad === 'ok' ? ' shake' : '')} onClick={ready}>{L('Готово', 'Done')}</button></div>
      : <div class="trays">{(step === 'cream' ? G.CREAMS : G.TOPS).map(x => { const id = x.id || x; return <button type="button" key={id} class={'tray' + (bad === id ? ' shake' : '')} aria-label={x.id ? L(`${x.ru} крем`, `${x.en} cream`) : nameOf(id)} onClick={() => put(id)}>{x.id ? <svg viewBox="0 0 60 60"><path d="M8 46c0-10 8-12 10-16s6-6 8-10s4-10 6-12c2 4 2 8 0 12c6 2 6 8 4 10c8 2 16 8 16 16z" fill={x.c} /><rect x="6" y="44" width="48" height="9" rx="4" fill="#F2C98B" /></svg> : <Art id={id} />}</button>; })}</div>}</>;
}

// ---------- van ----------
const ARROW = { U: 0, R: 90, D: 180, L: 270 }, DNAME = { U: ['Вверх', 'Up'], R: ['Вправо', 'Right'], D: ['Вниз', 'Down'], L: ['Влево', 'Left'] };
const Arrow = ({ d }) => <svg viewBox="0 0 40 40" style={{ transform: `rotate(${ARROW[d]}deg)` }} aria-hidden="true"><path d="M20 6L34 22H25V34H15V22H6z" fill="currentColor" /></svg>;
export function Van({ task: { van: m, max }, ok, miss }) {
  const [prog, setProg] = useState([]), [at, setAt] = useState(m.start), [run, setRun] = useState(-1), [got, setGot] = useState(false), [boom, setBoom] = useState(false), dead = useRef(false), W = 100 / m.n;
  useEffect(() => () => { dead.current = true; }, []);
  const go = () => {
    const d = G.drive(m, prog); let i = 0; const tick = () => { if (dead.current) return; i++; if (i < d.path.length) { setRun(i - 1); setAt(d.path[i]); if (d.path[i] === m.star) { setGot(true); sound('tone', 3); } else sound('tap'); setTimeout(tick, 430); } else if (d.ok) { setRun(-2); ok(); } else { setBoom(true); miss(); setTimeout(() => { if (dead.current) return; setBoom(false); setAt(m.start); setGot(false); setRun(-1); }, 900); } }; setRun(0); setTimeout(tick, 150);
  };
  const cell = (k, x, cls = '') => <span key={k + cls} class={'mz ' + cls} style={{ width: W + '%', left: (k % m.n) * W + '%', top: Math.floor(k / m.n) * W + '%' }}>{x}</span>, busy = run !== -1;
  return <><div class="mazebox"><div class="town" style={{ backgroundSize: `${2 * W}% ${2 * W}%` }}>{m.trees.map(k => cell(k, <Art id={k % 3 ? 'deciduous-tree' : 'evergreen-tree'} />, 'tr'))}{cell(m.end, <Art id="house" alt={L('Дом', 'House')} />, 'goal')}{m.star != null && !got && cell(m.star, <Art id="glowing-star" alt={L('Звезда', 'Star')} />, 'goal')}{cell(at, <Art id="delivery-truck" alt={L('Фургон', 'Van')} />, 'me' + (boom ? ' shake' : ''))}</div></div>
    <div class="prg" aria-label={L('Программа', 'Program')}>{prog.map((d, i) => <i key={i} class={i === run ? 'at' : ''}><Arrow d={d} /></i>)}{!prog.length && <small>{L('Здесь появятся стрелки', 'Your arrows appear here')}</small>}</div>
    <div class="keys">{['L', 'U', 'D', 'R'].map(d => <button type="button" key={d} class="key" aria-label={L(...DNAME[d])} disabled={busy || prog.length >= max} onClick={() => { sound('tap'); setProg([...prog, d]); }}><Arrow d={d} /></button>)}<button type="button" class="key soft" aria-label={L('Стереть последнюю', 'Delete the last one')} disabled={busy || !prog.length} onClick={() => setProg(prog.slice(0, -1))}>⌫</button><button type="button" class="big go" disabled={busy || !prog.length} onClick={go}>{L('Поехали', 'Go')}</button></div></>;
}

// ---------- jigsaw: drag a piece, or tap the piece and then its place ----------
export function Puzzle({ task: { puzzle: p }, ok, miss }) {
  const [done, setDone] = useState([]), [sel, setSel] = useState(null), [d, setD] = useState(null), board = useRef(), moved = useRef(false), url = `url(scenes/${p.scene}.webp)`, [bad, shake] = useShake();
  const bg = k => ({ backgroundImage: url, backgroundSize: `${p.cols * 100}% ${p.rows * 100}%`, backgroundPosition: `${p.cols > 1 ? k % p.cols / (p.cols - 1) * 100 : 0}% ${Math.floor(k / p.cols) / (p.rows - 1) * 100}%` });
  const put = (k, slot) => { if (k == null || done.includes(slot)) return; if (k !== slot) { miss(); shake(k); return; } const x = [...done, k]; setDone(x); setSel(null); if (x.length === p.order.length) ok(); else sound('yes'); };
  const drop = e => { const k = d.k; setD(null); if (!moved.current) return setSel(sel === k ? null : k); const b = board.current.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * p.cols), y = Math.floor((e.clientY - b.top) / b.height * p.rows); if (x >= 0 && y >= 0 && x < p.cols && y < p.rows) put(k, y * p.cols + x); };
  return <><div class="mazebox"><div class="board" ref={board} style={{ gridTemplateColumns: `repeat(${p.cols},1fr)`, gridTemplateRows: `repeat(${p.rows},1fr)`, '--ghost': p.ghost ? url : 'none' }}>{p.order.map((_, s) => <button type="button" key={s} class={'slot' + (done.includes(s) ? ' on' : '')} style={done.includes(s) ? bg(s) : null} aria-label={L(`Место ${s + 1}`, `Place ${s + 1}`)} onClick={() => put(sel, s)} />)}</div></div>
    <div class={'pieces n' + p.order.length} style={{ '--ar': 1 * p.rows / p.cols }}>{p.order.map((k, i) => <div key={k} class={'piece' + (done.includes(k) ? ' gone' : '') + (sel === k ? ' sel' : '') + (bad === k ? ' shake' : '')} role="button" tabIndex={done.includes(k) ? -1 : 0} aria-label={L(`Кусочек ${i + 1}`, `Piece ${i + 1}`)} data-k={k} style={{ ...bg(k), ...(d?.k === k ? { transform: `translate(${d.dx}px,${d.dy}px) scale(1.15)`, zIndex: 9 } : {}) }} onKeyDown={e => e.key === 'Enter' && setSel(k)}
      onPointerDown={e => { if (done.includes(k)) return; e.currentTarget.setPointerCapture(e.pointerId); moved.current = false; setD({ k, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); sound('tap'); }} onPointerMove={e => { if (!d || d.k !== k) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 8) moved.current = true; setD({ ...d, dx, dy }); }} onPointerUp={e => d && drop(e)} onPointerCancel={() => setD(null)} />)}</div></>;
}

// ---------- painting ----------
const middle = path => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', path); s.append(p); s.style.cssText = 'position:absolute;width:100px;height:100px;visibility:hidden'; document.body.append(s); const b = p.getBBox(); s.remove(); return [b.x + b.width / 2, b.y + b.height / 2, Math.min(b.width, b.height)]; };
// Where the number stands in every part, so that it is not covered by the parts in front of it.
const spots = parts => { const boxes = parts.map(middle), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:100px;visibility:hidden'; const ps = parts.map(d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); svg.append(p); return p; }); document.body.append(svg); const pt = svg.createSVGPoint(), inside = (i, x, y) => { pt.x = x; pt.y = y; return ps[i].isPointInFill(pt); }; const free = (i, x, y) => inside(i, x, y) && !ps.some((_, j) => j > i && inside(j, x, y)); const out = parts.map((_, i) => { let best = [boxes[i][0], boxes[i][1], 0]; for (let y = 3; y < 98; y += 2) for (let x = 3; x < 98; x += 2) { if (!free(i, x, y)) continue; let q = 1; while (q < 9 && [0, 1, 2, 3, 4, 5, 6, 7].every(a => free(i, x + q * Math.cos(a * .785), y + q * Math.sin(a * .785)))) q++; if (q > best[2]) best = [x, y, q]; } return best; }); svg.remove(); return out; };
export function Paint({ task: { paint: p }, ok, miss }) {
  const parts = G.PICTURES[p.pic], [col, setCol] = useState(p.colors[0]), [on, setOn] = useState({}), [bad, shake] = useShake(), [mid, setMid] = useState(null); useEffect(() => { setMid(spots(parts)); }, []);
  const tap = i => { if (on[i]) return; if (p.goal[i] !== col) { miss(); return shake(i); } const x = { ...on, [i]: col }; setOn(x); if (Object.keys(x).length === parts.length) ok(); else sound('tap'); };
  const Pic = ({ mini }) => <svg viewBox="0 0 100 100" class={mini ? 'mini' : 'canvas'} aria-hidden={mini ? 'true' : undefined}>{parts.map((d, i) => <path key={i} d={d} data-i={i} class={bad === i && !mini ? 'no' : ''} fill={mini ? paintOf(p.goal[i]).c : on[i] ? paintOf(on[i]).c : '#fff'} stroke="#4A3426" stroke-width="1.8" stroke-linejoin="round" onClick={mini ? undefined : () => tap(i)} />)}{!mini && p.numbers && mid && parts.map((_, i) => !on[i] && <text key={i} x={mid[i][0]} y={mid[i][1]} font-size={Math.max(5, Math.min(11, mid[i][2] * 1.5))} text-anchor="middle" dominant-baseline="central" pointer-events="none">{p.colors.indexOf(p.goal[i]) + 1}</text>)}</svg>;
  return <><div class="stage canv">{!p.numbers && <Pic mini />}<Pic /></div><div class="pots">{p.colors.map((c, i) => <button type="button" key={c} class={'pot' + (c === col ? ' on' : '')} style={{ '--c': paintOf(c).c }} aria-pressed={c === col} aria-label={(p.numbers ? i + 1 + ' ' : '') + colName(paintOf(c))} onClick={() => { sound('tap'); setCol(c); say(colName(paintOf(c))); }}>{p.numbers ? i + 1 : ''}</button>)}</div></>;
}

// ---------- shop ----------
const COIN = { 1: '#D9DEE6', 2: '#C3CBD6', 5: '#F0C25A', 10: '#E8A92E' };
const Coin = ({ n }) => <svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="31" r="28" fill="#0002" /><circle cx="30" cy="29" r="28" fill={COIN[n]} /><circle cx="30" cy="29" r="23" fill="none" stroke="#0003" stroke-width="2" /><text x="30" y="30" text-anchor="middle" dominant-baseline="central" font-size={n > 9 ? 24 : 28} font-weight="900" fill="#3A2B1E">{n}</text></svg>;
export function Shop({ task: { shop: s }, ok, miss }) {
  const [paid, setPaid] = useState([]), [bad, shake] = useShake(), won = useRef(false), sum = paid.reduce((a, b) => a + b, 0);
  const add = n => { if (won.current) return; if (sum + n > s.total) { miss(); return shake(n); } setPaid([...paid, n]); sound('tone', [1, 2, 5, 10].indexOf(n)); if (sum + n === s.total) { won.current = true; ok(); } };
  return <><div class="stage goods"><div class="row">{s.items.map((id, i) => <div key={id} class="good"><Art id={id} alt={nameOf(id)} /><b>{s.prices[i]}</b></div>)}</div></div>
    <div class="till"><b>{sum}</b><div>{paid.map((n, i) => <button type="button" key={i} class="coin sm" aria-label={L(`Забрать монету ${n}`, `Take back coin ${n}`)} onClick={() => { if (won.current) return; sound('tap'); setPaid(paid.filter((_, j) => j !== i)); }}><Coin n={n} /></button>)}</div></div>
    <div class="coins">{s.kinds.map(n => <button type="button" key={n} class={'coin' + (bad === n ? ' shake' : '')} aria-label={L(`Монета ${n}`, `Coin ${n}`)} onClick={() => add(n)}><Coin n={n} /></button>)}</div></>;
}

// ---------- pipes ----------
export function Pipes({ task: { pipes: p }, ok }) {
  const [t, setT] = useState(p.tiles), [rot, setRot] = useState(() => p.tiles.map(() => 0)), won = useRef(false), f = G.flow(p, t), good = f.out === p.to;
  const tap = k => { if (won.current) return; const x = t.map((v, i) => (i === k ? G.turn(v) : v)); setT(x); setRot(rot.map((v, i) => (i === k ? v + 90 : v))); sound('tap'); if (G.flow(p, x).out === p.to) { won.current = true; ok(); } };
  const shape = v => { const o = p.tiles[v]; return [5, 10].includes(o) ? (o === 5 ? 'M50 0V100' : 'M0 50H100') : { 3: 'M50 0V30Q50 50 70 50H100', 6: 'M50 100V70Q50 50 70 50H100', 12: 'M50 100V70Q50 50 30 50H0', 9: 'M50 0V30Q50 50 30 50H0' }[o]; };
  return <div class="mazebox"><div class="pipes" style={{ '--n': p.n }}><span class="end-in" style={{ gridRow: p.from + 1 }}><Art id="droplet" /></span><div class="pgrid" style={{ gridRow: `1/${p.n + 1}`, gridTemplateColumns: `repeat(${p.n},1fr)` }}>{t.map((_, k) => <button type="button" key={k} class="pt" aria-label={L(`Труба ${k + 1}`, `Pipe ${k + 1}`)} onClick={() => tap(k)}><svg viewBox="0 0 100 100" style={{ transform: `rotate(${rot[k]}deg)` }}><path d={shape(k)} stroke="#6D7B8C" stroke-width="40" fill="none" /><path d={shape(k)} stroke={f.wet.includes(k) ? '#46B4F2' : '#DCE4EC'} stroke-width="26" fill="none" /></svg></button>)}</div><span class={'end-out' + (good ? ' pop' : '')} style={{ gridRow: p.to + 1 }}><Art id={good ? 'cherry-blossom' : 'seedling'} /></span></div></div>;
}

// ---------- post ----------
export function Post({ task: { street, answer }, ok, miss }) {
  const [won, setWon] = useState(false), [bad, shake] = useShake(); const tap = i => { if (won) return; if (i === answer) { setWon(true); ok(); } else { miss(); shake(i); } };
  return <div class={'street s' + street.length}>{street.map((h, i) => { const c = G.HOUSES.find(x => x.id === h.id); return <button type="button" key={h.id} class={'hs' + (bad === i ? ' shake' : '') + (won && i === answer ? ' right' : '')} aria-label={L(`${c.ru[0]} дом, номер ${h.no}`, `${c.en} house, number ${h.no}`)} onClick={() => tap(i)}><svg viewBox={`2 ${street.length > 3 ? -44 : 6} 96 ${street.length > 3 ? 172 : 122}`}><g transform={street.length > 3 ? 'translate(0 -48)' : ''}><path d="M4 54L50 10L96 54z" fill="#7A4A2A" stroke="#4A3426" stroke-width="3" stroke-linejoin="round" /></g><rect x="12" y={street.length > 3 ? 6 : 54} width="76" height={street.length > 3 ? 120 : 72} rx="4" fill={c.c} stroke="#4A3426" stroke-width="3" />{street.length > 3 && [18, 56].map(x => <rect key={x} x={x + 2} y="17" width="22" height="26" rx="2" fill="#FFF3C4" stroke="#4A3426" stroke-width="2.500" />)}<rect x="20" y="88" width="22" height="38" rx="3" fill="#7A4A2A" stroke="#4A3426" stroke-width="2.500" /><rect x="54" y="86" width="24" height="22" rx="2" fill="#FFF3C4" stroke="#4A3426" stroke-width="2.500" /><rect x="28" y="58" width="44" height="22" rx="5" fill="#fff" stroke="#4A3426" stroke-width="2.500" /><text x="50" y="70" text-anchor="middle" dominant-baseline="central" font-size="19" font-weight="900" fill="#3A2B1E">{h.no}</text></svg>{won && i === answer && <Art id="envelope" class="pop" />}</button>; })}</div>;
}

// ---------- train ----------
const CARS = ['#E8453C', '#F29D1F', '#4CAF50', '#3D8BE8', '#9A5BD0', '#E0699A'];
const Car = ({ n, c }) => <svg viewBox="0 0 100 84" aria-hidden="true"><path d="M0 60h100" stroke="#5B4A3E" stroke-width="5" /><rect x="7" y="12" width="86" height="50" rx="8" fill={c} /><rect x="18" y="19" width="64" height="35" rx="6" fill="#fff" /><text x="50" y="37" text-anchor="middle" dominant-baseline="central" font-size="29" font-weight="900" fill="#3A2B1E">{n}</text><circle cx="28" cy="68" r="12" fill="#5B4A3E" /><circle cx="72" cy="68" r="12" fill="#5B4A3E" /><circle cx="28" cy="68" r="4" fill="#fff" /><circle cx="72" cy="68" r="4" fill="#fff" /></svg>;
export function Train({ task: { train: t }, ok, miss }) {
  const [k, setK] = useState(0), [bad, shake] = useShake(), won = k === t.nums.length, tap = n => { if (t.nums.indexOf(n) < k) return; if (n !== t.nums[k]) { miss(); return shake(n); } say(String(n)); setK(k + 1); if (k + 1 === t.nums.length) ok(); else sound('yes'); };
  return <><div class="stage rails"><div class={'cars c' + t.nums.length + (won ? ' leave' : '')}><Art id="locomotive" />{t.nums.map((n, i) => <span key={n} class={i < k ? '' : 'empty'}>{i < k && <Car n={n} c={CARS[t.mixed.indexOf(n)]} />}</span>)}</div></div><div class={'depot d' + t.nums.length}>{t.mixed.map((n, i) => <button type="button" key={n} class={'car' + (t.nums.indexOf(n) < k ? ' gone' : '') + (bad === n ? ' shake' : '')} aria-label={L(`Вагон ${n}`, `Carriage ${n}`)} onClick={() => tap(n)}><Car n={n} c={CARS[i]} /></button>)}</div></>;
}

// ---------- wall ----------
export function Mosaic({ task: { mosaic: m }, ok, miss }) {
  const [col, setCol] = useState(m.colors[0]), [on, setOn] = useState(() => m.given.map((g, k) => (g ? m.goal[k] : null))), [bad, shake] = useShake(), sample = !m.given.some(x => x);
  const tap = k => { if (on[k]) return; if (m.goal[k] !== col) { miss(); return shake(k); } const x = on.map((v, i) => (i === k ? col : v)); setOn(x); if (x.every(Boolean)) ok(); else sound('tap'); };
  const st = { gridTemplateColumns: `repeat(${m.w},1fr)`, '--ar': m.w / m.h };
  return <><div class={'walls' + (sample ? '' : ' one')}>{sample && <div class="wall sample" style={st} aria-hidden="true">{m.goal.map((c, k) => <i key={k} style={{ background: paintOf(c).c }} />)}</div>}<div class="wall" style={st}>{on.map((c, k) => <button type="button" key={k} class={bad === k ? 'shake' : ''} data-k={k} style={c ? { background: paintOf(c).c } : null} aria-label={L(`Ряд ${Math.floor(k / m.w) + 1}, место ${k % m.w + 1}`, `Row ${Math.floor(k / m.w) + 1}, place ${k % m.w + 1}`)} onClick={() => tap(k)} />)}{!sample && <span class="mirror" />}</div></div>
    <div class="pots">{m.colors.map(c => <button type="button" key={c} class={'pot brick' + (c === col ? ' on' : '')} style={{ '--c': paintOf(c).c }} aria-pressed={c === col} aria-label={colName(paintOf(c))} onClick={() => { sound('tap'); setCol(c); }} />)}</div></>;
}

// ---------- differences ----------
export function Diff({ task: { diff: d }, ok, miss }) {
  const [found, setFound] = useState([]), last = useRef(0), w = 100 / d.cols * .84, tap = k => { if (found.includes(k)) return; if (!d.at.includes(k)) { if (Date.now() - last.current > 350) miss(); last.current = Date.now(); return; } const f = [...found, k]; setFound(f); if (f.length === d.at.length) ok(); else sound('yes'); };
  const pics = side => <div class="dpic" style={{ background: d.sky, aspectRatio: `${d.cols}/${d.rows}` }}>{d[side].map((o, k) => <button type="button" key={k} data-k={k} class={found.includes(k) ? 'hit' : ''} style={{ left: o.x + '%', top: o.y + '%', width: w + '%' }} aria-label={o.gone ? L('Пусто', 'Empty') : nameOf(o.id)} onClick={() => tap(k)}>{!o.gone && <Art id={o.id} style={{ transform: `scale(${o.f ? -o.s : o.s},${o.s})` }} />}</button>)}</div>;
  return <><div class="dpics">{pics('a')}{pics('b')}</div><div class="notes" role="img" aria-label={L(`Найдено ${found.length} из ${d.at.length}`, `Found ${found.length} of ${d.at.length}`)}>{d.at.map((_, i) => <i key={i} class={i < found.length ? 'on' : ''} />)}</div></>;
}

// ---------- backpack ----------
export function Pack({ task: { pack: p }, ok, miss }) {
  const [inn, setIn] = useState([]), [bad, shake] = useShake(); const tap = id => { if (inn.includes(id)) return; say(nameOf(id)); if (!p.right.includes(id)) { miss(); return shake(id); } const x = [...inn, id]; setIn(x); if (x.length === p.right.length) ok(); else sound('yes'); };
  return <><div class="stage bag"><Art id="backpack" /><div class="inb">{p.right.map((_, i) => <span key={i} class={inn[i] ? 'on' : ''}>{inn[i] && <Art id={inn[i]} />}</span>)}</div></div><div class={'opts things t' + p.items.length}>{p.items.map(id => <button type="button" key={id} class={'opt' + (inn.includes(id) ? ' gone' : '') + (bad === id ? ' shake' : '')} aria-label={nameOf(id)} onClick={() => tap(id)}><Art id={id} /></button>)}</div></>;
}

// ---------- stars ----------
export function Stars_({ task: { stars: s }, ok, miss }) {
  const [k, setK] = useState(0), [bad, shake] = useShake(), won = k === s.pts.length, tap = i => { if (i < k) return; if (i !== k) { miss(); return shake(i); } setK(k + 1); if (k + 1 === s.pts.length) ok(); else sound('tone', k % 4); };
  return <div class="stage sky"><svg viewBox="-6 -6 112 112">{won ? <polygon points={s.pts.join(' ')} class="figure" /> : <polyline points={s.pts.slice(0, k).join(' ')} class="joined" />}{s.pts.map(([x, y], i) => <g key={i} class={'dot' + (i < k ? ' on' : '') + (bad === i ? ' shake' : '')} role="button" aria-label={String(s.nums[i])} onClick={() => tap(i)}><circle cx={x} cy={y} r="7.500" fill="transparent" /><circle cx={x} cy={y} r="5.400" class="b" /><text x={x} y={y + .3} text-anchor="middle" dominant-baseline="central" font-size={s.nums[i] > 9 ? 5 : 6}>{s.nums[i]}</text></g>)}</svg></div>;
}

// ---------- scales ----------
function Balance({ s }) {
  const a = s.t * 9, pan = list => { const n = list.length, size = n > 4 ? 13 : n > 1 ? 19 : 34, per = n > 6 ? 5 : 4; return list.map((id, i) => { const row = Math.floor(i / per), inRow = Math.min(per, n - row * per), x = (i % per - (inRow - 1) / 2) * size * .92; return id === '?' ? <text key={i} x="0" y="-12" text-anchor="middle" font-size="30" font-weight="900" fill="#C2491D">?</text> : <image key={i} href={`art/${id}.webp`} x={x - size / 2} y={-size - 1 - row * size * .8} width={size} height={size} />; }); };
  const y = 34, dy = Math.sin(a * Math.PI / 180) * 62;
  return <svg viewBox="0 0 200 104" class="balance" aria-hidden="true"><path d="M94 34h12l6 60H88z" fill="#8A5A36" /><rect x="66" y="92" width="68" height="9" rx="4.500" fill="#6B4630" /><g transform={`rotate(${a} 100 ${y})`}><rect x="36" y={y - 3} width="128" height="6" rx="3" fill="#C98B3A" /></g><circle cx="100" cy={y} r="6" fill="#FFC21F" />{[[38, -dy, s.l], [162, dy, s.r]].map(([x, d, l], i) => <g key={i}><path d={`M${x} ${y + d}L${x - 26} ${y + d + 34}M${x} ${y + d}L${x + 26} ${y + d + 34}`} stroke="#A9794A" stroke-width="1.500" /><path d={`M${x - 32} ${y + d + 34}h64q-6 12-32 12t-32-12z`} fill="#FFC21F" /><g transform={`translate(${x} ${y + d + 35})`}>{pan(l)}</g></g>)}</svg>;
}
export function Scales({ task: t, ok, miss }) {
  const [bad, setBad] = useState([]), [won, setWon] = useState(false), num = typeof t.answer === 'number', tap = o => { if (won || bad.includes(o)) return; if (o === t.answer) { setWon(true); ok(); } else { setBad([...bad, o]); miss(); } };
  return <><div class={'stage bal b' + t.scales.length}>{t.scales.map((s, i) => <Balance key={i} s={won && s.r[0] === '?' ? { ...s, r: Array(t.answer).fill(t.small) } : s} />)}</div><div class={`opts o${t.options.length}${num ? ' text' : ''}`}>{t.options.map(o => <button type="button" key={o} class={'opt' + (won && o === t.answer ? ' right' : bad.includes(o) ? ' bad' : '')} aria-label={num ? String(o) : nameOf(o)} onClick={() => tap(o)}>{num ? o : <Art id={o} />}</button>)}</div></>;
}

// ---------- in order ----------
export function Order({ task: { order: o }, ok, miss }) {
  const [k, setK] = useState(0), [bad, shake] = useShake(), tap = id => { if (o.right.indexOf(id) < k) return; if (id !== o.right[k]) { miss(); return shake(id); } setK(k + 1); if (k + 1 === o.right.length) ok(); else sound('yes'); };
  return <><div class="stage steps">{o.right.map((id, i) => <span key={i} class={i < k ? 'on' : i === k ? 'at' : ''}>{i < k ? <Art id={id} /> : i + 1}</span>)}</div><div class={'opts x' + o.mixed.length}>{o.mixed.map(id => <button type="button" key={id} class={'opt' + (o.right.indexOf(id) < k ? ' gone' : '') + (bad === id ? ' shake' : '')} data-id={id} aria-label={nameOf(id) || L('Картинка', 'Picture')} onClick={() => tap(id)}><Art id={id} /></button>)}</div></>;
}
export const viewOf = t => (t.bake ? Bake : t.van ? Van : t.puzzle ? Puzzle : t.paint ? Paint : t.shop ? Shop : t.pipes ? Pipes : t.street ? Post : t.train ? Train : t.mosaic ? Mosaic : t.diff ? Diff : t.pack ? Pack : t.stars ? Stars_ : t.order ? Order : Scales);
