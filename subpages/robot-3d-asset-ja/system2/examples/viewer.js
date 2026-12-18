/* Shared controls for an individual case. The original bilingual articles and SVGs are unchanged. */
(() => {
 const q = new URLSearchParams(location.search), embedded = q.get('embed') === '1';
 const number = document.body.dataset.example, ja = document.getElementById('rhc-ja'), en = document.getElementById('rhc-en');
 let lang = q.get('lang') === 'en' ? 'en' : 'ja';
 if (embedded) document.body.classList.add('rhc-embed');
 function render(update) {
  document.documentElement.lang = lang;
  ja.setAttribute('aria-pressed', String(lang === 'ja')); en.setAttribute('aria-pressed', String(lang === 'en'));
  document.querySelectorAll('.rhc-card').forEach(c => { c.hidden = c.dataset.lang !== lang; });
  document.title = `Example ${number} · ${document.querySelector('.rhc-card:not([hidden]) h2').textContent}`;
  if (update) { const url = new URL(location.href); url.searchParams.set('lang', lang); history.replaceState(null, '', url); }
 }
 ja.addEventListener('click', () => { lang = 'ja'; render(true); });
 en.addEventListener('click', () => { lang = 'en'; render(true); });
 document.getElementById('rhc-copy').addEventListener('click', async () => {
  const file = location.pathname.split('/').pop();
  const code = `<iframe src="${file}?lang=${lang}&amp;embed=1" title="Robot Harness Example ${number}" loading="lazy" style="display:block;width:100%;aspect-ratio:16/9;border:0;"></iframe>`;
  try { await navigator.clipboard.writeText(code); document.getElementById('rhc-feedback').textContent = `Copied Example ${number}`; }
  catch { window.prompt('Copy this iframe HTML:', code); }
 });
 addEventListener('keydown', e => {
  if (embedded && e.key === 'Escape') { e.preventDefault(); parent.postMessage({type:'system2-example-close'}, '*'); }
 });
 render(false);
})();
