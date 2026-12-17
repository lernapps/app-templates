// Gemeinsame Bedienung der Mockups: Radiogruppen mit Pfeiltasten, Umschaltknöpfe, "Prüfen" mit data-richtig.
document.querySelectorAll('[role="radiogroup"]').forEach(g => {
  const r = [...g.querySelectorAll('[role="radio"]')];
  const setze = b => { r.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    g.dispatchEvent(new CustomEvent('wahl', { detail: b, bubbles: true })); };
  r.forEach((b, i) => { b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', () => setze(b));
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = r[(i + d + r.length) % r.length]; setze(n); n.focus(); });
  });
});
document.querySelectorAll('[aria-pressed]').forEach(b =>
  b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
document.querySelectorAll('.uebung').forEach(u => {
  const knopf = u.querySelector('.pruefen'); if (!knopf) return;
  knopf.addEventListener('click', () => {
    const gruppen = [...u.querySelectorAll('[data-richtig]')];
    const ok = gruppen.every(g => {
      if (g.matches('input')) return g.value.trim() === g.dataset.richtig;
      if (g.dataset.mehrfach !== undefined) {
        const an = [...g.querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.wert).sort().join(',');
        return an === g.dataset.richtig.split(',').sort().join(','); }
      const w = g.querySelector('[aria-checked="true"]'); return w && (w.dataset.wert || w.textContent.trim()) === g.dataset.richtig; });
    const r = u.querySelector('.rueck'); r.hidden = false;
    r.className = 'rueck ' + (ok ? 'richtig' : 'falsch'); r.textContent = ok ? u.dataset.ok : u.dataset.no;
  });
});
