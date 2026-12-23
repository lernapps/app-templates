// Gemeinsame Bedienung der Mockups: Radiogruppen mit Pfeiltasten (Ereignis "wahl") und Zeichnen von Kugelteilchen.
document.querySelectorAll('[role="radiogroup"]').forEach(g => {
  const r = [...g.querySelectorAll('[role="radio"]')];
  const setze = b => { r.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    g.dispatchEvent(new CustomEvent('wahl', { detail: b.dataset.wert })); };
  r.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => setze(b));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = r[(i + d + r.length) % r.length]; setze(n); n.focus(); }); });
});
const NS = 'http://www.w3.org/2000/svg';
const el = (name, attr, inhalt) => { const e = document.createElementNS(NS, name);
  for (const k in attr) e.setAttribute(k, attr[k]); if (inhalt !== undefined) e.textContent = inhalt; return e; };
// Auszug aus daten/elementfarben.yaml
const ATOM = { H: ['#ffffff', '#111111', 11], O: ['#c62828', '#ffffff', 13], C: ['#3f3f46', '#ffffff', 13], Cu: ['#d08850', '#111111', 15],
  S: ['#f2d230', '#111111', 15], Na: ['#7e57c2', '#ffffff', 15], Cl: ['#2e7d32', '#ffffff', 15], Fe: ['#8d5a3b', '#ffffff', 15],
  Zn: ['#7a93ac', '#111111', 15], Mg: ['#4b7f52', '#ffffff', 15] };
// Kugeln eines Teilchens, Lage zum Mittelpunkt
const TEILCHEN = { H2: [['H', -9, 0], ['H', 9, 0]], O2: [['O', -11, 0], ['O', 11, 0]], H2O: [['H', -18, 13], ['H', 18, 13], ['O', 0, 0]],
  CH4: [['H', -17, -15], ['H', 17, -15], ['H', -17, 15], ['H', 17, 15], ['C', 0, 0]], CO2: [['O', -21, 0], ['O', 21, 0], ['C', 0, 0]] };
function kugel(x, y, symbol, ladung) { const [f, s, r] = ATOM[symbol]; const g = el('g', { transform: `translate(${x} ${y})` });
  g.append(el('circle', { r, fill: f, stroke: 'var(--rand)', 'stroke-width': 1.5 }),
    el('text', { y: 4.5, 'text-anchor': 'middle', 'font-size': ladung ? 11 : 13, 'font-weight': 700, fill: s }, symbol + (ladung || ''))); return g; }
function teilchen(x, y, name) { const g = el('g', { transform: `translate(${x} ${y})` });
  (TEILCHEN[name] || [[name, 0, 0]]).forEach(([s, dx, dy]) => g.append(kugel(dx, dy, s))); return g; }
