(() => {
 const q = new URLSearchParams(location.search), select = document.getElementById('rhc-case');
 let lang = q.get('lang') === 'en' ? 'en' : 'ja', chosen = q.get('case') || 'all';
 if (!SYSTEM2_EXAMPLE_CASES.some(c => String(Number(c.id)) === chosen)) chosen = 'all';
 if (q.get('embed') === '1') document.body.classList.add('rhc-embed');
 select.replaceChildren(new Option('All cases', 'all'), ...SYSTEM2_EXAMPLE_CASES.map(c => new Option(`Example ${c.id}`, String(Number(c.id)))));
 const gallery = document.getElementById('rhc-gallery');
 function render(update) {
  document.documentElement.lang = lang; select.value = chosen;
  document.getElementById('rhc-ja').setAttribute('aria-pressed', String(lang === 'ja'));
  document.getElementById('rhc-en').setAttribute('aria-pressed', String(lang === 'en'));
  gallery.replaceChildren(...SYSTEM2_EXAMPLE_CASES.filter(c => chosen === 'all' || Number(c.id) === Number(chosen)).map(c => {
   const frame = document.createElement('iframe'); frame.className = 'rhc-case-frame';
   frame.src = `${c.file}?embed=1&lang=${lang}`; frame.title = `Example ${c.id} · ${lang === 'en' ? c.titleEn : c.title}`; frame.loading = 'lazy'; return frame;
  }));
  if (update) { const url = new URL(location.href); url.searchParams.set('lang', lang); url.searchParams.set('case', chosen); history.replaceState(null, '', url); }
 }
 document.getElementById('rhc-ja').onclick = () => { lang = 'ja'; render(true); };
 document.getElementById('rhc-en').onclick = () => { lang = 'en'; render(true); };
 select.onchange = () => { chosen = select.value; render(true); };
 document.getElementById('rhc-copy').onclick = async () => {
  const code = SYSTEM2_EXAMPLE_CASES.filter(c => chosen === 'all' || Number(c.id) === Number(chosen)).map(c => `<iframe src="${c.file}?embed=1&amp;lang=${lang}" title="Robot Harness Example ${c.id}" loading="lazy" style="display:block;width:100%;aspect-ratio:16/9;border:0;"></iframe>`).join('\n');
  try { await navigator.clipboard.writeText(code); document.getElementById('rhc-feedback').textContent = 'Copied embed HTML'; }
  catch { window.prompt('Copy this iframe HTML:', code); }
 };
 render(false);
})();
