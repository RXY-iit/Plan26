/* Evaluation chapter: three axes × three systems.
   EVAL_DATA holds the evaluation plan and qualitative observations. The box-inspection comparison
   uses the shared Background Compare component. */
const EVAL_DATA = {
 /* expected level, 1 Low · 2 Medium · 3 High · 4 Very High — design placeholder, not a result */
 expect: {ctrl: [2, 1, 3], succ: [2, 2, 3], cost: [4, 1, 3]},
 /* Approach Box: the only case with partial results so far */
 approach: {
  conds: [
   {n: 'Codex', s: 'Pure Prompt', result: 'fail'},
   {n: 'Codex + Skill', s: 'Enhanced Prompt', result: 'ok'},
   {n: 'Robot Harness', s: 'Pure Prompt', result: 'ok'}
  ],
  /* relative values (qualitative observation): 0..1, or null = not measured yet */
  metrics: [
   {k: 'Token 消費', v: [null, .85, .35], obs: ['待補充', '較高', '較低']},
   {k: '実行時間', v: [null, .8, .42], obs: ['待補充', '較長', '較短']},
   {k: 'API Calls', v: [null, null, null], obs: ['待補充', '待補充', '待補充']}
  ]
 },
 /* success matrix: task × condition. 'ok' | 'fail' | null (未実施) */
 success: {
  cols: ['Traditional', 'Codex', 'Codex + Skill', 'Robot Harness'],
  rows: [
   ['Approach Box（箱に近づく）', [null, 'fail', 'ok', 'ok']],
   ['机上のペンの確認', [null, null, null, null]],
   ['Home への帰還', [null, null, null, null]],
   ['部屋の巡回と計数', [null, null, null, null]]
  ]
 },
 /* N repeated runs of the same instruction → consistent outcomes (null = not measured) */
 consistency: {n: 10, v: [null, null, null]}
};

