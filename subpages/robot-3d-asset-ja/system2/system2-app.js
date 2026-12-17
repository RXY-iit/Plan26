/* System 2 · Robot Agent Harness — immersive detail page.
   Same camera/projection as the Capability Atlas so the GLB robot (robot-model.bundle.js) and the canvas diagrams line up. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const canvas=$('#world'),ctx=canvas.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const UNIT_PER_M=2.2; // conceptual scale for distances drawn in the demo scenes

const S={section:0,step:[0,0,0,0],zoom:1,yaw:.55,pitch:.2,auto:!reduced.matches,motion:!reduced.matches,
 variant:'forklift',demoStep:0,demoT:0,demoPlay:false,matrix:null,evHL:null,evHover:null};
let W=0,H=0,dpr=1,scale=100,yaw=S.yaw,pitch=S.pitch,time=0,last=performance.now(),scrollPos=0,pointer=null,hits=[],inside=0;
const cam={x:.66,y:.56,target:2.4,zoom:.8,focusX:0,focusZ:0};
const R={x:0,z:0,h:0}; // smoothed robot pose

/* ---------- views ---------- */
function view(sec,step){
 // [screen x, screen y, look-at height, zoom, focusX, focusZ], orientation, orbit
 const D={pose:[.66,.56,2.4,.78,0,0],yaw:.55,pitch:.2,orbit:true};
 if(sec===0&&step===0)return {pose:[.585,.6,3.35,.66,0,0],yaw:.22,pitch:.2,orbit:false};
 if(sec<=1)return D;
 if(sec===2){
  if(step===3)return {pose:[.68,.57,2.55,.72,0,0],yaw:.5,pitch:.3,orbit:true};
  return {pose:[.6,.58,.35,.5,0,0],yaw:.32,pitch:.86,orbit:false};
 }
 if(step===1)return {pose:[.66,.58,2.6,.66,0,0],yaw:.55,pitch:.5,orbit:true};
 if(step===2)return {pose:[.66,.56,1.7,.82,0,0],yaw:.9,pitch:.24,orbit:true};
 if(sec===3&&step===0)return {pose:[.68,.64,1.7,.72,0,0],yaw:.55,pitch:.46,orbit:false};
 return {pose:[.66,.57,2.5,.72,0,0],yaw:.55,pitch:.26,orbit:true};
}
// Flat chapters sit "inside" the robot: the camera dives into the onboard computer and the scene fades out.
const insideOf=sec=>sec===1||(sec===3&&S.step[3]>0)||(sec===0&&S.step[0]>0)?1:0;
function applyView(){const v=view(S.section,S.step[S.section]);S.yaw=v.yaw;S.pitch=v.pitch;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw))}
function poseFor(sec){
 const mobile=W<781,p=view(sec,S.step[sec]).pose.slice();
 if(mobile){p[0]=.5;p[1]=.78;p[3]*=.78}
 return p;
}

/* ---------- projection (identical to the Atlas) ---------- */
function project(p){let [x,y,z]=p;x-=cam.focusX;y-=cam.target;z-=cam.focusZ;const X=x*Math.cos(yaw)-z*Math.sin(yaw),Z=x*Math.sin(yaw)+z*Math.cos(yaw),Y=y*Math.cos(pitch)-Z*Math.sin(pitch),D=y*Math.sin(pitch)+Z*Math.cos(pitch),f=8/Math.max(2,8-D);return {x:W*cam.x+X*scale*f,y:H*cam.y-Y*scale*f,d:D,f}}
function stroke3(points,color,width=1,alpha=1,closed=false,fill=null,dash=[]){if(!points.length)return;ctx.save();ctx.globalAlpha*=alpha;ctx.beginPath();points.forEach((p,i)=>{const q=project(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});if(closed)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()}ctx.restore()}
function circle(x,y,r,color){if(r<=0)return;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()}
function hex(a){return Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0')}
function glow(x,y,r,color,alpha=.3){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+hex(alpha));g.addColorStop(1,color+'00');circle(x,y,r,g)}
const ring=(r,y=0,x=0,z=0,n=64)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n),y,z+r*Math.sin(i*TAU/n)]);
const arc=(r,y,a0,a1,x=0,z=0,n=40)=>Array.from({length:n+1},(_,i)=>{const a=lerp(a0,a1,i/n);return [x+r*Math.cos(a),y,z+r*Math.sin(a)]});
function flow(a,b,color,count=3,speed=.2,alpha=1){stroke3([a,b],color,1,.45*alpha,false,null,[3,5]);if(!S.motion&&count>1)count=1;for(let i=0;i<count;i++){const q=project(mix(a,b,(time*speed+i/count)%1));ctx.save();ctx.globalAlpha*=alpha;glow(q.x,q.y,8,color,.3);circle(q.x,q.y,1.8,color);ctx.restore()}}
function node(p,color,r=3.2,on=true,alpha=1){const q=project(p);ctx.save();ctx.globalAlpha*=alpha;if(on){glow(q.x,q.y,r*4.5,color,.32);circle(q.x,q.y,r,color)}else{ctx.beginPath();ctx.arc(q.x,q.y,r,0,TAU);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke()}ctx.restore();return q}
function font(size=11,weight=500){ctx.font=`${weight} ${size}px Inter,-apple-system,"Segoe UI","Hiragino Sans","Yu Gothic",Meiryo,sans-serif`}
function tag(x,y,text,color,{size=11,sub=null,align='center',alpha=1,act=null,active=false,hl=null}={}){
 ctx.save();ctx.globalAlpha*=alpha;font(size,500);const w1=ctx.measureText(text).width;let w=w1;if(sub){font(size-2,400);w=Math.max(w,ctx.measureText(sub).width)}w+=22;const h=sub?size*2.9:size*2.3;
 const left=align==='left'?x:align==='right'?x-w:x-w/2;ctx.beginPath();ctx.roundRect(left,y-h/2,w,h,8);ctx.fillStyle=active?'#1b2b47f2':'#0f1b2ce6';ctx.fill();ctx.strokeStyle=color+(active?'cc':'55');ctx.lineWidth=1;ctx.stroke();
 ctx.textBaseline='middle';ctx.textAlign='left';font(size,500);ctx.fillStyle=active?'#f4f8ff':color;ctx.fillText(text,left+11,sub?y-size*.62:y);
 if(sub){font(size-2,400);ctx.fillStyle='#93a5c2';ctx.fillText(sub,left+11,y+size*.72)}
 ctx.restore();if(act&&alpha>.3)hits.push({x:left,y:y-h/2,w,h,act,hl});return {left,w,h};
}
function caption3(p,text,color,opts={}){const q=project(p);return tag(q.x,q.y,text,color,opts)}
function sideLabel(points,text,color,opts={}){ // label beside the rightmost projected point of a ring
 let best=null;for(const p of points){const q=project(p);if(!best||q.x>best.x)best=q}
 const x=best.x+26,y=best.y;ctx.save();ctx.globalAlpha*=opts.alpha??1;ctx.beginPath();ctx.moveTo(best.x+3,y);ctx.lineTo(x,y);ctx.strokeStyle=color+'77';ctx.stroke();ctx.restore();
 return tag(x,y,text,color,{...opts,align:'left'});
}
function hitCircle(q,r,act){hits.push({x:q.x-r,y:q.y-r,w:2*r,h:2*r,act})}
let seed=511;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const stars=Array.from({length:140},()=>[rand(),rand(),rand()]);
function background(){ctx.fillStyle='#080d16';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W*cam.x,H*.53,0,W*cam.x,H*.53,Math.max(W,H)*.62);g.addColorStop(0,'#211f45');g.addColorStop(.32,'#172440');g.addColorStop(1,'#080d16');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(const [x,y,r] of stars){ctx.globalAlpha=.12+r*.25;circle(x*W,y*H,.3+r*.7,'#c9d3f5')}ctx.globalAlpha=1}
function floor(alpha=1,radius=3.1){ctx.save();ctx.globalAlpha=alpha;for(let i=-9;i<=9;i++){stroke3([[i,0,-9],[i,0,9]],'#7b9abf',.6,.08);stroke3([[-9,0,i],[9,0,i]],'#7b9abf',.6,.08)}for(const r of [.75,1.3,2.1,radius])stroke3(ring(r,.01),'#7d90c9',.8,.3,true);const a=time*.12;stroke3(Array.from({length:25},(_,i)=>[(radius-.02)*Math.cos(a+i*.018),.03,(radius-.02)*Math.sin(a+i*.018)]),'#b6a2ff',1.7,.6);ctx.restore()}
function demoFloor(alpha=1){ctx.save();ctx.globalAlpha=alpha;for(let x=-4.5;x<=4.51;x+=.5)stroke3([[x,0,-2.6],[x,0,2.6]],'#7b9abf',.6,Math.abs(x%2)<.01?.16:.07);for(let z=-2.5;z<=2.51;z+=.5)stroke3([[-4.5,0,z],[4.5,0,z]],'#7b9abf',.6,Math.abs(z%2)<.01?.16:.07);stroke3([[-4.5,0,-2.6],[4.5,0,-2.6],[4.5,0,2.6],[-4.5,0,2.6]],'#8fb0dc',1,.35,true);ctx.restore()}

