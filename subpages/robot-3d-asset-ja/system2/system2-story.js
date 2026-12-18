/* Background › Why Robot-specific?  —  two comparisons told as slide-like pages.
   Each page reveals its content in "builds" (click / → to advance, like a slide deck).
   Elements that keep the same data-key across pages (Agent logos, issue list, Robot-specific Harness)
   move from their old place to the new one, so consecutive pages read as one story.
   Content: system2-story-data.js (illustrative values are kept there, marked 仮データ). */

/* ---- Mini 3D robot: draws the Atlas GLB into the visible <canvas class="s2r"> ----
   The main canvas stops drawing the robot while a flat chapter covers the screen, so the shared renderer is free. */
(() => {
 let last = performance.now(), yaw = 1.05;
 function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  const a = window.atlasRobot;
  if (a?.ready && !document.hidden) {
   const cv = [...document.querySelectorAll('canvas.s2r')].find(c => { const r = c.getBoundingClientRect(); return r.width > 40 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(c).visibility !== 'hidden'; });
   if (cv) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.6), W = Math.round(r.width), H = Math.round(r.height);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!S2UI.reduced.matches) yaw += dt * .00022;
    a.setHardware(4);
    a.draw(ctx, {width: W, height: H, pixelRatio: dpr, scale: Math.min(W / 2.5, H / 2.95), x: .5, y: .6, target: 1.08, yaw, pitch: .24, alpha: 1, dt, motion: true, position: [0, 0, 0], heading: 0, selected: null});
    cv.parentElement.classList.add('ready');
   }
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
})();

