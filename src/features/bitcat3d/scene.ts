import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createBitcat, disposeModel } from "./model";

function setup(host: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 600 ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = "bitcat-3d-canvas"; renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04); scene.environment = environment.texture;
  room.dispose(); pmrem.dispose();
  const key = new THREE.DirectionalLight(0xffecd5, 3.5); key.position.set(-3, 5, 5);
  key.castShadow = true; key.shadow.mapSize.set(512, 512); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9bcaff, 3); rim.position.set(3, 3, -3); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xd6e5ff, 0x574536, 2));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .16 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = -.02; scene.add(floor);
  let stopped = false, frame = 0;
  function cleanup() {
    if (stopped) return; stopped = true; cancelAnimationFrame(frame);
    environment.dispose(); disposeModel(scene); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  }
  return { renderer, scene, rim, floor, cleanup, isStopped: () => stopped, setFrame: (value: number) => { frame = value; } };
}

export function createStudioScene(host: HTMLElement) {
  const view = setup(host), model = createBitcat(); view.scene.add(model.root);
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 60); camera.position.set(3.6, 2.5, 6.8);
  const controls = new OrbitControls(camera, view.renderer.domElement);
  controls.target.set(.3, 1.55, 0); controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 4; controls.maxDistance = 10; controls.maxPolarAngle = Math.PI * .65;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let motion = "idle", previous = 0;
  function resize() { const { width, height } = host.getBoundingClientRect(); if (!width || !height) return; camera.aspect = width / height; camera.updateProjectionMatrix(); view.renderer.setSize(width, height); }
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  function animate(now: number) {
    if (view.isStopped()) return; view.setFrame(requestAnimationFrame(animate));
    if (now - previous < 1000 / 30 || document.hidden) return; previous = now;
    const time = now / 1000;
    if (!reduced) {
      model.root.rotation.y = motion === "spin" ? time * 2 : Math.sin(time * .35) * .08;
      model.root.position.y = motion === "hop" ? Math.abs(Math.sin(time * 5)) * .30 : 0;
      model.tail.rotation.y = Math.sin(time * 2) * .045;
      const blink = time % 5.2; model.eyes.forEach(eye => { eye.scale.y = blink < .12 ? .12 : 1; });
    }
    model.coat.emissive.set(motion === "glow" ? 0x7448dc : 0x000000); model.coat.emissiveIntensity = motion === "glow" ? 1.5 : 0;
    controls.update(); view.renderer.render(view.scene, camera);
  }
  view.setFrame(requestAnimationFrame(animate));
  return {
    setMotion(value: string) { motion = value; },
    async exportGlb() {
      const { GLTFExporter } = await import("three/addons/exporters/GLTFExporter.js");
      const savedPosition = model.root.position.clone(), savedRotation = model.root.quaternion.clone();
      model.root.position.set(0,0,0); model.root.quaternion.identity(); model.eyes.forEach(eye => eye.scale.y = 1);
      // Clone the current rig so rendering cannot change its pose during the asynchronous export.
      const exportRoot = model.root.clone(true);
      exportRoot.getObjectByName("Tail")!.rotation.set(0,0,0);
      model.root.position.copy(savedPosition); model.root.quaternion.copy(savedRotation);
      return await new GLTFExporter().parseAsync(exportRoot, { binary: true, animations: model.animations, maxTextureSize: 256 }) as ArrayBuffer;
    },
    dispose() { observer.disconnect(); controls.dispose(); view.cleanup(); },
  };
}