/* boxes & props, sorted around the robot layer */
let props=[];
function box(cx,cz,w,d,h,color,{alpha=1,fill=.08,y0=0,dash=[]}={}){
 const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,b=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],t=b.map(p=>[p[0],y0+h,p[2]]);
 stroke3(t,color,1.1,alpha,true,color+hex(fill*alpha*2.2),dash);stroke3(b,color,.8,alpha*.6,true,null,dash);for(let i=0;i<4;i++)stroke3([b[i],t[i]],color,.9,alpha*.8,false,null,dash);
 for(const s of [[[x0,y0,z0],[x1,y0,z0],[x1,y0+h,z0],[x0,y0+h,z0]],[[x0,y0,z1],[x1,y0,z1],[x1,y0+h,z1],[x0,y0+h,z1]],[[x0,y0,z0],[x0,y0,z1],[x0,y0+h,z1],[x0,y0+h,z0]],[[x1,y0,z0],[x1,y0,z1],[x1,y0+h,z1],[x1,y0+h,z0]]])stroke3(s,null,0,alpha,true,color+hex(fill*alpha));
}
function prop(cx,cz,fn){props.push({d:project([cx,.8,cz]).d,fn})}
function cylinder(cx,cz,r,h,color,alpha=1){stroke3(ring(r,0,cx,cz,28),color,.8,alpha*.6,true);stroke3(ring(r,h,cx,cz,28),color,1,alpha,true,color+hex(.12*alpha));for(let i=0;i<8;i++){const a=i*TAU/8;stroke3([[cx+r*Math.cos(a),0,cz+r*Math.sin(a)],[cx+r*Math.cos(a),h,cz+r*Math.sin(a)]],color,.6,alpha*.45)}}
function shelf(cx,cz,w,d,h,color,alpha=1){box(cx,cz,w,d,h,color,{alpha,fill:.035});for(const y of [h*.34,h*.67])stroke3([[cx-w/2,y,cz-d/2],[cx+w/2,y,cz-d/2],[cx+w/2,y,cz+d/2],[cx-w/2,y,cz+d/2]],color,.8,alpha*.7,true,color+hex(.05*alpha))}
function forklift(cx,cz,alpha=1){const c='#f2c46f';box(cx+.15,cz,.8,.95,.85,c,{alpha,fill:.1});box(cx+.25,cz,.42,.8,.55,c,{alpha:alpha*.8,fill:.04,y0:.85});stroke3([[cx-.28,0,cz-.32],[cx-.28,1.85,cz-.32]],c,1.4,alpha);stroke3([[cx-.28,0,cz+.32],[cx-.28,1.85,cz+.32]],c,1.4,alpha);for(const z of [-.22,.22])stroke3([[cx-.28,.08,cz+z],[cx-.95,.08,cz+z]],c,2,alpha)}

/* Human figures in the style of the Examples factory workers (3d-view/example-scenery.js):
   box legs / torso / arms, a sphere head and a hard hat, drawn with opaque shaded faces. */