const system2Evaluation = (() => {
 const {rise} = S2UI;
 const SYS = [
  {k: 'trad', n: 'Traditional', full: 'Traditional Robot Control System', jp: '従来の Robot System（Nav2 · BT · Mission）', c: '#8b95a7', d: '#a9b4c8'},
  {k: 'gen', n: 'General Harness', full: 'General-purpose Agent Harness', jp: '汎用 Agent Harness（Codex など）', c: '#d68a3c', d: '#efa866'},
  {k: 'rob', n: 'Robot Harness', full: 'Robot-specific Harness', jp: '本研究の Robot Agent Harness', c: '#4f7fd9', d: '#86a9ff'}
 ];
 const LV = ['', 'Low', 'Medium', 'High', 'Very High'];
 const AX = [
  {k: 'ctrl', n: 'Controllability', jp: '制御可能性', c: '#7c6fe0', d: '#b6a2ff', q: '同じ指示に、同じ目標と完了条件で応えられるか',
   items: [['目標の一貫性', '自分で目標や完了条件を作り替えないか'], ['ツール呼び出しの安定性', '不正なパラメータ・想定外の呼び出しの割合'], ['結果の予測可能性', '同一指示を繰り返したときの結果のばらつき'], ['確定的な計算', '計数・計時・数値計算の正確さ']],
   cases: ['Home への帰還', 'Status Call の計数']},
  {k: 'succ', n: 'Success Rate', jp: 'タスク成功率', c: '#2f9a80', d: '#8be0ce', q: '身体と感知の能力を理解し、タスクを正しく完了できるか',
   items: [['タスク完了率', '成功した試行 / 全試行'], ['誤った完了判断', '未完了なのに完了・不在と判断した割合'], ['身体能力の理解', '能力の前提と限界に合った手段の選択'], ['感知能力の柔軟な利用', '観察できないときに別の手段へ切り替えるか']],
   cases: ['Approach Box', '机上のペンの確認']},
  {k: 'cost', n: 'Cost & Efficiency', jp: 'コストと実行効率', c: '#d68a3c', d: '#e4c88e', q: '同じ結果を、より少ない呼び出し・Token・時間で得られるか',
   items: [['Token 消費', '入力 · キャッシュ · 出力の内訳'], ['API Call 回数', '1 タスクあたりのモデル要求'], ['実行時間', 'タスク開始から報告まで'], ['委託の効率', 'モデルを呼ばずに System 1 が実行した動作の割合']],
   cases: ['Approach Box', '部屋の巡回']}
 ];
 const NAV = [{n: 'Overview', jp: '全体像', c: '#9ebdff'}, ...AX.map((a, i) => ({...a, jp: ['制御可能性', '成功率', 'コスト・効率'][i]}))];

 /* ---------- small chart helpers ---------- */
 const lvBar = (lv, c, max = 4) => `<span class="lvb"><i style="width:${lv / max * 100}%;background:${c}"></i></span><em>${LV[lv]}</em>`;
 const ph = '<span class="phd" title="実験後に置き換え">待補充</span>';
 const mark = r => r === 'ok' ? '<b class="ok">✓ 成功</b>' : r === 'fail' ? '<b class="ng">✗ 失敗</b>' : '<span class="na">— 未実施</span>';
 const badge = t => `<span class="badge">${t}</span>`;

 function sideNav(cur) {
  const mini = a => `<span class="mini3">${SYS.map((s, j) => `<i style="height:${EVAL_DATA.expect[a.k][j] / 4 * 100}%;background:${s.c}"></i>`).join('')}</span>`;
  return `<nav class="ev-nav" aria-label="Evaluation">${NAV.map((a, i) => `<button class="ev-tab" data-ev="${i}" aria-selected="${cur === i}" style="--c:${a.c}"><i>0${i}</i><span><b>${a.jp}</b><small>${a.n}</small></span>${i ? mini(a) : ''}</button>`).join('')}</nav>
   <div class="ev-sys"><small>比較する 3 つのシステム</small>${SYS.map(s => `<div style="--s:${s.c}"><i></i><span><b>${s.full}</b><em>${s.jp}</em></span></div>`).join('')}
    <p>他の Robot Harness との直接比較は行わない — 標準となる構成がまだ定まっていないため。検証するのは <b>Harness を導入する価値</b> と <b>Robot 専用に設計する価値</b>。</p></div>
   <p class="ev-ph"><span class="phd">待補充</span> 未計測　<span class="hatch"></span> 定性的な観察　バーの長さは想定・相対値</p>`;
 }

 /* ---------- 00 Overview: 3D scene (drawn by system2-app.js) + left panel ---------- */
 function overview3d(hl) {
  const axes = AX.map((a, i) => `<button class="e3-ax${hl === i ? ' on' : ''}" data-ev="${i + 1}" data-ev-hl="${i}" style="--c:${a.d}">
    <span class="h"><i>0${i + 1}</i><b>${a.n}</b><small>${a.jp}</small><em>詳細 →</em></span>
    <span class="q">${a.q}</span>
    <span class="bars">${SYS.map((s, j) => { const lv = EVAL_DATA.expect[a.k][j]; return `<span><i style="--s:${s.d};width:${lv / 4 * 100}%"></i><em style="color:${s.d}">${LV[lv]}</em></span>`; }).join('')}</span>
    <span class="cs">${a.cases.map(c => `<span>${c}</span>`).join('')}</span></button>`).join('');
  return `<div class="cx-kicker"><b>04</b> EVALUATION · OVERVIEW</div>
   <h2 class="e3-h">価値を、<span>比較できる形に。</span></h2>
   <p class="e3-lede">同じタスクを 3 つのシステムで実行し、3 つの軸で比べる。右の 3D では、各軸の柱に想定される水準を重ねて示す。軸を選ぶと比較結果と実験事例へ。</p>
   <div class="e3-axes">${axes}</div>
   <div class="e3-sys">${SYS.map(s => `<span style="--s:${s.d}"><i></i><b>${s.full}</b><em>${s.jp}</em></span>`).join('')}</div>
   <div class="e3-cond"><div><small>比較の目的</small><span><b>vs Traditional</b> Harness を導入する価値</span><span><b>vs General Harness</b> Robot 専用に設計する価値</span></div>
    <div><small>汎用 Harness との条件</small><span><b>A</b> Pure Prompt</span><span><b>B</b> Enhanced Prompt / Agent Skill</span></div></div>
   <p class="e3-ph">バーは想定・実験前の占位（1 Low – 4 Very High）。他の Robot Harness とは直接比較しない ── 標準となる構成がまだないため。</p>`;
 }

 /* ---------- shared axis header ---------- */
 function axisHead(a, idx) {
  const exp = SYS.map((s, j) => `<div class="eb"><span style="color:${s.c}">${s.n}</span>${lvBar(EVAL_DATA.expect[a.k][j], s.c)}</div>`).join('');
  return `<div class="dt-h"><small>0${idx} · ${a.n.toUpperCase()} · ${a.jp}</small><h3>${a.q}</h3></div>
   <div class="dt-g ev-top"><section class="pane"><h4>測る項目</h4><div class="metrics">${a.items.map(([k, d], i) => `<div><i>${i + 1}</i><b>${k}</b><span>${d}</span></div>`).join('')}</div></section>
   <section class="pane"><h4>想定される比較 ${badge('占位')}</h4><div class="ebars">${exp}</div></section></div>`;
 }

 /* ---------- 01 Controllability ---------- */
 function ctrl() {
  const a = AX[0], cons = SYS.map((s, j) => {
   const v = EVAL_DATA.consistency.v[j];
   const dots = [...Array(EVAL_DATA.consistency.n)].map((_, k) => v === null ? '<i class="e"></i>' : `<i class="${k < Math.round(v * EVAL_DATA.consistency.n) ? 'f' : 'x'}" style="--s:${s.c}"></i>`).join('');
   return `<div class="dots"><span style="color:${s.c}">${s.n}</span><span class="d">${dots}</span>${v === null ? ph : `<b>${Math.round(v * 100)}%</b>`}</div>`;
  }).join('');
  return `<article class="dt ev" style="--c:${a.c}">${axisHead(a, 1)}
   <div class="dt-g ev-g2">
    <section class="pane case"><h4>Case 03 · Home への帰還 <em>任務目標と下位の検収基準の一致</em></h4>
     <div class="cv">${homeSVG()}<div class="cvt">
      <div class="bad-l"><b>汎用 Agent</b><span>目標座標と到着範囲を自分で決める。範囲が Navigation の検収より広いと、下位の Navigation が未完了でも「完了」と判断して止まる。</span></div>
      <div class="good-l"><b>Robot Harness</b><span>登録目標の ID を渡し、Navigation の結果と新しい位置での誤差という統一した検収基準で判定する。Agent は完了条件を作り替えない。</span></div></div></div>
     <p class="note">Home の近くには着いた。しかし User が求めた「Navigation の完了」を基準にすると成功ではない。毎回分析し直すため、同じ指示でも結果が揃わない。</p></section>
    <section class="pane case"><h4>Case 04 · 確定的な計算と Hallucination <em>Status Call の回数を数える</em></h4>
     <div class="cnt"><div class="ng"><small>LLM が履歴を読んで数えた</small><b>14</b><span>回 ✗</span></div><div class="ok"><small>記録の実数</small><b>15</b><span>回 ✓</span></div></div>
     <p class="note">計数・計時・数値計算のように答えが一つに決まるものは、Context の理解に頼らず、プログラムのツールで確定値を得る。</p>
     <div class="split"><div><small>LLM に任せる</small><span>状況の解釈</span><span>原因の推論</span><span>Plan の作成</span><span>曖昧な指示の解釈</span></div><div><small>確定的なプログラムに任せる</small><span>計数・計時・数値計算</span><span>検収条件と証拠の照合</span><span>動作の上限と安全停止</span><span>到着判定（Navigation の結果）</span></div></div></section>
   </div>
   <section class="pane"><h4>同一指示の繰り返しでの一致 <em>${EVAL_DATA.consistency.n} 回実行し、目標と完了条件が揃った回数（テンプレート）</em></h4><div class="cons">${cons}</div></section>
  </article>`;
 }
 function homeSVG() {
  return `<svg class="home-svg" viewBox="0 0 220 176" aria-label="到着範囲の不一致">
   <circle cx="110" cy="74" r="58" class="agent-r"/><circle cx="110" cy="74" r="20" class="nav-r"/>
   <circle cx="110" cy="74" r="3.5" class="goal"/><text x="110" y="68" class="t">Home</text>
   <path d="M12,150 C50,140 112,138 142,113" class="trail"/>
   <g transform="translate(146,110)"><rect x="-8" y="-7" width="16" height="14" rx="3" class="bot"/></g><text x="158" y="122" class="t ng" text-anchor="start">ここで停止</text>
   <g class="lg"><rect x="8" y="160" width="10" height="8" rx="2" class="la"/><text x="22" y="167" class="t a">Agent が決めた範囲</text><rect x="118" y="160" width="10" height="8" rx="2" class="ln"/><text x="132" y="167" class="t n">Navigation の検収</text></g>
  </svg>`;
 }

 /* ---------- 02 Success Rate ---------- */
 function succ() {
  const a = AX[1], sm = EVAL_DATA.success;
  const ab = EVAL_DATA.approach.conds.map((c, j) => `<div class="abc ${c.result}" style="--s:${[SYS[1].c, SYS[1].c, SYS[2].c][j]}"><small>${c.s}</small><b>${c.n}</b>${mark(c.result)}</div>`).join('');
  const grid = `<table class="smx"><thead><tr><th>タスク</th>${sm.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${sm.rows.map(([t, r]) => `<tr><th>${t}</th>${r.map(v => `<td class="${v || 'nil'}">${v === 'ok' ? '✓' : v === 'fail' ? '✗' : '待補充'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return `<article class="dt ev" style="--c:${a.c}">${axisHead(a, 2)}
   <div class="dt-g ev-g2">
    <section class="pane case"><h4>Case 02 · 机上のペンを確認する <em>身体の理解と感知能力の使い分け</em></h4>
     ${penSVG()}
     <div class="cvt row"><div class="bad-l"><b>身体の理解が不足</b><span>机の前で、ナビゲーション用の RealSense をそのまま使う。取り付け位置が机面より低く、机上が見えない。見つからないので「ない」と判断して終える。</span></div>
     <div class="good-l"><b>身体の理解がある</b><span>カメラごとの取り付け位置・視野・限界を知り、今のカメラでは机上が見えない理由を判断する。位置の高い Arm Camera で補って観察する。</span></div></div></section>
    <section class="pane case"><h4>Approach Box · 箱に近づく <em>現時点で一部の結果がある事例</em></h4>
     <div class="abr">${ab}</div>
     <p class="note">知識（Skill）を補えば汎用 Agent も成功する。では差はどこに出るか ── 同じ成功に至るまでの Token・時間・呼び出し回数。<button class="lnk" data-ev="3">Cost &amp; Efficiency で比較 →</button></p>
     <h4>タスク × 条件 の成功 ${badge('テンプレート')}</h4>${grid}</section>
   </div>
  </article>`;
 }
 function penSVG() {
  return `<svg class="pen-svg" viewBox="0 0 440 150" aria-label="カメラの取り付け位置と視野">
   <line x1="10" y1="140" x2="430" y2="140" class="gnd"/>
   <rect x="30" y="104" width="110" height="24" rx="6" class="base"/><circle cx="52" cy="134" r="8" class="wh"/><circle cx="118" cy="134" r="8" class="wh"/>
   <path d="M68,104 V48 L98,22 L170,30" class="arm"/>
   <path d="M88,84 L250,56 L250,116 Z" class="fov rs"/><rect x="78" y="79" width="18" height="10" rx="2" class="cam rs"/>
   <path d="M178,30 L320,60 L380,66 Z" class="fov ac"/><rect x="166" y="25" width="18" height="10" rx="2" class="cam ac"/>
   <rect x="240" y="64" width="170" height="8" rx="2" class="table"/><rect x="250" y="72" width="7" height="68" class="leg"/><rect x="394" y="72" width="7" height="68" class="leg"/>
   <rect x="318" y="58" width="34" height="5" rx="2" class="pen"/><text x="335" y="52" class="t">Pen</text>
   <text x="160" y="14" class="t ac">Arm Camera ✓</text><text x="150" y="104" class="t rs">RealSense（低い位置）✗</text>
  </svg>`;
 }

 /* ---------- 03 Cost & Efficiency ---------- */
 function cost() {
  return `<article class="dt ev cost-view" style="--c:${C.gold}">
   <div class="dt-h"><small>03 · COST &amp; EFFICIENCY · ${AX[2].jp}</small>
    <h3>箱の観察タスク · Codex と Robot Harness</h3>
    <p>同じ機体・同じ指示で、2 つの実行過程と成功までのコストを比べる。</p>
   </div>
   ${system2Story.compareContent('evaluation-compare')}
   <details class="pane cost-fold"><summary>評価設計・関連ケース</summary>${costEvaluationPlan()}</details>
  </article>`;
 }

 function costEvaluationPlan() {
  const a = AX[2], ap = EVAL_DATA.approach, cols = [SYS[1].c, '#b9772f', SYS[2].c];
  const chart = `<div class="gbar">${ap.metrics.map(m => `<div class="gg"><div class="gb">${m.v.map((v, j) => v === null
   ? `<div class="bar nil" style="--s:${cols[j]}"><span>?</span></div>`
   : `<div class="bar q" style="--s:${cols[j]};height:${v * 100}%"><span>${m.obs[j]}</span></div>`).join('')}</div><b>${m.k}</b></div>`).join('')}</div>
   <div class="gleg">${ap.conds.map((c, j) => `<span style="--s:${cols[j]}"><i></i>${c.n}<em>${c.s}</em></span>`).join('')}</div>`;
  const tbl = `<table class="abt"><thead><tr><th></th>${ap.conds.map(c => `<th>${c.n}</th>`).join('')}</tr></thead><tbody><tr><th>タスク入力</th>${ap.conds.map(c => `<td>${c.s}</td>`).join('')}</tr><tr><th>結果</th>${ap.conds.map(c => `<td>${mark(c.result)}</td>`).join('')}</tr>${ap.metrics.map(m => `<tr><th>${m.k}</th>${m.obs.map(o => `<td>${o === '待補充' ? ph : o}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const gen = ['移動', '観察', '移動', '観察', '分析'].map(x => `<div><span class="api">API Call</span><i></i><span class="act">${x}</span></div>`).join('');
  const rob = ['移動', '撮影', '移動', '撮影', '移動', '撮影'].map(x => `<span>${x}</span>`).join('');
  return `<div class="dt ev" style="--c:${a.c}">${axisHead(a, 3)}
   <div class="dt-g ev-g2">
    <section class="pane case"><h4>Approach Box · Prompt / Skill 条件別の比較 ${badge('定性 · 相対値')}</h4>${chart}${tbl}
     <p class="note">Robot 専用 Harness の価値は Skill を渡すことだけではない。Context・Tool Use・Memory・実行の仕組みの設計で、同じタスクをより効率よく終える。</p></section>
    <section class="pane case"><h4>Case 01 · 長いタスクの委託 <em>部屋を巡回し、フォークリフトの台数と人の有無を確かめる</em></h4>
     <div class="pat"><small style="color:${SYS[1].c}">General-purpose Agent — 1 手ごとにモデルへ要求して判断</small><div class="pg">${gen}</div>
     <small style="color:${SYS[2].c}">Robot-specific Harness — Plan して委託、まとめて Review</small>
     <div class="pr"><span class="pl">Plan</span><div class="s1"><em>System 1 が独立して実行 — 間のモデル要求なし</em><div>${rob}</div></div><span class="pl">Review</span></div></div>
     <div class="why2c"><div><i>1</i><b>委託と制御権の引き渡し</b><span>身体能力と System 1 の仕組みを理解し、独立して実行できる部分をまとめて委託する。実行中は Token を消費しない。</span></div>
     <div><i>2</i><b>Context の編成</b><span>固定の前置部で Prompt Cache が効き、画像は必要なときだけ、状態は末尾に集約する。入力・出力 Token が減り、応答も速い。</span></div></div>
     <button class="lnk" data-go-step="1:2">Execution Example で流れを見る →</button></section>
   </div>
  </div>`;
 }

 const VIEWS = [null, ctrl, succ, cost];
 function mount(root, choose, onHL) {
  root.innerHTML = `<div class="cx cx-ev"><div class="ev3d"></div><div class="bgx evx"><aside class="bg-side"><div class="cx-kicker"><b>04</b> EVALUATION</div><div class="ev-side"></div></aside><div class="bg-main paper ev-main"></div></div></div>`;
  const cx = root.querySelector('.cx'), p3 = root.querySelector('.ev3d'), side = root.querySelector('.ev-side'), main = root.querySelector('.ev-main'); let cur = -1, hl = null;
  root.addEventListener('click', e => { const b = e.target.closest('[data-ev]'); if (b) choose(+b.dataset.ev); });
  const setHL = i => { if (i === hl) return; hl = i; p3.querySelectorAll('.e3-ax').forEach((b, k) => b.classList.toggle('on', k === i)); onHL && onHL(i); };
  p3.addEventListener('mouseover', e => { const b = e.target.closest('[data-ev-hl]'); setHL(b ? +b.dataset.evHl : null); });
  p3.addEventListener('mouseleave', () => setHL(null));
  p3.addEventListener('focusin', e => { const b = e.target.closest('[data-ev-hl]'); if (b) setHL(+b.dataset.evHl); });
  return {
   show(i) {
    if (i === cur) return; cur = i;
    cx.classList.toggle('is-3d', i === 0);
    if (i === 0) { hl = null; p3.innerHTML = overview3d(null); p3.scrollTop = 0; rise(p3); return; }
    side.innerHTML = sideNav(i);
    const tabs = side.querySelector('.ev-nav');
    const activeTab = tabs.querySelector('[aria-selected="true"]');
    if (tabs.scrollWidth>tabs.clientWidth) {
     tabs.scrollLeft += Math.max(0,activeTab.getBoundingClientRect().right-tabs.getBoundingClientRect().right);
    }
    main.innerHTML = VIEWS[i](); main.scrollTop = 0; rise(main);
   },
   highlight(i) { if (cur === 0) { hl = i; p3.querySelectorAll('.e3-ax').forEach((b, k) => b.classList.toggle('on', k === i)); } }
  };
 }
 return {mount, AX, SYS, LV};
})();
