import * as THREE from '../web/vendor/three.module.js';
import { EXAMPLE_SCENERY, buildExampleScenery } from './example-scenery.js';

// Original WebGL implementation: no downloaded scenery, textures, or extra engine.
export const ENVIRONMENT_PRESETS={
 farm:{seed:415,roughness:.2,density:.8,lighting:1.1,fogDensity:.018,wind:.35,palette:{ground:'#5a5038',vegetation:'#6b8152',rock:'#6b6860',sky:'#182c3a',horizon:'#667363',accent:'#d7c79a'}},
 indoor:{seed:174,roughness:.15,density:.7,lighting:1,fogDensity:.028,wind:0,palette:{ground:'#293c48',vegetation:'#526c70',rock:'#425964',sky:'#111d31',horizon:'#3b5265',accent:'#80c9d2'}},
 outdoor:{seed:731,roughness:.7,density:.8,lighting:1,fogDensity:.009,wind:.7,palette:{ground:'#36483d',vegetation:'#345d50',rock:'#46515b',sky:'#102138',horizon:'#455c6c',accent:'#bacbb1'}},
 factory:{seed:246,roughness:.1,density:.8,lighting:1.1,fogDensity:.025,wind:0,palette:{ground:'#303e49',vegetation:'#345556',rock:'#405766',sky:'#141f30',horizon:'#465868',accent:'#deb276'}},
 terrain:{seed:918,roughness:1,density:.8,lighting:1,fogDensity:.016,wind:.45,palette:{ground:'#76664f',vegetation:'#6f7160',rock:'#6b6860',sky:'#182637',horizon:'#978773',accent:'#d6be8c'}}
};
const QUALITY={low:{segments:64,trees:32,grass:320,rocks:55,scale:.5},medium:{segments:112,trees:72,grass:1200,rocks:110,scale:.72},high:{segments:176,trees:120,grass:2400,rocks:180,scale:1}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const noiseGLSL=`
float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*noise2(p);p=mat2(.8,-.6,.6,.8)*p*2.03;a*=.5;}return v;}
`;
const vertex=`
uniform float uTime,uWind,uBlade;
varying vec3 vWorld,vNormal;varying float vVariation;
void main(){vec3 p=position;vec3 n=normal;float phase=0.;
#ifdef USE_INSTANCING
 phase=instanceMatrix[3].x+instanceMatrix[3].z*1.7;
 p.x+=sin(uTime*1.15+phase+p.y)*uWind*uBlade*p.y*p.y*.12;
 p.z+=sin(uTime*.7+phase*.6)*uWind*uBlade*p.y*.06;
 vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);
 mat3 im=mat3(instanceMatrix);n/=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]));n=im*n;
#else
 vec4 world=modelMatrix*vec4(p,1.);
#endif
 vVariation=fract(sin(phase*13.7)*437.1);vNormal=normalize(mat3(modelMatrix)*n);vWorld=world.xyz;
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const fragment=`
uniform vec3 uColor,uFog,uAccent;uniform float uTime,uWind,uLight,uFogDensity,uStyle,uKind,uEmission;
varying vec3 vWorld,vNormal;varying float vVariation;
${noiseGLSL}
void main(){vec3 p=vWorld,n=normalize(vNormal);vec3 sun=normalize(vec3(-.55,.8,.35));float grain=noise2(p.xz*8.);vec3 base=uColor*(.9+.18*grain+.15*vVariation);
 if(uStyle<.5){
  float broad=fbm(p.xz*.23);base=mix(uColor*.76,uColor*1.3,broad);
  if(uKind==1.){float road=1.-smoothstep(1.25,1.65,abs(p.z-1.4*sin(p.x*.1)));base=mix(base,vec3(.12,.16,.18)*(1.+grain*.12),road);float edge=(1.-smoothstep(.025,.065,abs(abs(p.z-1.4*sin(p.x*.1))-1.3)))*road;float dash=(1.-smoothstep(.025,.05,abs(p.z-1.4*sin(p.x*.1))))*step(.5,fract(p.x*.28));base=mix(base,uAccent*.65,max(edge*.6,dash));}
  if(uKind==4.){base*=.8+.2*smoothstep(.15,.5,abs(fract(p.z*1.6)-.5));}
  if(uKind==3.){float ripple=sin(p.x*14.+p.z*3.+fbm(p.xz*.5)*8.+uTime*uWind*.035);base*=.93+.07*ripple;float grit=step(.84,grain);base=mix(base,uColor*.55,grit*.35);}
  if(uKind==0.||uKind==2.){vec2 cell=abs(fract(p.xz*.6)-.5);float seam=smoothstep(.475,.495,max(cell.x,cell.y));base*=1.-seam*.3;float reflection=exp(-pow(abs(p.x)-6.,2.)*.8)*(.25+.75*pow(max(0.,cos(p.z*.55)),10.));base+=uAccent*reflection*.055;}
  float contact=1.-.45*exp(-dot(p.xz,p.xz)*1.2);base*=contact;
 }else if(uStyle==2.){base*=.85+.3*noise2(p.xz*1.8+p.y*.4);}
 float diffuse=max(dot(n,sun),0.);vec3 viewDir=normalize(cameraPosition-p);float spec=pow(max(dot(n,normalize(sun+viewDir)),0.),uStyle<.5?36.:22.)*.13;
 vec3 lit=base*(.48+.66*diffuse)*uLight+uAccent*spec+base*uEmission;
 float distanceToEye=length(cameraPosition-p);float fog=1.-exp(-distanceToEye*uFogDensity*(.75+.55*exp(-max(p.y,0.)*.2)));
 lit=mix(lit,uFog,clamp(fog,0.,.98));gl_FragColor=vec4(lit,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const skyFragment=`uniform vec3 uTop,uHorizon;uniform float uTime,uWind;varying vec3 vWorld;${noiseGLSL}
void main(){vec3 d=normalize(vWorld-cameraPosition);float h=max(d.y,0.);vec3 c=mix(uHorizon,uTop,pow(h,.45));float sun=pow(max(dot(d,normalize(vec3(-.55,.4,-.7))),0.),60.);c+=vec3(.5,.36,.22)*sun*.3;vec2 cloudUV=d.xz/max(.15,d.y+.25)*1.5;float clouds=smoothstep(.52,.75,fbm(cloudUV+vec2(uTime*uWind*.006,0.)));c=mix(c,uHorizon*1.22,clouds*smoothstep(.02,.3,h)*.28);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function lattice(x,z,seed){const n=Math.sin(x*127.1+z*311.7+seed*.013)*43758.5453;return n-Math.floor(n)}
function noise(x,z,seed){const a=Math.floor(x),b=Math.floor(z),fx=smooth(0,1,x-a),fz=smooth(0,1,z-b);return THREE.MathUtils.lerp(THREE.MathUtils.lerp(lattice(a,b,seed),lattice(a+1,b,seed),fx),THREE.MathUtils.lerp(lattice(a,b+1,seed),lattice(a+1,b+1,seed),fx),fz)}
function fbm(x,z,seed){let value=0,a=.5;for(let i=0;i<5;i++){value+=a*noise(x,z,seed);x=x*2.03+3.1;z=z*2.03-1.7;a*=.5}return value}
function heightAt(x,z,c,type){if(type==='indoor'||type==='factory'||type==='farm')return -.065;const radius=Math.hypot(x,z);let h=(fbm(x*.11,z*.11,c.seed)-.4)*2.6*c.roughness;h+=Math.pow(smooth(10,65,radius),1.3)*(3+Math.pow(fbm(x*.045,z*.045,c.seed+7),1.4)*36)*c.roughness;h*=smooth(3.6,7,radius);if(type==='outdoor')h*=smooth(1.5,3.7,Math.abs(z-1.4*Math.sin(x*.1)));return h-.065}

class World {
 constructor(type,config,quality,scenario=null){this.type=type;this.scenario=scenario;this.config={...config,...EXAMPLE_SCENERY[scenario]?.config};this.scene=new THREE.Scene();this.materials=[];this.geometries=new Set();this.lods=[];this.footprints=[];this.disposed=false;this.quality=quality;this.build()}
 material(color,style=1,emission=0,blade=0){const c=this.config;const m=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:blade?THREE.DoubleSide:THREE.FrontSide,uniforms:{uColor:{value:new THREE.Color(color)},uFog:{value:new THREE.Color(c.palette.horizon)},uAccent:{value:new THREE.Color(c.palette.accent)},uTime:{value:0},uWind:{value:c.wind},uLight:{value:c.lighting},uFogDensity:{value:c.fogDensity},uStyle:{value:style},uKind:{value:['indoor','outdoor','factory','terrain','farm'].indexOf(this.type)},uEmission:{value:emission},uBlade:{value:blade}}});this.materials.push(m);return m}
 mesh(g,m){this.geometries.add(g);const mesh=new THREE.Mesh(g,m);this.scene.add(mesh);return mesh}
 batch(g,m,items,maxDistance=0){if(!items.length){g.dispose();return}this.geometries.add(g);const mesh=new THREE.InstancedMesh(g,m,items.length);const obj=new THREE.Object3D();items.forEach((v,i)=>{obj.position.set(v[0],v[1],v[2]);obj.scale.set(v[3],v[4],v[5]);obj.rotation.set(0,v[6]||0,0);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)});mesh.computeBoundingSphere();mesh.frustumCulled=true;this.scene.add(mesh);if(maxDistance)this.lods.push({mesh,distance:maxDistance});return mesh}
 build(){const c=this.config,q=QUALITY[this.quality],random=rng(c.seed),type=this.type;
 const sky=new THREE.ShaderMaterial({vertexShader:'varying vec3 vWorld;void main(){vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:skyFragment,side:THREE.BackSide,depthWrite:false,uniforms:{uTop:{value:new THREE.Color(c.palette.sky)},uHorizon:{value:new THREE.Color(c.palette.horizon)},uTime:{value:0},uWind:{value:c.wind}}});this.materials.push(sky);this.mesh(new THREE.SphereGeometry(145,24,12),sky);
 const terrain=new THREE.PlaneGeometry(2,2,q.segments,q.segments);terrain.rotateX(-Math.PI/2);const pos=terrain.attributes.position;for(let i=0;i<pos.count;i++){const x=Math.sign(pos.getX(i))*Math.pow(Math.abs(pos.getX(i)),2)*115,z=Math.sign(pos.getZ(i))*Math.pow(Math.abs(pos.getZ(i)),2)*115;pos.setXYZ(i,x,heightAt(x,z,c,type),z)}terrain.computeVertexNormals();terrain.computeBoundingSphere();this.mesh(terrain,this.material(c.palette.ground,0));
 const box=new THREE.BoxGeometry(1,1,1),steel=this.material(c.palette.rock),accent=this.material(c.palette.accent,1,.45),dark=this.material('#192b35'),vegetation=this.material(c.palette.vegetation,2),rock=this.material(c.palette.rock,2);
 if(type==='outdoor'||type==='terrain'||type==='farm'){
  const rocks=[];for(let i=0;i<Math.round(q.rocks*c.density*(type==='farm'?0:1));i++){const a=random()*Math.PI*2,r=5+random()*70,x=Math.cos(a)*r,z=Math.sin(a)*r;if(type==='outdoor'&&Math.abs(z-1.4*Math.sin(x*.1))<2.3)continue;const size=(.18+random()*.85)*(r>20?2:1);rocks.push([x,heightAt(x,z,c,type)+size*.3,z,size,size*(.5+random()),size*(.7+random()),random()*6.28])}this.batch(new THREE.IcosahedronGeometry(1,this.quality==='high'?1:0),rock,rocks);this.footprints.push(...rocks.map(v=>[v[0]+v[3]*.3,heightAt(v[0],v[2],c,type)+.025,v[2],v[3]*2.8,1,v[5]*2.2]));
  if(type==='outdoor'){
   const trunks=[],crowns=[];for(let i=0;i<Math.round(q.trees*c.density);i++){const a=random()*6.28,r=7+random()*65,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(z-1.4*Math.sin(x*.1))<3.5)continue;const h=2.5+random()*4,y=heightAt(x,z,c,type);trunks.push([x,y+h*.45,z,.15,h,.15]);for(let k=0;k<3;k++)crowns.push([x+(random()-.5)*.7,y+h*.65+k*.65,z+(random()-.5)*.7,1.1+random()*.5,1.15,1.1+random()*.5,random()*6])}
   this.footprints.push(...trunks.map(v=>[v[0]+.7,heightAt(v[0],v[2],c,type)+.025,v[2]-.4,3.8,1,3]));
   this.batch(new THREE.CylinderGeometry(.65,1,1,6),this.material('#4b4c3c',2),trunks);this.batch(new THREE.IcosahedronGeometry(1,1),vegetation,crowns);
   // Spatially partitioned instance batches retain useful frustum and distance culling.
   for(let gx=-2;gx<2;gx++)for(let gz=-2;gz<2;gz++){const blades=[];for(let i=0;i<Math.round(q.grass*c.density/16);i++){const x=(gx+random())*10,z=(gz+random())*10;if(Math.hypot(x,z)<4.2||Math.abs(z-1.4*Math.sin(x*.1))<1.8)continue;const h=.12+random()*.3;blades.push([x,heightAt(x,z,c,type),z,.06,h,.06,random()*6.28])}const blade=new THREE.BufferGeometry();blade.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,.25,1,0],3));blade.computeVertexNormals();this.batch(blade,this.material(c.palette.vegetation,2,0,1),blades,34)}
   const posts=[],lamps=[];for(let x=-20;x<=20;x+=8){if(Math.abs(x)<5)continue;const z=2.5+1.4*Math.sin(x*.1),y=heightAt(x,z,c,type);posts.push([x,y+1.5,z,.07,3,.07]);lamps.push([x,y+3,z,.5,.07,.25])}this.batch(box,steel,posts);this.batch(box,accent,lamps);
  }
 }else{
  const structure=[],walls=[],lights=[],equipment=[],panels=[],boxes=[];
  for(let z=-27;z<=9;z+=6){for(const x of [-8,8]){structure.push([x,3.3,z,.26,6.6,.26]);structure.push([x,6.5,z,1.8,.16,.22]);lights.push([x*.82,6.25,z,.08,.06,2.7]);if(type==='indoor'){walls.push([x,1,z, .18,2,5.7]);panels.push([x,3.65,z,.08,2.8,4.9]);structure.push([x,5.25,z,.16,.14,5.8]);}else{structure.push([x,6.5,z,16,.22,.22]);}}
   if(type==='indoor')structure.push([0,6.6,z,16,.18,.3]);
  }
  if(type==='indoor'){
   // Repeated door frames and inset glazing create depth without closing the subject bay.
   for(let x=-6;x<=6;x+=4){walls.push([x,2.6,-28,2.2,5.2,.3]);structure.push([x+1.5,2.5,-27.8,.12,5,.15]);lights.push([x,4.8,-27.6,1.4,.06,.06]);}
   for(const [x,z] of [[-5,-5],[5,-8],[-5,-14],[5,-20]]){equipment.push([x,.55,z,2.3,1.1,.9]);panels.push([x,1.17,z,2.4,.08,1]);boxes.push([x+.5,1.55,z,.6,.7,.5]);}
   this.batch(box,this.material('#314c58',1,.14),panels);
  }else{
   const rollers=[],rails=[];for(const x of [-5,5])for(let z=-22;z<=(this.scenario?-6:4);z+=3){equipment.push([x,.72,z,1.8,.25,2.8]);for(const dx of [-.7,.7])structure.push([x+dx,.35,z,.1,.7,.12]);for(let k=0;k<7;k++)rollers.push([x,.89,z-1.2+k*.38,1.65,.075,.12]);if(random()<c.density)boxes.push([x,1.2,z,.65,.55,.65,random()*.15]);}
   for(const x of [-7,7])for(let z=-24;z<=(this.scenario?-6:0);z+=4){for(let y=1;y<=4;y+=1.3){rails.push([x,y,z,1.8,.12,3.2]);for(let k=0;k<2;k++)boxes.push([x,y+.4,z-.9+k*1.7,1.2,.7,1.1]);}}
   this.batch(box,this.material('#819096'),rollers);this.batch(box,this.material('#9d7958'),rails);
   const markings=[];for(let z=-25;z<9;z+=1.2)for(const x of [-2.5,2.5])markings.push([x,-.035,z,.075,.012,.7]);for(let x=-2.4;x<2.5;x+=.5)markings.push([x,-.034,-3.2,.3,.014,.13]);this.batch(box,accent,markings);
   // Compact workstations / controller blocks remain secondary to the robot.
   for(const [x,z] of [[-5,-3],[5,-12]]){equipment.push([x,1.6,z,.8,1.3,.6]);panels.push([x,1.9,z+.32,.55,.4,.035]);}
   this.batch(box,this.material('#6daeb2',1,.8),panels);
  }
  this.batch(box,steel,structure);this.batch(box,this.material('#3c515d'),walls);this.batch(box,accent,lights);this.batch(box,dark,equipment);this.footprints.push(...equipment.map(v=>[v[0]+.2,-.04,v[2],v[3]*1.8,1,v[5]*1.8]));this.batch(box,this.material(type==='factory'?'#7e7360':'#5d7671'),boxes);
 }
 if(this.scenario)buildExampleScenery(this,this.scenario);
 // Instanced analytic contact shadows: soft grounding without shadow-map passes.
 const footprintGeometry=new THREE.PlaneGeometry(1,1);footprintGeometry.rotateX(-Math.PI/2);
 const footprintMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float a=.3*exp(-dot(p,p)*2.)*(1.-smoothstep(.55,1.,length(p)));gl_FragColor=vec4(.01,.02,.03,a);}'});this.materials.push(footprintMaterial);this.batch(footprintGeometry,footprintMaterial,this.footprints);this.footprints.length=0;
 // Ground contact: a procedural, soft elliptical shadow anchors the subject.
 const shadowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;gl_FragColor=vec4(.015,.025,.035,.32*exp(-dot(p,p)*3.)*(1.-smoothstep(.65,1.,length(p))));}'});this.materials.push(shadowMat);const shadow=this.mesh(new THREE.PlaneGeometry(3.8,3),shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=-.04;
 }
 update(time,camera){for(const m of this.materials)if(m.uniforms?.uTime)m.uniforms.uTime.value=time;for(const l of this.lods){const s=l.mesh.boundingSphere;const d=camera.position.distanceTo(s.center);l.mesh.visible=d<l.distance+s.radius}}
 bytes(){let bytes=0;for(const g of this.geometries){for(const a of Object.values(g.attributes))bytes+=a.array.byteLength;if(g.index)bytes+=g.index.array.byteLength}this.scene.traverse(o=>{if(o.isInstancedMesh)bytes+=o.instanceMatrix.array.byteLength});return bytes}
 dispose(){if(this.disposed)return;this.disposed=true;this.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});for(const g of this.geometries)g.dispose();for(const m of this.materials)m.dispose();this.scene.clear();this.geometries.clear();this.materials.length=0;this.lods.length=0}
}

export class ProceduralEnvironment {
 constructor(renderer){this.renderer=renderer;this.current=null;this.previous=null;this.pending=null;this.type=null;this.quality=matchMedia('(max-width:780px)').matches?'low':'medium';this.adaptive=true;this.resolution=1;this.elapsed=0;this.blend=1;this.frameEMA=16.7;this.slowFrames=0;this.frames=0;this.disposedWorlds=0;this.configs=structuredClone(ENVIRONMENT_PRESETS);this.targets=[null,null];this.environmentCalls=0;this.lastAllocation=0;this.suspended=false;
 this.quadScene=new THREE.Scene();this.quadCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.quadMaterial=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D uOld,uNew;uniform float uMix;varying vec2 vUv;void main(){vec3 c=mix(texture2D(uOld,vUv).rgb,texture2D(uNew,vUv).rgb,uMix);float vignette=1.-.35*smoothstep(.25,.8,distance(vUv,vec2(.6,.5)));gl_FragColor=vec4(c*vignette,.92);\n#include <colorspace_fragment>\n}',uniforms:{uOld:{value:null},uNew:{value:null},uMix:{value:1}}});this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.quadMaterial);this.quadScene.add(this.quad);
 }
 setType(type,immediate=false,scenario=null){if(!ENVIRONMENT_PRESETS[type])return;if(this.type===type&&this.scenario===scenario&&this.current&&!this.suspended){this.pending=null;return;}if(this.previous&&!immediate){this.pending={type,scenario};return}this.switchTo(type,immediate,scenario)}
 switchTo(type,immediate=false,scenario=this.scenario||null){const next=new World(type,this.configs[type],this.quality,scenario);this.scenario=scenario;if(this.previous)this.release(this.previous);this.previous=immediate?null:this.current;if(immediate&&this.current)this.release(this.current);this.current=next;this.type=type;this.blend=this.previous?0:1;this.suspended=false;this.lastAllocation=performance.now()}
 release(world){world.dispose();this.disposedWorlds++}
 configure(patch){const oldQuality=this.quality,oldConfigs=JSON.stringify(this.configs);if(patch.quality&&QUALITY[patch.quality])this.quality=patch.quality;if(typeof patch.adaptive==='boolean')this.adaptive=patch.adaptive;const type=patch.type&&ENVIRONMENT_PRESETS[patch.type]?patch.type:this.type||'outdoor';const c=this.configs[type];for(const [key,lo,hi] of [['seed',0,999999],['roughness',0,2],['density',.1,1.5],['lighting',.4,1.8],['fogDensity',.003,.08],['wind',0,2]])if(Number.isFinite(Number(patch[key]))&&patch[key]!==undefined)c[key]=clamp(Number(patch[key]),lo,hi);if(patch.palette)for(const key of Object.keys(c.palette))if(/^#[0-9a-f]{6}$/i.test(patch.palette[key]||''))c.palette[key]=patch.palette[key];this.pending=null;if(type!==this.type||oldQuality!==this.quality||oldConfigs!==JSON.stringify(this.configs)||!this.current)this.switchTo(type);}
 suspend(){if(this.suspended)return;if(this.previous)this.release(this.previous);if(this.current)this.release(this.current);this.current=this.previous=null;this.pending=null;this.targets.forEach(t=>t?.dispose());this.targets=[null,null];this.suspended=true;this.quadMaterial.uniforms.uOld.value=null;this.quadMaterial.uniforms.uNew.value=null}
 render(camera,width,height,dt,motion){if(!this.current)return;const r=this.renderer;this.frameEMA=this.frameEMA*.97+dt*.03;this.frames++;
 if(this.adaptive&&this.frames%120===0){const next=this.frameEMA>21?Math.max(.6,this.resolution-.1):this.frameEMA<17.8?Math.min(1,this.resolution+.05):this.resolution;if(Math.abs(next-this.resolution)>.01)this.resolution=next;}
 if(motion)this.elapsed+=Math.min(dt,60)/1000;
 const ratio=QUALITY[this.quality].scale*this.resolution,w=Math.max(160,Math.round(width*ratio/8)*8),h=Math.max(120,Math.round(height*ratio/8)*8);
 for(let i=0;i<2;i++){if(i===0&&!this.previous)continue;if(this.targets[i]&&this.targets[i].samples!==(this.quality==='low'?0:this.quality==='high'?4:2)){this.targets[i].dispose();this.targets[i]=null}if(!this.targets[i])this.targets[i]=new THREE.WebGLRenderTarget(w,h,{depthBuffer:true,samples:this.quality==='low'?0:this.quality==='high'?4:2});else if(this.targets[i].width!==w||this.targets[i].height!==h)this.targets[i].setSize(w,h)}
 this.environmentCalls=0;const renderWorld=(world,target)=>{world.update(this.elapsed,camera);r.setRenderTarget(target);r.clear();const before=r.info.render.calls;r.render(world.scene,camera);this.environmentCalls+=r.info.render.calls-before;};
 renderWorld(this.current,this.targets[1]);if(this.previous)renderWorld(this.previous,this.targets[0]);
 this.blend=Math.min(1,this.blend+dt/(matchMedia('(prefers-reduced-motion: reduce)').matches?1:850));
 const u=this.quadMaterial.uniforms;u.uOld.value=this.previous?this.targets[0].texture:this.targets[1].texture;u.uNew.value=this.targets[1].texture;u.uMix.value=this.blend*this.blend*(3-2*this.blend);
 r.setRenderTarget(null);r.clear();r.render(this.quadScene,this.quadCamera);r.clearDepth();
 if(this.blend===1&&this.previous){this.release(this.previous);this.previous=null;u.uOld.value=u.uNew.value;this.targets[0]?.dispose();this.targets[0]=null;if(this.pending){const next=this.pending;this.pending=null;if(next.type!==this.type||next.scenario!==this.scenario)this.switchTo(next.type,false,next.scenario)}}
 }
 diagnostics(){return {type:this.type,scenario:this.scenario||null,quality:this.quality,adaptive:this.adaptive,resolutionScale:QUALITY[this.quality].scale*this.resolution,transition:this.blend,liveWorlds:Number(!!this.current)+Number(!!this.previous),disposedWorlds:this.disposedWorlds,environmentDrawCalls:this.environmentCalls,geometryBytes:(this.current?.bytes()||0)+(this.previous?.bytes()||0),renderTargetBytes:this.targets.reduce((n,t)=>n+(t?t.width*t.height*8*(1+t.samples):0),0),config:structuredClone(this.current?.config||this.configs[this.type||'outdoor']),suspended:this.suspended}}
 dispose(){this.suspend();this.quad.geometry.dispose();this.quadMaterial.dispose()}
}