const HUMAN_COL={body:'#b8a56a',limb:'#526b7d',skin:'#b59a87',hat:'#c9a45b',tablet:'#22324a'};
function shade(c,k){const n=parseInt(c.slice(1),16),f=v=>Math.round(clamp(v*k,0,255)).toString(16).padStart(2,'0');return '#'+f(n>>16&255)+f(n>>8&255)+f(n&255)}
function solidBox(c,u0,v0,hu,hv,y0,h,ang,color,alpha){
 const ca=Math.cos(ang),sa=Math.sin(ang),P=(u,v,y)=>[c[0]+(u0+u)*ca-(v0+v)*sa,y,c[1]+(u0+u)*sa+(v0+v)*ca];
 const cs=[[-hu,-hv],[hu,-hv],[hu,hv],[-hu,hv]],b=cs.map(([u,v])=>P(u,v,y0)),tp=cs.map(([u,v])=>P(u,v,y0+h));
 const faces=[0,1,2,3].map(k=>({pts:[b[k],b[(k+1)%4],tp[(k+1)%4],tp[k]],s:[.78,.95,.66,.86][k]}));faces.push({pts:tp,s:1.08});
 faces.forEach(f=>f.d=f.pts.reduce((s,p)=>s+project(p).d,0)/4);faces.sort((x,y)=>x.d-y.d);
 for(const f of faces)stroke3(f.pts,shade(color,f.s*.7),.5,alpha,true,shade(color,f.s))
}
function ball(p,r,color,alpha,half=false){
 const q=project(p),R=r*scale*q.f;ctx.save();ctx.globalAlpha*=alpha;const g=ctx.createRadialGradient(q.x-R*.35,q.y-R*.4,R*.1,q.x,q.y,R);g.addColorStop(0,shade(color,1.25));g.addColorStop(1,shade(color,.7));
 ctx.beginPath();if(half){ctx.arc(q.x,q.y,R,Math.PI,TAU);ctx.lineTo(q.x+R*1.15,q.y);ctx.lineTo(q.x-R*1.15,q.y);ctx.closePath()}else ctx.arc(q.x,q.y,R,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.restore()
}
// p = [x,z], face = heading angle on the floor (0 → +x), walk = phase or null, tablet = holds a device
function person(p,face,alpha=1,{walk=null,tablet=false}={}){
 const sw=walk===null?0:Math.sin(walk)*.07,parts=[];
 const add=(u,v,hu,hv,y0,h,col)=>parts.push({d:project([p[0]+u*Math.cos(face)-v*Math.sin(face),y0+h/2,p[1]+u*Math.sin(face)+v*Math.cos(face)]).d,fn:()=>solidBox(p,u,v,hu,hv,y0,h,face,col,alpha)});
 add(sw,-.105,.08,.065,0,.77,HUMAN_COL.limb);add(-sw,.105,.08,.065,0,.77,HUMAN_COL.limb);
 add(0,0,.12,.18,.8,.56,HUMAN_COL.body);
 if(tablet){add(.2,-.13,.14,.05,1.0,.1,HUMAN_COL.limb);add(.2,.13,.14,.05,1.0,.1,HUMAN_COL.limb);add(.3,0,.04,.15,1.05,.2,HUMAN_COL.tablet)}
 else{add(-sw,-.235,.065,.06,.79,.55,HUMAN_COL.limb);add(sw,.235,.065,.06,.79,.55,HUMAN_COL.limb)}
 parts.sort((x,y)=>x.d-y.d).forEach(x=>x.fn());
 ball([p[0],1.51,p[1]],.14,HUMAN_COL.skin,alpha);ball([p[0],1.6,p[1]],.16,HUMAN_COL.hat,alpha,true);
}

/* ---------- robot ---------- */
let fwdAngle=null;
function forwardAngle(){if(fwdAngle!==null)return fwdAngle;const a=window.atlasRobot,cam=a?.hardwareAnchors?.[2],base=a?.anchors?.[4];if(!a?.ready||!cam||!base)return Math.PI/2;const dx=cam[0]-base[0],dz=cam[2]-base[2];if(Math.hypot(dx,dz)<.05)return Math.PI/2;fwdAngle=Math.atan2(dx,dz);return fwdAngle}
const headingFor=(dx,dz)=>Math.atan2(dx,dz)-forwardAngle(); // rotation.y that points the robot front along (dx,dz)
function robotWorld(local){const h=R.h,c=Math.cos(h),s=Math.sin(h);return [local[0]*c+local[2]*s+R.x,local[1],-local[0]*s+local[2]*c+R.z]}
function anchor(i,fallback){const a=window.atlasRobot?.hardwareAnchors?.[i];return robotWorld(a||fallback)}
const camAnchor=()=>anchor(2,[0,1.55,.45]),armAnchor=()=>anchor(4,[0,1.9,.2]),wheelAnchor=()=>anchor(0,[.35,.15,.35]),pcAnchor=()=>anchor(1,[0,1.1,0]);
function facing(){const a=forwardAngle()+R.h;return [Math.sin(a),Math.cos(a)]}
function drawRobot(dt,selected=null){
 const a=window.atlasRobot;
 if(a?.ready){a.setHardware(4);a.draw(ctx,{width:W,height:H,pixelRatio:dpr,scale,x:cam.x,y:cam.y,target:cam.target,yaw,pitch,alpha:1,focusX:cam.focusX,focusZ:cam.focusZ,dt,motion:S.motion,position:[R.x,0,R.z],heading:R.h,selected})}
 else {const c='#9ebdff';const [fx,fz]=facing();const o=(u,y,v)=>[R.x+fx*u-fz*v,y,R.z+fz*u+fx*v];
  const quad=(u0,u1,v0,v1,y)=>[o(u0,y,v0),o(u1,y,v0),o(u1,y,v1),o(u0,y,v1)];
  stroke3(quad(-.55,.55,-.45,.45,.45),c,1,.8,true,c+'14');stroke3(quad(-.55,.55,-.45,.45,.08),c,.8,.4,true);
  stroke3([o(-.2,.45,0),o(-.2,2.2,0)],c,2,.7);stroke3(quad(-.1,.25,-.18,.18,2.25),c,1,.8,true,c+'22');stroke3([o(-.2,1.7,0),o(.3,1.95,.1),o(.55,1.6,.1)],'#8be0ce',1.6,.8)}
}

/* ---------- demo playback ---------- */
const STEP_MS=3300,MOVE_MS=2300;
const curDemo=()=>DEMOS[Math.min(S.step[2],2)];
const steps=()=>demoSteps(curDemo().id,S.variant);
function stepStart(i){const st=steps(),d=curDemo();return i<=0?{p:d.start,face:d.face0}:st[i-1]}
function demoPose(){
 const st=steps(),i=clamp(S.demoStep,0,st.length-1),cur=st[i],prev=stepStart(i);
 const path=[prev.p,...(cur.via||[]),cur.p],segs=[];let total=0;
 for(let k=1;k<path.length;k++){const l=Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]);segs.push(l);total+=l}
 const moving=total>.02,t=reduced.matches?1:clamp(S.demoT/MOVE_MS,0,1),u=smooth(t)*total;
 let pos=cur.p,dir=null;
 if(moving){let acc=0;for(let k=0;k<segs.length;k++){if(u<=acc+segs[k]||k===segs.length-1){const f=segs[k]?clamp((u-acc)/segs[k],0,1):1;pos=[lerp(path[k][0],path[k+1][0],f),lerp(path[k][1],path[k+1][1],f)];dir=[path[k+1][0]-path[k][0],path[k+1][1]-path[k][1]];break}acc+=segs[k]}}
 const look=(p,f)=>headingFor(f[0]-p[0],f[1]-p[1]);
 let h=look(cur.p,cur.face);
 if(moving&&t<1){const hm=headingFor(dir[0],dir[1]),h0=look(prev.p,prev.face);h=t<.15?angLerp(h0,hm,t/.15):t>.85?angLerp(hm,h,(t-.85)/.15):hm}
 else if(!moving){const h0=look(prev.p,prev.face);h=angLerp(h0,h,clamp(S.demoT/900,0,1))}
 return {x:pos[0],z:pos[1],h};
}
function angLerp(a,b,t){const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*t}

/* ---------- scenes ---------- */
/* Overview: the Robot Agent as a brain drawn with particles, over the body.
   S2 = cerebrum = upper Agent (LLM + Robot Agent Harness, formerly Upper Side Agent)
   S1 = cerebellum + spinal cord = lower Agent and Skill Layer (ROS 2 · Robot Skill · Mission · Nav2)
   S0 = the body's real-time base (the brain metaphor has no counterpart for it). */
