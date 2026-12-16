/* Shared helpers for the flat chapters: escaping, hover cards and layout transitions. */
const S2UI = (() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

 /* Hover cards. tip(html) returns an attribute; the card stays open while the pointer is on it,
    so links inside it can be followed. On touch screens a tap opens it. */
 const tips = new Map(); let seq = 0;
 const tip = html => { const id = 't' + (++seq); tips.set(id, html); return ` data-tip="${id}" tabindex="0"`; };
 let card = null, hideT = 0, current = null;
 function ensure() {
  if (card) return card;
  card = document.createElement('div'); card.className = 'cx-tip'; card.setAttribute('role', 'tooltip');
  card.addEventListener('mouseenter', () => clearTimeout(hideT));
  card.addEventListener('mouseleave', schedule);
  document.body.appendChild(card); return card;
 }
 function show(target) {
  const html = tips.get(target.dataset.tip); if (!html) return;
  ensure(); clearTimeout(hideT); current = target;
  card.innerHTML = html; card.classList.add('on');
  const r = target.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
  const x = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2));
  let y = r.top - h - 10; if (y < 70) y = Math.min(innerHeight - h - 10, r.bottom + 10);
  card.style.left = x + 'px'; card.style.top = y + 'px';
 }
 function schedule() { clearTimeout(hideT); hideT = setTimeout(() => { card?.classList.remove('on'); current = null; }, 160); }
 const hoverable = matchMedia('(hover: hover)');
 document.addEventListener('mouseover', e => { if (!hoverable.matches) return; const t = e.target.closest?.('[data-tip]'); if (t && t !== current) show(t); });
 document.addEventListener('mouseout', e => { const t = e.target.closest?.('[data-tip]'); if (t && !t.contains(e.relatedTarget) && !card?.contains(e.relatedTarget)) schedule(); });
 document.addEventListener('focusin', e => { const t = e.target.closest?.('[data-tip]'); if (t) show(t); });
 document.addEventListener('focusout', e => { if (e.target.closest?.('[data-tip]')) schedule(); });
 document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-tip]');
  if (t && !hoverable.matches && !e.target.closest('a')) { if (current === t) schedule(); else show(t); return; }
  if (!t && card && !card.contains(e.target)) schedule();
 });
 addEventListener('scroll', () => { if (current) { card.classList.remove('on'); current = null; } }, {passive: true});

 /* FLIP: move elements that keep the same data-key from their old place to the new one. */
 function flip(root, selector, mutate, duration = 640) {
  const before = new Map();
  root.querySelectorAll(selector).forEach(n => before.set(n.dataset.key, n.getBoundingClientRect()));
  mutate();
  if (reduced.matches) return;
  root.querySelectorAll(selector).forEach(n => {
   const b = before.get(n.dataset.key); if (!b) return;
   const a = n.getBoundingClientRect(); if (!a.width) return;
   const dx = b.left - a.left, dy = b.top - a.top;
   if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
   n.animate([{transform: `translate(${dx}px,${dy}px)`}, {transform: 'none'}], {duration, easing: 'cubic-bezier(.2,.75,.15,1)'});
  });
 }
 /* Staggered entrance for blocks marked .rise */
 function rise(root) {
  if (reduced.matches) return;
  root.querySelectorAll('.rise').forEach((n, i) => n.animate(
   [{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}],
   {duration: 520, delay: 60 + i * 55, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards'}));
 }
 const link = (label, url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : label;
 return {esc, tip, flip, rise, link, reduced};
})();