export function createRaveScene(host: HTMLElement) {
  const view = setup(host), model = createBitcat(); view.scene.add(model.root);
  view.floor.position.y = -1.62;
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 60); camera.position.set(0, .7, 10); camera.lookAt(0, 0, 0);
  let mobile = innerWidth < 600, phase = "summon", catCount = 0, phaseStarted = performance.now(), previous = 0;
  const copies: THREE.Group[] = [];
  const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 64;
  const ctx = glowCanvas.getContext("2d")!, gradient = ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,"rgba(255,255,255,.8)"); gradient.addColorStop(.25,"rgba(255,255,255,.35)"); gradient.addColorStop(1,"rgba(255,255,255,0)"); ctx.fillStyle = gradient; ctx.fillRect(0,0,64,64);
  const glowMaterial = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowCanvas), color: 0xb56dff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = new THREE.Sprite(glowMaterial); glow.scale.set(5,5,1); glow.position.set(0,.25,-.7); view.scene.add(glow);
  let aspect = 1;
  function resize() { const {width,height} = host.getBoundingClientRect(); if (!width || !height) return; mobile = width < 600; aspect = width/height; camera.left = -5*aspect; camera.right = 5*aspect; camera.updateProjectionMatrix(); view.renderer.setSize(width,height); }
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  function setPhase(value: string, hue: number, count: number) {
    phase = value; phaseStarted = performance.now(); catCount = count;
    const color = new THREE.Color().setHSL(hue/360,.85,.65); view.rim.color.copy(color); glowMaterial.color.copy(color);
    const desired = Math.min(catCount,mobile ? 4 : 12);
    while (copies.length < desired) {
      const copy = model.root.clone(true); copy.name = "Bitcat_copy_"+copies.length;
      copy.traverse(part => { if (part instanceof THREE.Mesh) { part.castShadow = false; part.receiveShadow = false; } });
      view.scene.add(copy); copies.push(copy);
    }
    host.dataset.renderer = "webgl";
  }
  function animate(now: number) {
    if (view.isStopped()) return; view.setFrame(requestAnimationFrame(animate));
    if (now-previous < 1000/(mobile ? 30 : 60)) return; previous = now;
    const time = now/1000, elapsed = (now-phaseStarted)/1000;
    const lifted = ["lift","neon","glow","multiply","finale"].includes(phase);
    const slow = phase === "idle" || phase === "bounce";
    model.root.visible = phase !== "summon";
    model.root.position.set(-.25, -1.65+(lifted ? .65 : 0)+(phase === "bounce" ? Math.abs(Math.sin(time*7.85))*.30 : lifted ? Math.sin(time*2)*.15 : 0), 0);
    model.root.rotation.y = phase === "idle" ? -.12 : time * (slow ? 2.6 : phase === "finale" ? 10.47 : 7.85);
    model.root.rotation.z = lifted ? Math.sin(time*3)*.06 : 0;
    const scale = phase === "outro" ? Math.max(.001,1-elapsed/2.5) : phase === "finale" ? .7 : 1;
    model.root.scale.setScalar(scale);
    model.tail.rotation.y = Math.sin(time*4)*.05;
    const blink = time%5.2; model.eyes.forEach(eye => eye.scale.y = blink<.10 ? .10 : 1);
    model.coat.emissive.set(phase === "glow" ? 0xc5a4ff : phase === "neon" ? 0x004a50 : 0x000000);
    model.coat.emissiveIntensity = phase === "glow" ? 2.2 : .25;
    model.gold.emissive.set(phase === "glow" ? 0xffd478 : 0x000000); model.gold.emissiveIntensity = phase === "glow" ? .8 : 0;
    glow.visible = !["summon","idle","bounce"].includes(phase); glowMaterial.opacity = phase === "glow" ? .9 : phase === "outro" ? Math.max(0,1-elapsed/2.5)*.4 : .26;
    copies.forEach((copy,index) => {
      copy.visible = index < Math.min(catCount,mobile ? 4 : 12);
      const angle = index/Math.max(copies.length,1)*Math.PI*2+(phase === "finale" ? time*.65 : 0);
      const radiusX = Math.min(mobile ? 1.4 : 3.2,aspect*3.8), radiusY = mobile ? 2 : 2.4;
      copy.position.set(Math.cos(angle)*radiusX-.2,Math.sin(angle)*radiusY-1+Math.sin(time*2+index)*.10,Math.sin(angle)*.5);
      copy.scale.setScalar((mobile ? .40 : .43)*(phase === "outro" ? Math.max(.001,1-elapsed/2.5) : 1));
      copy.rotation.set(.04,time*(index%2 ? -7.85 : 7.85)+index,.02);
    });
    view.renderer.render(view.scene,camera);
  }
  view.setFrame(requestAnimationFrame(animate)); host.classList.add("rave-3d-ready");
  return { setPhase, dispose() { observer.disconnect(); host.classList.remove("rave-3d-ready"); view.cleanup(); } };
}