const HERO_ICON={
 spark:'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18',
 db:'M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3-3.1-3-7-3-7 1.3-7 3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
 layers:'m12 3 9 5-9 5-9-5zM3 13l9 5 9-5',
 tool:'M14.5 5.5a4 4 0 0 0-5.3 5.3L3.8 16.2a1.6 1.6 0 0 0 2.3 2.3l5.4-5.4a4 4 0 0 0 5.3-5.3l-2.4 2.4-2.2-.4-.4-2.2z',
 person:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
 loop:'M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5',
 doc:'M6 3h9l4 4v14H6zM9 11h7M9 15h7',
 flag:'M5 21V4M5 4h12l-2 4 2 4H5',
 nav:'M12 2 20 21 12 16 4 21z',
 pin:'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
 eye:'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
 cube:'m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
 shield:'M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6zM9 12l2 2 4-4',
 gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1',
 pulse:'M2 12h4l3-7 4 14 3-7h6',
 radar:'M12 12 19 5M12 21a9 9 0 1 1 9-9M12 16a4 4 0 1 1 4-4'
};
const heroPath={};for(const k in HERO_ICON)heroPath[k]=new Path2D(HERO_ICON[k]);
const BRAIN={c:[0,4.9,0],rx:1.32,ry:.8,rz:.98};
const LAYERS3=[
 {k:'S0',y:2.66,r:.95,c:C.orange,name:'S0 · 身体の基盤 ── 実時間制御',sub:'モーター制御 · 実時間制御 · センサー処理 ｜ 脳の比喩の外側',parts:[['gear','Motor'],['pulse','実時間制御'],['radar','Sensor']]},
 {k:'S1',y:3.55,r:1.35,c:C.mint,name:'S1 · 小脳＋脊髄 ── 下層 Agent・Skill Layer',sub:'「ロボットは今、何ができるのか？」 ｜ ROS 2 · Robot Skill · Mission · Nav2',parts:[['flag','Mission'],['nav','Nav2 制御'],['pin','Localization'],['eye','Perception'],['cube','Robot Skill'],['shield','Safety Check']]},
 {k:'S2',y:BRAIN.c[1]-.1,r:1.95,c:C.purple,name:'S2 · 大脳 ── 上層 Agent',sub:'「システムは長期的に何をすべきか？」 ｜ LLM ＋ Robot Agent Harness',parts:[['spark','LLM 推論'],['db','Memory'],['layers','Context'],['tool','Tool Use'],['person','Human 対話'],['loop','Recovery'],['doc','Agent Skill']]}
];
// local shape → world point
function brainPt(dx,dy,dz,s=1){let y=dy<0?dy*.62:dy;const w=1+.045*Math.sin(9*Math.atan2(dy,dx)+6*dz)*Math.cos(7*dz+2*dx);return [BRAIN.c[0]+dx*BRAIN.rx*w*s,BRAIN.c[1]+y*BRAIN.ry*w*s,BRAIN.c[2]+(dz*BRAIN.rz*w+Math.sign(dz)*.05)*s]}
const CB={c:[-.86,BRAIN.c[1]-.68,0],rx:.46,ry:.27,rz:.66};
const brainDots=[],cbDots=[],stemDots=[];
{let sd=97;const rr=()=>{sd=(1664525*sd+1013904223)>>>0;return sd/4294967296};
 for(let i=0;i<1150;i++){const u=rr()*2-1,t=rr()*TAU,s=Math.sqrt(1-u*u),dx=s*Math.cos(t),dz=s*Math.sin(t),dy=u;if(Math.abs(dz)<.04&&dy>-.2)continue;const k=.9+rr()*.1;brainDots.push({p:brainPt(dx,dy,dz,k),ph:rr()*TAU,s:rr()})}
 for(let i=0;i<190;i++){const u=rr()*2-1,t=rr()*TAU,s=Math.sqrt(1-u*u),fol=1+.06*Math.sin(u*22);cbDots.push({p:[CB.c[0]+s*Math.cos(t)*CB.rx*fol,CB.c[1]+u*CB.ry,CB.c[2]+s*Math.sin(t)*CB.rz*fol],ph:rr()*TAU,s:rr()})}
 for(let i=0;i<150;i++){const f=rr(),a=rr()*TAU,p=stemAt(f),r=lerp(.13,.05,f)*Math.sqrt(rr());stemDots.push({p:[p[0]+Math.cos(a)*r,p[1],p[2]+Math.sin(a)*r],ph:rr()*TAU,s:rr()})}}
function stemAt(f){const a=[-.36,BRAIN.c[1]-.4,0],b=[-.12,3.4,0],c=[0,2.4,0];const u=1-f;return [u*u*a[0]+2*u*f*b[0]+f*f*c[0],u*u*a[1]+2*u*f*b[1]+f*f*c[1],0]}
function sulci(){const out=[];for(const s of [1,-1])for(let k=0;k<6;k++){const ph=.3+k*.24,pts=[];for(let i=0;i<=46;i++){const al=.08+i/46*(Math.PI-.16),f=ph+.07*Math.sin(7*al+k*1.7),dx=Math.sin(f)*Math.cos(al),dy=Math.cos(f),dz=s*Math.sin(f)*Math.sin(al);pts.push(brainPt(dx,dy,dz))}out.push(pts)}
 // central sulcus (front/back divide) on each hemisphere
 for(const s of [1,-1]){const pts=[];for(let i=0;i<=30;i++){const f=.05+i/30*1.45,al=Math.PI*.52+.12*Math.sin(i*.9);pts.push(brainPt(Math.sin(f)*Math.cos(al),Math.cos(f),s*Math.sin(f)*Math.sin(al)))}out.push(pts)}return out}
const SULCI=sulci();
const CBLINES=[-.55,-.25,.05,.35,.62].map(u=>{const s=Math.sqrt(1-u*u);return Array.from({length:49},(_,i)=>{const t=i/48*TAU;return [CB.c[0]+s*Math.cos(t)*CB.rx,CB.c[1]+u*CB.ry,CB.c[2]+s*Math.sin(t)*CB.rz]})});
function dots(list,color,a,size=1.5){const cd=project(BRAIN.c).d;ctx.save();for(const o of list){const q=project(o.p),depth=clamp(.55+(q.d-cd)*.55,.18,1),tw=S.motion?.7+.3*Math.sin(time*1.6+o.ph):.85;ctx.globalAlpha=a*depth*tw*(.55+o.s*.45);circle(q.x,q.y,size*(.7+o.s*.6)*q.f,color)}ctx.restore()}
function heroBadge(p,ic,label,color,a,front){const q=project(p),s=Math.max(18,22*q.f);ctx.save();ctx.globalAlpha=a*(front?1:.42);
 glow(q.x,q.y,s*1.3,color,front?.18:.06);ctx.beginPath();ctx.roundRect(q.x-s/2,q.y-s/2,s,s,6);ctx.fillStyle='#0f1b2cee';ctx.fill();ctx.strokeStyle=color+(front?'cc':'66');ctx.lineWidth=1;ctx.stroke();
 ctx.translate(q.x-s*.3,q.y-s*.3);ctx.scale(s*.6/24,s*.6/24);ctx.strokeStyle=color;ctx.lineWidth=1.9;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(heroPath[ic]);ctx.setTransform(dpr,0,0,dpr,0,0);
 font(9.5,front?600:500);ctx.fillStyle=front?'#e8efff':color;ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(label,q.x,q.y+s/2+4);ctx.restore()}
