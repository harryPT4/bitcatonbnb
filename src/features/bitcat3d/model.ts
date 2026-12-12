import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** BitCat v1: front is +Z, feet sit at Y=0, one unit is one metre. */
export function createBitcat() {
  const root = new THREE.Group();
  root.name = "Bitcat";
  const furCanvas = document.createElement("canvas");
  furCanvas.width = furCanvas.height = 128;
  const fur = furCanvas.getContext("2d")!;
  fur.fillStyle = "#22272b"; fur.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 650; i++) {
    const x = (i * 53.17) % 128, y = (i * 31.43) % 128;
    fur.strokeStyle = i % 3 ? "#282d31" : "#1b2024";
    fur.beginPath(); fur.moveTo(x, y); fur.lineTo(x + 1, y + 3 + i % 9); fur.stroke();
  }
  const furTexture = new THREE.CanvasTexture(furCanvas);
  furTexture.colorSpace = THREE.SRGBColorSpace;
  const coat = new THREE.MeshStandardMaterial({ color: 0x454545, map: furTexture, roughness: .85, metalness: 0 });
  coat.name = "Charcoal_fur";
  const black = new THREE.MeshStandardMaterial({ color: 0x080b0e, roughness: .55 });
  const white = new THREE.MeshStandardMaterial({ color: 0xfffdf5, roughness: .36 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xfcb52f, metalness: .78, roughness: .25 });
  gold.name = "Bitcoin_gold";
  function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = root) {
    const part = new THREE.Mesh(geometry, material); part.name = name;
    part.castShadow = true; part.receiveShadow = true; parent.add(part); return part;
  }
  mesh("Body", new RoundedBoxGeometry(.96, 2.76, .76, 4, .18), coat).position.y = 1.42;
  const earShape = new THREE.Shape();
  earShape.moveTo(-.17, 0); earShape.lineTo(-.04, .42); earShape.lineTo(.17, 0); earShape.closePath();
  const earGeometry = new THREE.ExtrudeGeometry(earShape, { depth: .24, bevelEnabled: true, bevelSize: .024, bevelThickness: .018, bevelSegments: 2, steps: 1 });
  for (const side of [-1, 1]) {
    const ear = mesh(side < 0 ? "Ear_L" : "Ear_R", earGeometry, coat);
    ear.position.set(side * .32, 2.7, -.12); ear.rotation.z = side * -.1;
    const innerShape = new THREE.Shape();
    innerShape.moveTo(-.09, .045); innerShape.lineTo(-.025, .30); innerShape.lineTo(.10, .045); innerShape.closePath();
    const inner = mesh("Ear_inner", new THREE.ShapeGeometry(innerShape), new THREE.MeshStandardMaterial({ color: 0x49382d, roughness: .9 }), ear);
    inner.position.z = .268;
  }
  const eyes: THREE.Group[] = [];
  const pupils: THREE.Mesh[] = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group(); eye.name = side < 0 ? "Eye_L" : "Eye_R";
    eye.position.set(side * .235, 2.40, .35); root.add(eye); eyes.push(eye);
    const outline = mesh("Eye_outline", new THREE.SphereGeometry(1, 24, 16), black, eye);
    outline.scale.set(.227, .281, .108);
    const sclera = mesh("Eye_white", new THREE.SphereGeometry(1, 24, 16), white, eye);
    sclera.scale.set(.21, .263, .105); sclera.position.z = .018;
    const pupil = mesh("Pupil", new THREE.SphereGeometry(.044, 16, 12), black, eye);
    pupil.scale.z = .45; pupil.position.set(-side * .024, .035, .125); pupils.push(pupil);
    const glint = mesh("Eye_glint", new THREE.SphereGeometry(.009, 8, 6), white, pupil);
    glint.position.set(-.012, .015, .04);
  }
  const noseShape = new THREE.Shape();
  noseShape.moveTo(-.055, .028); noseShape.lineTo(.055, .028); noseShape.lineTo(0, -.032); noseShape.closePath();
  mesh("Nose", new THREE.ExtrudeGeometry(noseShape, { depth: .022, bevelEnabled: false }), black).position.set(0, 2.06, .395);
  function tube(name: string, points: THREE.Vector3[], radius: number, material: THREE.Material, parent: THREE.Object3D = root) {
    return mesh(name, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, radius, 6, false), material, parent);
  }
  for (const side of [-1, 1]) {
    tube("Mouth", [new THREE.Vector3(0, 2.04, .421), new THREE.Vector3(0, 1.995, .424), new THREE.Vector3(side * .045, 1.976, .422)], .008, black);
    for (let j = 0; j < 3; j++) tube("Whisker", [new THREE.Vector3(side * .39, 2.06 - j * .045, .38), new THREE.Vector3(side * .53, 2.10 - j * .055, .40), new THREE.Vector3(side * (.73 - j * .025), 2.13 - j * .09, .36)], .006, black);
    const foot = mesh(side < 0 ? "Paw_L" : "Paw_R", new THREE.SphereGeometry(1, 20, 12), coat);
    foot.scale.set(.205, .135, .31); foot.position.set(side * .245, .14, .16);
  }
  const tail = new THREE.Group(); tail.name = "Tail"; root.add(tail);
  tube("Tail_fur", [new THREE.Vector3(.32, .19, -.30), new THREE.Vector3(.64, .10, -.26), new THREE.Vector3(1.30, .09, -.16), new THREE.Vector3(1.45, .13, .13), new THREE.Vector3(1.25, .14, .28), new THREE.Vector3(.88, .13, .28)], .065, coat, tail);
  const coin = new THREE.Group(); coin.name = "Bitcoin"; coin.position.set(.90, .48, -.09); root.add(coin);
  const disc = mesh("Coin_edge", new THREE.CylinderGeometry(.435, .435, .105, 48), gold, coin); disc.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    const rim = mesh("Coin_rim", new THREE.TorusGeometry(.392, .018, 8, 48), gold, coin); rim.position.z = side * .060;
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#efae2d"; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#ffdb78"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(128, 128, 113, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#a5680a"; ctx.font = "bold 176px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("₿", 128, 139);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    const face = mesh("Coin_face", new THREE.CircleGeometry(.365, 48), new THREE.MeshStandardMaterial({ map: texture, metalness: .55, roughness: .32 }), coin);
    face.position.z = side * .064; if (side < 0) face.rotation.y = Math.PI;
  }
  const rotationValues: number[] = [];
  for (let i = 0; i <= 4; i++) rotationValues.push(...new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * Math.PI / 2).toArray());
  const animations = [
    new THREE.AnimationClip("Spin", 4, [new THREE.QuaternionKeyframeTrack("Bitcat.quaternion", [0, 1, 2, 3, 4], rotationValues)]),
    new THREE.AnimationClip("Hop", 1, [new THREE.VectorKeyframeTrack("Bitcat.position", [0, .25, .5, .75, 1], [0,0,0, 0,.22,0, 0,.36,0, 0,.22,0, 0,0,0])]),
    new THREE.AnimationClip("Blink", .4, eyes.map(eye => new THREE.VectorKeyframeTrack(eye.name + ".scale", [0,.12,.20,.32,.4], [1,1,1, 1,.08,1, 1,.08,1, 1,1,1, 1,1,1]))),
  ];
  return { root, eyes, pupils, tail, coin, coat, gold, animations };
}

export function disposeModel(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>();
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Sprite)) return;
    if (object instanceof THREE.Mesh) geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      const map = (material as THREE.MeshStandardMaterial).map; if (map) textures.add(map);
    }
  });
  textures.forEach(texture => texture.dispose()); materials.forEach(material => material.dispose()); geometries.forEach(geometry => geometry.dispose());
}