const system2Story = (() => {
 const {esc, tip, rise, reduced} = S2UI;
 const S = STORY, T = TRAD_STORY, MET = STORY_METRICS;
 const metric = k => MET.rows.find(r => r[0] === k);
 const demoBadge = () => MET.demo ? `<span class="demo-badge"${tip(`<b>仮データ</b><p>${esc(MET.note)}。数値は system2-story-data.js の STORY_METRICS にまとめてあり、差し替えるとページに反映される。</p>`)}>仮データ</span>` : '';

 const ICON = {
  code: '<path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/><path d="M8 13h8M8 16h5"/>',
  cube: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  tools: '<path d="M14.5 5.5a4 4 0 0 0-5.3 5.3L3.8 16.2a1.6 1.6 0 0 0 2.3 2.3l5.4-5.4a4 4 0 0 0 5.3-5.3l-2.4 2.4-2.2-.4-.4-2.2z"/>',
  term: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M12 15h5"/>',
  braces: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 8c-1.5 0-2 .6-2 1.8v.7c0 .9-.4 1.5-1.3 1.5.9 0 1.3.6 1.3 1.5v.7c0 1.2.5 1.8 2 1.8M14 8c1.5 0 2 .6 2 1.8v.7c0 .9.4 1.5 1.3 1.5-.9 0-1.3.6-1.3 1.5v.7c0 1.2-.5 1.8-2 1.8"/>',
  note: '<path d="M6 3.5h8l3 3V20H6zM14 3.5V7h3M9 11h5m-5 4h5"/>',
  person: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>'
 };
 const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

 const GROUPS = [
  {n: '01', t: 'vs 従来の Robot System', s: 'Reasoning · 決められた Recovery から、状況に応じた対応へ', c: C.mint},
  {n: '02', t: 'vs General-purpose Harness', s: 'Efficiency · 汎用 Agent の知能を、ロボットで発揮させる', c: C.gold}
 ];
 const PAGES = [
  // builds: 1 = everything on the page is shown at once; more builds only where the content changes step by step
  {g: 0, k: 'layers', tag: '違い', en: '同じ問題を異なる階層で解決', builds: 1, r: pLayers},
  {g: 0, k: 'expect', tag: '進化', en: 'System 2 への期待と事例', builds: 1, r: pExpect},
  {g: 1, k: 'agents', tag: 'codex / claude', en: 'AI Agent の現在', builds: 1, r: pAgents},
  {g: 1, k: 'apply', tag: 'Codex を Robot へ', en: '直接適用してみる', builds: 6, r: pApply},
  {g: 1, k: 'problem', tag: '何が問題？', en: '汎用 vs Robot-specific', builds: 1, r: pProblem},
  {g: 1, k: 'harness', tag: 'Robot Harness', en: '同じタスクを実行', builds: 6, r: pHarness},
  {g: 1, k: 'compare', tag: 'Compare', en: 'Before / After', builds: 1, r: pCompare}
 ];

 /* ---------- page shell ---------- */
 function shell(i, title, lede, body, extra = '') {
  const p = PAGES[i], g = GROUPS[p.g], inGroup = PAGES.filter(x => x.g === p.g), k = inGroup.indexOf(p);
  return `<article class="dt sp sp-${p.k}" style="--c:${g.c}">
   <div class="dt-h"><small>${g.n} · ${esc(g.t)} · ${String(k + 1).padStart(2, '0')} / ${String(inGroup.length).padStart(2, '0')}</small><h3>${title}</h3><p>${lede}</p></div>
   <div class="sp-body">${body}</div>
   <div class="sp-foot"><span class="sp-hint">${p.builds > 1 ? 'クリック または → でステップを進める' : '← → でページを切り替え'}</span>${extra}${p.builds > 1 ? `<span class="sp-dots">${[...Array(p.builds)].map((_, b) => `<i data-cur="${b}"></i>`).join('')}</span>` : ''}<button data-st-prev aria-label="前へ">←</button><button data-st-next aria-label="次へ">→</button></div>
  </article>`;
 }

 /* ======================================================================
    01 · vs 従来の Robot System
    ====================================================================== */
 const MEDIA = {
  favorable: {src: '', cap: '正常に完了', meta: '4倍速・約9秒', c: C.mint},
  unfavorable: {src: '', cap: '脱出が困難', meta: '4倍速・約48秒', c: C.orange},
  solved: {src: '', cap: '解決の実行例', meta: '4倍速・約48秒', c: C.mint}
 };
 function media(k) {
  const m = MEDIA[k];
  const body = !m.src ? `<div class="ph">${sceneSVG(k)}<span>動画を追加予定</span></div>`
   : /\.(mp4|webm)$/i.test(m.src) ? `<video src="${m.src}" autoplay muted loop playsinline></video>` : `<img src="${m.src}" alt="${esc(m.cap)}">`;
  return `<figure class="media" style="--c:${m.c}">${body}<figcaption><b>▶ ${m.cap}</b><span>${m.meta}</span></figcaption></figure>`;
 }
 function sceneSVG(k) {
  const ob = k === 'favorable' ? '<rect x="66" y="22" width="20" height="16" rx="2" class="ob"/>' : '<rect x="48" y="40" width="26" height="20" rx="2" class="ob"/>';
  const path = k === 'favorable' ? '<path d="M60 78 V22" class="pa"/>' : k === 'unfavorable' ? '<path d="M60 78 q-6 -6 0 -12 q6 -6 0 -12 q-6 -6 0 -6" class="pa bad"/>' : '<path d="M60 78 V68 H84 V24" class="pa"/>';
  return `<svg viewBox="0 0 120 92" aria-hidden="true"><rect x="10" y="12" width="26" height="70" rx="3" class="sh"/><rect x="88" y="12" width="26" height="70" rx="3" class="sh"/>${ob}${path}<rect x="54" y="76" width="12" height="10" rx="2" class="rb"/></svg>`;
 }
 function routeSVG(kind) {
  const p = {
   A: '<path d="M48 120 C48 96 56 92 64 80 C70 70 70 50 70 26" class="rt"/>',
   B: '<path d="M48 120 h14 V26" class="rt dash"/>',
   C: '<path d="M48 120 h22 V26" class="rt"/><circle cx="70" cy="120" r="4" class="rtd"/>'
  }[kind];
  return `<svg class="route" viewBox="0 0 120 140" aria-hidden="true"><rect x="6" y="6" width="108" height="128" rx="8" class="fr"/><rect x="16" y="44" width="22" height="56" rx="2" class="sh"/><rect x="82" y="44" width="22" height="56" rx="2" class="sh"/>${p}<circle cx="70" cy="20" r="5" class="gl"/><rect x="40" y="112" width="16" height="16" rx="3" class="rb"/><path d="M46 116l5 4-5 4z" fill="#fff"/></svg>`;
 }
 // "extend the capability itself" — the capability circle grows; "use existing capability" — the same circle, used fully
 const growSVG = () => `<svg class="cap" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="cg"/><circle cx="60" cy="60" r="32" class="ci"/><text x="60" y="64">Robot</text><path d="M88 32l14-14M92 18h10v10" class="ca"/></svg>`;
 const useSVG = () => `<svg class="cap" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" class="cb"/><path d="M60 60 L60 6 A54 54 0 1 1 13 87 Z" class="cu"/><path d="M60 60 L60 6 A54 54 0 0 1 99 22 Z" class="cu2"/><text x="60" y="64">Robot</text></svg>`;
 const chain = arr => `<div class="chain">${arr.map(x => `<span>${x}</span>`).join('<i>→</i>')}</div>`;

 function pLayers(i) {
  const R = backgroundResearch;
  const body = `<div class="story lay3">
   <section class="st lc" data-b="0"><h5><i>①</i>前提条件と問題</h5><p class="lead">同じ Navigation でも、条件で成否が変わる</p>
    <div class="duo-m"><div><small class="good">有利な条件</small>${media('favorable')}</div><div><small class="bad">不利な条件</small>${media('unfavorable')}</div></div>
    <p class="note">初期位置・向き・障害物が Navigation の成否に影響する。</p></section>
   <section class="st lc old" data-b="1" style="--c:${C.orange}"><h5><i>②</i>従来の開発<em>Solution-Oriented</em></h5>
    <div class="routes"><figure><figcaption>A. 制御</figcaption>${routeSVG('A')}<small>MPPI 改善</small></figure><figure><figcaption>B. 経路計画</figcaption>${routeSVG('B')}<small>Planner 改善</small></figure><div class="claim">${growSVG()}<span>能力そのものを拡張</span></div></div>
    <div class="phase"><small>開発段階</small><p><b>開発者</b>問題の理解・解決策の設計<br>能力開発・プログラム実装・例外処理</p></div>
    <div class="phase"><small>実行段階</small><p><b>ロボット</b>設計された処理を実行</p>${chain(R.tradFlow)}</div></section>
   <section class="st lc new" data-b="2"><h5><i>③</i>AI Agent の導入<em>Capability-Oriented</em></h5>
    <div class="routes"><figure><figcaption>C. 戦略判断</figcaption>${routeSVG('C')}<small>Agent 導入</small></figure>${media('solved')}<div class="claim">${useSVG()}<span>既存能力を有効活用</span></div></div>
    <div class="phase"><small>開発段階</small><p><b>開発者</b>能力の開発・知識の定義<br>能力の特性・制約・ツールを定義</p></div>
    <div class="phase"><small>実行段階</small><p><b>Robot Agent</b>状況理解・推論・戦略生成　<b>Robot</b>実行・検証・調整</p>${chain(R.harnessFlow)}</div></section>
  </div>
  <div class="shift" data-b="3"><div><small>パラダイムシフト</small><b>解決策を作る開発から、能力と知識を定義する開発へ</b></div>
   <div class="rq"><small>問題設定</small>基礎能力を変えずに、Agent Skill と上位の推論を追加し、未知の状況で Robot が解決できる問題を広げられるか。</div></div>`;
  return shell(i, '同じ問題を、異なる階層で解決する', '障害物回避を例に、Agent の有無による開発のパラダイムシフトを比較する。従来は開発者が能力そのものを拡張し、Agent は既存の能力を状況に合わせて使う。', body);
 }

 function pExpect(i) {
  const exp = T.expectations.map(e => `<div class="xcard" data-case="${e.c}"><i>${e.n}</i><div><b>${e.t}</b><span>${e.d}</span></div><em>事例 ${e.c}</em></div>`).join('');
  const kase = c => `<section class="xcase" data-case="${c.k}" role="button" tabindex="0" aria-pressed="false"><h5><i>${c.k}</i>${esc(c.t)}<em class="xc-hint">クリックで対応する期待を表示</em></h5>
   <div class="shots n${c.shots.length}">${c.shots.map(([src, cap], j) => `<figure><img src="${src}" alt="${esc(cap)}" loading="lazy"><figcaption>${esc(cap)}</figcaption></figure>${j < c.shots.length - 1 ? '<i class="sarr">→</i>' : ''}`).join('')}</div>
   <p>${esc(c.note)}</p></section>`;
  const body = `<div class="exp2"><div class="exl"><small class="cap-l">System 2 への期待</small>${exp}
    <p class="xnote">既存の能力そのものは変えない。使い方を変えることで、解ける問題を広げる。</p></div>
   <div class="exr">${kase(T.caseA)}${kase(T.caseB)}</div></div>`;
  return shell(i, 'System 2 への期待と、対応するロボット事例', '既存能力の使い方を変える価値を、シミュレーション事例で示す。事例をクリックすると、対応する期待が強調される。', body);
 }

 /* ======================================================================
    02 · vs General-purpose Harness — four pages, one task
    ====================================================================== */
 const logos = (cls = '') => `<div class="alogos ${cls}" data-key="agents">${S.agents.map(a => `<div class="alogo" style="--a:${a.c}"><span class="gl"><img src="media/logo-${a.k}.png" alt=""></span><span><b>${a.n}</b><small>${a.by}</small></span></div>`).join('')}</div>`;
 const command = (cls = '') => `<div class="cmd ${cls}"><small>USER COMMAND</small><q>${esc(S.command.en)}</q><span>${esc(S.command.ja)}</span></div>`;
 const robotView = cap => `<div class="rview"><canvas class="s2r" aria-label="ロボットの 3D モデル"></canvas><span class="rv-wait">3D モデルを読み込み中…</span><span class="rv-cap">${cap}</span></div>`;

 // counters that fill as the steps advance
 function meters(kind) {
  const steps = kind === 'after' ? S.harnessSteps : S.codexSteps, col = kind === 'after' ? 3 : 2;
  const cum = [0], hum = [0];
  steps.forEach(s => { cum.push(cum.at(-1) + s.calls); hum.push(hum.at(-1) + s.human); });
  const f = cum.map(v => v / cum.at(-1));
  const tok = f.map(x => Math.round(metric('tokens')[col] * x / 1000)), min = f.map(x => Math.round(metric('time')[col] * x * 10) / 10);
  const cost = f.map(x => (metric('cost')[col] * x).toFixed(2));
  const slots = metric('calls')[2];
  const v = a => `data-vals='${JSON.stringify(a)}'`;
  return `<div class="meters ${kind}">
   <div class="mt-h"><small>${kind === 'after' ? 'Robot Harness' : 'Codex 直接適用'}</small>${demoBadge()}</div>
   <div class="mt-calls"><span><b ${v(cum)}>0</b><small>API Call</small></span>${kind === 'after' ? `<em>Before ${slots}</em>` : ''}</div>
   <div class="cdots" data-fill='${JSON.stringify(cum)}'>${'<i></i>'.repeat(slots)}</div>
   <div class="mt-row"><span><b ${v(hum)}>0</b><small>Human 介入</small></span><span><b ${v(min)}>0</b><small>分</small></span><span><b ${v(tok)}>0</b><small>k token</small></span><span><b ${v(cost)}>0</b><small>USD</small></span></div>
  </div>`;
 }

 /* top view of the box task; groups appear with the steps (data-b / data-only) */
 function mapSVG(kind) {
  const box = '<g class="mbox"><circle cx="236" cy="62" r="52" class="infl"/><rect x="220" y="48" width="32" height="28" rx="3" class="bx"/><path d="M220 48l8-8h32l-8 8M252 48l8-8v28l-8 8" class="bx2"/><text x="236" y="124" class="ml">箱</text></g>';
  const shelf = '<rect x="18" y="14" width="96" height="16" rx="3" class="sh"/><rect x="132" y="150" width="22" height="58" rx="3" class="sh"/>';
  const bot = (x, y, a, cls = '') => `<g class="bot ${cls}" transform="translate(${x},${y}) rotate(${a})"><rect x="-9" y="-8" width="18" height="16" rx="4"/><path d="M3 -4 L9 0 L3 4z"/></g>`;
  if (kind === 'before') {
   const pts = [[44, 176], [62, 168], [74, 156], [92, 152], [104, 140], [122, 136], [134, 124], [150, 118], [160, 106], [176, 100]];
   const segs = pts.slice(1).map((p, k) => `<path d="M${pts[k][0]},${pts[k][1]} L${p[0]},${p[1]}" class="zz" marker-end="url(#mk-a)"/><circle cx="${p[0]}" cy="${p[1]}" r="2.6" class="api"/>`).join('');
   return `<svg class="mmap" viewBox="0 0 300 210" aria-hidden="true"><defs><marker id="mk-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,1 L9,5 L0,9z" class="mk"/></marker></defs>
    ${shelf}${box}
    <g data-only="0-1">${bot(44, 176, -30)}</g>
    <g data-only="1"><text x="44" y="146" class="q">?</text><text x="66" y="160" class="q s">?</text><text x="26" y="160" class="q s">?</text><text x="44" y="200" class="ml l">ソースコード・状態を調査</text></g>
    <g data-b="2">${segs}<text x="98" y="190" class="ml l">微小移動 × 9 · 毎回 観察と推論</text></g>
    <g data-only="2">${bot(176, 100, -25)}</g>
    <g data-b="3"><path d="M186 82 L200 108" class="stop"/><text x="148" y="80" class="ml w">Inflation Layer</text><text x="148" y="92" class="ml w">これ以上近づけない</text></g>
    <g data-b="3"><path d="M176 100 L196 88" class="zz hint" marker-end="url(#mk-a)"/></g>
    <g data-b="3">${bot(196, 88, -25, 'late')}</g>
    <g data-b="4"><path d="M200 82 L222 48 L248 64 Z" class="cone arm"/><text x="196" y="40" class="ml b">Arm Camera ← Human Hint</text></g>
    <g data-b="5"><path d="M204 92 L290 72 L280 126 Z" class="cone nav"/><text x="252" y="150" class="ml w">Nav Camera</text><text x="252" y="162" class="ml w">Navigation が依存</text><path d="M262 92l12 12M274 92l-12 12" class="xx"/></g>
   </svg>`;
  }
  return `<svg class="mmap" viewBox="0 0 300 210" aria-hidden="true"><defs><marker id="mk-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,1 L9,5 L0,9z" class="mk ok"/></marker></defs>
   ${shelf}${box}
   <g data-only="0-2">${bot(44, 176, -30)}</g>
   <g data-only="1"><rect x="58" y="126" width="74" height="40" rx="6" class="plan"/><text x="95" y="141" class="ml">Plan</text><text x="95" y="155" class="ml l">確認 → 移動 → 観察 → 報告</text></g>
   <g data-only="2"><path d="M56 170 L214 66" class="ray"/><rect x="210" y="40" width="52" height="44" rx="4" class="frame"/><text x="236" y="34" class="ml b">この箱？</text></g>
   <g data-b="3"><path d="M44 176 C90 170 150 140 182 104" class="smooth" marker-end="url(#mk-b)"/><circle cx="182" cy="104" r="5" class="wp"/><text x="96" y="186" class="ml l">Waypoint へ 1 回で移動 · System 1 に委託</text><path d="M184 100 L198 90" class="zz ok" marker-end="url(#mk-b)"/></g>
   <g data-b="3">${bot(198, 90, -32, 'ok')}</g>
   <g data-b="4"><path d="M202 84 L222 48 L250 66 Z" class="cone arm"/><text x="150" y="36" class="ml b">Arm Camera · Arm Pose / Lift</text></g>
   <g data-b="5"><circle cx="236" cy="62" r="20" class="done"/><path d="M227 62l6 6 12-13" class="tick"/></g>
  </svg>`;
 }
 function stepper(steps, kind) {
  const tabs = `<div class="stabs">${steps.map((s, k) => `<span data-cur="${k + 1}"><i>${k + 1}</i>${s.en}</span>`).join('')}</div>`;
  const intro = kind === 'before'
   ? `<div class="scard" data-only="0"><small>実行前</small><b>Codex は、このロボットについて何も知らない状態から始める</b><p>Robot System の Workspace と Interface に接続し、User Command だけを渡す。</p></div>`
   : `<div class="scard" data-only="0"><small>実行前</small><b>同じタスクを、Robot-specific Harness で実行する</b><p>BODY・Smart Robot Skill・Context・Tool・Human Interface を備えた状態で、同じ User Command を渡す。</p></div>`;
  const cards = steps.map((s, k) => `<div class="scard" data-only="${k + 1}"><small>STEP ${k + 1} · ${s.en}</small><b>${s.t}</b><p>${s.d}</p>
   <ul>${s.pts.map(p => `<li>${p}</li>`).join('')}</ul>${s.hint ? `<div class="hint">${icon('person')}<span><small>Human</small>「${s.hint}」</span></div>` : ''}<span class="sapi">API Call +${s.calls}${s.human ? ` · Human 介入 +${s.human}` : ''}</span></div>`).join('');
  return `${tabs}<div class="swap scards">${intro}${cards}</div>`;
 }

 /* ---- Page 01 ---- */
 function pAgents(i) {
  const cases = S.showcases.map((c, k) => `<div class="agcase a${k}"><span class="ic">${icon(c.k)}</span><div><small>${c.en}</small><b>${c.t}</b><span>${c.d}</span></div></div>`).join('');
  const body = `<div class="agstage">${cases}
    <div class="agcenter">${logos('big')}<div class="abil">${S.abilities.map(a => `<span>${a}</span>`).join('')}</div><small>General-purpose Agent</small></div></div>
   <div class="agformula"><b>Agent</b><i>＝</i><span class="m">モデルの知能<small>Model · 理解・推論</small></span><i>＋</i><span class="h">知能を活用する仕組み<small>Harness · Context・Tool・Memory・Skill・Runtime</small></span></div>
   <div class="agq"><q>これほど強力な Agent であれば、ロボットにもそのまま適用できるのではないか？</q><span>→ 次のページで試す</span></div>`;
  return shell(i, 'AI Agent はここまで進化している', 'Codex・Claude Code などの汎用 Agent は、理解・推論・計画・ツール活用の能力をすでに実用レベルで備えている。', body);
 }

 /* ---- Page 02 ---- */
 function pApply(i) {
  const res = MET.rows.map(([k, l, b, , u]) => `<span><small>${l}</small><b>${typeof b === 'number' ? b.toLocaleString() : b}<em>${u}</em></b></span>`).join('');
  const body = `${command()}
   <div class="apgrid">
    <div class="apl">${logos('stack')}${meters('before')}</div>
    <div class="apm"><div class="bridge"><span class="end">Codex</span>${S.bridge.map(([n, d]) => `<span class="br"${tip(`<b>${n}</b><p>${d}</p>`)}><b>${n}</b><small>${d}</small></span>`).join('<i class="flow"></i>')}<span class="end r">Robot</span></div>
     ${stepper(S.codexSteps, 'before')}${mapSVG('before')}</div>
    <div class="apr"><figure class="vid"><video src="media/box-06-fourth_ja.mp4" muted loop playsinline autoplay preload="metadata" controls></video><figcaption>▶ Codex を Robot に適用した実行記録</figcaption></figure>
     <div class="result"><h5>結果 <em>タスクは成功。ただし…</em>${demoBadge()}</h5><div class="rgrid">${res}</div></div>
     <div class="issues" data-key="issues"><h5>見えてきた課題</h5><ol>${S.issues.map(x => `<li>${x}</li>`).join('')}</ol></div></div>
   </div>`;
  return shell(i, 'これほど強力な Agent を、ロボットに適用したら？', 'Codex を Robot System に直接つなぎ、箱の観察タスクを実行した。最終的には成功したが、時間・Token・Human の介入が大きかった。', body);
 }

 /* ---- Page 03 ---- */
 function pProblem(i) {
  const R = backgroundResearch, M = S.mapping;
  const premises = `<div class="kvt head"><b></b><span>汎用 Harness</span><span>Robot</span></div><div class="kvt">${R.generalVsRobot.map(([k, g, r]) => `<b>${k}</b><span>${g}</span><span>${r}</span>`).join('')}</div>`;
  const col = (cls, key, b, head, cells) => `<div class="pcol ${cls}"${key ? ` data-key="${key}"` : ''}><div class="ph-h">${head}</div><div class="prows">${cells}</div></div>`;
  const left = M.map(([, comp, g], r) => `<div class="pg" data-r="${r}"><b>${comp}</b><span>${g}</span></div>`).join('');
  const mid = M.map(([is], r) => `<div class="pi" data-r="${r}"><em>${r + 1}</em>${is}</div>`).join('');
  const right = M.map(([, comp, , rb, mod], r) => `<button class="pr" data-r="${r}" data-open-architecture="${mod}"${tip(`<small>Robot-specific Harness</small><b>${esc(comp)}</b><p>${esc(rb)}</p><p class="go">クリックで System Architecture の該当モジュールへ</p>`)}><b>${comp}</b><span>${rb}</span></button>`).join('');
  const body = `<div class="pb">
    ${col('gen', '', 1, '<small>General-purpose Harness</small><b>仕組みは、ある</b>', left)}
    ${col('mid', 'issues', 0, '<small>実機検証で見えた課題</small><b>Codex 直接適用</b>', mid)}
    ${col('rob', 'rharness', 2, '<small>Robot-specific Harness</small><b>ロボットに合わせて設計する</b>', right)}
   </div>
   <div class="pbq"><div><small>核心の問い</small><q>ロボットに知能を適用するために、何を定義し、どのように管理し、いつ連携させるべきか？</q></div>
    <p>基礎の構成は共通。足りないのは、当該ロボットの身体構造・ソフトウェア構成・タスク特性・安全要件に合わせた設計。将来は Plug &amp; Play に近づくとしても、現段階では個々のロボットに合わせた Infrastructure が必要。</p>
    <span class="echip ghost"${tip(`<small>なぜ設計が変わるのか</small><b>物理世界で変わる 8 つの前提</b>${premises}`)}>物理世界で変わる前提 ⓘ</span></div>`;
  return shell(i, 'なぜロボットでは、十分に能力を発揮できないのか？', '汎用 Agent に Context・Memory・Skill・Tool Use がないのではない。それらが、このロボットの身体・ソフトウェア・タスク・安全要件に合わせて設計されていないことが問題。', body);
 }

 /* ---- Page 04 ---- */
 const USES = [[0, 3, 4], [7, 1], [2, 5], [3, 4, 6], [5, 7]]; // which mapping rows each Robot Harness step relies on
 function pHarness(i) {
  const used = r => USES.map((u, k) => u.includes(r) ? k + 1 : null).filter(Boolean).join(',');
  const comps = S.mapping.map(([, comp], r) => `<span data-hl="${used(r)}"><i></i>${comp}</span>`).join('');
  const body = `${command('slim')}
   <div class="hvgrid">
    <div class="hvl" data-key="rharness"><small>Robot-specific Harness</small><div class="comps">${comps}</div><p>各ステップで使う仕組みが点灯する</p></div>
    <div class="hvm">
     <div class="hvsteps">${stepper(S.harnessSteps, 'after')}${mapSVG('after')}</div>
    </div>
    <div class="hvr">${robotView('同じ機体 · 同じタスク')}${meters('after')}</div>
   </div>`;
  return shell(i, 'Robot Harness によって、何が変わるのか？', '同じ箱の観察タスクを、Robot-specific Harness で実行する。タスクを先に理解し、人と一度で確認し、動作を委託する。', body);
 }

 /* ---- Shared Compare: Background and Evaluation ---- */
 const comparisons = {
  before: {label:'Before · General-purpose Agent（Codex 直接適用）', timeline:S.timelineBefore, steps:S.codexSteps,
   notes:{0:0,3:1,10:2,8:3,14:4}},
  after: {label:'After · Robot-specific Harness', timeline:S.timelineAfter, steps:S.harnessSteps,
   notes:{0:0,1:1,2:2,3:3,4:4}}
 };

 function compareLane(kind, id) {
  const {label,timeline,steps,notes} = comparisons[kind];
  const panelId = id+'-'+kind;
  const nodes = timeline.map((text,index)=>{
   const pulseCount = kind==='after' ? (/計画|確認・報告/.test(text)?2:1) : (/分析|観察|探索|確認|計画/.test(text)?3:2);
   const human = S.humanIn[kind].includes(index);
   const step = steps[notes[index]];
   const node = step
    ? `<button type="button" class="cp-task" data-compare-note="${kind}:${notes[index]}" aria-expanded="false" aria-controls="${panelId}" aria-label="${esc(text)} · ${esc(step.t)} の概要">${icon('note')}${esc(text)}</button>`
    : `<b>${esc(text)}</b>`;
   return `<span class="${human?'cp-human':''}" style="--d:${(index*.12).toFixed(2)}s"><u aria-hidden="true">${'<i class="api"></i>'.repeat(pulseCount)}</u>${node}${human?'<small class="sr">Human 介入</small>':''}</span>`;
  }).join('<em aria-hidden="true">→</em>');
  return `<div class="lane ${kind}"><small>${label}</small><div>${nodes}</div></div>
   <div class="cp-detail" id="${panelId}" aria-live="polite" hidden></div>`;
 }

 function compareMetric([key,label,before,after,unit]) {
  const max = Math.max(before,after);
  const delta = before>0 ? Math.round((after-before)/before*100) : null;
  const change = delta===null?'—':`${delta<0?'−':delta>0?'+':''}${Math.abs(delta)}%`;
  const bar = (value,cls)=>`<span class="${cls}" style="width:${max>0?value/max*100:0}%"><em>${value.toLocaleString('ja-JP')}${unit?' '+esc(unit):''}</em></span>`;
  return `<div class="qrow" data-compare-metric="${esc(key)}"><b>${esc(label)}</b><div class="qb">${bar(before,'b')}${bar(after,'a')}</div><strong>${change}</strong></div>`;
 }

 function compareContent(id) {
  const [,resultLabel,resultBefore,resultAfter] = metric('success');
  const quant = MET.rows.filter(row=>typeof row[2]==='number' && typeof row[3]==='number').map(compareMetric).join('');
  const qual = S.qualitative.map(([label,before,after])=>`<b>${esc(label)}</b><span>${esc(before)}</span><span class="s2">${esc(after)}</span>`).join('');
  return `${command('slim')}<div class="cpgrid">
    <section class="hvtl on cp-flow"><h5>Before / After の実行の流れ <em>● モデル呼び出し（模式図） · ピンクは Human 介入</em>
      <span class="cp-note-key">${icon('note')} クリックでタスク概要</span></h5>
     ${compareLane('before',id)}${compareLane('after',id)}
     <p>Before は小さな判断と観察を何度も往復し、Human の補足で前に進む。After は最初にまとめて確認し、連続する動作を System 1 に任せる。</p></section>
    <section class="hvq on"><h5>量的な比較 ${demoBadge()}</h5><div class="qlegend"><span class="b">Before · Codex</span><span class="a">After · Robot Harness</span></div>
     <div class="cp-result"><b>${esc(resultLabel)}</b><span>Codex <strong>${esc(resultBefore)}</strong></span><span>Robot Harness <strong>${esc(resultAfter)}</strong></span></div>
     ${quant}<p class="qnote">成功までにかかる時間・費用・人の手間を比較。 ${MET.demo?esc(MET.note):''}</p></section>
    <section class="hvc on"><h5>定性的な比較</h5><div class="cmp3"><b></b><em>General-purpose Agent</em><em class="s2">Robot-specific Harness</em>${qual}</div><div class="concl"><small>結論</small>${esc(S.conclusion)}</div></section>
   </div>`;
 }

 function pCompare(i) {
  return shell(i, 'Before / After ── 何が、どれだけ変わったか', '同じ機体・同じタスクで、Codex の直接適用と Robot-specific Harness を比較する。', compareContent('background-compare'));
 }

 document.addEventListener('click', e => {
  const button = e.target.closest?.('[data-compare-note]');
  if (!button) return;
  const flow = button.closest('.cp-flow');
  const previous = flow.querySelector('[data-compare-note][aria-expanded="true"]');
  if (previous) {
   previous.setAttribute('aria-expanded','false');
   document.getElementById(previous.getAttribute('aria-controls')).hidden = true;
  }
  if (previous===button) return;
  const [kind,index] = button.dataset.compareNote.split(':');
  const step = comparisons[kind].steps[+index];
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  panel.innerHTML = `<b>${esc(step.t)}</b><p>${esc(step.d)}</p>
   ${step.hint?`<blockquote>${icon('person')} <span>${esc(step.hint)}</span></blockquote>`:''}
   <small>${MET.demo?'仮データ · ':''}API Call ${step.calls} 回 · Human 介入 ${step.human} 回</small>`;
  button.setAttribute('aria-expanded','true');
  panel.hidden = false;
 });

 /* ---------- builds and page changes ---------- */
 let page = -1, build = 0, mainEl = null;
 function apply() {
  const m = mainEl; if (!m) return;
  const all = PAGES[page].builds === 1;
  m.querySelectorAll('[data-b]').forEach(n => n.classList.toggle('on', all || build >= +n.dataset.b));
  m.querySelectorAll('[data-only]').forEach(n => { const [x, y = x] = n.dataset.only.split('-').map(Number); n.classList.toggle('on', build >= x && build <= y); });
  m.querySelectorAll('[data-cur]').forEach(n => { const k = +n.dataset.cur; n.classList.toggle('cur', build === k); n.classList.toggle('past', build > k); });
  m.querySelectorAll('[data-hl]').forEach(n => n.classList.toggle('hl', n.dataset.hl.split(',').includes(String(build))));
  m.querySelectorAll('[data-vals]').forEach(n => { const v = JSON.parse(n.dataset.vals), t = String(v[Math.min(build, v.length - 1)]); if (n.textContent !== t) { n.textContent = t; if (!reduced.matches) n.animate([{color: 'var(--c)', transform: 'scale(1.15)'}, {}], {duration: 500}); } });
  m.querySelectorAll('[data-fill]').forEach(g => { const v = JSON.parse(g.dataset.fill), k = v[Math.min(build, v.length - 1)]; g.querySelectorAll('i').forEach((d, j) => { d.classList.toggle('on', j < k); d.style.transitionDelay = reduced.matches ? '0s' : ((j % 30) * 12) + 'ms'; }); });
  const p = PAGES[page]; m.querySelector('.sp')?.classList.toggle('at-end', build === p.builds - 1);
 }
 function swap(main, html) {
  const before = new Map(); main.querySelectorAll('[data-key]').forEach(n => before.set(n.dataset.key, n.getBoundingClientRect()));
  main.innerHTML = html; main.scrollTop = 0;
  if (reduced.matches || !before.size) return;
  main.querySelectorAll('[data-key]').forEach(n => {
   const b = before.get(n.dataset.key); if (!b || !b.width) return;
   const a = n.getBoundingClientRect(); if (!a.width) return;
   n.animate([{transformOrigin: '0 0', transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height})`}, {transformOrigin: '0 0', transform: 'none'}], {duration: 820, easing: 'cubic-bezier(.2,.75,.15,1)'});
  });
 }
 function render(main, i, {atEnd = false} = {}) {
  const sameGroup = page >= 0 && PAGES[page].g === PAGES[i].g && main === mainEl && main.querySelector('.sp');
  mainEl = main; const prev = page; page = i; build = atEnd ? PAGES[i].builds - 1 : 0;
  const html = PAGES[i].r(i);
  if (sameGroup && prev !== i) swap(main, html); else { main.innerHTML = html; main.scrollTop = 0; }
  main.querySelector('.sp')?.classList.add(sameGroup ? 'cont' : 'fresh');
  apply();
 }
 function step(k) {
  const p = PAGES[page]; if (!p) return null;
  if (k > 0 && build < p.builds - 1) { build++; apply(); return 'build'; }
  if (k < 0 && build > 0) { build--; apply(); return 'build'; }
  const j = page + k; if (j < 0 || j >= PAGES.length) return null;
  return {page: j, atEnd: k < 0};
 }
 /* left navigation: blocks joined by dotted curves (drawn by links() once the blocks are laid out) */
 function side(sel) {
  let n = 0;
  return `<p class="bg-q">二つの比較から</p>
   <div class="sflow">${GROUPS.map((g, gi) => `<div class="sgroup${PAGES[sel].g === gi ? ' open' : ''}" style="--c:${g.c}">
    <button class="sg-h sblk" data-story="${PAGES.findIndex(p => p.g === gi)}"><i>${g.n}</i><b>${g.t}</b><small>${g.s}</small></button>
    ${PAGES.map((p, k) => p.g === gi ? `<button class="stag sblk${(n++) % 2 ? ' odd' : ''}" data-story="${k}" aria-pressed="${k === sel}"${k < sel && PAGES[k].g === PAGES[sel].g ? ' data-past' : ''}><b>${p.tag}</b><small>${p.en}</small></button>` : '').join('')}</div>`).join('')}
    <svg class="slinks" aria-hidden="true"></svg></div>`;
 }
 function links(root) {
  const f = root?.querySelector('.sflow'), svg = f?.querySelector('.slinks'); if (!svg) return;
  const o = f.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
  let d = '';
  f.querySelectorAll('.sgroup').forEach(g => {
   const bl = [...g.querySelectorAll('.sblk')];
   bl.slice(1).forEach((b, k) => {
    const a = bl[k].getBoundingClientRect(), c = b.getBoundingClientRect();
    const head = k === 0, x1 = a.left - o.left + (head ? 16 : 0), y1 = head ? a.bottom - o.top : a.top - o.top + a.height / 2;
    const x2 = c.left - o.left, y2 = c.top - o.top + c.height / 2, on = b.getAttribute('aria-pressed') === 'true' || b.hasAttribute('data-past'), col = getComputedStyle(g).getPropertyValue('--c');
    const p = head ? `M${x1},${y1} C${x1},${y2} ${x2 - 14},${y2} ${x2 - 4},${y2}` : `M${x1 - 2},${y1} C${x1 - 18},${y1} ${x2 - 18},${y2} ${x2 - 4},${y2}`;
    d += `<path class="${on ? 'on' : ''}" style="--c:${col}" d="${p}"/><circle class="${on ? 'on' : ''}" cx="${x2 - 3}" cy="${y2}" r="2.4" style="--c:${col}"/>`;
   });
  });
  svg.innerHTML = d;
 }
 addEventListener('resize', () => links(document.querySelector('.bg-sub')));

 /* 進化: clicking a case highlights the expectations it shows (A → 02 · 03, B → 01 · 04) */
 document.addEventListener('click', e => {
  const c = e.target.closest?.('.exp2 [data-case]'); if (!c) return;
  const wrap = c.closest('.exp2'), k = c.dataset.case, same = wrap.dataset.on === k;
  wrap.dataset.on = same ? '' : k;
  wrap.querySelectorAll('.xcard').forEach(x => x.classList.toggle('hl', !same && x.dataset.case === k));
  wrap.querySelectorAll('.xcase').forEach(x => { x.classList.toggle('sel', !same && x.dataset.case === k); x.setAttribute('aria-pressed', !same && x.dataset.case === k); });
 });
 /* 何が問題？: hovering a row lights the same row in all three columns */
 document.addEventListener('mouseover', e => {
  const c = e.target.closest?.('.pb [data-r]'), pb = e.target.closest?.('.pb');
  if (!pb) return; const r = c ? c.dataset.r : null;
  pb.querySelectorAll('[data-r]').forEach(n => n.classList.toggle('hot', n.dataset.r === r));
 });
 return {PAGES, render, step, side, links, compareContent, get page() { return page; }};
})();
