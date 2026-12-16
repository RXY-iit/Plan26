import * as THREE from '../web/vendor/three.module.js';
import { EXAMPLE_SCENERY, OBSERVATION } from './example-scenery.js';
import { ProceduralEnvironment } from './procedural-environment.js';
import { GLTFLoader } from '../web/vendor/addons/loaders/GLTFLoader.js';

// Render the existing Atlas asset into the same perspective as the 2D capability field.
// Build with: node build-model.mjs. The classic bundle also supports file://.
const status = document.getElementById('modelStatus');
const canvas = document.createElement('canvas');
let renderer, environment, model, source, meshCount = 0;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, .01, 320);
const rig = new THREE.Group();
const parts = new Map();
const meshes = [];
scene.add(rig);
scene.add(new THREE.HemisphereLight(0xe4eeff, 0x526276, 2.5));
for (const [color, intensity, position] of [[0xfff4dc, 3.3, [3, 6, 4]], [0x9bbdff, 2.5, [-4, 3, -2]]]) {
  const light = new THREE.DirectionalLight(color, intensity);
  light.position.set(...position);
  scene.add(light);
}
const owners = [
  id => id.startsWith('mobility.'), id => id.startsWith('arm.') || id.startsWith('lift.'),
  id => id.startsWith('perception.'), id => id.startsWith('electrical.'),
  id => id.startsWith('base.'), () => true,
];
let selection = null;
let hardwareStage = 4;
const tierProgress = [1, 1, 1, 1, 1];
function tierFor(mesh) {
  const id = mesh.userData.atlasOwner;
  if (id.startsWith('arm.') || id.startsWith('lift.') || id === 'cables.main') return 4;
  if (id.startsWith('perception.lidar')) return 3;
  if (id.startsWith('perception.camera')) return 2;
  if (id === 'electrical.pc') return 1;
  // The tall tower supports the upper sensors/arm, not the initial mobile base.
  if (id === 'base.frame' && new THREE.Box3().setFromObject(mesh).max.y > 1.45) return 3;
  return 0;
}
window.atlasExampleScenery=EXAMPLE_SCENERY;
window.atlasObservation=OBSERVATION;
window.atlasRobot = {
  getEnvironmentConfig(type){return environment?.configs[type]?structuredClone(environment.configs[type]):null},
  configureEnvironment(patch){environment?.configure(patch)},
  suspendEnvironment(){environment?.suspend()},
  diagnostics(){const gl=renderer?.getContext(),ext=gl?.getExtension('WEBGL_debug_renderer_info');return {drawCalls:renderer?.info.render.calls,triangles:renderer?.info.render.triangles,geometries:renderer?.info.memory.geometries,textures:renderer?.info.memory.textures,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable',jsHeapBytes:performance.memory?.usedJSHeapSize||null,environment:environment?.diagnostics()}},
  ready: false,
  anchors: [],
  setHardware(stage) { hardwareStage = Math.max(0, Math.min(4, Math.round(stage))); },
  getState: () => ({ ready: !!model, source, meshCount, componentCount: parts.size, hardwareStage, position: rig.position.toArray(), heading: rig.rotation.y,
    tierProgress: tierProgress.slice(),
    visibleMeshes: meshes.filter(m => m.visible).length,
    tierCounts: [0, 1, 2, 3, 4].map(t => meshes.filter(m => m.userData.atlasTier === t).length),
    installedComponents: [...new Set(meshes.filter(m => m.userData.atlasTier <= hardwareStage).map(m => m.userData.atlasOwner))],
  }),
  draw(ctx, { width, height, pixelRatio, scale, x, y, target, yaw, pitch, alpha, selected, focusX = 0, focusZ = 0, dt = 16, motion = true, position = [0, 0, 0], heading = 0, environmentType = null, environmentScenario = null }) {
    if (!model || alpha < .01) return;
    rig.position.set(...position);rig.rotation.y = heading;
    for (let tier = 0; tier < 5; tier++) {
      const wanted = tier <= hardwareStage ? 1 : 0;
      tierProgress[tier] += (wanted - tierProgress[tier]) * (motion ? 1 - Math.exp(-dt * .009) : 1);
      if (Math.abs(tierProgress[tier] - wanted) < .002) tierProgress[tier] = wanted;
    }
    for (const mesh of meshes) {
      const amount = tierProgress[mesh.userData.atlasTier];
      mesh.visible = amount > .002;
      mesh.position.copy(mesh.userData.atlasPosition);
      mesh.position.y += (1 - amount) * .045;
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        const fading = amount < .998;
        const transparent = fading || material.userData.atlasTransparent;
        if (material.transparent !== transparent) { material.transparent = transparent; material.needsUpdate = true; }
        material.opacity = material.userData.atlasOpacity * amount;
        material.depthWrite = !fading && material.userData.atlasDepthWrite;
      }
    }
    if (canvas.width !== Math.round(width * pixelRatio) || canvas.height !== Math.round(height * pixelRatio)) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    }
    if (selected !== selection) {
      selection = selected;
      for (const mesh of meshes) for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (material.emissive) {
          material.emissive.setHex(selected !== null && owners[selected](mesh.userData.atlasOwner) ? 0x4bd6b1 : 0x000000);
          material.emissiveIntensity = .24;
        }
      }
    }
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / (16 * scale)));
    camera.aspect = width / height;
    camera.position.set(focusX + 8 * Math.sin(yaw) * Math.cos(pitch), target + 8 * Math.sin(pitch), focusZ + 8 * Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(focusX, target, focusZ);
    camera.setViewOffset(width, height, width * (.5 - x), height * (.5 - y), width, height);
    camera.updateProjectionMatrix();
    renderer.info.reset();
    if(environmentType){environment.setType(environmentType,false,environmentScenario);environment.render(camera,width,height,dt,motion)}
    else {environment.suspend();renderer.setRenderTarget(null);renderer.clear()}
    renderer.render(scene, camera);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(canvas, 0, 0, width, height);
    ctx.restore();
  },
};

