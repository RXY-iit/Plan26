/* Compact entry tags and a Japanese case card over the current detail page. */
const system2Examples = (() => {
 const base = new URL('.', document.currentScript.src), {esc} = S2UI;
 const cases = new Map(SYSTEM2_EXAMPLE_CASES.map(c => [c.id, c]));
 let modal = null, frame = null, opener = null;
 const asset = c => { const url = new URL(c.file, base); url.searchParams.set('embed', '1'); url.searchParams.set('lang', 'ja'); return url.href; };
 function withCards(heading, target) {
  const related = SYSTEM2_EXAMPLE_CASES.filter(c => c.targets.includes(target));
  if (!related.length) return heading;
  return `<div class="dpe-heading-row">${heading}<div class="dpe-previews" aria-label="関連する実例">${related.map(c => `<button type="button" class="dpe-card" data-example-case="${esc(c.id)}" aria-haspopup="dialog" aria-controls="designExampleDialog" title="${esc(c.title + ' — ' + c.summary)}" aria-label="${esc('事例 ' + c.id + '：' + c.title + '。' + c.summary)}"><small>${esc(c.id)}</small><b>${esc(c.label || c.title)}</b></button>`).join('')}</div></div>`;
 }
 function ensure() {
  if (modal) return;
  modal = document.createElement('dialog'); modal.id = 'designExampleDialog'; modal.className = 'dpe-modal';
  modal.innerHTML = '<iframe class="dpe-frame"></iframe>';
  frame = modal.querySelector('iframe');
  modal.addEventListener('click', e => {
   if (e.target !== modal) return;
   const r = modal.getBoundingClientRect();
   if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  });
  modal.addEventListener('close', () => {
   if (modal.open) return;
   document.documentElement.classList.remove('dpe-open');
   if (opener?.isConnected) opener.focus({preventScroll:true});
  });
  document.body.appendChild(modal);
 }
 function open(id, trigger) {
  const c = cases.get(id); if (!c) return;
  ensure(); opener = trigger || document.activeElement;
  const title = `事例 ${c.id}：${c.title}`;
  modal.setAttribute('aria-label', title); frame.title = title; frame.src = asset(c);
  document.documentElement.classList.add('dpe-open'); modal.showModal();
 }
 document.addEventListener('click', e => { const trigger = e.target.closest('[data-example-case]'); if (trigger) open(trigger.dataset.exampleCase, trigger); });
 addEventListener('keydown', e => { if (modal?.open && ['Escape','ArrowLeft','ArrowRight'].includes(e.key)) e.stopImmediatePropagation(); }, true);
 addEventListener('message', e => { if (modal?.open && e.source === frame.contentWindow && e.data?.type === 'system2-example-close') modal.close(); });
 return {withCards, open};
})();
