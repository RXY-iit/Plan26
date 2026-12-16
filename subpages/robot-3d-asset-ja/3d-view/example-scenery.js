import * as THREE from '../web/vendor/three.module.js';

// Shared task geometry keeps L1/L2 layouts identical; only reasoning changes.
const navigation={type:'indoor',heading:0,
 // The robot faces +X. Keep the central strip clear; cues sit on both sides.
 path:[[0,.04,0],[1.6,.04,0],[3.2,.04,0],[4.8,.04,0]],
 signs:[{x:.7,z:-1.9,id:'A-01',label:'LOBBY',color:'#91b8d0'},
        {x:.2,z:1.9,id:'B-02',label:'LAB',color:'#8ac5b6'},
        {x:4.6,z:-2.1,id:'C-03',label:'ZONE C',color:'#d4bc89'}]};
export const EXAMPLE_SCENERY={
 mapped:navigation,
 unmapped:navigation,
 escape:{type:'factory',heading:Math.PI/2,
  forklift:[0,-2.8],
  crates:[[-1.65,-.65,.7,.7,.65],[-1.65,.15,.7,.7,.65],[-1.65,-.65,.65,.65,1.25]],
  people:[[-.7,2.65],[.15,2.95],[.95,2.6]],
  path:[[0,.04,0],[0,.04,.85],[1.8,.04,.85],[1.8,.04,-4.5],[0,.04,-5.8]]},
 landmarks:{type:'terrain',config:{roughness:.22,density:.1,fogDensity:.025},markers:[[-1,-.6],[1,-1.7]]},
 observation:{type:'farm',config:{roughness:.2,density:.8}},
 manipulation:{type:'outdoor',config:{density:.5},branchBefore:[[1.4,.12,-.7],[1.55,.12,.7]],branchAfter:[[1.4,.12,2.5],[2.1,.12,2.65]]}
};
export const OBSERVATION={goal:[4.3,.04,0],target:[4.3,3.2,0],viewpoint:[.65,2.65,0],blocked:[1.4,1.55,0]};

