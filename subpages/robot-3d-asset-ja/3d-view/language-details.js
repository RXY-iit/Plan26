/* Language cases: supplied Symposium1125 work and explicitly marked extensions. */
'use strict';
(()=>{
const LANGUAGE_CASES=[
 {status:'既存 Simulator ＋ 固定ルール追加',kind:'implemented',cap:'既知の形式と動作を一対一に対応付ける。入力に規則が一致した場合だけ、引数を取り出して構造化指令を返す。',boundary:'未登録の言い換えは不一致として次の解析層へ渡す。数値の抽出と、実機の可動範囲・実行条件の検証は別の処理。',flow:['Input','Pattern Match','Parameter Extraction','Typed Command','Execution Check'],tech:['Deterministic Logic','Keyword Matching','Pattern Matching','Regular Expression','Rule-based Parsing','Parameter Extraction'],source:'Symposium1125 / 01-deterministic-parser の正規表現、照合・変換処理、5段階の画面を再利用。Atlas 版は英語の固定ルール3種を追加し、元の日本語ルールも保持。ここで動くのは指令パーサーです。',cases:[
  ['Go forward 1 meter','go_forward(1.0)','方向 forward と距離 1.0 m を抽出。'],
  ['Turn left 90 degrees','rotate_relative(90°)','左を正の yaw_deg に変換。'],
  ['Turn right 90 degrees','rotate_relative(-90°)','右を負の yaw_deg に変換。'],
  ['Stop','stop()','固定語を停止指令に対応付ける。'],
  ['Go backward 0.5 meters','go_backward(0.5)','方向 backward と距離 0.5 m を抽出。']
 ]},
 {status:'既存アニメーション・説明用ケース',kind:'implemented',cap:'固定書式を超え、異なる表現から同じ意図・対象・引数を取り出す。Embedding と JEV は、同じ能力を支える異なる技術経路として比較する。',boundary:'「少し」「左へ」だけでは距離・角度は確定しない。既定値を使うならその規則を明示し、必要ならユーザーへ確認する。Embedding の意図照合だけで引数抽出まで完了するわけではない。',flow:['Natural Language','Intent / Semantic Match','Extract Parameters','Resolve Ambiguity','Structured Command'],tech:['Semantic Understanding','Intent Classification','Embedding','Semantic Similarity','Semantic Matching','Parameter Extraction','Decision Model','Intent Routing','LLM Fallback'],source:'Symposium1125 発表資料の意味ベクトル図、段階アニメーション、JEV Command Parse の3ケースを抽出して再利用。Embedding Simulator は説明用の候補スコアと閾値による分岐を表示。ここでの入力例は期待する解釈で、全例の実機検証を意味しません。',cases:[
  ['Move a little forward.','forward · distance = default / ask','「少し」の量を規則で解決、または確認する。'],
  ['Could you turn to the left?','rotate_left · angle = default / ask','丁寧な依頼から回転意図を取り出す。'],
  ['Move approximately 0.79 meters ahead.','go_forward · distance = 0.79 m','方向と距離を抽出し、許容範囲を確認する。'],
  ['Please move one meter forward.','go_forward · distance = 1.0 m','語順・丁寧表現を含む入力を解釈する。'],
  ['前に少し進んでください。','前進の意図 · 距離は要解決','日本語の言い換えを理解し、曖昧な量を確定する。']
 ]},
 {status:'Mission Agent · ケース枠組み',kind:'framework',cap:'意図の理解に加え、対象の種類・観測条件・登録スキルの対応範囲から、呼び出す Robot Skill を選ぶ。',boundary:'対象が同じ動詞で指示されても、必要な認識器は同じとは限らない。Skill Registry に未登録、または前提条件を満たさない場合は確認・代替検討へ。',flow:['User Intent','Target Type / Context','Skill Registry','Check Preconditions','Select Skill'],tech:['Intent Understanding','Skill Selection','Skill Registry','Tool Selection','Semantic Routing','Context-aware Decision','Affordance Understanding'],source:'Mission Agent と発表資料の Robot Skill 接続の考え方に基づくケース枠組み。以下は選択関係の説明であり、すべてのスキルが搭載・検証済みという意味ではありません。',cases:[
  ['Go to the charging station.','Navigate','充電地点が登録され、移動経路を計画できるか確認。',['Identify Place','Resolve charging_station','Check Navigation','Navigate']],
  ['Find the red box.','Search Object','物体カテゴリと色属性を照合。',['Object + Color','Object Detector','Attribute Check','Search Object']],
  ['Find the number 06.','Search Marker / Text Recognition','数字・標識の読み取りへ。物体検索だけでは不足。',['Number / Marker','OCR / Marker Reader','Match 06','Search Marker']],
  ['Check what is on the table.','Observe / Inspect','対象領域を観測し、物体・状態を報告。',['Locate Table','Observe Region','Inspect','Report']],
  ['Pick up the bottle.','Grasp','把持可能性、姿勢、対応アーム・スキルを確認。',['Locate Bottle','Affordance Check','Check Grasp Skill','Grasp']],
  ['Look behind the robot.','Viewpoint Adjustment / Observe','後方を観測できるカメラ姿勢・旋回の可否を確認。',['Identify Behind','Choose Viewpoint','Check Motion','Observe']]
 ]},
 {status:'Mission Agent · ケース枠組み',kind:'framework',cap:'複数の要求から技能を選び、順序・依存関係・条件分岐を持つタスクとして構成する。L2 の一つの技能選択から、実行全体の組合せへ広げる。',boundary:'以下は静的な技能構成例。実行可能性、前提条件、失敗時の分岐は別途検証する。未知の課題を自動構成できる実証としては扱わない。',flow:['User Instruction','Task Understanding','Skill Selection','Composition','Execution Order'],tech:['Task Decomposition','Skill Composition','Sequential Planning','Conditional Execution','Task Planning','Behavior Tree','Agent-based Planning','Mission Agent'],source:'発表資料の Command Parse → TaskGraph → Plan Review と Mission Agent の設計を接続する説明。順序巡回・搬送・条件付き入室は、追加するケース枠組みです。',cases:[
  ['Visit the numbered stations in ascending order, then return to the starting point.','番号順に巡回 → 出発点へ復帰','出発点を記憶し、番号を読み取って順序を確定。',['Identify Stations','Sort by Number','Navigate Sequentially','Return Home']],
  ['Find the red box and bring it to the designated table.','赤い箱を探索 → 指定テーブルへ搬送','搬送先、把持可能性、積載条件を確認。',['Search','Identify','Navigate','Approach','Grasp','Navigate','Place']],
  ['Check whether the door is open. If it is open, enter the room.','open → Enter / closed・unknown → Stop & Report','開いていることを確認できた場合だけ入室する。',['Navigate','Observe','Check Condition','Open? → Enter','Closed / Unknown → Stop & Report']]
 ]},
 {status:'概念例 · 今後の能力拡張',kind:'concept',cap:'初期の計画だけでなく、実行中の観測・制約・結果を読み取り、優先順位や進路、探索先を更新する。',boundary:'実機で検証済みの機能ではない。制約を満たす代替がない場合は停止・報告し、必要な条件を確認する。',flow:['Goal + Constraints','Initial Plan','Execute / Monitor','Compare with Goal','Replan'],tech:['Contextual Reasoning','Constraint Understanding','Dynamic Task Planning','Adaptive Decision Making','Execution Monitoring','Replanning','LLM-based Reasoning'],source:'ユーザー提供の能力拡張案。既存の解析・計画・監督の枠組みを出発点とした概念例で、実装・評価は今後の検討対象です。',loop:'観測・実行結果 → 制約と進捗の再評価 → 計画更新 → 実行・監視',cases:[
  ['Move the fragile objects to a safe location before transporting the other objects.','壊れやすい物を優先 → 残りを搬送','属性の確信度、安全な置き場所、搬送順序を確認。',['Identify Fragile Objects','Assess Risk','Prioritize','Transport','Monitor / Replan']],
  ['Deliver the object to the destination, but avoid areas where people are working.','作業中の領域を避けて配送','人の作業領域が変わったら経路を再評価する。',['Locate Working Areas','Set Avoidance Constraint','Plan Route','Monitor People','Replan / Stop']],
  ['Find the target object and bring it here.','探索失敗 → 別候補へ再計画','探索済み領域を記録し、残る候補を評価する。',['Search Candidate A','Not Found','Update Search Memory','Select Candidate B','Search / Transport']]
 ]},
 {status:'概念例 · 今後の能力拡張',kind:'concept',cap:'情報不足を明示し、視点変更・ツール・人への確認を選んで新情報を獲得する。抽象的な目標を具体化しながら、判断と行動の循環を続ける。',boundary:'推測を観測済みの事実として扱わない。許可・安全条件・停止基準を確かめ、目標や必要情報が確定しない場合は人へ確認する。',flow:['Goal / Information Gap','Choose Observation or Tool','Interact / Observe','Update Evidence','Reassess / Plan'],tech:['Open-ended Reasoning','Active Perception','Autonomous Exploration','Information Gathering','Tool Use','Embodied Reasoning','World Model','Agentic Planning','Human-Agent Interaction'],source:'ユーザー提供の開放的な推論・探索の概念例。Wrist Camera や移動技能の利用は、対応ハードウェア・スキル・観測条件が揃う場合の構想です。',loop:'Information → Reasoning → Action → Environment → New Information ↺',cases:[
  ['Find the red cup somewhere in this room.','視点を変えて新しい観測 → 目標を確認','遮蔽か探索漏れかを判断し、Wrist Camera や移動を選択。',['Identify Missing View','Choose Viewpoint / Wrist Camera','Observe','Update Evidence','Locate Cup / Continue']],
  ['Find a way to reach the destination.','通れない理由を調べる → 実現方法を選択','通行条件を観測し、使える技能と安全な代替を比較。',['Inspect Blockage','Gather Spatial Information','Check Available Skills','Evaluate Alternatives','Plan / Ask Human']],
  ['Prepare this workspace for the next operation.','次の作業を確認 → 準備タスクへ具体化','作業内容・完了条件・操作許可が不明なら、計画の前に確認する。',['Clarify Goal with User','Observe Workspace','Identify Gaps','Select Tools / Skills','Plan and Verify']]
 ]}
];
let host=document,embedded=false,hooks={},activeTab='overview';
const q=s=>host.querySelector(s),escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let level=0,selectedCase=0,demo='vectors';
const demoPaths={deterministic:'language-demos/deterministic.html',vectors:'language-demos/presentation.html#embedding',embedding:'language-demos/embedding.html',jev:'language-demos/presentation.html#jev'};
const demoNames={deterministic:'Deterministic Simulator',vectors:'Embedding Animation',embedding:'Embedding Simulator',jev:'JEV / Intent Routing'};
function flowHTML(items){return `<ol class="flow">${items.map(s=>`<li class="${s.includes('?')||s.includes('Unknown')?'flow-branch':''}"><span>${escapeHTML(s)}</span></li>`).join('')}</ol>`}
function showDemo(){
 const d=LANGUAGE_CASES[level],c=d.cases[selectedCase];
 if(level<2){const key=level===0?'deterministic':demo;q('#demonstration').innerHTML=`${level===1?`<div class="demo-tabs" aria-label="技術ケース">${['vectors','embedding','jev'].map(k=>`<button data-demo="${k}" aria-pressed="${demo===k}">${demoNames[k]}</button>`).join('')}</div>`:''}<div class="demo-toolbar"><span>Symposium1125 · 既存素材を再利用</span>${embedded?'':`<a href="${demoPaths[key]}" target="_blank" rel="noopener">大きく開く ↗</a>`}</div><iframe src="${demoPaths[key]}" title="${demoNames[key]}" sandbox="allow-scripts allow-same-origin"></iframe><p class="demo-note">${level===0?(embedded?'「能力・入力例」と同じコマンドを':'左の入力例と同じコマンドを')+' Simulator 内の例から選ぶか、自由入力してください。「次へ」で規則照合 → 引数抽出 → 変換 → 出力を確認できます。':'Embedding Animation は意味空間と解析の流れ、Simulator は候補スコアと閾値、JEV は入力・判断の目的・型付きの質問・出力を示します。各技術の別ケースとして比較できます。'}</p>`;q('#demonstration').querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>{demo=b.dataset.demo;showDemo();q(`[data-demo="${demo}"]`).focus()});return;}
 q('#demonstration').innerHTML=`<span class="section-label">CASE ${String(selectedCase+1).padStart(2,'0')} / ${d.kind==='concept'?'CONCEPT':'FRAMEWORK'}</span><p class="case-input">“${escapeHTML(c[0])}”</p><h4>入力から行動まで</h4>${flowHTML(c[3])}${d.loop?`<p class="loop-note">↺ ${d.loop}</p>`:''}<div class="case-result"><small>EXPECTED OUTPUT / 想定する結果</small><p>${escapeHTML(c[1])}</p></div><p class="case-boundary">${escapeHTML(c[2])}</p>${level===2?'<div class="compare"><div><b>Search for a car.</b><p>物体カテゴリ car を認識</p><code>Object Detector → Search Object</code></div><div><b>Search for the number 06.</b><p>数字や標識の意味を読む</p><code>OCR / Marker Reader → Search Marker</code></div></div><p class="demo-note">同じ Search でも、対象の型が必要な認識スキルを変える。</p>':''}<p class="demo-note">${level<4?'選択したケースの静的な処理関係を表示。実行 Simulator ではありません。':'将来の能力を検討する概念図。実機での検証結果ではありません。'}</p>`;
}
function render(){
 const d=LANGUAGE_CASES[level],l=AX[0].levels[level];
 if(!embedded)document.title=`L${level} ${l[1]} · Robot Capability Atlas`;
 q('#levels').innerHTML=AX[0].levels.map((v,i)=>embedded?`<button data-language-level="${i}" aria-pressed="${i===level}" aria-label="L${i} ${v[0]}"><b>L${i}</b><small>${v[0]}</small></button>`:`<a href="#L${i}" ${i===level?'aria-current="page"':''}><b>L${i}</b><small>${v[1]}<br>${v[0]}</small></a>`).join('');
 q('#level-content').innerHTML=`<div class="level-heading"><div><span class="eyebrow">LANGUAGE UNDERSTANDING</span><h2><span>L${level}</span>${l[0]}</h2><p>${l[1]}</p></div><span class="status ${d.kind}">${d.status}</span></div><div class="detail-grid"><div class="info-column"><section class="info-card"><span class="section-label">01 / CAPABILITY</span><h3>${l[2]}</h3><p>${d.cap}</p><p class="evidence">${d.boundary}</p></section><section class="info-card"><span class="section-label">02 / EXAMPLES</span><h3>${level<2?'代表的な入力と解釈':'ケースを選んで処理を見る'}</h3><div class="examples-list">${d.cases.map((c,i)=>level<2?`<div class="example"><strong>${escapeHTML(c[0])}</strong><code>${escapeHTML(c[1])}</code><small>${escapeHTML(c[2])}</small></div>`:`<button class="example" data-case="${i}" aria-pressed="${i===selectedCase}"><strong>${escapeHTML(c[0])}</strong><code>${escapeHTML(c[1])}</code></button>`).join('')}</div></section><section class="info-card"><span class="section-label">03 / PROCESSING FLOW</span><h3>入力 → 判断 → 行動</h3>${flowHTML(d.flow)}${d.loop?`<p class="loop-note">↺ ${d.loop}</p>`:''}</section><section class="info-card"><span class="section-label">04 / TECHNOLOGY</span><h3>この能力を支える技術</h3><div class="tech-tags">${d.tech.map(t=>`<span>${t}</span>`).join('')}</div>${embedded?`<button class="tech-link" data-language-technology>Technology View · L${level} の対応を重ねる</button>`:`<a class="tech-link" href="robot_capability_atlas_immersive.html?language=${level}&view=technology#s2">Technology View · 言語理解 L${level} の対応を見る ↗</a>`}<p class="demo-note">一つの技術は複数の層を支えます。JEV の入力解析は L1、技能への接続・構成は L2 / L3 と関連します。</p></section></div><div class="demo-column"><section class="demo-card"><span class="section-label">05 / INTERACTIVE DEMONSTRATION</span><h3>${level===0?'固定ルールを、その場で試す':level===1?'意味を理解する、二つの技術経路':'具体的な指示から、処理をたどる'}</h3><div id="demonstration"></div></section><section class="info-card"><span class="section-label">SOURCE & WORK STATUS</span><h3>資料と実装の位置づけ</h3><p>${d.source}</p>${embedded?'':'<a class="tech-link" href="language-demos/sources.json" target="_blank" rel="noopener">出典・再利用したコード・変更内容 ↗</a>'}</section></div></div>`;
 q('#level-content').querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{selectedCase=+b.dataset.case;q('#level-content').querySelectorAll('[data-case]').forEach(e=>e.setAttribute('aria-pressed',String(e===b)));showDemo();if(embedded)setTab('demo')});showDemo();
 if(embedded)bindEmbedded();
}
function readHash(){const m=/^#L([0-5])$/i.exec(location.hash);level=m?+m[1]:0;selectedCase=0;demo='vectors';render()}
function scrollDemoIntoPanel(){
 const card=q('.demo-card'),panel=host.closest('.detail');
 if(!card||!panel||activeTab!=='demo')return;
 const inset=panel.querySelector('.detail-top').offsetHeight+q('.language-sections').offsetHeight+10;
 panel.scrollTop+=card.getBoundingClientRect().top-panel.getBoundingClientRect().top-inset;
}
function setTab(tab){
 activeTab=tab;host.dataset.languageTab=tab;
 host.querySelectorAll('[data-language-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.languageTab===tab)));
 if(embedded){host.closest('.detail').scrollTop=0;if(tab==='demo')scrollDemoIntoPanel();hooks.onTab?.(tab)}
}
function bindEmbedded(){
 const fields=['capability','examples','flow','technology'];
 host.querySelectorAll('.info-column>.info-card').forEach((card,i)=>card.dataset.languageField=fields[i]);
 q('.demo-column>.info-card').dataset.languageField='source';
 host.querySelectorAll('[data-language-level]').forEach(b=>b.onclick=()=>{hooks.onLevel(+b.dataset.languageLevel);host.querySelector(`[data-language-level="${level}"]`)?.focus()});
 host.querySelectorAll('[data-language-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.languageTab));
 q('[data-language-technology]')?.addEventListener('click',()=>hooks.onTechnology());
 host.dataset.languageTab=activeTab;
 if(activeTab==='demo')requestAnimationFrame(scrollDemoIntoPanel);
 host.querySelectorAll('[data-language-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.languageTab===activeTab)));
}
window.atlasLanguageDetails={mount(root,nextLevel,callbacks){
 const retained=root===host&&embedded&&level===nextLevel&&root.querySelector('#level-content');
 host=root;embedded=true;hooks=callbacks;
 if(retained)return;
 level=nextLevel;selectedCase=0;demo='vectors';
 host.innerHTML='<nav id="levels" aria-label="言語理解の能力レベル"></nav><nav class="language-sections" aria-label="詳細の内容"><button data-language-tab="overview">能力・入力例</button><button data-language-tab="demo">デモ・処理フロー</button><button data-language-tab="technology">Technology</button></nav><article id="level-content"></article>';
 render();
}};
if(document.querySelector('body>main>#levels')){addEventListener('hashchange',readHash);readHash()}
})();
