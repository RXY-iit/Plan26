// Host the original presentation animations without the slide deck or media.
'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
let jev=location.hash==='#jev';
let step=1,slide=10,decisionCases=[0,0,0],decisionStarts=[0,0,0],decisionManual=[false,false,false];
let elapsed=0,previous=performance.now(),paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function setDemo(){
jev=location.hash==='#jev';
$('#p7').hidden=jev;$('#shared-router').hidden=jev;$('#shared-decision').hidden=!jev;
document.body.classList.toggle('jev-demo',jev);
$('#demo-name').textContent=jev?'JEV · Command Parse / Intent Routing':'Embedding · 意味ベクトルと三層解析';
$('#source-note').textContent=jev?'Symposium1125 の Command Parse アニメーション・設計ケースを再利用。質問は同じ入力に対して一括で判断します。0.98 等はモデル出力の例で、正答率ではありません。ライブ推論・実機実行は行いません。複合 TaskGraph の出力は L2 / L3 への接続も示します。':'Symposium1125 のベクトル図・段階表示を再利用。座標・類似度は説明用で、実測性能ではありません。閾値による分岐は「Embedding Simulator」で確認できます。';
if(!jev)buildParser();
}
setDemo();
function paint(){if(jev)decisionPaint(elapsed);else parserPaint(elapsed)}
function sync(){ $('#pause').textContent=paused?'▶ 再生':'Ⅱ 一時停止';$('#pause').setAttribute('aria-pressed',String(paused)); }
$('#replay').onclick=()=>{elapsed=0;decisionStarts=[0,0,0];paused=false;sync();paint()};
$('#pause').onclick=()=>{paused=!paused;sync()};
$('#shared-decision').addEventListener('click',e=>{const b=e.target.closest('[data-decision-case]');if(!b)return;decisionCases[0]=+b.dataset.decisionCase;decisionStarts[0]=0;decisionManual[0]=false;elapsed=0;paused=matchMedia('(prefers-reduced-motion: reduce)').matches;if(paused)elapsed=4;sync();paint()});
if(paused)elapsed=4;sync();paint();
function tick(now){if(!paused&&!document.hidden&&elapsed<4){elapsed+=Math.min(.1,(now-previous)/1000);paint()}previous=now;requestAnimationFrame(tick)}
requestAnimationFrame(tick);

addEventListener('hashchange',()=>{elapsed=paused?4:0;decisionStarts=[0,0,0];decisionManual=[false,false,false];setDemo();paint()});