function sceneHero(a){
 const mob=W<781;
 // rings carrying each layer's parts
 LAYERS3.forEach((L,k)=>stroke3(ring(L.r,L.y),L.c,1,.45*a,true,L.c+'08',[4,6]));
 // body base glow
 stroke3(ring(.55,2.4),C.orange,1.2,.5*a,true,C.orange+'14');
 // brain: cerebrum (S2), cerebellum + spinal cord (S1)
 SULCI.forEach(pts=>stroke3(pts,'#c6b2fa',1,.42*a));
 dots(brainDots,'#c6b2fa',a,1.55);
 CBLINES.forEach(pts=>stroke3(pts,'#8be0ce',1,.5*a));
 dots(cbDots,'#8be0ce',a,1.3);dots(stemDots,'#8be0ce',a,1.25);
 const stem=Array.from({length:21},(_,i)=>stemAt(i/20));stroke3(stem,'#8be0ce',1,.35*a);
 // signals: S2 → S1 → S0 down the spinal cord, results back up
 if(S.motion)for(let i=0;i<3;i++){const f=(time*.22+i/3)%1,q=project(stemAt(f));ctx.save();ctx.globalAlpha=a;glow(q.x,q.y,9,'#c6b2fa',.35);circle(q.x,q.y,1.8,'#efe8ff');ctx.restore()}
 flow([.3,3.55,.2],[.3,BRAIN.c[1]-.5,.2],'#8be0ce',2,.2,a);
 if(!mob){const q=project([.4,4.05,.22]);ctx.save();ctx.globalAlpha=a*.85;font(9,500);ctx.fillStyle='#f3a6c8';ctx.textAlign='left';ctx.fillText('非同期監視 · 必要時のみ介入',q.x+8,q.y);ctx.restore()}
 // icon badges orbiting each layer
 const cd=k=>project([0,LAYERS3[k].y,0]).d;
 LAYERS3.forEach((L,k)=>{L.parts.forEach(([ic,n],i)=>{const ang=i*TAU/L.parts.length+time*(.05+k*.012)+k*.9,p=[Math.cos(ang)*L.r,L.y+(k===2?-.05:0),Math.sin(ang)*L.r];
   stroke3([p,[0,L.y,0]],L.c,.5,.12*a);heroBadge(p,ic,n,L.c,a,project(p).d>cd(k)-.05)});
  sideLabel(ring(L.r,L.y),mob?L.name.split(' ── ')[0]:L.name,L.c,{size:mob?9:11,sub:mob?null:L.sub,alpha:a})});
}
function goalMarker(p,color,a,label=null,r=.45){stroke3(ring(r,.02,p[0],p[1],48),color,1.2,.7*a,true,color+'10');stroke3([[p[0],0,p[1]],[p[0],1.1,p[1]]],color,1,.6*a);stroke3([[p[0],1.1,p[1]],[p[0]+.32,1.0,p[1]],[p[0],.9,p[1]]],color,1,.8*a,true,color+'40');if(label)caption3([p[0],1.45,p[1]],label,color,{size:10,alpha:a*.9})}
function senseCone(a,len=2.3,spread=.5,color='#8fc6ff',dirOffset=0,from=null,downTo=.1){
 const o=from||camAnchor(),[fx,fz]=facing(),base=Math.atan2(fx,fz)+dirOffset,pts=[o];
 for(let i=0;i<=12;i++){const ang=base-spread+2*spread*i/12;pts.push([o[0]+Math.sin(ang)*len,downTo,o[2]+Math.cos(ang)*len])}
 stroke3(pts,color,.8,.55*a,true,color+hex(.1*a));
}
function leaseRing(a,label=true){const pts=ring(.78,.05,R.x,R.z,60);ctx.save();ctx.lineDashOffset=-time*14;stroke3(pts,'#efb879',2,.85*a,true,null,[7,6]);ctx.restore();if(label)caption3([R.x,.05,R.z-0.95],'CONTROL LEASE','#efb879',{size:9,alpha:a})}
function lidarScan(a){const n=48,sweep=(time*1.6)%TAU;for(let i=0;i<n;i++){const ang=i*TAU/n,q=project([R.x+Math.cos(ang)*2.1,.06,R.z+Math.sin(ang)*2.1]);const near=Math.abs(Math.atan2(Math.sin(ang-sweep),Math.cos(ang-sweep)))<.35;ctx.globalAlpha=a*(near?.9:.3);circle(q.x,q.y,near?2:1.2,'#8be0ce')}ctx.globalAlpha=1;stroke3([[R.x,.06,R.z],[R.x+Math.cos(sweep)*2.1,.06,R.z+Math.sin(sweep)*2.1]],'#8be0ce',1,.5*a)}
function costmap(cx,cz,a,ghost=false){for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const x=cx+i*.25,z=cz+j*.25,core=Math.abs(i)<=2&&Math.abs(j)<=2,ring_=Math.max(Math.abs(i),Math.abs(j));if(ring_>4)continue;const col=core?'#ff8f7f':'#efb879',al=(core?.32:.12/(ring_-1.5))*a;stroke3([[x-.11,.02,z-.11],[x+.11,.02,z-.11],[x+.11,.02,z+.11],[x-.11,.02,z+.11]],null,0,1,true,col+hex(al))}if(ghost)caption3([cx,.5,cz-1.25],'costmap のみ占有','#ff8f7f',{size:9,alpha:a})}
function waitArc(a,progress){stroke3(arc(.95,.05,-Math.PI/2,-Math.PI/2+TAU*progress,R.x,R.z,60),'#e4c88e',2.2,.9*a);caption3([R.x,.05,R.z+1.2],'WAIT · 再観察','#e4c88e',{size:9,alpha:a})}
function measureLine(a,meters,lineX){const [fx,fz]=facing(),front=[R.x+fx*.82,.06,R.z+fz*.82],end=[lineX,.06,front[2]];stroke3([front,end],'#e4c88e',1.6,.9*a);for(const p of [front,end])stroke3([[p[0],.02,p[2]-.12],[p[0],.02,p[2]+.12]],'#e4c88e',1.4,.9*a);caption3([(front[0]+end[0])/2,.5,front[2]-.55],`停止線まで ${meters.toFixed(2)} m`,'#e4c88e',{size:10,alpha:a})}
function askCard(a){
 const q=project([R.x,3.3,R.z]),w=Math.min(250,W*.2),h=w*.62,x=q.x+30,y=Math.max(110,q.y-h-10);ctx.save();ctx.globalAlpha=a;
 ctx.beginPath();ctx.roundRect(x-8,y-26,w+16,h+60,12);ctx.fillStyle='#0f1a2cf2';ctx.fill();ctx.strokeStyle='#f3a6c888';ctx.stroke();
 font(10,600);ctx.fillStyle='#f3a6c8';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('ASK HUMAN · 固定画像',x,y-12);
 const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#2a3953');g.addColorStop(1,'#1a2436');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 ctx.fillStyle='#41536f';ctx.fillRect(x+w*.08,y+h*.18,w*.3,h*.72);ctx.fillRect(x+w*.62,y+h*.18,w*.3,h*.72);ctx.fillStyle='#5a6d8b';ctx.fillRect(x+w*.45,y+h*.05,w*.08,h*.9);
 ctx.fillStyle='#5b8fe8';ctx.fillRect(x+w*.3,y+h*.66,w*.12,h*.2);ctx.fillRect(x+w*.7,y+h*.66,w*.1,h*.18);
 for(const [lx,l,c] of [[.36,'A 推薦','#8be0ce'],[.75,'B','#9fb3d6']]){ctx.beginPath();ctx.arc(x+w*lx,y+h*.58,9,0,TAU);ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke();font(9,600);ctx.fillStyle=c;ctx.textAlign='center';ctx.fillText(l,x+w*lx,y+h*.4)}
 font(10,400);ctx.textAlign='left';ctx.fillStyle='#c5d2e8';ctx.fillText('どちらの青いケースですか？',x,y+h+16);ctx.restore();
}
function sceneDemo(a,dt){
 const d=curDemo(),st=steps(),i=clamp(S.demoStep,0,st.length-1),cur=st[i],fx=new Set(cur.fx),stepT=S.demoT;
 demoFloor(.95*a);
 const after=[];
 if(d.id==='failure'){
  prop(4.1,0,()=>shelf(4.1,0,.6,2.2,1.8,'#9fb3d6',a));goalMarker(d.goal,'#8be0ce',a*.9,'GOAL · Shelf');
  const forkOff=fx.has('gone-forklift')?3.4:fx.has('move-forklift')?smooth(clamp((stepT-700)/2200,0,1))*3.4:0;
  if(S.variant==='forklift'&&forkOff<3.39){const wz=-forkOff,moving=fx.has('move-forklift')&&forkOff>.01&&forkOff<3.3;prop(.6,wz,()=>person([.6,wz],moving?-Math.PI/2:Math.PI,a*(1-forkOff/3.6),{walk:moving?time*7:null}))}
  if(S.variant==='box')prop(.6,0,()=>box(.6,0,1.0,1.0,.9,'#d9a273',{alpha:a,fill:.12}));
  if(S.variant==='ghost'){const fade=fx.has('cleared')?0:fx.has('clear-costmap')?1-smooth(clamp((stepT-600)/2000,0,1)):1;if(fade>0&&(i>=1))costmap(.6,0,a*fade,fx.has('label')&&fade>.5)}
  else if(fx.has('costmap')&&!(S.variant==='forklift'&&forkOff>1))costmap(.6-0,-forkOff,a*.8);
  if(fx.has('nav')){const blocked=i<3&&!fx.has('gone-forklift')&&!fx.has('cleared')&&S.variant!=='box'||(S.variant==='box'&&i<3);stroke3([[R.x,.03,R.z],[d.goal[0],.03,d.goal[1]]],blocked&&i>0?'#ff8f7f':'#8be0ce',1.3,.6*a,false,null,[4,5])}
  if(fx.has('detour')||fx.has('nav2'))stroke3([[-1.05,.03,0],[-.6,.03,-1.4],[1.05,.03,-1.55],[2.75,.03,0]],'#efb879',1.4,.65*a,false,null,[5,4]);
  if(fx.has('detour')){goalMarker([1.05,-1.55],'#efb879',a*.8,'臨時 waypoint',.3)}
  if(fx.has('label')){const L={forklift:['作業者 · 動的','#f2c46f'],box:['箱 · 静的','#d9a273'],ghost:['物体なし · 地図の残像','#ff8f7f']}[S.variant];caption3([.6,2.35,0],L[0],L[1],{alpha:a})}
 }
 if(d.id==='flexible'){
  const lineX=d.goal[0]+.82+.05*UNIT_PER_M;
  prop(lineX+.75,.1,()=>box(lineX+.75,.1,1.0,2.0,1.0,'#9fb3d6',{alpha:a,fill:.05}));
  stroke3([[lineX,.025,-1.1],[lineX,.025,1.3]],'#ffd66e',3.2,.9*a);caption3([lineX,.02,-1.45],'停止線','#ffd66e',{size:9,alpha:a});
  if(fx.has('band'))stroke3([[lineX-.07*UNIT_PER_M,.02,-1.1],[lineX-.03*UNIT_PER_M,.02,-1.1],[lineX-.03*UNIT_PER_M,.02,1.3],[lineX-.07*UNIT_PER_M,.02,1.3]],'#8be0ce',.8,.9*a,true,'#8be0ce38');
  if(fx.has('nav'))stroke3([[R.x,.03,R.z],[1.55,.03,.05]],'#8be0ce',1.3,.6*a,false,null,[4,5]);
  if(fx.has('tol')||i===2){stroke3(ring(.25*UNIT_PER_M,.03,1.55,.05,48),'#9ebdff',1,.7*a,true,'#9ebdff0c',[3,4]);caption3([1.55,.03,.05+.25*UNIT_PER_M+.3],'Nav2 許容 0.25 m','#9ebdff',{size:9,alpha:a})}
  const meas=[...fx].find(f=>f.startsWith('measure:'));if(meas)after.push(()=>measureLine(a,+meas.split(':')[1],lineX));
 }
 if(d.id==='compose'){
  prop(2.6,-1.95,()=>shelf(2.6,-1.95,1.6,.6,1.8,'#9fb3d6',a));prop(2.6,1.95,()=>shelf(2.6,1.95,1.6,.6,1.8,'#9fb3d6',a));
  caption3([2.6,2.15,-1.95],'棚 A','#9fb3d6',{size:9,alpha:a});caption3([2.6,2.15,1.95],'棚 B','#9fb3d6',{size:9,alpha:a});
  prop(.2,-.42,()=>cylinder(.2,-.42,.27,2.3,'#8a9ab3',a));
  prop(2.5,-1.25,()=>box(2.5,-1.25,.42,.42,.4,'#5b8fe8',{alpha:a,fill:.35}));prop(2.55,1.3,()=>box(2.55,1.3,.36,.36,.34,'#5b8fe8',{alpha:a*.85,fill:.25}));
  if(fx.has('candidate')){caption3([2.5,.95,-1.25],'A','#8be0ce',{size:10,alpha:a});caption3([2.55,.9,1.3],'B','#9fb3d6',{size:10,alpha:a})}
  if(fx.has('route3'))stroke3([[-1.25,.03,.1],[.6,.03,.55],[1.3,.03,-.85]],'#efb879',1.4,.7*a,false,null,[5,4]);
 }
 // effects that follow the robot
 if(fx.has('trigger')){const k=(time*.8)%1;stroke3(ring(.6+k*1.2,.05,R.x,R.z,48),'#f3a6c8',1.6,(1-k)*.9*a,true);after.push(()=>caption3([R.x,3.0,R.z],'TRIGGER','#f3a6c8',{size:10,alpha:a}))}
 if(fx.has('scan'))lidarScan(a);
 if(fx.has('lease'))after.push(()=>leaseRing(a));
 if(fx.has('wait'))after.push(()=>waitArc(a,clamp(stepT/STEP_MS,0,1)));
 if(fx.has('cone'))after.push(()=>senseCone(a));
 if(fx.has('ground'))after.push(()=>senseCone(a,1.25,.35,'#8fc6ff',0,armAnchor(),.02));
 if(fx.has('fan')){const k=Math.floor((stepT/700)%3);after.push(()=>senseCone(a,2.6,.32,'#8fc6ff',[.55,0,-.55][k]))}
 if(fx.has('leftlook'))after.push(()=>senseCone(a,3.8,.18,'#8be0ce',Math.atan2(3.75,-1.35)-Math.atan2(...facing()),armAnchor(),.3));
 if(fx.has('ask'))after.push(()=>askCard(a));
 if(fx.has('verify')){const g=d.id==='flexible'?[R.x,R.z]:d.goal;after.push(()=>{stroke3(ring(d.id==='flexible'?.32:.25*UNIT_PER_M,.04,g[0],g[1],48),'#8be0ce',2,.9*a,true,'#8be0ce16');caption3([g[0],3.05,g[1]],'✓ 原目標で検証','#8be0ce',{alpha:a})})}
 return ()=>after.forEach(f=>f());
}
/* Evaluation overview: one column per axis around the robot; the expected level of each system stands on the column as a bar. */
function sceneEval(a){
 const E=system2Evaluation,AXS=E.AX,SY=E.SYS,R0=2.6,top=3.5,hl=S.evHover??S.evHL;
 stroke3(ring(R0,.02),'#9ebdff',.8,.18*a,true,null,[3,6]);
 AXS.forEach((ax,i)=>{
  const back=Math.atan2(-Math.cos(.55),-Math.sin(.55)),ang=back-.42+(i-1)*1.12,rr=i===1?R0+.45:R0,cx=Math.cos(ang)*rr,cz=Math.sin(ang)*rr,tx=-Math.sin(ang),tz=Math.cos(ang),on=hl===null||hl===i,al=a*(on?1:.42);
  stroke3([[0,.02,0],[cx,.02,cz]],ax.d,.8,.35*al,false,null,[3,5]);
  stroke3(ring(.62,.02,cx,cz,48),ax.d,1.1,.7*al,true,ax.d+hex(.07*al));
  stroke3([[cx,0,cz],[cx,top-.25,cz]],ax.d,hl===i?2:1.1,.6*al);
  // level ticks 1..4 on the column
  for(let lv=1;lv<=4;lv++){const y=.2+lv/4*2.3;stroke3([[cx-tx*.48,y,cz-tz*.48],[cx+tx*.48,y,cz+tz*.48]],ax.d,.6,.22*al,false,null,[2,4])}
  SY.forEach((s,j)=>{const lv=EVAL_DATA.expect[ax.k][j],h=.2+lv/4*2.3,bx=cx+tx*(j-1)*.36,bz=cz+tz*(j-1)*.36;
   box(bx,bz,.2,.2,h,s.d,{alpha:al,fill:.3});
   const q=project([bx,h+.16+(j===1?.2:0),bz]);ctx.save();ctx.globalAlpha=al;font(9,600);ctx.fillStyle=s.d;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(E.LV[lv],q.x,q.y);ctx.restore()});
  const q=project([cx,top,cz]);
  tag(q.x,q.y,`0${i+1}  ${ax.n}`,ax.d,{size:11,sub:hl===i?`${ax.jp} · ${ax.cases.join(' / ')} · 詳細 ↗`:`${ax.jp} · 詳細 ↗`,alpha:on?a:a*.6,active:hl===i,act:()=>setStep(3,i+1),hl:i});
 });
 const fa=Math.atan2(Math.cos(.55),Math.sin(.55)),q=project([Math.cos(fa)*1.25,.02,Math.sin(fa)*1.25]);ctx.save();ctx.globalAlpha=a*.8;font(9,500);ctx.fillStyle='#8ea4c8';ctx.textAlign='center';ctx.fillText('想定 · 実験前の占位 — 柱の高さ 1 Low → 4 Very High',q.x,q.y);ctx.restore();
}

