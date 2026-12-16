/* Robot Capability Atlas — local, qualitative exploration. No robot commands. */
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const EXAMPLES_PAGE=document.body.dataset.atlasPage==='examples';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const P={section:0,mode:'mind',view:'capability',axis:null,level:null,route:null,routeBranch:null,
 detail:null,question:null,paper:null,coverage:[true,true,false],hardware:4,thinking:2,
 strategy:0,exampleSubcase:0,demo:0,demoScenario:0,demoStep:0,demoElapsed:0,demoPlaying:!reduced.matches,maturity:50,motion:!reduced.matches,auto:!reduced.matches,playing:false,
 yaw:.53,pitch:.18,zoom:1,hoverLevel:null,environment:0,branch:0,hoverSystem:null};
const canvas=$('#world'),ctx=canvas.getContext('2d',{alpha:false});
const overlay=$('#sceneOverlay'),detail=$('#detail'),tooltip=$('#levelTooltip');
let W=innerWidth,H=innerHeight,dpr=1,scale=1,yaw=.53,pitch=.18,time=0,last=performance.now(),scrollPos=0;
let cam={x:.69,y:.54,target:2.5,zoom:.86,focusX:0,focusZ:0},pointer=null,frameHits=[],overlayItems=[],playElapsed=0;
let growth=2,bodyGrowth=0,coverageOpacity=[1,1,0],selectedWeight=AX.map(()=>1);
const tell=text=>$('#announcement').textContent=text;
const activeHW=()=>HARDWARE.slice(0,P.hardware+1);
const availableSkills=()=>SKILL_REQUIREMENTS.filter(([,hw,mind])=>hw<=P.hardware&&mind<=P.thinking).map(([name])=>name);
let environmentOpacity=[1,0,0,0],ringHits=[];
const availableTasks=()=>TASKS.filter(t=>t.hw<=P.hardware&&t.mind<=P.thinking);
function go(n){$('#s'+n).scrollIntoView({behavior:reduced.matches?'instant':'smooth'})}
function syncHUD(){
 $('#motion').setAttribute('aria-pressed',String(P.motion));$('#motion').textContent=P.motion?'Ⅱ ANIMATION':'▷ ANIMATION';
 $('#orbit').setAttribute('aria-pressed',String(P.auto));$('#orbit').style.background=P.auto?'#96b0e51f':'transparent';
}
function clearDetail(){P.detail=null;P.level=null;P.route=null;P.routeBranch=null;P.question=null;P.paper=null;hideTooltip()}
function modeCamera(){
 P.zoom=1;P.auto=false;
 if(P.mode==='mind'){P.pitch=P.axis===null?1.25:.13;P.yaw=P.axis===null?.15:AX[P.axis].angle-Math.PI/2;}
 else {P.pitch=EXAMPLES_PAGE?.35:.20;P.yaw=.53;}
 syncHUD();
}
function setMode(mode,scroll=false){
 P.mode=mode;if(mode==='strategy')resetDemo();P.axis=null;clearDetail();P.playing=false;modeCamera();renderUI();$('#explorer').scrollTop=0;if(scroll)go(2);
}
function selectAxis(i){P.mode='mind';P.axis=i;clearDetail();modeCamera();renderUI();$('#explorer').scrollTop=0;tell(AX[i].jp+'、L0 から L5 の側面表示');}
function topView(){P.axis=null;clearDetail();modeCamera();renderUI();$('#explorer').scrollTop=0;tell('全能力の俯瞰表示');}
function selectLevel(level){P.level=level;P.detail='level';P.route=null;P.question=null;P.paper=null;hideTooltip();renderUI();}
function selectRoute(i){P.mode='mind';P.axis=null;clearDetail();P.route=i;P.detail='route';modeCamera();renderUI();}
function openSystem(i){clearDetail();P.detail='system';P.level=i;renderUI();}
function closeDetail(){clearDetail();renderUI();}
function setHardware(stage,manual=true){
 P.hardware=clamp(Math.round(stage),0,4);if(manual)P.playing=false;
 window.atlasRobot?.setHardware(P.hardware);updateEvolutionDOM();tell('ハードウェア構成：'+activeHW().map(h=>h.name).join('、'));
}
function switchView(view){
 const oldFocus=document.activeElement?.dataset.view;
 P.view=view;hideTooltip();renderUI();if(oldFocus)$(`[data-view="${view}"]`)?.focus();
 tell(view==='technology'?'同じ構造を技術視点で表示':'同じ構造を能力視点で表示');
}
const routesHTML=()=>`<div class="panel-heading"><span>TECHNOLOGY COVERAGE</span><small>重なりを比較</small></div>${ROUTES.map((r,i)=>`<div class="route-row" style="--route:${r.color}"><input type="checkbox" data-coverage="${i}" ${P.coverage[i]?'checked':''} aria-label="${esc(r.name)} のカバー領域を表示"><button data-route="${i}" aria-label="${esc(r.name)} の詳細"><span>${esc(r.name)}</span><span>↗</span></button></div>`).join('')}<p class="route-hint">☑ 領域の表示／非表示　↗ 技術の詳細<br>重なりは対応例。面積・高さは性能や優劣を表しません。</p>`;
function controlsHTML(){
 return `<div class="control-block"><div class="control-title"><label for="hardware">BODY / 身体を広げる</label><output id="hardwareName"></output></div><input id="hardware" type="range" min="0" max="4" step="1" value="${P.hardware}" aria-label="ハードウェア追加段階"><div class="hardware-stepper">${HARDWARE.map((h,i)=>`<button data-hardware="${i}" aria-label="${h.name} まで追加"><b>${['◈','▤','◉','◎','⌁'][i]}</b><span>${['Base','Computer','Camera','LiDAR','Arm'][i]}</span></button>`).join('')}</div><div id="bodyCapabilities" class="body-capabilities"></div><details class="control-extra"><summary>構成メモ・自動再生</summary><p id="hardwareNote"></p><button id="playAssembly" class="play-assembly"></button></details></div>${P.mode==='evolution'?`<div class="control-block purple"><div class="control-title"><label for="thinking">MIND / 身体の使い方を深める</label><output id="thinkingName"></output></div><input id="thinking" type="range" min="0" max="4" step="1" value="${P.thinking}" aria-label="同じ身体で知能を発展させる"><div class="range-ends"><span>既定の判断</span><span>推論と能動探索</span></div><div id="mindCapabilities"></div><p class="concept-note">能力拡張の概念例。技術の順位・性能評価ではありません。</p><button id="perceptionMap" class="text-link">感知 → 理解 → 予測の関係 ↗</button></div><div class="control-block environment-control"><div class="control-title"><span>ENVIRONMENT / 環境</span><output id="environmentName"></output></div><div class="environment-options">${ENVIRONMENTS.map((e,i)=>`<button data-environment="${i}" aria-pressed="${P.environment===i}">${e.name}<small>${e.jp}</small></button>`).join('')}</div><p id="environmentDemand"></p>${window.atlasEnvironmentControls?.html()||''}</div><details class="task-card"><summary>現在の構成で広がるタスク</summary><div id="taskList"></div><small>対応ソフトウェア・学習・実行条件の検証を伴う例。</small></details>`:''}`;
}
function branchState(i){
 const b=MIND_BRANCHES[i],locked=P.hardware<b.hw;
 // Without exteroceptive sensors, only relative odometry is supported.
 const stage=i===0&&P.hardware<2?0:P.thinking;
 let cap=b.caps[stage],tech=b.tech[stage];
 if(i===0&&P.hardware===2&&stage===1)tech=['Visual SLAM','Localization','RGB-D Mapping'];
 if(i===0&&P.hardware>=3&&stage===1)tech=['LiDAR SLAM','Scan Matching','Sensor Fusion'];
 if(i===4){
  cap+=(P.hardware<4?' · 移動系':' · 移動＋操作');
  tech=tech.filter(t=>!(t==='Inverse Kinematics'&&P.hardware<4));
  if(P.hardware<2&&stage>=3)tech=stage===3?['MPC','Feedback Control']:['Reinforcement Learning','Generalist Robot Policy'];
 }
 return {locked,stage,cap,tech};
}
function glossaryHTML(terms){const entries=TECH_GLOSSARY.filter(([name])=>terms.includes(name));return entries.length?`<details class="control-extra"><summary>技術用語の意味・役割</summary>${entries.map(([name,meaning])=>`<p><b>${name}</b><br>${meaning}</p>`).join('')}</details>`:''}
function researchHTML(ids){return ids.map(i=>{const r=TECH_RESEARCH[i];return `<div class="research-entry"><a class="source" href="${r.url}" target="_blank" rel="noopener noreferrer">${r.name} ↗</a><p>${r.note}</p><small>${r.terms.join(' · ')}</small>${r.project?`<a class="text-link" href="${r.project}" target="_blank" rel="noopener noreferrer">公式プロジェクト ↗</a>`:''}</div>`}).join('')}
function systemEntries(i){
 const h=P.hardware,m=P.thinking;
 if(i===0)return ['Motor Control','Odometry',...(h>=1?['Onboard State Processing']:[]),...(h>=2?['Image / Depth Processing']:[]),...(h>=2&&m>=1?['Object Detection','Visual Localization']:[]),...(h>=3?['Point Cloud Processing']:[]),...(h>=3&&m>=1?['SLAM','Sensor Fusion','Navigation Controller']:[]),...(h>=4?['Manipulator Control','Inverse Kinematics']:[])];
 if(i===1)return availableSkills();
 return ['Rule / Goal Interpretation',...(m>=1?['Decision Making','Tool Selection']:[]),...(m>=2?['Language Understanding','Task Decomposition','Task Planning','Skill Composition']:[]),...(h>=2&&m>=2?['Spatial Reasoning']:[]),...(m>=3?['Context / Memory','Adaptive Planning']:[]),...(h>=2&&m>=4?['Active Exploration','Predictive Understanding']:[]),...(m>=4?['Adaptive Reasoning','Verification']:[])];
}
const SYS_ICON={
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
 loop:'<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M18.5 2.8v4h-4"/><path d="M12 8v4l3 2"/>',
 sensor:'<circle cx="12" cy="12" r="2.4"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
 mission:'<path d="M7 4h10v17H7z"/><path d="M9.5 2.5h5v3h-5z"/><path d="M9.5 10h5M9.5 13.5h5M9.5 17h3"/>',
 skill:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
 nav:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><path d="M12 8.5l2.4 5.8L12 13l-2.4 1.3z"/>',
 eye:'<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
 ros:'<circle cx="6" cy="6" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="18" cy="6" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/><circle cx="6" cy="18" r="1.6"/><circle cx="12" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/>',
 rec:'<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M17.5 3.5v4h-4"/>',
 brain:'<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.2A3 3 0 0 0 7 17.5a3 3 0 0 0 5 1.5V5.8A3 3 0 0 0 9 4.5zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.2 3 3 0 0 1-2.5 4.8 3 3 0 0 1-5 1.5"/>',
 harness:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h3v3H8zM13 13h3v3h-3zM11 9.5h4v3.5M9.5 11v4h3.5"/>',
 book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>'
};
function sysIcon(k){return `<svg class="sys-ico" viewBox="0 0 24 24" aria-hidden="true">${SYS_ICON[k]}</svg>`}
// S2 / S1 / S0 as a small stack; the open layer is highlighted, the others open their own detail.
function systemStackHTML(cur){return `<div class="sys-stack">${[2,1,0].map(i=>{const s=SYSTEMS[i];return `<button data-open-system="${i}" class="${i===cur?'on':''}" style="--sc:${s.color}" aria-pressed="${i===cur}"><b>S${i}</b><span><em>${s.title}</em><small>${s.role}${s.formerly?` · 旧 ${s.formerly}`:''}</small></span></button>${i?'<i>↓ 呼び出し · ↑ 結果</i>':''}`}).join('')}</div>`}
function systemContext(i){const e=ENVIRONMENTS[P.environment];return `${e.name} · ${[e.s0,e.s1,e.s2][i]}。${P.hardware<2?'現在は外界センサーがなく、環境状態の自律的な把握には制約があります。':P.thinking<2?'現在は既定の手順と局所的な反応が中心です。':'現在の観測と登録スキルを使った対応を検討します。'}`}
function openBranch(i){clearDetail();P.branch=i;P.detail='mindBranch';renderDetail();bindDetail()}
function showSystemTooltip(i,element,event){
 if(P.section!==2||P.mode!=='evolution')return;
 P.hoverSystem=i;const s=SYSTEMS[i];
 tooltip.innerHTML=`<strong style="color:${s.color}">${s.name} · ${s.title}</strong><div class="tip-tech">${systemEntries(i).map(t=>`<span>${esc(t)}</span>`).join('')}</div><p>${systemContext(i)}</p><p>実装候補・条件付きの技能例。クリックで詳細。</p>`;
 tooltip.hidden=false;const r=element.getBoundingClientRect(),x=event?.clientX??r.right,y=event?.clientY??r.top;
 tooltip.style.left=clamp(x+18,12,W-tooltip.offsetWidth-12)+'px';tooltip.style.top=clamp(y+16,80,H-tooltip.offsetHeight-60)+'px';
 element.setAttribute('aria-describedby','levelTooltip');
}
function renderUI(){
 if(EXAMPLES_PAGE){hideTooltip();$('#explorer').innerHTML=strategyHTML();renderDetail();renderOverlay();bindStrategyUI();bindDetail();renderExampleSystems();syncHUD();updateVisibility();return}
 hideTooltip();$('#s2').dataset.mode=P.mode;const technology=P.view==='technology', selected=AX[P.axis];
 const titles={mind:selected?selected.jp:'The mind.',body:'The body.',evolution:'Mind & body.',strategy:'Examples.'};
 const descriptions={mind:selected?'高さが発展の段階、広がりが扱う問題の範囲。各層に触れると実装の候補が見えます。':'独立した能力が、上方へ広がり交わる。能力を選ぶと、俯瞰から L0–L5 の側面へ。',body:'部品が増えると、感知・計算・実行の可能性が変わる。実機モデルで構成の違いを見る。',evolution:'身体を増やす。あるいは、同じ身体をより深く使う。二つの変化を独立に操作する。',strategy:'同じ身体、指示、目標、初期条件。考え方が変わると、既存の能力の使い方が広がる。'};
 if(technology&&P.mode==='mind')descriptions.mind=selected?'同じ L0–L5 を、技術の対応から見る。各層の実装候補は複数あり、組み合わせも可能です。':'同じ能力空間に実装技術を重ねる。チェックで領域を比較し、名前から技術分岐とレベルの対応をたどる。';
 $('#explorer').innerHTML=`<div class="view-switch" aria-label="観察視点">${['capability','technology'].map(v=>`<button data-view="${v}" class="${P.view===v?'active':''}" aria-pressed="${P.view===v}">${v==='capability'?'Capability View':'Technology View'}<small>${v==='capability'?'何ができるか':'どう実現するか'}</small></button>`).join('')}</div><div class="mode-switch" aria-label="探索対象">${[['mind','The Mind'],['body','Body'],['evolution','Mind & Body']].map(([id,t])=>`<button data-mode="${id}" class="${P.mode===id?'active':''}" aria-pressed="${P.mode===id}">${t}</button>`).join('')}</div><div class="scene-index">02 / ${technology?'TECHNOLOGY':'CAPABILITY'} EXPLORER</div><h2>${esc(titles[P.mode])}</h2><p class="lede">${descriptions[P.mode]}</p>${P.mode==='mind'?(selected?`<button id="topView" class="back-top">← 全能力の俯瞰に戻る</button><div class="level-list" aria-label="${selected.jp} の発展段階">${selected.levels.map((l,i)=>`<button data-level="${i}" data-hover-level="${i}" style="--axis:${selected.color}" class="level-row ${P.level===i?'active':''}"><b>L${i}</b><span class="level-name">${esc(technology?l[1]:l[0])}</span><span class="tip-icon">ⓘ</span></button>`).join('')}</div><p class="under-note">L0 は固定処理の基点。L1–L5 は能力ごとの発展例です。ホバー・フォーカスで補足、クリック・タップで詳細。</p><div class="small-actions"><button id="showQuestions">問い・関連研究 ↗</button><button id="otherAxes">別の能力を選ぶ ↗</button></div>`:`<div class="axes-list">${AX.map((a,i)=>`<button data-axis="${i}" class="axis-button" style="--axis:${a.color}"><i class="axis-dot"></i>${esc(a.jp)}<span class="small-arrow">↗</span></button>`).join('')}</div><div class="under-note">低層では独立、高層では交差。破線は能力間の協調例を示します。</div>`)+routesHTML():P.mode==='body'||P.mode==='evolution'?controlsHTML():strategyHTML()}<div class="small-actions"><button id="openArchitecture">System 0 / 1 / 2 ↗</button><a class="examples-inline-link" href="examples.html">Examples ↗</a></div><a class="model-link" href="../web/index.html">Robot Atlas · 機体構造と根拠資料 ↗</a>`;
 renderDetail();renderOverlay();bindUI();updateEvolutionDOM();syncHUD();updateVisibility();
 $('#exploreTag').textContent=P.mode==='mind'?(P.axis===null?'TOP VIEW / SELECT AN ABILITY':'SIDE VIEW / HOVER OR TAP A LEVEL'):P.mode==='evolution'?'BODY × MIND / INDEPENDENT CONTROLS':'INTERACTIVE CONCEPT / NOT MEASURED';
}
function tags(values){return `<div class="taglist">${values.map(v=>`<span>${esc(v)}</span>`).join('')}</div>`}
function detailHTML(label,title,sub,content){return `<div class="detail-top"><span class="label">${label}</span><button class="x" id="closeDetail" aria-label="詳細を閉じる">×</button></div><h3>${esc(title)}</h3><p class="sub">${esc(sub)}</p>${content}`}
function languageDetailOpen(){return !EXAMPLES_PAGE&&P.mode==='mind'&&P.axis===0&&P.detail==='level'}
function renderDetail(){
 const language=languageDetailOpen();
 detail.classList.toggle('language-detail',language);
 document.body.classList.toggle('language-open',language&&P.section===2);
 if(language){
  if(!detail.querySelector('.language-content'))detail.innerHTML='<div class="detail-top"><span class="label">LANGUAGE UNDERSTANDING / L0–L5</span><button class="x" id="closeDetail" aria-label="詳細を閉じる">×</button></div><div class="language-content"></div>';
  const host=detail.querySelector('.language-content');
  if(host.dataset.level!==String(P.level))detail.scrollTop=0;
  host.dataset.level=P.level;
  window.atlasLanguageDetails.mount(host,P.level,{onLevel:selectLevel,onTechnology:()=>switchView('technology')});
  detail.hidden=P.section!==2;return;
 }
 let html='';const a=AX[P.axis];
 if(P.detail==='level'){
  const l=a.levels[P.level],mappings=ROUTES.flatMap((r,i)=>r.branches.filter(b=>b.maps.some(([ax,lv])=>ax===P.axis&&lv===P.level)).map(b=>`${r.jp} / ${b.name}`));
  html=detailHTML('CAPABILITY / L'+P.level,l[0],l[1],`<p>${esc(l[2])}</p><h4>IMPLEMENTATION CANDIDATES</h4>${tags(l[3])}<h4>技術との対応例</h4>${mappings.map(m=>`<p class="detail-note">${esc(m)}</p>`).join('')}<p class="concept-note">技術とレベルは一対一ではありません。従来型の探索・最適化とモデルを組み合わせるなど、目的と条件によって実装は変わります。</p><button class="qbutton" data-show-questions>この能力の問い・関連研究 ↗</button>`);
 } else if(P.detail==='route'){
  const r=ROUTES[P.route];html=detailHTML('TECHNOLOGY ROUTE',r.name,r.jp,`<p>${r.intro}</p><p class="detail-note">枝を選ぶと対応する能力とレベルを強調表示します。領域の表示状態は変わりません。</p>${r.branches.map((b,i)=>`<div class="tech-branch ${P.routeBranch===i?'active':''}"><button data-route-branch="${i}" aria-expanded="${P.routeBranch===i}">${esc(b.name)} <span>${P.routeBranch===i?'−':'+'}</span></button>${P.routeBranch===i?`<div class="tech-branch-content">${tags(b.keywords)}<div class="mapping-list">${b.maps.map(([ax,lv])=>`<button data-map="${ax}:${lv}" style="border-color:${AX[ax].color}55">${AX[ax].jp} / L${lv} ↗</button>`).join('')}</div>${researchHTML([[[],[],[0]],[[0,1],[2],[2]],[[],[],[3]]][P.route][i])}</div>`:''}</div>`).join('')}<p class="concept-note">ポリゴンは定性的な対応の例で、ベンチマーク・上限・順位ではありません。技術は複数の能力・層で使えます。</p>`);
 } else if(P.detail==='system'){
  const s=SYSTEMS[P.level];const entries=systemEntries(P.level);
  html=detailHTML('SYSTEM ARCHITECTURE',s.name,s.title,`${systemStackHTML(P.level)}<p>${s.desc}</p><h4>構成</h4><div class="sys-parts" style="--sc:${s.color}">${s.parts.map(([k,n,d])=>`<div>${sysIcon(k)}<b>${n}</b><small>${d}</small></div>`).join('')}</div>${P.level===1?`<div class="skill-note"><b>Robot Skill</b>${ROBOT_SKILL_NOTE.replace('Robot Skill は、','')}</div>`:''}<h4>現在の構成で使える情報・処理</h4>${tags(entries)}<p class="detail-note">${systemContext(P.level)}</p>${P.level===2?`<a class="system2-link" href="../system2/robot_system2.html"><span>⌘</span><span><b>System 2 · Robot Agent Harness</b><small>研究構想・システム設計・Demo・評価の詳細ページ</small></span><span class="arrow">↗</span></a><h4>EMBODIED HARNESS</h4><div class="harness-grid">${HARNESS.map(([n,t])=>`<div class="harness-box"><b>${n}</b>${t}</div>`).join('')}</div><div class="model-block"><b>Foundation model</b><br>Knowledge · Understanding · Reasoning<br><small>Harness から文脈を受け取り、判断案を返す。</small></div>${maturityHTML()}<div class="mini-diagram">User → 意図・質問・中断<br>Context ⇄ Foundation model<br>Planner → Tool interface → S1<br>実行結果 → Memory / Verifier</div>`:`<p class="detail-note">${P.level===0?'Nav2・SLAM などは層をまたぎます。ここでは実時間の制御・推定の基盤を S0、Nav2 を含むタスクの実行と局所的な判断を S1 として整理します。':'スキルの追加には、対応する実装と条件の検証が必要です。ハードウェアの追加だけで完成するわけではありません。'}</p>`}${P.level===0?'<a class="source" href="https://docs.nav2.org/jazzy/getting_started/navigation_concepts/" target="_blank" rel="noopener noreferrer">Nav2 · 公式の構成説明 ↗</a>':''}<div class="event-monitor">Real-time event monitor<span>指示の中断・身体や場面の変化・実行異常を検出。必要時に S2 を起動し、S0/S1 へ停止・中断を伝える。</span></div><p class="concept-note">参考図を基にした機能分担の概念モデル。安全系は上位推論の応答に依存させません。</p>`);
 } else if(P.detail==='reasoning'){html=strategyDetailHTML();
 } else if(P.detail==='mindBranch'){
  const b=MIND_BRANCHES[P.branch],st=branchState(P.branch);
  html=detailHTML('MIND / '+(P.view==='technology'?'TECHNOLOGY':'CAPABILITY'),b.jp,b.name,`<p>${b.requirements}</p><p class="detail-note">現在：${st.locked?'Camera を追加すると利用可能な方向が広がります。':st.cap} / ${ENVIRONMENTS[P.environment].jp}</p><div class="branch-path">${b.caps.map((c,i)=>`<div class="${i===st.stage&&!st.locked?'current':''}"><b>${c}</b>${tags(b.tech[i])}</div>`).join('')}</div><h4>並行して組み合わせる技術</h4>${tags(b.extra)}${glossaryHTML(b.tech.flat().concat(b.extra))}<p class="concept-note">技術と段階は一対一ではありません。後段で前段の技術が不要になるわけではなく、対象・データ・計算資源・実装に依存します。</p><h4>RELATED RESEARCH</h4>${b.refs.length?researchHTML(b.refs):'<p>各技術は複数の能力にまたがって用いられます。</p>'}`);
 } else if(P.detail==='perception'){
  html=detailHTML('TECHNOLOGY / COMPLEMENTARY DIRECTIONS','感知から理解、予測へ','能力の拡張を整理する五つの方向',`${PERCEPTION_DIRECTIONS.map(([en,jp,tech,note],i)=>`<div class="perception-direction"><small>0${i+1} / ${en}</small><h4>${jp}</h4><p>${note}</p>${tags(tech)}</div>`).join('')}<p class="concept-note">正式な技術レベルや性能スコアではありません。感知・推論・動作は別の方向を持ち、互いに接続します。</p><h4>動作・汎化へ接続するモデル</h4><p>VLM は視覚と言語を結び、VLA は動作生成につなぐ。World Model は状態変化を予測し、WAM は予測と実行可能な動作生成を結び付けます。単一の置換順序ではありません。</p>${tags(FRONTIER_TERMS)}${glossaryHTML(TECH_GLOSSARY.map(([t])=>t))}${researchHTML([0,1,2,3])}`);
 } else if(P.detail==='questions'){
  html=detailHTML('RESEARCH QUESTIONS',a.jp,a.en,`<p>${a.desc}</p>${QUESTIONS[P.axis].map((q,i)=>`<button class="qbutton" data-question="${i}"><span>QUESTION ${i+1}</span>${q[0]} ↗</button>`).join('')}`);
 } else if(P.detail==='question'){
  const q=QUESTIONS[P.axis][P.question];html=detailHTML('QUESTION',q[0],a.en,`<button class="back" id="backQuestions">← 問いの一覧</button><p>${q[1]}</p><h4>RELATED RESEARCH</h4>${q[2].length?q[2].map(i=>`<button class="paperbutton" data-paper="${i}"><span>${PAPERS[i].year}</span>${PAPERS[i].name} ↗</button>`).join(''):'<p class="detail-note">対応する実験・研究の追加領域。</p>'}`);
 } else if(P.detail==='paper'){
  const p=PAPERS[P.paper];html=detailHTML('RESEARCH / EVIDENCE',p.name,p.year+' · '+p.tag,`<button class="back" id="backQuestion">← 問いに戻る</button><h4>QUESTION</h4><p>${p.q}</p><h4>APPROACH</h4><p>${p.method}</p><h4>CONTEXT</h4><p>${p.note}</p><a class="source" href="${p.url}" target="_blank" rel="noopener noreferrer">原典を開く ↗</a>`);
 } else if(P.detail==='body'){
  const b=BODY[P.level];html=detailHTML('BODY / HARDWARE',b.jp,b.en,`<p>${b.desc}</p>${b.questions.map(([q,t])=>`<h4>${q}</h4><p>${t}</p>`).join('')}<a class="source" href="../web/index.html">部品の根拠資料を確認 ↗</a>`);
 }
 detail.innerHTML=html;detail.hidden=!P.detail||P.section!==2;
}
function updateEvolutionDOM(){
 if(!['body','evolution'].includes(P.mode))return;
 const h=P.hardware,tech=P.view==='technology';
 if($('#hardware'))$('#hardware').value=h;if($('#hardwareName'))$('#hardwareName').textContent=HARDWARE[h].name;
 if($('#hardwareNote'))$('#hardwareNote').textContent=HARDWARE[h].note;
 $$('[data-hardware]').forEach(b=>{const i=+b.dataset.hardware;b.classList.toggle('installed',i<=h);b.classList.toggle('active',i===h);b.setAttribute('aria-pressed',String(i===h))});
 if($('#thinking'))$('#thinking').value=P.thinking;
 if($('#thinkingName'))$('#thinkingName').textContent=THINKING[P.thinking].name;
 if($('#thinkingNote'))$('#thinkingNote').textContent=(tech?THINKING[P.thinking].tech:THINKING[P.thinking].cap)+' この操作ではハードウェアは変わりません。';
 if($('#playAssembly')){$('#playAssembly').textContent=P.playing?'Ⅱ 追加を一時停止':'▷ 部品追加を順に再生';$('#playAssembly').setAttribute('aria-pressed',String(P.playing))}
 if($('#bodyCapabilities'))$('#bodyCapabilities').innerHTML=activeHW().map((x,i)=>`<div class="body-cap-row ${i===h?'latest':''}"><b>${i===2?'RGB-D Camera':x.name}</b><span>${x.cap.join(' · ')}</span></div>`).join('');
 if($('#mindCapabilities')){
  $('#mindCapabilities').innerHTML=MIND_BRANCHES.map((b,i)=>{const st=branchState(i);return `<button class="mind-cap-row ${st.locked?'locked':''}" data-mind-branch="${i}" style="--branch:${b.color}"><small>${b.jp}<span>${st.locked?'◇':'↗'}</span></small><b>${st.locked?'Camera が必要':esc(tech?st.tech.slice(0,2).join(' · '):st.cap)}</b></button>`}).join('');
  $$('[data-mind-branch]').forEach(b=>b.onclick=()=>openBranch(+b.dataset.mindBranch));
 }
 if($('#environmentName'))$('#environmentName').textContent=ENVIRONMENTS[P.environment].jp;
 if($('#environmentDemand'))$('#environmentDemand').textContent=ENVIRONMENTS[P.environment].demand;
 $$('[data-environment]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.environment===P.environment)));
 if($('#taskList'))$('#taskList').innerHTML=P.mode==='body'?HARDWARE[h].cap.map(t=>`<div class="task-line">+ ${t}</div>`).join(''):availableTasks().map(t=>`<div class="task-line">${t.mind===P.thinking?'↗':'·'} ${t.name}</div>`).join('')+`<p class="environment-task">${ENVIRONMENTS[P.environment].name} の課題：${ENVIRONMENTS[P.environment].task}。${P.hardware<2?'外界観測の追加が必要。':'観測と実行条件を確認。'}</p>`;
 hideTooltip();if(['system','mindBranch','perception'].includes(P.detail)){renderDetail();bindDetail()}
}
function maturityHTML(){return `<details class="maturity-extra"><summary>基盤の成熟度と推論の分担</summary><div class="control-block"><label for="baseMaturity">同じ構成でのスキル抽象化</label><input id="baseMaturity" type="range" min="0" max="100" value="${P.maturity}"><output id="maturitySummary">${maturityText()}</output><p>成熟した基盤ほど定型処理を担い、上位は目標・例外・再計画へ集中できます。下降する粒子は呼び出しの粒度の概念表現です。</p></div></details>`}
function maturityText(){return P.maturity<34?'逐次の指示 → 基盤処理 → 実行':P.maturity<67?'基本スキル + 動的計画 → 状態確認':'navigate(goal) → 実行結果 → 必要時に再計画'}
function bindDetail(){
 $('#baseMaturity')?.addEventListener('input',e=>{P.maturity=+e.target.value;$('#maturitySummary').textContent=maturityText()});
 $('#closeDetail')?.addEventListener('click',closeDetail);
 $$('[data-open-system]').forEach(b=>b.onclick=()=>openSystem(+b.dataset.openSystem));
 $$('[data-route-branch]').forEach(b=>b.onclick=()=>{P.routeBranch=P.routeBranch===+b.dataset.routeBranch?null:+b.dataset.routeBranch;renderDetail();bindDetail()});
 $$('[data-map]').forEach(b=>b.onclick=()=>{const [ax,lv]=b.dataset.map.split(':').map(Number);selectAxis(ax);selectLevel(lv)});
 $$('[data-question]').forEach(b=>b.onclick=()=>{P.question=+b.dataset.question;P.detail='question';renderDetail();bindDetail()});
 $$('[data-paper]').forEach(b=>b.onclick=()=>{P.paper=+b.dataset.paper;P.detail='paper';renderDetail();bindDetail()});
 $('#backQuestions')?.addEventListener('click',()=>{P.detail='questions';renderDetail();bindDetail()});
 $('#backQuestion')?.addEventListener('click',()=>{P.detail='question';renderDetail();bindDetail()});
 detail.querySelector('[data-show-questions]')?.addEventListener('click',()=>{P.detail='questions';renderDetail();bindDetail()});
 updateVisibility();
}
function bindUI(){
 $$('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
 $$('button[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
 $$('[data-axis]').forEach(b=>b.onclick=()=>selectAxis(+b.dataset.axis));
 $$('[data-level]').forEach(b=>b.onclick=()=>selectLevel(+b.dataset.level));
 $$('[data-route]').forEach(b=>b.onclick=()=>selectRoute(+b.dataset.route));
 $$('[data-coverage]').forEach(b=>b.onchange=()=>{P.coverage[+b.dataset.coverage]=b.checked});
 $$('[data-hardware]').forEach(b=>b.onclick=()=>setHardware(+b.dataset.hardware));
 $$('[data-system]').forEach(b=>b.onclick=()=>openSystem(+b.dataset.system));
 bindStrategyUI();
 $('#topView')?.addEventListener('click',topView);$('#otherAxes')?.addEventListener('click',topView);
 $('#explorer #showQuestions')?.addEventListener('click',()=>{P.detail='questions';renderDetail();bindDetail()});
 $('#hardware')?.addEventListener('input',e=>setHardware(+e.target.value));
 $('#thinking')?.addEventListener('input',e=>{P.thinking=+e.target.value;updateEvolutionDOM()});
 $('#playAssembly')?.addEventListener('click',()=>{P.playing=!P.playing;playElapsed=0;if(P.playing&&P.hardware===4)setHardware(0,false);if(P.playing){P.motion=true;syncHUD()}updateEvolutionDOM()});
 $('#openArchitecture')?.addEventListener('click',()=>{setMode('evolution');openSystem(2)});
 $('#perceptionMap')?.addEventListener('click',()=>{clearDetail();P.detail='perception';renderDetail();bindDetail()});
 $$('[data-environment]').forEach(b=>b.onclick=()=>{P.environment=+b.dataset.environment;window.atlasEnvironmentControls?.sync(P.environment);updateEvolutionDOM();tell('環境：'+ENVIRONMENTS[P.environment].jp+'。身体と Mind の設定は保持。')});
 window.atlasEnvironmentControls?.mount(P.environment);
 bindHover();bindDetail();
}
function showTooltip(level,element,event){
 if(P.axis===null)return;const a=AX[P.axis],l=a.levels[level];P.hoverLevel=level;
 tooltip.innerHTML=`<strong style="color:${a.color}">${a.jp} / L${level} · ${l[0]}</strong><p>${l[2]}</p><div class="tip-tech">${l[3].map(t=>`<span>${esc(t)}</span>`).join('')}</div><p>実装候補の例。複数の技術を組み合わせられます。</p>`;
 tooltip.hidden=false;
 const rect=element.getBoundingClientRect();const x=event?.clientX??rect.right,y=event?.clientY??rect.top;
 tooltip.style.left=clamp(x+16,12,W-tooltip.offsetWidth-12)+'px';tooltip.style.top=clamp(y+18,80,H-tooltip.offsetHeight-60)+'px';
 element.setAttribute('aria-describedby','levelTooltip');
}
function hideTooltip(){tooltip.hidden=true;P.hoverLevel=null;P.hoverSystem=null;$$('[aria-describedby="levelTooltip"]').forEach(e=>e.removeAttribute('aria-describedby'))}
function bindHover(){
 $$('[data-hover-level]').forEach(b=>{b.onpointerenter=e=>{if(e.pointerType!=='touch')showTooltip(+b.dataset.hoverLevel,b,e)};b.onpointerleave=hideTooltip;b.onfocus=()=>showTooltip(+b.dataset.hoverLevel,b);b.onblur=hideTooltip});
}
function renderOverlay(){
 let html='';
 if(P.mode==='mind'){
  if(P.axis===null)html=AX.map((a,i)=>`<button class="scene-label axis-label" data-scene-axis="${i}" style="--axis:${a.color}"><i class="axis-dot"></i>${a.jp}<span class="chevron">↗</span>${P.view==='technology'?`<small>${esc(a.levels[2][3].slice(0,2).join(' · '))}</small>`:''}</button>`).join('');
  else html=AX[P.axis].levels.map((l,i)=>`<button class="scene-label" data-scene-level="${i}" data-hover-level="${i}" aria-label="L${i} ${esc(l[0])}" style="--axis:${AX[P.axis].color}"><b>L${i}</b><span class="scene-level-name">${esc(P.view==='technology'?l[1]:l[0])}</span><small>${esc(P.view==='technology'?l[3].slice(0,2).join(' · '):l[1])}</small></button>`).join('');
 } else if(P.mode==='body')html=HARDWARE.map((h,i)=>`<button class="scene-label axis-label" data-scene-hardware="${i}" style="--axis:#8be0ce">${h.name}<span class="chevron">↗</span></button>`).join('');
 if(P.mode==='strategy')html=strategyOverlayHTML();
 if(P.mode==='evolution')html=SYSTEMS.map((s,i)=>`<button class="scene-label system-label" data-scene-system="${i}" style="--axis:${s.color}" aria-label="${s.name} ${s.title} の詳細"><b>S${i}</b>${['Real-time Control','ROS 2 · Robot Skill · Mission','LLM + Robot Agent Harness'][i]}<span class="chevron"> ↗</span></button>`).join('');
 overlay.innerHTML=html;overlayItems=[...overlay.children];if(P.mode==='strategy')bindDemoOverlay();
 $$('[data-scene-axis]').forEach(b=>b.onclick=()=>selectAxis(+b.dataset.sceneAxis));
 $$('[data-scene-level]').forEach(b=>b.onclick=()=>selectLevel(+b.dataset.sceneLevel));
 $$('[data-scene-hardware]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sceneHardware;if(i>P.hardware)setHardware(i);P.level=[0,3,2,2,1][i];P.detail='body';renderDetail();bindDetail()});
 $$('[data-scene-system]').forEach(b=>{const i=+b.dataset.sceneSystem;b.onclick=()=>openSystem(i);b.onpointerenter=e=>{if(e.pointerType!=='touch')showSystemTooltip(i,b,e)};b.onpointerleave=hideTooltip;b.onfocus=()=>showSystemTooltip(i,b);b.onblur=hideTooltip});
 bindHover();
}
function updateVisibility(){overlay.hidden=P.section!==2;detail.hidden=!P.detail||P.section!==2;document.body.classList.toggle('language-open',languageDetailOpen()&&P.section===2);}
function updateScroll(){
 if(EXAMPLES_PAGE){scrollPos=2;P.section=2;const layout=$('#s2');layout.style.setProperty('--header-clip',Math.max(0,$('header').getBoundingClientRect().bottom-layout.getBoundingClientRect().top)+'px');$('#hudScene').textContent='EXAMPLES / STATIC SCENE';updateVisibility();return}
 const sections=[$('#s0'),$('#s1'),$('#s2')];const i=scrollY>=sections[1].offsetTop?1:0;
 scrollPos=clamp(i+(scrollY-sections[i].offsetTop)/Math.max(1,sections[i+1].offsetTop-sections[i].offsetTop),0,2);
 const sec=Math.round(scrollPos);if(P.section!==sec){P.section=sec;if(sec===2)modeCamera();else {P.pitch=.18;P.yaw=.53;P.auto=!reduced.matches}syncHUD();hideTooltip()}
 $$('[data-go]').forEach(b=>b.classList.toggle('active',+b.dataset.go===sec));
 $('#hudScene').textContent=['00 / OVERVIEW','01 / THE ROBOT','02 / CAPABILITY SPACE'][sec];updateVisibility();
}
function resize(){const keepExplorer=P.section===2&&(W!==innerWidth||H!==innerHeight);W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);hideTooltip();if(keepExplorer&&!EXAMPLES_PAGE)window.scrollTo({top:$('#s2').offsetTop,behavior:'instant'});updateScroll()}

// Canvas geometry shares a perspective camera with the GLB renderer.
function project(p){let [x,y,z]=p;x-=cam.focusX;y-=cam.target;z-=cam.focusZ;const X=x*Math.cos(yaw)-z*Math.sin(yaw),Z=x*Math.sin(yaw)+z*Math.cos(yaw),Y=y*Math.cos(pitch)-Z*Math.sin(pitch),D=y*Math.sin(pitch)+Z*Math.cos(pitch),f=8/Math.max(2,8-D);return {x:W*cam.x+X*scale*f,y:H*cam.y-Y*scale*f,d:D,f}}
function stroke3(points,color,width=1,alpha=1,closed=false,fill=null,dash=[]){if(!points.length)return;ctx.save();ctx.globalAlpha*=alpha;ctx.beginPath();points.forEach((p,i)=>{const q=project(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});if(closed)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()}ctx.restore()}
function line(x,y,xx,yy,color,width=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function circle(x,y,r,color){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()}
function glow(x,y,r,color,alpha=.3){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(1,color+'00');circle(x,y,r,g)}
const ring=(r,y=0,x=0,z=0,n=64)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n),y,z+r*Math.sin(i*TAU/n)]);
function roundedRect(x,y,w,h,r=8){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
let seed=438;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const stars=Array.from({length:130},()=>[rand(),rand(),rand()]);
function background(){ctx.fillStyle='#080d16';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W*cam.x,H*.53,0,W*cam.x,H*.53,Math.max(W,H)*.6);g.addColorStop(0,'#21324b');g.addColorStop(.45,'#142136');g.addColorStop(1,'#080d16');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(const [x,y,r] of stars){ctx.globalAlpha=.12+r*.25;circle(x*W,y*H,.3+r*.7,'#bdd3f5')}ctx.globalAlpha=1}
function floor(alpha=1,radius=3.1){ctx.save();ctx.globalAlpha=alpha;for(let i=-9;i<=9;i++){stroke3([[i,0,-9],[i,0,9]],'#7b9abf',.6,.1);stroke3([[-9,0,i],[9,0,i]],'#7b9abf',.6,.1)}for(const r of [.75,1.3,2.1,radius])stroke3(ring(r,.01),'#6d9cba',.8,.35,true);for(let i=0;i<64;i++){const a=i*TAU/64;stroke3([[Math.cos(a)*radius,.02,Math.sin(a)*radius],[Math.cos(a)*(radius-.07),.02,Math.sin(a)*(radius-.07)]],'#8be0ce',1,.5)}const a=time*.12;stroke3(Array.from({length:25},(_,i)=>[(radius-.02)*Math.cos(a+i*.018),.03,(radius-.02)*Math.sin(a+i*.018)]),'#91e6d3',1.7,.6);ctx.restore()}
function flow(a,b,color,count=3,speed=.2){stroke3([a,b],color,1,.5,false,null,[3,5]);for(let i=0;i<count;i++){const q=project(mix(a,b,(time*speed+i/count)%1));glow(q.x,q.y,8,color,.3);circle(q.x,q.y,1.8,color)}}
function caption(p,text,color='#adbfdb',size=10){const q=project(p);ctx.font=`500 ${size}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(text).width+20;roundedRect(q.x-w/2,q.y-14,w,28,7);ctx.fillStyle='#101d2de8';ctx.fill();ctx.strokeStyle=color+'55';ctx.stroke();ctx.fillStyle=color;ctx.fillText(text,q.x,q.y)}
function stageBounds(){
 if(EXAMPLES_PAGE){const r=$('#exampleViewport').getBoundingClientRect();return {left:r.left+8,right:r.right-8,top:r.top+8,bottom:r.bottom-8}}
 if(W<781&&languageDetailOpen()){const r=$('#explorer').getBoundingClientRect(),panel=detail.getBoundingClientRect();return {left:Math.max(18,r.right+12),right:W-16,top:82,bottom:panel.top-12}}
 if(W<781){const r=$('#explorer').getBoundingClientRect();return {left:18,right:W-18,top:clamp(r.bottom+16,H*(P.mode==='strategy'?.36:.40),H*.56),bottom:H-66}}
 const r=$('#explorer').getBoundingClientRect(),withSide=!!P.detail;
 const right=withSide?detail.getBoundingClientRect().left-20:W*.95;
 return {left:r.right+16,right,top:115,bottom:H-103};
}
function poseTargets(){
 const mobile=W<781;
 const hero=mobile?[.53,.75,2.65,.76,0,0]:[.69,.55,2.65,.84,0,0];
 const anatomy=mobile?[.53,.76,2.65,.74,0,0]:[.69,.56,2.65,.87,0,0];
 const b=stageBounds(),cx=(b.left+b.right)/2/W,cy=(b.top+b.bottom)/2/H;
 let pose;
 if(P.mode==='mind'){
  if(P.axis===null)pose=[cx,cy,3.35,mobile?.83:.85,0,0];
  else {const a=AX[P.axis].angle,compact=languageDetailOpen();pose=[cx-(compact?.012:.025),cy,2.15,compact?.82:mobile?1.0:.98,Math.cos(a)*1.05,Math.sin(a)*1.05]}
 } else if(P.mode==='body')pose=[cx,cy+.04,1.35,mobile?.86:1.15,0,0];
 else if(P.mode==='strategy'){
  const heading=$('.demo-heading')?.getBoundingClientRect(),footer=$('.demo-caption')?.getBoundingClientRect();
  const top=heading&&heading.bottom>b.top?heading.bottom+12:b.top+170,bottom=footer&&footer.top>top?footer.top-12:b.bottom-170;
  const unit=Math.min(Math.max(180,b.right-b.left)/4.8,Math.max(200,b.bottom-b.top)/5.4);
  pose=[cx,(top+bottom)/2/H,1.3,clamp(Math.min((bottom-top)/(3.8*unit),(b.right-b.left)/(7.6*unit)),.25,mobile?.6:.75),1.1,0];
  // Fit the tall target and the placed branch without changing task coordinates.
  if(EXAMPLES_PAGE&&currentExample().environment==='vegetation'){pose[3]*=mobile?.9:.72;pose[4]=1.6;pose[2]=1.5}
  else if(EXAMPLES_PAGE&&currentExample().environment==='road')pose[3]*=.76;
  else if(EXAMPLES_PAGE&&currentExample().environment==='corner'){pose[3]*=.78;pose[4]=.2;pose[5]=-1.25;}
  else if(EXAMPLES_PAGE)pose[3]*=.9;
 }
 else pose=[cx,cy+.005,2.7,mobile?.76:.74,0,0];
 const x=scrollPos,smooth=t=>t*t*(3-2*t);
 return x<1?mix(hero,anatomy,smooth(x)):mix(anatomy,pose,smooth(x-1));
}
// Each ability is an independently colored, upward-widening, gently warped cone.
function peakPoint(axis,level,theta,mini=false){
 const angle=AX[axis].angle, radial=.42+level*.225, spread=.095+Math.pow(level/5,1.2)*1.12;
 const radialSize=spread*.81,warp=1+.075*Math.sin(theta*3+axis*.7+level*.2);
 let x=Math.cos(angle)*radial+Math.cos(angle)*Math.cos(theta)*radialSize*warp-Math.sin(angle)*Math.sin(theta)*spread*warp;
 let z=Math.sin(angle)*radial+Math.sin(angle)*Math.cos(theta)*radialSize*warp+Math.cos(angle)*Math.sin(theta)*spread*warp;
 let y=.45+level*.66+.055*Math.sin(theta*2+axis)*level/5;
 if(mini){x*=.72;z*=.72;y=2.9+(y-.45)*.54}
 return [x,y,z];
}
function peakCenter(axis,level,mini=false){const a=AX[axis].angle,r=.42+level*.225;return [Math.cos(a)*r*(mini?.72:1),mini?2.9+level*.66*.54:.45+level*.66,Math.sin(a)*r*(mini?.72:1)]}
function drawMind(alpha=1,mini=false){
 ctx.save();ctx.globalAlpha=alpha;const polys=[];
 const mapped=P.detail==='route'&&P.routeBranch!==null?ROUTES[P.route].branches[P.routeBranch].maps:[];
 for(let axis=0;axis<AX.length;axis++){
  const color=AX[axis].color,weight=mini?.45:selectedWeight[axis];
  for(let level=0;level<=5;level++){
   const points=Array.from({length:49},(_,i)=>peakPoint(axis,level,i*TAU/48,mini));
   const highlight=!mini&&axis===P.axis&&(P.hoverLevel===level||P.level===level)||mapped.some(([a,l])=>a===axis&&l===level);
   stroke3(points,color,highlight?2.3:level===5?1.15:.65,weight*(highlight?.98:level===5?.85:.42),true);
   if(level>0)for(let i=0;i<16;i++){
    const a=i*TAU/16,b=(i+1)*TAU/16,ps=[peakPoint(axis,level-1,a,mini),peakPoint(axis,level,a,mini),peakPoint(axis,level,b,mini),peakPoint(axis,level-1,b,mini)];
    polys.push({ps,color,weight,d:ps.reduce((n,p)=>n+project(p).d,0)/4});
   }
   if(highlight){const q=project(peakCenter(axis,level,mini));glow(q.x,q.y,20,color,.4);circle(q.x,q.y,3,color)}
  }
  for(let i=0;i<12;i++)stroke3(Array.from({length:26},(_,j)=>peakPoint(axis,j/5,i*TAU/12,mini)),color,.7,weight*.45);
  const q=project(peakCenter(axis,0,mini));glow(q.x,q.y,10,color,.3*weight);circle(q.x,q.y,2,color);
 }
 polys.sort((a,b)=>a.d-b.d).forEach(p=>stroke3(p.ps,null,0,p.weight*.65,true,p.color+'08'));
 // Sparse at the base; cross-capability edges appear only at higher levels.
 if(P.axis===null||mini){
  for(const [a,b,l] of [[0,7,3],[1,7,4],[3,7,4],[2,6,4],[0,5,5],[5,6,5],[4,3,5],[1,2,5]]){
   const start=peakCenter(a,l,mini),end=peakCenter(b,l,mini),points=Array.from({length:25},(_,i)=>{const t=i/24,p=mix(start,end,t);p[1]+=.12*Math.sin(t*Math.PI);return p});
   stroke3(points,'#c4d9f3',.8,mini?.22:.42,false,null,[3,5]);
   const pos=mix(start,end,(time*.16+a*.13)%1);const q=project(pos);circle(q.x,q.y,1.5,'#d4e5ff');
  }
 }
 if(!mini&&P.axis===null){
  for(let j=0;j<ROUTES.length;j++){
   if(coverageOpacity[j]<.01)continue;const r=ROUTES[j];
   const ps=r.coverage.map((value,i)=>{const a=AX[i].angle,radius=.65+value*2.2;return [Math.cos(a)*radius,3.91+j*.035,Math.sin(a)*radius]});
   stroke3(ps,r.color,1.6,coverageOpacity[j]*.85,true,r.color+'15');
   for(const p of ps){const q=project(p);circle(q.x,q.y,2.2,r.color)}
  }
 }
 ctx.restore();
}
function positionLabel(el,x,y,bounds){
 const half=el.offsetWidth/2,hh=el.offsetHeight/2;
 const xx=clamp(x,bounds.left+half,bounds.right-half),yy=clamp(y,bounds.top+hh,bounds.bottom-hh);
 el.style.left=xx+'px';el.style.top=yy+'px';return {x:xx,y:yy,w:half*2,h:hh*2};
}
function updateOverlay(){
 if(P.section!==2)return;const b=stageBounds();
 if(P.mode==='strategy'){const el=$('#strategyStage');if(el){el.style.left=b.left+'px';el.style.top=b.top+'px';el.style.width=(b.right-b.left)+'px';el.style.height=(b.bottom-b.top)+'px'}return}
 if(P.mode==='mind'&&P.axis===null){
  const placed=[];
  // Anchor labels outside the crown, with local collision avoidance.
  for(let i=0;i<overlayItems.length;i++){
   const a=AX[i].angle,q=project([Math.cos(a)*2.9,3.93,Math.sin(a)*2.9]);
   let y=q.y;for(let t=0;t<6;t++){const collision=placed.find(p=>Math.abs(p.x-q.x)<(p.w+overlayItems[i].offsetWidth)/2+7&&Math.abs(p.y-y)<(p.h+overlayItems[i].offsetHeight)/2+7);if(!collision)break;y+=(y<H*cam.y?-1:1)*(overlayItems[i].offsetHeight+8)}
   const r=positionLabel(overlayItems[i],q.x,y,b);placed.push(r);line(q.x,q.y,r.x,r.y,AX[i].color+'65',.7);
  }
 } else if(P.mode==='mind'&&P.axis!==null){
  const a=AX[P.axis],small=W<781;
  const compact=languageDetailOpen();
  const labelX=compact?b.right-23:small?(b.left+b.right)/2+35:b.left+(b.right-b.left)*.67;
  const top=b.top+(small?20:25),bottom=b.bottom-(small?20:40);
  let previousY=Infinity;
  for(let level=0;level<=5;level++){
   const el=overlayItems[level],anchor=project(peakCenter(P.axis,level));
   const labelY=compact?Math.min(anchor.y,previousY-el.offsetHeight-4):lerp(bottom,top,level/5);
   const r=positionLabel(el,labelX,labelY,b);previousY=r.y;
   line(anchor.x,anchor.y,r.x-r.w/2,r.y,a.color+'80',.85);circle(anchor.x,anchor.y,2.6,a.color);
   el.classList.toggle('active',P.level===level||P.hoverLevel===level);
  }
  ctx.font='9px monospace';ctx.fillStyle='#8ca4c6';ctx.textAlign='left';ctx.fillText(compact?'LANGUAGE / L0–L5':'L0 → L5 / CAPABILITY EXPANSION',b.left+8,b.top-10);
 } else if(P.mode==='evolution'){
  let previousBottom=b.top;
  for(const i of [2,1,0]){const el=overlayItems[i],q=project([0,2.95+i*(.48+growth/4*.16)+.03,0]);
   const r=positionLabel(el,q.x,Math.max(q.y,previousBottom+el.offsetHeight/2+5),b);previousBottom=r.y+r.h/2;
   if(Math.abs(q.y-r.y)>3)line(q.x,q.y,r.x+r.w/2,r.y,SYSTEMS[i].color+'66',.7);
   el.classList.toggle('active',P.hoverSystem===i);
  }
 } else if(P.mode==='body'){

  for(let i=0;i<overlayItems.length;i++){
   const el=overlayItems[i];el.hidden=i>P.hardware;if(el.hidden)continue;
   const p=window.atlasRobot?.hardwareAnchors?.[i]||[0,1,0];
   const q=project(p),x=i%2?b.left+(b.right-b.left)*.18:b.left+(b.right-b.left)*.8;
   const r=positionLabel(el,x,b.bottom-30-i*(b.bottom-b.top-60)/5,b);line(q.x,q.y,r.x,r.y,'#8be0ce80');circle(q.x,q.y,3,'#8be0ce');
  }
 }
}
function drawRobot(alpha,dt){
 window.atlasRobot?.setHardware(P.section===2&&['body','evolution'].includes(P.mode)?P.hardware:4);
 window.atlasRobot?.draw(ctx,{width:W,height:H,pixelRatio:dpr,scale,x:cam.x,y:cam.y,target:cam.target,yaw,pitch,alpha,
  environmentType:P.section===2&&P.mode==='evolution'?['indoor','outdoor','factory','terrain'][P.environment]:null,
  focusX:cam.focusX,focusZ:cam.focusZ,dt,motion:P.motion,selected:P.mode==='body'&&P.detail==='body'?P.level:null,...(P.mode==='strategy'&&P.section===2?demoRobotOptions():{})});
}
function screenChip(x,y,text,color,bounds){
 ctx.font=`${W<781?9:10}px sans-serif`;const width=ctx.measureText(text).width+16;
 x=clamp(x,bounds.left+width/2,bounds.right-width/2);y=clamp(y,bounds.top+14,bounds.bottom-14);
 roundedRect(x-width/2,y-12,width,24,6);ctx.fillStyle='#0e1b2ded';ctx.fill();ctx.strokeStyle=color+'55';ctx.stroke();ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y);
}
// Projected scenery shares the robot camera; presets cross-fade without changing its state.
function sceneBox(x,z,w,d,h,color){
 const a=[x,0,z],b=[x+w,0,z],c=[x+w,0,z+d],d0=[x,0,z+d];
 const up=p=>[p[0],h,p[2]];
 stroke3([a,b,up(b),up(a)],color,1,.7,true,color+'12');
 stroke3([b,c,up(c),up(b)],color,1,.65,true,color+'0c');
 stroke3([up(a),up(b),up(c),up(d0)],color,1,.8,true,color+'18');
 stroke3([d0,up(d0)],color,1,.35);
}
function drawEnvironment(){
 const bounds=stageBounds();ctx.save();ctx.beginPath();ctx.rect(bounds.left,bounds.top,bounds.right-bounds.left,bounds.bottom-bounds.top);ctx.clip();
 environmentOpacity.forEach((alpha,i)=>{
  if(alpha<.005)return;ctx.save();ctx.globalAlpha=alpha*.72;const c=ENVIRONMENTS[i].color;

  if(i===0){
   stroke3([[-4,0,-3],[-4,2.1,-3],[4,2.1,-3],[4,0,-3]],c,1,.65);stroke3([[-4,2.1,-3],[-4,2.1,3],[-4,0,3]],c,1,.45);
   stroke3([[.5,0,-3],[.5,1.7,-3],[1.45,1.7,-3],[1.45,0,-3]],c,1,.75);
   sceneBox(-3.3,-1.9,1.5,.8,.7,c);sceneBox(2.3,-1.9,1.2,.6,1.1,c);sceneBox(-3,1.5,.6,.7,.55,c);
  }else if(i===1){
   for(const x of [-1.6,1.6])stroke3([[x,.02,-6],[x,.02,5]],c,1.3,.6);
   for(let z=-5;z<5;z+=1.1)stroke3([[0,.02,z],[0,.02,z+.5]],c,1,.35);
   sceneBox(-4,-3,1.5,1.4,2,c);sceneBox(2.8,-4,1.8,1.6,2.8,c);
   for(const [x,z] of [[-2.8,1.5],[3,1],[-3.5,-.5]]){stroke3([[x,0,z],[x,1.2,z]],c,2,.8);stroke3([[x-.4,.7,z],[x,1.7,z],[x+.4,.7,z]],c,1,.6,true,c+'15')}
   const z=-2+(time*.15)%3;stroke3([[2,0,z],[2,.7,z]],c,2,.8);const head=project([2,.85,z]);circle(head.x,head.y,3,c);
  }else if(i===2){
   for(const x of [-1.7,1.7])stroke3([[x,.02,-5],[x,.02,4]],c,2,.7);
   for(let z=-4;z<4;z+=.45)stroke3([[-1.9,.03,z],[-1.7,.03,z+.2]],c,1,.8);
   sceneBox(-3.7,-2,1.5,1.4,1.5,c);sceneBox(2.3,-2.5,1.6,1.2,.9,c);sceneBox(2.3,.6,1.6,.8,.65,c);
   for(let n=0;n<6;n++)stroke3([[2.3+n*.3,.68,.6],[2.3+n*.3,.68,1.4]],c,1,.7);
   stroke3([[-3.7,1.5,-2],[-3.7,2,-2],[-2.6,2,-2],[-2.6,1,-2]],c,2,.8);
  }else{
   for(let z=-5;z<5;z+=.45){const pts=[];for(let x=-6;x<=6;x+=.2)pts.push([x,.08+.14*Math.sin(x*1.2+z)*Math.cos(z*.7),z]);stroke3(pts,c,.8,.4)}
   for(const [x,z] of [[-2.9,-1.7],[3.1,1.2],[-3.6,2.8]])stroke3([[x-.35,.05,z],[x,.38,z-.2],[x+.4,.03,z+.2]],c,1,.65,true,c+'13');
  }
  ctx.restore();
 });
 ctx.restore();
 const e=ENVIRONMENTS[P.environment];ctx.font='10px sans-serif';ctx.textAlign='right';ctx.fillStyle=e.color;ctx.fillText(e.name.toUpperCase()+' / '+e.jp,bounds.right-8,bounds.bottom-10);
}
function systemHit(x,y){
 let best=null,distance=13;
 for(const hit of ringHits){const pts=hit.points;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);if(d<distance){distance=d;best=hit.layer}}}
 return best;
}

function drawEvolution(){
 ringHits=[];const b=bodyGrowth,m=growth/4,tech=P.view==='technology';
 const radius=.94+b*.34;stroke3(ring(radius,.07),'#8be0ce',2,.9,true,'#8be0ce0a');
 const caps=HARDWARE.slice(0,P.hardware+1).flatMap(h=>h.cap);
 for(let i=0;i<caps.length;i++){
  const a=-Math.PI/2+i*TAU/caps.length,q=project([Math.cos(a)*radius,.08,Math.sin(a)*radius]);
  glow(q.x,q.y,10,'#8be0ce',.25);circle(q.x,q.y,3,'#8be0ce');
 }
 // Hardware changes the available modules; reasoning changes the use of those modules.
 for(let layer=0;layer<3;layer++){
  const y=2.95+layer*(.48+m*.16),r=.62+b*.11+(layer===2?m*.85:layer===1?m*.18:0);
  const col=SYSTEMS[layer].color;
  stroke3(ring(r,y),'#' + col.slice(1),1.5,.85,true,col+'10');
  for(let i=0;i<8;i++){
   const a=i*TAU/8,p=[Math.cos(a)*r,y,Math.sin(a)*r],q=project(p);circle(q.x,q.y,2,col);
   if(layer<2){const upperY=2.95+(layer+1)*(.48+m*.16);stroke3([p,[p[0],upperY,p[2]]],col,.6,.25)}
  }
  ringHits.push({layer,points:ring(r,y).map(project)});
 }
 flow([-.62,3.95+m*.25,0],[-.62,3.38,0],'#c6b2fa',Math.round(7-P.maturity*.05),.18);
 flow([.62,3.38,0],[.62,3.95+m*.25,0],'#8be0ce',2,.18);
 flow([-.45,2.9,0],[-.45,1.8,0],'#f0bf87',3,.24);
 const tasks=availableTasks();
 for(let i=0;i<tasks.length;i++){
  const a=i*TAU/Math.max(tasks.length,5)+time*.025,r=1.6+m*.85,p=[Math.cos(a)*r,4.48+m*.35,Math.sin(a)*r],q=project(p);
  const center=[0,4.3,0];stroke3([center,p],'#d7bd81',.7,.25);glow(q.x,q.y,10,'#e4c88e',.3);circle(q.x,q.y,2.5,'#e4c88e');
 }
 caption([0,4.95+m*.2,0],tech?'REASONING × SKILL COMPOSITION':'同じ身体で広がるタスク','#dcc594',W<781?9:11);


}
function branchLabels(){
 for(const [p,text,mode,col] of [[[0,4.7,0],'The Mind','mind','#b6baff'],[[0,.9,0],'Body','body','#8be0ce']]){
  const q=project(p);ctx.font='12px sans-serif';const w=ctx.measureText(text).width+32;roundedRect(q.x-w/2,q.y-16,w,32);ctx.fillStyle='#102135ed';ctx.fill();ctx.strokeStyle=col+'88';ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,q.x,q.y);frameHits.push({x:q.x-w/2,y:q.y-16,w,h:32,mode});
 }
}
function draw(dt){
 if((P.mode!=='evolution'&&!(EXAMPLES_PAGE&&P.mode==='strategy'))||P.section!==2)window.atlasRobot?.suspendEnvironment();
 const t=poseTargets(),ease=reduced.matches?1:1-Math.exp(-dt*.007);
 for(const [i,k] of ['x','y','target','zoom','focusX','focusZ'].entries())cam[k]=lerp(cam[k],t[i]*(k==='zoom'?P.zoom:1),ease);
 yaw+=Math.atan2(Math.sin(P.yaw-yaw),Math.cos(P.yaw-yaw))*ease;pitch=lerp(pitch,P.pitch,ease);
 const b=stageBounds(),stageWidth=Math.max(180,b.right-b.left),stageHeight=Math.max(200,b.bottom-b.top);
 const baseScale=Math.min(W/(W<781?5.6:9.1),H/(W<781?6.2:6.0));
 const exploreScale=P.mode==='mind'?Math.min(stageWidth/5.1,stageHeight/4.5):Math.min(stageWidth/4.8,stageHeight/5.4);
 scale=lerp(baseScale,exploreScale,clamp(scrollPos-1,0,1))*cam.zoom;
 background();frameHits=[];ringHits=[];
 const v=clamp(scrollPos-1,0,1);
 if(P.section<2||v<1){floor(1);drawRobot(P.mode==='mind'?1-v:1,dt);drawMind(1-v,true);flow([0,2.65,0],[0,2.93,0],'#c6d9ff',3,.16);if(P.section===1)branchLabels()}
 if(v>.01){
  if(P.mode==='mind'){floor(.12);drawMind(v,false)}
  else if(P.mode==='body'){floor(.6,1.0+bodyGrowth*.34);drawRobot(v,dt)}
  else {
   if(P.mode==='evolution'&&!window.atlasRobot?.ready)drawEnvironment();
   if(P.mode!=='strategy')floor(.35,1.0+bodyGrowth*.34);
   // The 3D world fills the canvas; only diagram annotations stay in the stage.
   drawRobot(v,dt);
   if(P.mode==='evolution')drawEvolution();
   else {ctx.save();ctx.beginPath();ctx.rect(b.left,b.top,b.right-b.left,b.bottom-b.top);ctx.clip();drawStrategyScene();drawStrategy();ctx.restore()}
  }
 }
 updateOverlay();
}
function animate(now){
 const dt=Math.min(50,now-last);last=now;
 if(P.motion&&!document.hidden){time+=dt/1000;if(P.auto&&!pointer)P.yaw+=dt*.00012;
  if(P.playing&&P.section===2){playElapsed+=dt;if(playElapsed>1900){playElapsed=0;if(P.hardware<4)setHardware(P.hardware+1,false);else{P.playing=false;updateEvolutionDOM()}}}
 }
 const ease=reduced.matches?1:1-Math.exp(-dt*.007);
 environmentOpacity=environmentOpacity.map((v,i)=>lerp(v,i===P.environment?1:0,ease));
 growth=lerp(growth,P.thinking,ease);bodyGrowth=lerp(bodyGrowth,P.hardware,ease);
 for(let i=0;i<3;i++)coverageOpacity[i]=lerp(coverageOpacity[i],P.coverage[i]?1:0,ease);
 for(let i=0;i<AX.length;i++)selectedWeight[i]=lerp(selectedWeight[i],P.axis===null?1:P.axis===i?1:.04,ease);
 draw(dt);requestAnimationFrame(animate);
}
canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,touch:e.pointerType==='touch'};canvas.setPointerCapture(e.pointerId);P.auto=false;syncHUD();hideTooltip()});
canvas.addEventListener('pointermove',e=>{
 if(!pointer){if(P.mode==='evolution'&&P.section===2){const hit=systemHit(e.clientX,e.clientY);if(hit!==null){showSystemTooltip(hit,canvas,e);canvas.style.cursor='pointer';return}else if(P.hoverSystem!==null)hideTooltip()}canvas.style.cursor=frameHits.some(h=>e.clientX>=h.x&&e.clientX<=h.x+h.w&&e.clientY>=h.y&&e.clientY<=h.y+h.h)?'pointer':'grab';return}
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5)pointer.moved=true;
 if(pointer.moved){P.yaw+=(e.clientX-pointer.lx)*.008;if(!pointer.touch)P.pitch=clamp(P.pitch+(e.clientY-pointer.ly)*.005,-.35,1.42);canvas.classList.add('drag')}
 pointer.lx=e.clientX;pointer.ly=e.clientY;
});
canvas.addEventListener('pointerup',e=>{if(pointer&&!pointer.moved){const system=systemHit(e.clientX,e.clientY);if(system!==null&&P.mode==='evolution'){openSystem(system)}const h=frameHits.find(h=>e.clientX>=h.x&&e.clientX<=h.x+h.w&&e.clientY>=h.y&&e.clientY<=h.y+h.h);if(h)setMode(h.mode,true)}pointer=null;canvas.classList.remove('drag')});
canvas.addEventListener('pointerleave',()=>{if(P.hoverSystem!==null)hideTooltip()});
canvas.addEventListener('pointercancel',()=>{pointer=null;canvas.classList.remove('drag')});
$$('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
$$('[data-enter]').forEach(b=>b.onclick=()=>setMode(b.dataset.enter==='brain'?'mind':'body',true));
$('#enterLab')?.addEventListener('click',()=>setMode('evolution',true));
$('#openLanguage')?.addEventListener('click',()=>{selectAxis(0);selectLevel(0);go(2)});
$('#zoomIn').onclick=()=>P.zoom=clamp(P.zoom*1.13,.65,1.65);$('#zoomOut').onclick=()=>P.zoom=clamp(P.zoom/1.13,.65,1.65);
$('#motion').onclick=()=>{P.motion=!P.motion;if(!P.motion)P.playing=false;syncHUD();updateEvolutionDOM();updateDemoDOM()};
$('#orbit').onclick=()=>{P.auto=!P.auto;syncHUD()};
$('#reset').onclick=()=>{P.zoom=1;if(P.section===2)modeCamera();else{P.yaw=.53;P.pitch=.18;P.auto=!reduced.matches}syncHUD()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hideTooltip();if(P.detail)closeDetail();else if(P.axis!==null)topView()}if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();P.auto=false;P.yaw+=e.key==='ArrowLeft'?-.15:.15;syncHUD()}});
window.addEventListener('scroll',updateScroll,{passive:true});window.addEventListener('resize',resize);
reduced.addEventListener('change',()=>{if(reduced.matches){P.motion=false;P.auto=false;P.playing=false;syncHUD();updateEvolutionDOM();updateDemoDOM()}});
// Read-only state for validating the relationships without exposing robot control.
window.capabilityAtlas={getState:()=>({mode:P.mode,view:P.view,axis:P.axis,level:P.level,route:P.route,routeBranch:P.routeBranch,coverage:P.coverage.slice(),hardware:P.hardware,thinking:P.thinking,maturity:P.maturity,environment:ENVIRONMENTS[P.environment].name,environmentBlend:environmentOpacity.slice(),systemEntries:[0,1,2].map(systemEntries),branches:MIND_BRANCHES.map((b,i)=>branchState(i)),strategy:P.strategy,demo:P.demo,demoScenario:P.demoScenario,demoStep:P.demoStep,demoPlaying:P.demoPlaying,demoEffect:demoVisual().s.effect,exampleCase:EXAMPLES_PAGE?exampleKey():null,exampleEnvironment:EXAMPLES_PAGE?currentExample().environment:null,exampleSystems:EXAMPLES_PAGE?(P.view==='technology'?currentExample().tech:currentExample().cap):null,skills:availableSkills(),tasks:availableTasks().map(t=>t.name),camera:{pitch,yaw,...cam},motion:P.motion,playing:P.playing})};
if(EXAMPLES_PAGE){P.section=2;P.mode='strategy';P.hardware=4;P.motion=false;P.auto=false;scrollPos=2;resetDemo();modeCamera()}
renderUI();resize();syncHUD();requestAnimationFrame(animate);

// Direct return from the language case pages to the corresponding technology layer.
if(!EXAMPLES_PAGE){const params=new URLSearchParams(location.search),lv=params.get("language");if(lv!==null&&/^[0-5]$/.test(lv)){P.section=2;scrollPos=2;selectAxis(0);if(params.get("view")==="technology")switchView("technology");selectLevel(+lv);requestAnimationFrame(()=>$("#s2").scrollIntoView({behavior:"instant"}))}}