export function buildExampleScenery(world,key){
 const spec=EXAMPLE_SCENERY[key];if(!spec)return;
 if(spec.signs)buildNavigationCues(world,spec);
 if(spec.forklift)buildFactoryObstacles(world,spec);
 if(spec.markers){
  const box=new THREE.BoxGeometry(1,1,1);
  world.batch(new THREE.CylinderGeometry(.022,.028,1,6),world.material('#a5c9c4'),spec.markers.map(([x,z])=>[x,.3,z,1,.6,1]));
  world.batch(box,world.material('#7cdec1',1,.3),spec.markers.map(([x,z])=>[x+.15,.48,z,.3,.2,.025]));
  world.batch(new THREE.IcosahedronGeometry(1,0),world.material('#8a8271',2),spec.markers.map(([x,z])=>[x,.05,z,.13,.08,.12]));
 }
 if(key==='observation')buildField(world);
 if(spec.branchAfter){
  const ghost=world.material('#b48a5a',2);ghost.transparent=true;ghost.depthWrite=false;ghost.fragmentShader=ghost.fragmentShader.replace('gl_FragColor=vec4(lit,1.);','gl_FragColor=vec4(lit,.38);');
  branchSegment(world,...spec.branchBefore,.065,ghost);branchSegment(world,[1.47,.12,0],[1.75,.14,-.32],.03,ghost);
  const mat=world.material('#98714b',2),a=spec.branchAfter[0],b=spec.branchAfter[1];
  branchSegment(world,a,b,.065,mat);
  branchSegment(world,[1.7,.12,2.56],[1.9,.12,2.9],.035,mat);
  branchSegment(world,[1.85,.12,2.6],[2.04,.16,2.37],.025,mat);
 }
}
function buildNavigationCues(world,spec){
 const box=new THREE.BoxGeometry(1,1,1),posts=[],boards=[],feet=[],markers=[];
 for(const sign of spec.signs){
  const {x,z,id,label,color}=sign;
  posts.push([x,.64,z,.055,1.28,.055]);boards.push([x,1.45,z,1.05,.56,.065]);feet.push([x,.025,z,.38,.05,.32]);
  markers.push([x,-.035,z>.0?1.32:-1.32,.4,.012,.22]);
  world.footprints.push([x,-.04,z,.55,1,.5]);
  // Small locally generated sign faces: no downloaded image assets.
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#172c38';ctx.fillRect(0,0,256,128);
  ctx.fillStyle=color;ctx.fillRect(0,0,6,128);ctx.font='600 43px sans-serif';ctx.fillText(id,19,54);
  ctx.font='23px sans-serif';ctx.fillText(label,20,101);
  for(const side of [-1,1]){
   const faceCanvas=document.createElement('canvas');faceCanvas.width=256;faceCanvas.height=128;
   const faceCtx=faceCanvas.getContext('2d');faceCtx.drawImage(canvas,0,0);
   // Both faces point along world +X, even when viewed from the opposite side.
   faceCtx.translate(213,72);faceCtx.scale(side,1);faceCtx.strokeStyle=color;faceCtx.lineWidth=6;faceCtx.lineCap='round';faceCtx.beginPath();faceCtx.moveTo(-20,0);faceCtx.lineTo(19,0);faceCtx.lineTo(5,-14);faceCtx.moveTo(19,0);faceCtx.lineTo(5,14);faceCtx.stroke();
   const texture=new THREE.CanvasTexture(faceCanvas);texture.colorSpace=THREE.SRGBColorSpace;
   const material=new THREE.MeshBasicMaterial({map:texture,color:'#aabcc9'});
   // World owns the materials; release their generated textures with them.
   material.addEventListener('dispose',()=>texture.dispose());world.materials.push(material);
   const face=world.mesh(new THREE.PlaneGeometry(1,.5),material);face.position.set(x,1.45,z+side*.034);face.rotation.y=side<0?Math.PI:0;
  }
 }
 world.batch(box,world.material('#627c88'),posts);
 world.batch(box,world.material('#314b5b'),boards);
 world.batch(box,world.material('#405965'),feet);
 world.batch(box,world.material('#8baea7',1,.12),markers);
 // Short edge ticks describe an open passage, without introducing barriers.
 const edges=[];for(let x=-.5;x<5.5;x+=.65)for(const z of [-1.05,1.05])edges.push([x,-.035,z,.22,.012,.035]);
 world.batch(box,world.material('#708d9d',1,.08),edges);
}
function buildFactoryObstacles(world,spec){
 const box=new THREE.BoxGeometry(1,1,1),[x,z]=spec.forklift;
 const steel=world.material('#587282'),dark=world.material('#263747'),yellow=world.material('#c9a45b');
 // Forklift faces the robot, with a counterweight, open cab, mast and two forks.
 world.batch(box,yellow,[[x,.48,z,1.05,.45,1.5],[x,.82,z-.55,1.05,.38,.4]]);
 world.batch(box,dark,[[x,.83,z+.02,.46,.15,.43],[x,1.05,z-.16,.46,.4,.1]]);
 const frame=[[x,1.93,z-.1,1.15,.1,1.22],[x,1.12,z+.88,.85,.1,.1]];
 for(const dx of [-.48,.48])for(const dz of [-.62,.38])frame.push([x+dx,1.37,z+dz,.065,1.1,.065]);
 for(const dx of [-.32,.32]){frame.push([x+dx,1.05,z+.82,.1,1.8,.12]);frame.push([x+dx,.15,z+1.23,.12,.09,.85]);}
 world.batch(box,steel,frame);
 const wheels=[];for(const dx of [-.55,.55])for(const dz of [-.48,.5])wheels.push([x+dx,.27,z+dz,1,1,1]);
 world.batch(new THREE.CylinderGeometry(.27,.27,.18,12).rotateZ(Math.PI/2),dark,wheels);
 // Reuse the factory's instanced boxes, with pallet slats and packing bands.
 const crates=[],bands=[],pallets=[];
 for(const [cx,cz,w,d,top] of spec.crates){const h=.58,y=top-h/2;
  crates.push([cx,y,cz,w,h,d]);
  for(const dx of [-w*.28,w*.28])bands.push([cx+dx,y,cz,.025,h+.012,d+.014]);
  if(top<1)for(const dz of [-d*.33,0,d*.33])pallets.push([cx,.035,cz+dz,w+.08,.07,.09]);
 }
 world.batch(box,world.material('#a18b6b',2),crates);world.batch(box,world.material('#d0bd8f'),bands);world.batch(box,dark,pallets);
 const bodies=[],heads=[],helmets=[],limbs=[];
 for(const [px,pz] of spec.people){
  bodies.push([px,1.1,pz,.36,.53,.24]);heads.push([px,1.51,pz,1,1,1]);helmets.push([px,1.62,pz,1,1,1]);
  for(const side of [-1,1]){limbs.push([px+side*.105,.42,pz,.13,.77,.16]);limbs.push([px+side*.235,1.04,pz,.12,.55,.13]);}
  world.footprints.push([px,-.035,pz,.65,1,.65]);
 }
 world.batch(box,world.material('#b8a56a'),bodies);
 world.batch(new THREE.SphereGeometry(.14,10,8),world.material('#b59a87'),heads);
 world.batch(new THREE.SphereGeometry(.16,10,6,0,Math.PI*2,0,Math.PI/2),yellow,helmets);
 world.batch(box,world.material('#526b7d'),limbs);
 world.footprints.push([x,-.035,z,1.4,1,2.3],[-1.65,-.035,-.25,1.1,1,1.6]);
}
function branchSegment(world,a,b,radius,material){
 const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),axis=to.clone().sub(from);
 const mesh=world.mesh(new THREE.CylinderGeometry(radius*.55,radius,axis.length(),7),material);
 mesh.position.copy(from.add(to).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
}
function buildField(world){
 const quality=world.quality,step=quality==='low'?.9:quality==='high'?.42:.58,stalks=[],ears=[];
 // A small working bay preserves the robot pose. A crop belt in front of the
 // low camera blocks its sightline; the elevated candidate view clears it.
 for(let x=-8;x<=18;x+=step)for(let z=-12;z<=12;z+=step){
  if(Math.hypot(x,z)<1.3||Math.hypot(x-4.3,z)<.55)continue;
  const n=(Math.sin(x*83.1+z*32.7)*1357)%1;
  const height=2.25+Math.abs(n)*.28;
  stalks.push([x,height/2-.04,z,.022,height,.022]);
  ears.push([x,height-.12,z,.045,.26,.04,Math.abs(n)*6.28]);
 }
 world.batch(new THREE.CylinderGeometry(.6,1,1,4),world.material('#68734a'),stalks);
 world.batch(new THREE.SphereGeometry(1,6,4),world.material('#b5a36a',2),ears);
 // Crossed leaf ribbons keep a dense field readable with just one extra draw.
 const leaves=[];for(let i=0;i<stalks.length;i++){const s=stalks[i];for(let j=0;j<2;j++)leaves.push([s[0],.7+j*.7,s[2],.7,.65,.7,(i*1.7+j*2.1)%6.28])}
 const leaf=new THREE.BufferGeometry();leaf.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.3,.38,-.08,.3,.38,.08,.3,.38,-.08,.65,.22,0,.3,.38,.08,0,0,0,-.25,.5,-.08,-.25,.5,.08,-.25,.5,-.08,-.6,.36,0,-.25,.5,.08],3));leaf.computeVertexNormals();
 world.batch(leaf,world.material('#6b8152',2,0,1),leaves);
 // The tower replaces the former target symbol, with its foot at the existing Goal.
 const base=world.mesh(new THREE.CylinderGeometry(.2,.32,2.9,10),world.material('#8fa5ac'));base.position.set(4.3,1.45,0);
 const cap=world.mesh(new THREE.CylinderGeometry(.36,.36,.45,10),world.material('#d7bd7d',1,.6));cap.position.set(4.3,3.05,0);
 const roof=world.mesh(new THREE.ConeGeometry(.45,.4,10),world.material('#5d7e8e'));roof.position.set(4.3,3.48,0);
 const platform=world.mesh(new THREE.CylinderGeometry(.48,.48,.1,10),world.material('#506a75'));platform.position.set(4.3,2.8,0);
}