/* ---------- frame ---------- */
function stageAlpha(sec){return clamp(1-Math.abs(scrollPos-sec)*2.4,0,1)}
function draw(dt){
 // camera follows the section blend
 const i0=Math.floor(scrollPos),i1=Math.min(3,i0+1),f=smooth(scrollPos-i0);let pose=mix(poseFor(i0),poseFor(i1),f);
 const ease=reduced.matches?1:1-Math.exp(-dt*.006);
 inside=lerp(inside,lerp(insideOf(i0),insideOf(i1),f),reduced.matches?1:1-Math.exp(-dt*.0035));
 const pc=window.atlasRobot?.hardwareAnchors?.[1]?.[1]??1.2,dive=smooth(clamp(inside*1.15,0,1));
 pose=mix(pose,[.5,.5,pc,4.2,0,0],dive);
 $('#inside').style.opacity=clamp((inside-.15)/.7,0,1).toFixed(3);
 ['x','y','target','zoom','focusX','focusZ'].forEach((k,i)=>cam[k]=lerp(cam[k],pose[i]*(k==='zoom'?S.zoom:1),ease));
 yaw+=Math.atan2(Math.sin(S.yaw-yaw),Math.cos(S.yaw-yaw))*ease;pitch=lerp(pitch,S.pitch,ease);
 scale=Math.min(W/(W<781?5.4:9.1),H/(W<781?6.4:6.0))*cam.zoom;
 // robot pose target
 const sec=Math.round(scrollPos),step=S.step[sec];let target={x:0,z:0,h:headingFor(Math.sin(.9),Math.cos(.9))};
 if(sec===2&&step<3)target=demoPose();
 const re=reduced.matches?1:1-Math.exp(-dt*.012);R.x=lerp(R.x,target.x,re);R.z=lerp(R.z,target.z,re);R.h=angLerp(R.h,target.h,re);
 background();hits=[];props=[];if(inside>.985)return;const a=stageAlpha(sec)*(1-clamp(inside*1.6,0,1));
 const demoScene=sec===2&&step<3;
 if(!demoScene)floor(.85);
 let post=null,sel=null;
 if(sec===0&&step===0)post=()=>sceneHero(a);
 if(sec===3&&step===0)post=()=>sceneEval(a);
 if(sec===2){post=sceneDemo(a,dt);sel=steps()[clamp(S.demoStep,0,steps().length-1)].sel??null}
 const rd=project([R.x,1,R.z]).d;props.sort((p,q)=>p.d-q.d);
 props.filter(p=>p.d<rd).forEach(p=>p.fn());drawRobot(dt,sel);props.filter(p=>p.d>=rd).forEach(p=>p.fn());
 if(post)post();
}
function animate(now){
 const dt=Math.min(50,now-last);last=now;
 if(S.motion&&!document.hidden){time+=dt/1000;if(S.auto&&!pointer&&view(S.section,S.step[S.section]).orbit)S.yaw+=dt*.00011}
 if(S.section===2&&S.step[2]<3){S.demoT+=dt;if(S.demoPlay&&S.demoT>STEP_MS){if(S.demoStep<steps().length-1){S.demoStep++;S.demoT=0;renderCopy(2)}else{S.demoPlay=false;renderCopy(2)}}}

 draw(dt);requestAnimationFrame(animate);
}