async function start() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setClearColor(0, 0);
    renderer.autoClear=false;renderer.info.autoReset=false;
    environment=new ProceduralEnvironment(renderer);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      model = null;
      window.atlasRobot.ready = false;
      status.hidden = false;
      status.textContent = '3D 表示が中断しました。再読み込みしてください。';
    });
    const mobile = matchMedia('(max-width:800px)').matches;
    const loader = new GLTFLoader();
    source = mobile ? '../web/robot_web_lod1.glb' : '../web/robot_web.glb';
    let gltf;
    if (location.protocol === 'file:') {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = mobile ? '../web/portable/model-lod1.js' : '../web/portable/model.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('同梱モデルを取得できません'));
        document.head.append(script);
      });
      const bytes = Uint8Array.from(atob(window.robotAtlasModelBase64), char => char.charCodeAt(0));
      delete window.robotAtlasModelBase64;
      gltf = await loader.parseAsync(bytes.buffer, '');
    } else gltf = await loader.loadAsync(source);
    model = gltf.scene;
    rig.add(model);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const factor = 2.65 / box.getSize(new THREE.Vector3()).y;
    rig.scale.setScalar(factor);
    rig.position.set(-center.x * factor, -box.min.y * factor + .04, -center.z * factor);
    // Keep the exact asset geometry, materials and recorded assembly pose.
    model.traverse(node => {
      if (node.name.startsWith('part__') && node.userData.component_id) parts.set(node.userData.component_id, node);
      if (!node.isMesh) return;
      let owner = node;
      while (owner && !owner.userData.component_id) owner = owner.parent;
      node.userData.atlasOwner = owner?.userData.component_id || '';
      node.material = Array.isArray(node.material) ? node.material.map(m => m.clone()) : node.material.clone();
      node.userData.atlasPosition = node.position.clone();
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
        material.userData.atlasOpacity = material.opacity;
        material.userData.atlasTransparent = material.transparent;
        material.userData.atlasDepthWrite = material.depthWrite;
      }
      meshes.push(node);
      meshCount++;
    });
    rig.updateMatrixWorld(true);
    for (const mesh of meshes) mesh.userData.atlasTier = tierFor(mesh);
    window.atlasRobot.anchors = ['mobility.wheel.front_left', 'arm.so101', 'perception.lidar.mid360', 'electrical.pc', 'base.frame', 'arm.mount'].map(id => {
      const node = parts.get(id);
      return node ? new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3()).toArray() : [0, 1, 0];
    });
    window.atlasRobot.hardwareAnchors = ['mobility.wheel.front_left', 'electrical.pc', 'perception.camera.d435', 'perception.lidar.mid360', 'arm.so101'].map(id => {
      const node = parts.get(id);
      return node ? new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3()).toArray() : [0, 1, 0];
    });
    window.atlasRobot.ready = true;
    status.hidden = true;
  } catch (error) {
    model = null;
    status.hidden = false;
    status.textContent = 'モデルを読み込めません。WebGL とローカルの web フォルダーを確認し、再読み込みしてください。';
    console.error('Atlas model:', error);
  }
}
start();
