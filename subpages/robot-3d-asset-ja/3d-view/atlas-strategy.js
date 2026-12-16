/* Examples: linked static cases, one complete robot and contextual system roles. */
'use strict';
const REASONING_LEVELS=[
 {name:'Programmatic Reasoning',jp:'プログラムによる推論',color:'#9caac0',short:'事前に定義したロジックを実行',keywords:['Predefined Logic','Algorithmic Planning'],definition:'設計された規則・探索・制御・回復動作を使う。高度な経路計画も含み、扱える問題の範囲は実装したアルゴリズムと前提条件による。',systems:'S0 制御・推定 ＋ S1 ナビゲーション・回復技能',cost:'専用アルゴリズム・ルール・例外処理の設計。安定した課題では予測しやすいが、新しい条件には実装の追加が必要になる。',boundary:'定義済みの問題と条件を扱う。未知の条件では停止・報告も妥当な結果。'},
 {name:'Strategic Reasoning',jp:'戦略的な推論',color:'#91b8ff',short:'既存の情報を理解し、技能を組み合わせる',keywords:['Contextual Reasoning','Skill Composition'],definition:'現在の観測・地図・知識・経験を比較し、利用可能な技能を選択・構成する。ここでは、情報不足を解消するための能動的な探索・環境操作を L3 の事例として扱う。',systems:'S2 理解・戦略選択 → S1 技能の組合せ → S0 実行',cost:'技能と情報インターフェースの構築に加え、モデル統合・判断の検証・実行の調整が必要。個別シナリオの分岐記述を減らせる可能性がある。',boundary:'既存情報で判断できる範囲を拡張。情報が欠ければ、推論だけで埋めたことにはできない。'},
 {name:'Open-ended Reasoning',jp:'開かれた推論',color:'#7cdec1',short:'不足を見つけ、行動で情報と条件を変える',keywords:['Active Perception','Physical Interaction'],definition:'何が不明かを判断し、視点変更・探索・操作を選んで新しい情報を得る。結果を検証し、必要に応じて計画を更新する。',systems:'S2 → S1 → S0 → Environment → 新情報 → S2',cost:'技能・Agent の実行基盤・停止条件・能動的な操作の設計に加え、システム全体の検証が必要。推論コストや検証の難しさが増す場合もある。',boundary:'追加観測や物理操作が可能で、条件を満たす場合に広がる。どの未知課題でも成功するという意味ではない。'}
];
const DEMO_ICONS={
 input:'<path d="M5 3h14v18H5zM8 7h8M8 11h6M8 15h4"/>',
 logic:'<path d="M4 4h6v6H4zM14 14h6v6h-6zM7 10v7h7M10 7h7v7"/>',
 reason:'<path d="M9 18H7a3 3 0 0 1-3-3 3 3 0 0 1 0-6 3 3 0 0 1 4-4 4 4 0 0 1 8 0 3 3 0 0 1 4 4 3 3 0 0 1 0 6 3 3 0 0 1-3 3h-2M12 4v16M8 8l4 3 4-3M8 14l4-3 4 3"/>',
 action:'<path d="M4 20h16M7 20v-5l5-4-3-5 4-3 5 8-5 5v4M16 4l4 3-2 4"/>',
 environment:'<path d="M3 20h18M4 20V9l6-5 6 5v11M16 12l4-3v11M8 20v-5h4v5"/>',
 observe:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16"/>',
 move:'<path d="M3 17h5V7h13M16 2l5 5-5 5"/><circle cx="4" cy="17" r="2"/>',
 gap:'<circle cx="12" cy="12" r="9"/><path d="M9 8a3 3 0 0 1 6 1c0 2-3 2-3 5M12 17v1"/>',
 verify:'<path d="m4 12 5 5L20 6"/>',
 stop:'<path d="m8 3-5 5v8l5 5h8l5-5V8l-5-5ZM8 8l8 8M16 8l-8 8"/>',
 marker:'<path d="M6 21V3h12l-3 4 3 4H6M3 21h6"/>',
 camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/>',
 replay:'<path d="M4 9a8 8 0 1 1 1 9M4 3v6h6"/>'
};
function demoIcon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DEMO_ICONS[name]||DEMO_ICONS.reason}</svg>`}
function reasoningDiagram(level){return `<div class="reasoning-mini" aria-hidden="true"><span>${demoIcon('input')}<small>${level?'Information':'Input'}</small></span><i>→</i><span>${demoIcon(level?'reason':'logic')}<small>${level?'Reasoning':'Fixed Logic'}</small></span><i>→</i><span>${demoIcon('action')}<small>Action</small></span>${level===2?'<div class="mini-loop">↑ New info. <span>⌂ Environment</span> ↵ Interaction</div>':''}</div>`}
const EXAMPLE_CASES={
 mapped:{title:'Map-based Navigation',jp:'既存の地図で目的地へ',environment:'mapped',input:'Navigate to the destination.',problem:'事前地図・位置標識・目標位置が既知。開けた通路を、登録済みの航点に沿って前進する。',solution:'地図で定位 → 経路を計画 → Waypoints に沿って移動',labels:['Known location · A-01','Registered waypoints','Known destination · C-03'],cap:[['定位','経路計画','運動制御'],['ナビゲーション','経路追従','航点訪問'],['目標の解釈','目標選択']],tech:[['AMCL','A* / Dijkstra','MPPI / PID'],['Nav2','Behavior Tree','Waypoint Follower'],['Rule-based Logic','Goal Selection']]},
 unmapped:{title:'Navigation in Unknown Environments',jp:'観測を統合しながら地図を作る',environment:'unmapped',input:'Navigate to the destination.',problem:'L1 と同じ開けた通路だが、完全な事前地図がない。両側の位置標識・案内表示を観測し、地図と進行方向の理解を更新する。',solution:'地図を更新 → 通行領域と地標を理解 → ナビゲーション方針を選ぶ',labels:['Observed location · A-01','Online map','Direction sign · C-03'],cap:[['環境感知','リアルタイム SLAM','通行可能領域の認識'],['リアルタイム建図','地標の照合','動的ナビゲーション'],['空間理解','意味理解','移動戦略の判断']],tech:[['SLAM','Sensor Fusion','Semantic Segmentation','Traversability Estimation'],['Online Mapping','Semantic Navigation','Skill Composition'],['Spatial Reasoning','VLM','LLM-based Planning']]},
 landmarks:{title:'Artificial Landmarks',jp:'参照物を置き、使える情報を増やす',environment:'sand',input:'Navigate to the destination.',problem:'安定した地形特徴が少なく、相対定位の信頼性が低い。既知の基準点と回収可能なマーカーを用意する。',solution:'情報の不足を判断 → マーカーを設置 → 観測と空間記憶を更新',labels:['Sparse features','Artificial landmark','Spatial memory'],cap:[['三次元感知','アームの運動計画','移動・操作の制御'],['標識の設置','追加観測','定位と移動の組合せ'],['情報不足の判断','空間推論','交互作用の計画']],tech:[['Point Cloud Processing','IK / MoveIt 2','Collision Checking'],['Artificial Landmark','Manipulation Skills','Active Localization'],['LLM Agent','Spatial Memory','Embodied Reasoning']],note:'既知の基準点との相対関係を保つ例。マーカー設置だけで絶対位置の誤差が消えるわけではありません。'},
 observation:{title:'Active Observation',jp:'手首カメラで遮蔽の先を確かめる',environment:'vegetation',input:'Navigate to the destination.',problem:'機体と同程度の高さの麦が、低いカメラから目標の塔への視線を遮る。可動域内で Wrist Camera の視点を変えられる。',solution:'見えない理由を判断 → 観測位置を変更 → 目標を確認し進路を決める',labels:['Occluded view','New viewpoint · Wrist Camera','Goal tower'],cap:[['三次元感知','アーム制御','干渉の確認'],['能動的な観察','視点変更','観測と移動の組合せ'],['情報不足の判断','能動知覚の計画','目標方向の推論']],tech:[['Point Cloud Processing','IK / MoveIt 2','Collision Checking'],['Next-Best-View','Wrist Camera','Viewpoint Planning'],['Active Perception Planning','LLM Agent','Embodied Reasoning']],note:'赤い視線は遮蔽、緑の視線は変更後の観測候補。可動域・干渉を確認して視点を選ぶ概念図です。'},
 algorithmEscape:{title:'Algorithm-based Escape',jp:'運動計画と回復動作で脱出する',environment:'corner',input:'Reach the destination.',problem:'工場通路の前方にフォークリフト、左側に箱、後方に作業員がいる。初期姿勢と周囲の配置は L2 と共通。',solution:'Costmap と制約を照合 → 回復軌道を求める → 後退・旋回して再開',labels:['Forklift ahead','Recovery trajectory','Goal far ahead'],cap:[['衝突検出','局所経路計画','軌道最適化'],['障害回避','脱困','ナビゲーション復帰'],['既定の異常判定','回復方針の選択']],tech:[['Costmap','Local Planner','MPPI','Collision Checking'],['Recovery Behavior','Behavior Tree','Nav2'],['Rule-based Logic','Failure Detection']]},
 strategyEscape:{title:'Strategy-based Escape',jp:'既存の技能を組み替え、姿勢を変える',environment:'corner',input:'Reach the destination.',problem:'L1 と同じ工場通路・障害物・初期姿勢。直接の経路生成が失敗した状態から、既存の移動技能を使う方針を検討する。',solution:'失敗と空間関係を分析 → Back Up ＋ Rotate → Navigate を再呼出し',labels:['Forklift ahead','Back Up → Rotate','Re-enter navigation'],cap:[['環境感知','身体状態の推定','運動制御'],['姿勢調整','複数技能の構成','ナビゲーション再開'],['空間理解','失敗分析','戦略選択']],tech:[['Point Cloud Processing','Localization','Sensor Fusion','Motion Control'],['Skill Composition','Task Planning','Behavior Tree'],['Spatial Reasoning','Decision Model','LLM Agent']]},
 manipulation:{title:'Interactive Obstacle Avoidance',jp:'枝を移して、通行条件を変える',environment:'road',input:'Reach the destination.',problem:'迂回できない道路に軽量な枝がある。可動性・操作許可・荷重・安全な置き場所を確認する。',solution:'物体属性と操作条件を判断 → 把持して移す → 通路を再観測して進む',labels:['① Grasp · Before','② Place · After','③ Continue → Goal'],cap:[['物体の定位','把持姿勢の推定','アーム制御'],['物体の確認','把持・障害物移動','ナビゲーション継続'],['物体属性の理解','可操作性の判断','交互作用の計画']],tech:[['Object Detection','Pose Estimation','IK / MoveIt 2'],['Manipulation Skills','NAMO / TAMP','VLA'],['VLM','Affordance Reasoning','LLM Agent / World Model']],note:'破線の枝は移動前、実線は移動後。許可・操作条件を確認し、移動後の通行可能性も再確認します。'}
};
function exampleKey(){return P.demo===0?(['mapped','unmapped',P.demoScenario===2?'observation':'landmarks'][P.strategy]):['algorithmEscape','strategyEscape','manipulation'][P.strategy]}
function currentExample(){return EXAMPLE_CASES[exampleKey()]}
function resetDemo(){P.demoPlaying=false;P.demoElapsed=0;P.demoStep=0;P.demoScenario=P.demo===0?[0,5,P.exampleSubcase===1?2:1][P.strategy]:P.strategy===2?4:3;hideTooltip()}
function strategyHTML(){return `<a class="examples-back" href="robot_capability_atlas_immersive.html#s1">← Mind & Body · Atlas</a><div class="scene-index">03 / APPLICATION EXAMPLES</div><h2>Examples.</h2><p class="lede">同じ身体。異なる問題解決の方法。<br>場面・能力・技術を結び付ける。</p><div class="same-constants">${demoIcon('verify')}<span>Fixed hardware · Full Mobile Manipulator</span></div><div class="reasoning-levels">${REASONING_LEVELS.map((r,i)=>`<button data-strategy="${i}" class="reasoning-card" style="--reasoning:${r.color}" aria-pressed="${P.strategy===i}"><div><b>L${i+1}</b><strong>${r.name}</strong></div><p>${r.short}</p>${reasoningDiagram(i)}</button>`).join('')}</div><p class="examples-selected-definition">${REASONING_LEVELS[P.strategy].short}</p><button class="text-link" id="reasoningDetail">${demoIcon('reason')} 定義・開発の重心・能力の境界 ↗</button><details class="control-extra"><summary>共通のロボット構成</summary><p>Mobile Base · Computer · LiDAR · RGB-D Camera · Robot Arm · Wrist Camera · Gripper</p></details><p class="concept-note">ナビゲーションはレベルごとの代表場面。脱困 L1 / L2 は同じ環境・初期姿勢です。技術の順位や成功率を示すものではありません。</p>`}
function strategyDetailHTML(){const r=REASONING_LEVELS[P.strategy];return detailHTML('REASONING / L'+(P.strategy+1),r.name,r.jp,`<p>${r.definition}</p>${tags(r.keywords)}<h4>システム分担</h4><p>${r.systems}</p><h4>開発の重心</h4><p>${r.cost}</p><h4>能力の境界</h4><p>${r.boundary}</p><p class="concept-note">この L1–L3 は事例を整理する区分で、The Mind の L0–L5 とは別の表現です。能動知覚や操作は従来アルゴリズムでも実装できます。</p>`)}
function reasoningTooltip(i,el){const r=REASONING_LEVELS[i];tooltip.innerHTML=`<strong style="color:${r.color}">L${i+1} · ${r.name}</strong><p>${r.definition}</p><p>${r.systems}</p>`;tooltip.hidden=false;const b=el.getBoundingClientRect();tooltip.style.left=clamp(b.right+14,12,W-tooltip.offsetWidth-12)+'px';tooltip.style.top=clamp(b.top,80,H-tooltip.offsetHeight-60)+'px';el.setAttribute('aria-describedby','levelTooltip')}
function bindStrategyUI(){
 $$('[data-strategy]').forEach(b=>{b.onclick=()=>{P.strategy=+b.dataset.strategy;clearDetail();resetDemo();renderUI();tell('L'+(P.strategy+1)+' · '+currentExample().title)};b.onpointerenter=e=>{if(e.pointerType!=='touch')reasoningTooltip(+b.dataset.strategy,b)};b.onpointerleave=hideTooltip;b.onfocus=()=>reasoningTooltip(+b.dataset.strategy,b);b.onblur=hideTooltip});
 $('#reasoningDetail')?.addEventListener('click',()=>{P.detail='reasoning';renderDetail();bindDetail()});
}
function renderExampleSystems(){const root=$('#exampleSystems');if(!root)return;const c=currentExample(),tech=P.view==='technology';root.innerHTML=`<div class="architecture-heading"><span>SYSTEM ARCHITECTURE</span><small>${c.title} · L${P.strategy+1}</small></div><div class="view-switch" aria-label="能力と技術の視点">${['capability','technology'].map(v=>`<button data-example-view="${v}" aria-pressed="${P.view===v}" class="${P.view===v?'active':''}">${v==='capability'?'Capability View':'Technology View'}<small>${v==='capability'?'必要な能力':'実装の候補'}</small></button>`).join('')}</div>${[2,1,0].map(i=>`<section class="example-system ${P.strategy===0?i<2?'primary':'':i===2?'primary':''}" data-example-system="${i}" style="--system:${SYSTEMS[i].color}"><div><b>System ${i}</b><small>${P.strategy===0?i<2?'主要な実行基盤':'既定の目標・条件':i===2?'方針を判断':'判断を実行へ'}</small></div><h3>${['Perception, Algorithms & Control','Robot Skills & Behaviors','Understanding, Reasoning & Planning'][i]}</h3>${tags((tech?c.tech:c.cap)[i])}</section>`).join('')}<p class="concept-note">${tech?'技術は代表的な実装候補で、実機への搭載を示しません。複数の System にまたがる技術もあります。':'S2 の判断を S1 の技能が受け、S0 の推定・制御が支えます。機能分担の概念例です。'}</p>`;$$('[data-example-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.exampleView))}
function strategyOverlayHTML(){const c=currentExample();return `<div id="strategyStage" class="strategy-stage"><div class="demo-heading"><div class="demo-tabs" aria-label="Examples categories">${['Navigation','Obstacle Avoidance & Escape'].map((name,i)=>`<button data-demo="${i}" aria-pressed="${P.demo===i}">${demoIcon(i?'action':'map')}<span>${name}</span></button>`).join('')}</div>${P.demo===0&&P.strategy===2?`<div class="example-subcases" aria-label="L3 Navigation scenarios"><button data-example-subcase="0" aria-pressed="${P.exampleSubcase===0}">A · Artificial Landmarks</button><button data-example-subcase="1" aria-pressed="${P.exampleSubcase===1}">B · Active Observation</button></div>`:''}<div class="example-case-title"><small>L${P.strategy+1} / ${c.title}</small><h1>${c.jp}</h1></div><div class="example-command">${demoIcon('input')}<span>“${c.input}”</span></div></div><div class="demo-caption"><div class="example-problem">${demoIcon(P.strategy===2?'gap':'map')}<p>${c.problem}</p></div><div class="example-solution">${demoIcon(P.strategy===2?'action':'reason')}<p>${c.solution}</p></div>${c.note?`<small class="example-note">${c.note}</small>`:''}<small class="demo-disclaimer">Static concept scene · 経路・視線・操作は説明用の模式図</small></div></div>`}
function bindDemoOverlay(){
 $$('[data-demo]').forEach(b=>b.onclick=()=>{P.demo=+b.dataset.demo;clearDetail();resetDemo();renderUI();tell(currentExample().title)});
 $$('[data-example-subcase]').forEach(b=>b.onclick=()=>{P.exampleSubcase=+b.dataset.exampleSubcase;clearDetail();resetDemo();renderUI();tell(currentExample().title)});
}
function updateDemoDOM(){if(P.mode==='strategy')renderExampleSystems()}
function demoVisual(){return {s:{effect:'static'},position:[0,0,0],heading:0}}
function demoRobotOptions(){const scenario=P.demo===1&&P.strategy<2?'escape':exampleKey();return {position:[0,0,0],heading:window.atlasExampleScenery?.[scenario]?.heading||(P.demo===1&&P.strategy<2?Math.PI/2:0),selected:P.strategy===2?1:null,motion:false,...(EXAMPLES_PAGE?{environmentType:window.atlasExampleScenery?.[scenario]?.type,environmentScenario:scenario}:{})}}
// Indoor navigation faces +X; factory navigation follows the aisle toward -Z.
function examplePath(){
 const goal=[4.3,.04,0];
 if(P.demo===1&&P.strategy<2)return window.atlasExampleScenery?.escape.path||[[0,.04,0],[0,.04,.85],[1.8,.04,.85],[1.8,.04,-4.5],[0,.04,-5.8]];
 if(P.demo===0&&P.strategy<2)return window.atlasExampleScenery?.mapped.path||[[0,.04,0],[1.6,.04,0],[3.2,.04,0],[4.8,.04,0]];
 return [[0,.04,0],[1.2,.04,0],[2.7,.04,0],goal];
}
function staticArrow(a,b,col){stroke3([a,b],col,1.4,.8,false,null,[4,4]);const q=project(b),p=project(a),angle=Math.atan2(q.y-p.y,q.x-p.x);line(q.x,q.y,q.x-8*Math.cos(angle-.45),q.y-8*Math.sin(angle-.45),col,1.4);line(q.x,q.y,q.x-8*Math.cos(angle+.45),q.y-8*Math.sin(angle+.45),col,1.4)}
function drawStrategyScene(){
 const c=currentExample(),env=c.environment,col=REASONING_LEVELS[P.strategy].color,procedural=EXAMPLES_PAGE&&window.atlasRobot?.ready;
 if(!procedural){
 if(env==='sand'){for(let z=-4;z<4;z+=.5)stroke3(Array.from({length:40},(_,i)=>{const x=-4+i*.2;return [x,.04+.09*Math.sin(x*1.8+z),z]}),'#cbb181',.8,.26)}
 else if(['mapped','unmapped','corner'].includes(env)){
  if(env==='corner'){sceneBox(-.55,-3.55,1.1,1.5,1.9,'#c9a45b');sceneBox(-2,-1,.7,1.5,1.25,'#a18b6b')}
  else {for(const [x,z] of [[.7,-1.9],[.2,1.9],[4.6,-2.1]]){stroke3([[x,0,z],[x,1.45,z]],'#91b8d0',2,.8);stroke3([[x-.5,1.2,z],[x+.5,1.2,z],[x+.5,1.7,z],[x-.5,1.7,z]],'#91b8d0',1,.8,true,'#172c38')}}
  const extent=env==='unmapped'?1.3:3.1;
  for(let x=-3;x<3;x+=.4)stroke3([[x,.015,-extent],[x,.015,2.8]],'#7b9eb7',.6,.24);
  for(let z=-extent;z<2.8;z+=.4)stroke3([[-3,.015,z],[3,.015,z]],'#7b9eb7',.6,.24);

 }else{
  if(env==='road')for(const z of [-2.4,2.4])stroke3([[-3,0,z],[5,0,z]],'#729c92',1,.6);else for(const x of [-2.4,2.4])stroke3([[x,0,-4],[x,0,3]],'#729c92',1,.6);
  if(env==='vegetation'){for(let n=0;n<7;n++){const x=-2.4+n*.7;stroke3([[x,0,-2],[x+.15,1.1,-2],[x+.35,.25,-2]],'#779d78',1.5,.65)}sceneBox(1.5,-4,.5,.5,1.8,'#a1b8d0')}
 }
 }
 if(['mapped','unmapped'].includes(env)){
  const observed=env==='unmapped',extent=observed?2.5:5.25;
  stroke3([[-.65,.018,-1.02],[extent,.018,-1.02],[extent,.018,1.02],[-.65,.018,1.02]],observed?'#7cdec1':'#91b8ff',.8,.35,true,observed?'#7cdec10a':'#91b8ff06');
  if(observed){stroke3([[extent,.03,-1.02],[extent,.03,1.02]],'#7cdec1',1,.6,false,null,[4,4]);for(const [x,z] of [[.7,-1.9],[.2,1.9]])stroke3([[0,.6,0],[x,1.45,z]],'#7cdec1',.8,.3,false,null,[3,6]);}
 }
 const path=examplePath();stroke3(path,col,2,.8,false,null,P.strategy===0?[5,4]:[]);path.forEach((p,i)=>{const q=project(p);circle(q.x,q.y,3,col);if(i>0)staticArrow(path[i-1],p,col)});
 if(env==='road'){
  stroke3([[1.4,.12,-.7],[1.55,.12,.7]],'#d7ad78',4,.4,false,null,[5,4]);
  if(!procedural){stroke3([[1.4,.12,2.5],[2.1,.12,2.65]],'#d7ad78',5,.95);stroke3([[1.7,.12,2.56],[1.9,.12,2.9]],'#d7ad78',2,.9);}
  staticArrow([1.5,.25,0],[1.75,.25,2.6],'#d7ad78');
 }
 if(env==='sand')for(const [x,z] of [[-1,-.6],[1,-1.7]]){if(!procedural)stroke3([[x,0,z],[x,.6,z],[x+.35,.5,z],[x,.36,z]],'#7cdec1',2,.9);stroke3([[x,.05,z],[0,.05,0]],'#7cdec1',1,.4,false,null,[3,5])}
 if(P.strategy===2){
  const arm=window.atlasRobot?.anchors?.[1]||[.3,1.8,0],target=env==='vegetation'?(window.atlasObservation?.target||[4.3,3.2,0]):env==='sand'?[-1,.6,-.6]:[1.5,.12,0];
  if(env!=='vegetation')staticArrow(arm,target,col);
  if(env==='vegetation'){const observation=window.atlasObservation,viewpoint=observation?.viewpoint||[.65,2.65,0],blocked=observation?.blocked||[1.4,1.55,0];stroke3([[0,.9,0],blocked],'#e89e91',1.6,.85,false,null,[4,4]);const q=project(blocked);line(q.x-4,q.y-4,q.x+4,q.y+4,'#e89e91',2);line(q.x+4,q.y-4,q.x-4,q.y+4,'#e89e91',2);staticArrow(arm,viewpoint,col);stroke3([viewpoint,target],col,1.5,.9,false,null,[4,4]);const eye=project(viewpoint);circle(eye.x,eye.y,5,col);}
 }
}
function drawStrategy(){const c=currentExample(),b=stageBounds(),col=REASONING_LEVELS[P.strategy].color,path=examplePath(),goal=project(path[path.length-1]);ctx.font='9px monospace';ctx.textAlign='left';ctx.fillStyle='#dfc68b';circle(goal.x,goal.y,5,'#dfc68b');ctx.fillText('GOAL',goal.x+42>b.right?goal.x-36:goal.x+10,goal.y+3);
 const positions=c.environment==='corner'?[[0,1.8,-2.8],[1.8,.05,.85],[0,.05,-5.8]]:c.environment==='vegetation'?[[1.4,1.55,0],[.65,2.65,0],[4.3,3.2,0]]:c.environment==='sand'?[[-2,.2,-2],[-1,.7,-.6],[1,.7,-1.7]]:c.environment==='road'?[[1.5,.3,0],[1.8,.3,2.6],[3.3,.1,0]]:[[.7,1.45,-1.9],[2.4,.05,0],[4.6,1.45,-2.1]];
 const heading=$('.demo-heading')?.getBoundingClientRect(),footer=$('.demo-caption')?.getBoundingClientRect();
 const safe={...b,top:heading?heading.bottom+18:b.top+150,bottom:footer?footer.top-18:b.bottom-150};
 const used=[];c.labels.forEach((label,i)=>{
  const text=c.environment==='vegetation'&&b.right-b.left<460&&i===1?'New viewpoint':label;
  const q=project(positions[i]),offset=c.environment==='vegetation'?[[65,30],[-30,-35],[-20,-35]][i]:c.environment==='road'?[[40,-30],[0,-32],[0,-22]][i]:c.environment==='corner'?[[0,-28],[0,15],[-35,-40]][i]:['mapped','unmapped'].includes(c.environment)?[[0,-34],[0,25],[0,-34]][i]:[0,0];
  ctx.font=`${W<781?9:10}px sans-serif`;const width=ctx.measureText(text).width+16;
  const left=b.left+width/2+8,right=b.right-width/2-8,top=safe.top+16,bottom=safe.bottom-16;
  const candidates=[[q.x+offset[0],q.y+offset[1]],[left,top],[right,top],[left,bottom],[right,bottom],[(left+right)/2,(top+bottom)/2]]
   .map(([x,y])=>({x:clamp(x,left,right),y:clamp(y,top,bottom),width}));
  const overlap=p=>used.reduce((sum,u)=>sum+Math.max(0,(p.width+u.width)/2+8-Math.abs(p.x-u.x))*Math.max(0,30-Math.abs(p.y-u.y)),0);
  const chosen=candidates.find(p=>overlap(p)===0)||candidates.reduce((a,p)=>overlap(p)<overlap(a)?p:a);
  used.push(chosen);line(q.x,q.y,chosen.x,chosen.y,col+'66',.8);screenChip(chosen.x,chosen.y,text,col,safe);
 });
}