/* ---------- copy panels ---------- */
function tabs(sec){return `<div class="s2-tabs" role="tablist" aria-label="${SECTIONS[sec].name} の内容">${SECTIONS[sec].steps.map((s,i)=>`<button role="tab" data-step="${i}" aria-selected="${S.step[sec]===i}"><span class="n">0${i+1}</span>${s}</button>`).join('')}</div>`}
function head(sec,title,lede,cls=""){return `<div class="scene-index">${SECTIONS[sec].index} · ${String(S.step[sec]+1).padStart(2,"0")}</div><h2 class="${cls}">${title}</h2>${lede?`<p class="lede">${lede}</p>`:''}${tabs(sec)}`}
function copyDemos(){
 const s=S.step[2];
 const d=curDemo(),st=steps(),i=clamp(S.demoStep,0,st.length-1),cur=st[i];
 const events=[];let ev=0;st.slice(0,i+1).forEach((x,k)=>x.ev.forEach(e=>{ev++;events.push({ev,k,kind:e[0],text:e[1],api:e[2]})}));
 return head(2,`${d.title}<br><span>${d.en}.</span>`,d.intro,"sm")+
  `<div class="card" style="padding:10px 14px"><span class="k">TASK</span><b>${esc(d.task)}</b></div>
  ${d.variants?`<div class="seg" role="group" aria-label="原因">${d.variants.map(v=>`<button data-variant="${v.id}" style="--c:${d.color}" aria-pressed="${S.variant===v.id}">${v.name}<small>${v.jp}</small></button>`).join('')}</div>`:''}
  <div class="ctl"><button class="primary" data-demo-play>${S.demoPlay?'Ⅱ 一時停止':i===st.length-1?'↺ もう一度':'▶ System 2 を実行'}</button><button data-demo-prev aria-label="前の段階">←</button><button data-demo-next aria-label="次の段階">→</button><button data-demo-reset>リセット</button><span class="grow"></span><span class="count">${i+1} / ${st.length}</span></div>
  <ol class="timeline">${st.map((x,k)=>`<li class="${k<i?'done':k===i?'now':''}" style="--c:${d.color}"><button data-dstep="${k}"><span class="i">${String(k+1).padStart(2,'0')}</span>${x.t}<small>${x.sub}</small></button></li>`).join('')}</ol>
  <div class="judge" style="border-color:${d.color}"><span class="k">SYSTEM 2 · ${esc(cur.t)}</span>${cur.say}</div>
  ${cur.known?`<h4>handoff · known</h4><ul class="facts">${cur.known.map(k=>`<li style="--c:${d.color}">${esc(k)}</li>`).join('')}</ul>`:''}
  <h4>Analysis and actions</h4><div class="log" aria-label="イベントログ"><div><span>EV</span><span>API</span><span>内容</span></div>${events.map(e=>`<div class="${e.k===i?'new':''}" style="--c:${EVENT_KIND[e.kind][1]}"><span>#${e.ev}</span><span class="api">${e.api?'#'+e.api:'—'}</span><span><em>${EVENT_KIND[e.kind][0]}</em> ${esc(e.text)}</span></div>`).join('')}</div>
  <p class="concept-note">Event # はイベント番号、API # はモデル要求の番号。数値・回数はすべて説明用の想定。</p>
  <div class="placeholder"><span>▷</span><span><b>実験映像・実行ログ・観測データ</b>実証完了後に実際の結果へ差し替える予定</span><span class="badge">準備中</span></div>`;
}
const backgroundChapter = system2Background.mount($('#s0'),i=>setStep(0,i),()=>S.motion&&!reduced.matches);
const architecture = system2Architecture.mount($('#s1'),i=>setStep(1,i));
const evaluation = system2Evaluation.mount($('#s3'),i=>setStep(3,i),i=>{S.evHL=i});
function renderCopy(sec){
 if(sec===0){backgroundChapter.show(S.step[0]);return}
 if(sec===1){architecture.show(S.step[1]);return}
 if(sec===3){evaluation.show(S.step[3]);return}
 const el=$('#copy'+sec),top=el.scrollTop;
 el.innerHTML=copyDemos();
 renderPoints();
 el.scrollTop=top;
}
let ptsDemo=-1;
function renderPoints(){
 const r=Math.min(S.step[2],2);if(r===ptsDemo)return;ptsDemo=r;
 const order=POINTS.map((_,i)=>i); // fixed order; relevance only changes brightness
 $('#pts2').innerHTML=`<small>${DEMOS[r].name} で確かめる System 2 の優位性 <em>● 主な検証　○ 関連</em></small><div>${order.map(i=>{const v=MATRIX[r][i],h=HYPOTHESES[i];return `<span class="pt ${v==='●'?'p':v==='○'?'s':'n'}" style="--c:${h.color}"${S2UI.tip(`<small>point ${i+1} · ${MATRIX_NOTE[v]}</small><b>${esc(POINTS[i])}</b><p>${esc(h.text)}</p>`)}><i>point ${i+1}</i><b>${esc(POINTS[i])}</b><em>${v}</em></span>`}).join('')}</div>`;
}
function renderAll(){for(let i=0;i<4;i++)renderCopy(i)}

/* ---------- actions ---------- */
function setStep(sec,i,scroll=false){const n=SECTIONS[sec].steps.length;i=(i+n)%n;S.step[sec]=i;if(sec===2&&i<3){resetDemo(false)}if(sec===S.section)applyView();renderCopy(sec);if(scroll)go(sec);tell(SECTIONS[sec].name+' · '+SECTIONS[sec].steps[i])}
function resetDemo(play){S.demoStep=0;S.demoT=0;S.demoPlay=play}
function go(sec){const el=$('#s'+sec);window.scrollTo({top:el.offsetTop,behavior:reduced.matches?'auto':'smooth'})}
function tell(t){$('#announcement').textContent=t}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;const sec=+(b.closest('.s2-sec')?.id.slice(1)??S.section);
 if(d.go!==undefined){go(+d.go);return}
 if(d.step!==undefined){setStep(sec,+d.step);return}
 if(d.goStep){const [s,i]=d.goStep.split(':').map(Number);setStep(s,i,true);return}
 if(d.goDemo!==undefined){setStep(2,+d.goDemo);return}
 if(d.openArchitecture){setStep(1,0);if(architecture.openRecord(d.openArchitecture,1,false))go(1);return}
 if(d.variant){S.variant=d.variant;resetDemo(false);renderCopy(2);return}
 if(d.demoPlay!==undefined){const n=steps().length;if(S.demoPlay)S.demoPlay=false;else{if(S.demoStep>=n-1)resetDemo(true);else{S.demoPlay=true;if(S.demoT>STEP_MS)S.demoT=0}}renderCopy(2);return}
 if(d.demoPrev!==undefined){S.demoPlay=false;S.demoStep=Math.max(0,S.demoStep-1);S.demoT=0;renderCopy(2);return}
 if(d.demoNext!==undefined){S.demoPlay=false;S.demoStep=Math.min(steps().length-1,S.demoStep+1);S.demoT=0;renderCopy(2);return}
 if(d.demoReset!==undefined){resetDemo(false);renderCopy(2);return}
 if(d.dstep!==undefined){S.demoPlay=false;S.demoStep=+d.dstep;S.demoT=0;renderCopy(2);return}
});
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,dialog')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const k=e.key==='ArrowRight'?1:-1;setStep(S.section,S.step[S.section]+k)}
});

/* pointer: drag to rotate, click nodes */
canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,touch:e.pointerType==='touch'};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{
 if(!pointer){const h=hitAt(e.clientX,e.clientY);canvas.style.cursor=h?'pointer':'grab';const v=h?.hl??null;if(v!==S.evHover){S.evHover=v;evaluation.highlight(v??S.evHL)}return}
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5){pointer.moved=true;if(S.auto){S.auto=false;syncHUD()}}
 if(pointer.moved){S.yaw+=(e.clientX-pointer.lx)*.008;if(!pointer.touch)S.pitch=clamp(S.pitch+(e.clientY-pointer.ly)*.005,-.3,1.42);canvas.classList.add('drag')}
 pointer.lx=e.clientX;pointer.ly=e.clientY});
canvas.addEventListener('pointerup',e=>{if(pointer&&!pointer.moved){const h=hitAt(e.clientX,e.clientY);if(h)h.act()}pointer=null;canvas.classList.remove('drag')});
canvas.addEventListener('pointercancel',()=>{pointer=null;canvas.classList.remove('drag')});
function hitAt(x,y){for(let i=hits.length-1;i>=0;i--){const h=hits[i];if(x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)return h}return null}

/* HUD */
function syncHUD(){$('#s0').classList.toggle('chapter-motion',S.motion);$('#orbit').setAttribute('aria-pressed',S.auto);$('#motion').setAttribute('aria-pressed',S.motion);$('#motion').textContent=S.motion?'Ⅱ ANIMATION':'▶ ANIMATION'}
$('#zoomIn').onclick=()=>S.zoom=clamp(S.zoom*1.13,.6,1.7);$('#zoomOut').onclick=()=>S.zoom=clamp(S.zoom/1.13,.6,1.7);
$('#orbit').onclick=()=>{S.auto=!S.auto;syncHUD()};$('#motion').onclick=()=>{S.motion=!S.motion;syncHUD()};
$('#reset').onclick=()=>{S.zoom=1;S.auto=!reduced.matches;applyView();syncHUD()};

/* scroll & resize */
function updateScroll(){
 const secs=[0,1,2,3].map(i=>$('#s'+i));let i=0;while(i<2&&scrollY>=secs[i+1].offsetTop)i++;
 const distance=secs[i+1].offsetTop-secs[i].offsetTop;
 const extra=i<2?Math.max(0,distance-H):0;
 scrollPos=clamp(i+Math.max(0,scrollY-secs[i].offsetTop-extra)/Math.max(1,distance-extra),0,3);
 const sec=Math.round(scrollPos);if(sec!==S.section){S.section=sec;applyView();if(sec!==2)S.demoPlay=false;renderCopy(2)}
 $$('[data-go]').forEach(b=>b.classList.toggle('active',+b.dataset.go===sec));$('#hudScene').textContent=SECTIONS[sec].hud;
}
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,1.6);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);updateScroll()}
addEventListener('scroll',updateScroll,{passive:true});addEventListener('resize',resize);
reduced.addEventListener?.('change',()=>{if(reduced.matches){S.motion=false;S.auto=false;syncHUD()}});

/* Chapter links, including navigation between fragments in the same document. */
const chapterHashes={'#background':0,'#research':0,'#architecture':1,'#demos':2,'#evaluation':3};
function followChapterHash(){
 const sec=chapterHashes[location.hash];
 if(sec!==undefined)window.scrollTo({top:$('#s'+sec).offsetTop,behavior:'instant'});
}
addEventListener('hashchange',followChapterHash);
renderAll();resize();applyView();yaw=S.yaw;pitch=S.pitch;syncHUD();
requestAnimationFrame(followChapterHash);
requestAnimationFrame(animate);
window.system2Page={seek:ms=>{S.demoT=ms},getState:()=>({section:S.section,step:S.step.slice(),demoStep:S.demoStep,robotReady:!!window.atlasRobot?.ready,hits:hits.length})};
})();
