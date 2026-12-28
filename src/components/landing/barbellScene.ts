import * as THREE from "three";
import { clamp, easeOutCubic, lerp, range, smoothstep } from "@/lib/scroll";
import { LIFT, LOADS, SLIDE } from "./barbellTimeline";

/** Metres, from the competition rulebook: 450 mm plates, 28 mm shaft, 50 mm sleeves, 2.2 m bar. */
const PLATE_R = 0.225;
const SHAFT_HALF = 0.655;
const SLEEVE_LEN = 0.415;
const COLLAR = 0.03;
const GROUND = "#0d0f11";

const PLATE_SPECS: Record<number, { color: string; thickness: number; ink: string }> = {
  25: { color: "#c01a1c", thickness: 0.065, ink: "#ffffff" },
  20: { color: "#1450c4", thickness: 0.055, ink: "#ffffff" },
  15: { color: "#f0b400", thickness: 0.043, ink: "#15171a" },
  10: { color: "#17904a", thickness: 0.034, ink: "#ffffff" },
};

const canvas2d = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
};

/** Repeatable noise, so every visit gets the same floor. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

function arcText(ctx: CanvasRenderingContext2D, text: string, radius: number, centre: number, tracking: number) {
  const widths = [...text].map((c) => ctx.measureText(c).width + tracking);
  const bottom = Math.sin(centre) > 0;
  const total = widths.reduce((a, b) => a + b, 0) / radius;
  let angle = bottom ? centre + total / 2 : centre - total / 2;
  [...text].forEach((char, i) => {
    const half = widths[i] / radius / 2;
    angle += bottom ? -half : half;
    ctx.save();
    ctx.translate(Math.cos(angle) * radius, Math.sin(angle) * radius);
    ctx.rotate(angle + (bottom ? -Math.PI / 2 : Math.PI / 2));
    ctx.fillText(char, 0, 0);
    ctx.restore();
    angle += bottom ? -half : half;
  });
}

function letteringTexture(kg: number, ink: string) {
  const size = 1024;
  const { canvas, ctx } = canvas2d(size, size);
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const unit = size / 2 / PLATE_R;
  const radius = 0.158 * unit;
  ctx.font = `900 expanded ${0.05 * unit}px "Archivo Variable", sans-serif`;
  arcText(ctx, "EVO FITNESS", radius, -Math.PI / 2, 5);
  ctx.font = `900 expanded ${0.062 * unit}px "Archivo Variable", sans-serif`;
  arcText(ctx, `${kg} KG`, radius, Math.PI / 2, 5);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A bumper plate lying on the x axis, lettering facing +x. */
export function createPlate(kg: number) {
  const { color, thickness, ink } = PLATE_SPECS[kg];
  const half = thickness / 2;
  const R = PLATE_R;
  const dish = Math.min(0.009, thickness * 0.2);
  const face: [number, number][] = [
    [0.026, half - 0.004],
    [0.1, half - 0.004],
    [0.106, half],
    [0.114, half],
    [0.12, half - dish],
    [0.194, half - dish],
    [0.202, half],
    [R - 0.008, half],
    [R - 0.0025, half - 0.0025],
    [R, half - 0.008],
  ];
  // Lathe normals face out when the profile runs from the lower face round to the upper one.
  const profile = [...face.map(([r, y]): [number, number] => [r, -y]), ...[...face].reverse()];
  // Doubling each corner keeps edges crisp instead of smoothing across them.
  profile.push(profile[0]);
  const points = profile.flatMap(([r, y]) => [new THREE.Vector2(r, y), new THREE.Vector2(r + 1e-5, y)]);
  const rubber = new THREE.MeshPhysicalMaterial({ color, roughness: 0.48, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(points, 128), rubber);
  body.rotation.z = -Math.PI / 2;

  const steel = new THREE.MeshStandardMaterial({ color: "#c9ced2", metalness: 1, roughness: 0.3 });
  const lettering = new THREE.MeshStandardMaterial({ map: letteringTexture(kg, ink), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  const group = new THREE.Group();
  group.add(body);
  for (const side of [1, -1]) {
    const hub = new THREE.Mesh(new THREE.LatheGeometry(
      [[0.0945, -0.002], [0.092, 0.001], [0.036, 0.001], [0.034, 0.004], [0.0262, 0.004]].map(([r, y]) => new THREE.Vector2(r, y)), 96), steel);
    hub.rotation.z = -side * Math.PI / 2;
    hub.position.x = side * (half - 0.0035);
    group.add(hub);

    for (let i = 0; i < 6; i++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.004, 6), steel);
      const a = (i / 6) * Math.PI * 2;
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(side * (half - 0.001), Math.sin(a) * 0.072, Math.cos(a) * 0.072);
      group.add(bolt);
    }

    const print = new THREE.Mesh(new THREE.CircleGeometry(PLATE_R, 96), lettering);
    print.rotation.y = side * Math.PI / 2;
    print.position.x = side * (half - dish + 0.0006);
    group.add(print);
  }
  group.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  return { group, thickness };
}

/** A dark room with softboxes, baked once into the reflections every surface uses. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#07080a");
  const box = (w: number, h: number, intensity: number, pos: [number, number, number], tint = "#ffffff") => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(intensity), side: THREE.DoubleSide }));
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  box(6, 1.4, 9, [0, 5, 1.5]);
  box(1.1, 5, 7, [5, 1.5, 3.5], "#eaf2ff");
  box(0.8, 4, 4, [-5, 1.5, 3], "#fff1e0");
  box(5, 0.5, 5, [0, 2, -5], "#dfe9ff");
  box(2.2, 2.6, 1.9, [4.5, 1.6, -2.6]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.03);
  pmrem.dispose();
  return target.texture;
}

function knurlTexture() {
  const { canvas, ctx } = canvas2d(64, 64);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 7;
  for (const d of [-1, 1]) for (let o = -64; o <= 128; o += 32) {
    ctx.beginPath();
    ctx.moveTo(o, d > 0 ? 0 : 64);
    ctx.lineTo(o + 64, d > 0 ? 64 : 0);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(22, 280);
  t.anisotropy = 8;
  return t;
}

/** Speckled rubber on both sides of an oak platform, as in a real lifting area. */
function floorTextures() {
  const rand = seeded(7);
  const rubber = canvas2d(1024, 1024);
  rubber.ctx.fillStyle = "#15181b";
  rubber.ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9000; i++) {
    const v = rand();
    rubber.ctx.fillStyle = v > 0.93 ? "#59626b" : v > 0.5 ? "#1c2024" : "#0f1113";
    rubber.ctx.fillRect(rand() * 1024, rand() * 1024, 1 + rand() * 3, 1 + rand() * 3);
  }
  const wood = canvas2d(1024, 1024);
  for (let i = 0; i < 8; i++) {
    const x = i * 128;
    wood.ctx.fillStyle = `hsl(${29 + rand() * 4} ${26 + rand() * 6}% ${25 + rand() * 6}%)`;
    wood.ctx.fillRect(x, 0, 128, 1024);
    for (let g = 0; g < 46; g++) {
      wood.ctx.strokeStyle = `rgba(20,10,4,${0.06 + rand() * 0.14})`;
      wood.ctx.lineWidth = 0.6 + rand() * 1.6;
      const gx = x + rand() * 128;
      wood.ctx.beginPath();
      wood.ctx.moveTo(gx, 0);
      wood.ctx.bezierCurveTo(gx + rand() * 10 - 5, 340, gx + rand() * 10 - 5, 680, gx, 1024);
      wood.ctx.stroke();
    }
    wood.ctx.fillStyle = "rgba(0,0,0,.6)";
    wood.ctx.fillRect(x, 0, 2, 1024);
  }
  return [rubber.canvas, wood.canvas].map((c) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  });
}

type Shot = { at: number; eye: [number, number, number]; look: [number, number, number] };

/** Camera moves, as positions on the scroll. Phones get their own framing, not a crop. */
const SHOTS: Record<"wide" | "tall", Shot[]> = {
  wide: [
    { at: 0, eye: [1.78, 0.5, 1.06], look: [0.72, 0.2, -0.02] },
    { at: 0.1, eye: [1.78, 0.48, 0.98], look: [0.74, 0.2, 0] },
    { at: 0.27, eye: [1.9, 0.4, 0.6], look: [0.78, 0.215, 0] },
    { at: 0.52, eye: [1.95, 0.56, 0.44], look: [0.8, 0.21, 0] },
    { at: 0.77, eye: [1.88, 0.3, 0.7], look: [0.78, 0.22, 0] },
    { at: 0.97, eye: [0.5, 0.62, 3.0], look: [0, 0.62, 0] },
  ],
  tall: [
    { at: 0, eye: [2.3, 0.62, 1.2], look: [0.84, 0.2, 0] },
    { at: 0.27, eye: [2.1, 0.46, 0.86], look: [0.8, 0.215, 0] },
    { at: 0.52, eye: [2.2, 0.6, 0.66], look: [0.82, 0.21, 0] },
    { at: 0.77, eye: [2.1, 0.38, 0.98], look: [0.8, 0.22, 0] },
    { at: 0.97, eye: [3.75, 0.95, 2.55], look: [0.3, 0.72, 0] },
  ],
};

export interface BarbellScene {
  render: (p: number) => void;
  resize: () => void;
  dispose: () => void;
}

export function createBarbellScene(canvas: HTMLCanvasElement): BarbellScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(GROUND);
  const fog = new THREE.Fog(GROUND, 3, 8);
  scene.fog = fog;
  scene.environment = createStudio(renderer);
  scene.environmentIntensity = 0.55;

  const key = new THREE.SpotLight("#ffffff", 42, 9, 0.55, 0.8, 1.8);
  key.position.set(1.6, 3.2, 1.7);
  key.target.position.set(0.5, 0.2, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 7;
  key.shadow.bias = -0.0002;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight("#cfe0ff", 1.1);
  rim.position.set(-2, 1.6, -2.4);
  const fill = new THREE.DirectionalLight("#fff4e6", 0.7);
  fill.position.set(2.5, 0.8, -0.6);
  scene.add(key, key.target, rim, fill);

  // Floor
  const [rubberMap, woodMap] = floorTextures();
  rubberMap.repeat.set(9, 9);
  woodMap.repeat.set(1, 2);
  const rubberFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: rubberMap, color: "#8d9296", roughness: 0.92, envMapIntensity: 0.5 }));
  const woodFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 2.44), new THREE.MeshStandardMaterial({ map: woodMap, roughness: 0.62, envMapIntensity: 0.35 }));
  for (const floor of [rubberFloor, woodFloor]) {
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
  }
  woodFloor.position.y = 0.0015;

  // Bar
  const chrome = new THREE.MeshStandardMaterial({ color: "#dfe3e6", metalness: 1, roughness: 0.2 });
  const shaftSteel = new THREE.MeshStandardMaterial({ color: "#b9bfc4", metalness: 1, roughness: 0.34, bumpMap: knurlTexture(), bumpScale: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: "#16191c", roughness: 0.6, metalness: 0.2 });

  const bar = new THREE.Group();
  scene.add(bar);
  const shaftGeometry = new THREE.CylinderGeometry(0.014, 0.014, SHAFT_HALF * 2, 28, 48, true);
  shaftGeometry.rotateZ(Math.PI / 2);
  const shaft = new THREE.Mesh(shaftGeometry, shaftSteel);
  shaft.castShadow = true;
  bar.add(shaft);
  const shaftPositions = shaftGeometry.attributes.position as THREE.BufferAttribute;
  const restY = Float32Array.from({ length: shaftPositions.count }, (_, i) => shaftPositions.getY(i));

  const sleeves = [1, -1].map((side) => {
    const sleeve = new THREE.Group();
    sleeve.position.x = side * SHAFT_HALF;
    const along = (radius: number, length: number, x: number, material: THREE.Material, top = radius) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, radius, length, 64), material);
      mesh.rotation.z = -side * Math.PI / 2;
      mesh.position.x = side * x;
      mesh.castShadow = mesh.receiveShadow = true;
      sleeve.add(mesh);
    };
    along(0.038, COLLAR, COLLAR / 2, chrome);
    along(0.025, SLEEVE_LEN, COLLAR + SLEEVE_LEN / 2, chrome);
    along(0.025, 0.003, COLLAR + SLEEVE_LEN + 0.0015, chrome, 0.0235);
    along(0.0185, 0.002, COLLAR + SLEEVE_LEN + 0.0035, new THREE.MeshStandardMaterial({ color: "#17904a", roughness: 0.4 }));
    along(0.007, 0.004, COLLAR + SLEEVE_LEN + 0.005, chrome);
    bar.add(sleeve);
    return { side, group: sleeve };
  });

  // Low stands hold the empty bar at plate height.
  for (const x of [-0.5, 0.5]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.014, 0.22), dark);
    base.position.set(x, 0.009, 0);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.19, 0.036), dark);
    post.position.set(x, 0.108, 0);
    scene.add(base, post);
    for (const z of [-1, 1]) {
      const fork = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.034, 0.008), dark);
      fork.position.set(x, 0.214, z * 0.021);
      fork.rotation.x = z * 0.35;
      scene.add(fork);
    }
  }
  scene.traverse((o) => { if (o instanceof THREE.Mesh && o.material === dark) o.castShadow = o.receiveShadow = true; });

  // Plates, stacked outwards from the collar on both sleeves.
  let offset = COLLAR;
  const plates = LOADS.flatMap((load) => {
    const spec = PLATE_SPECS[load.kg];
    const home = offset + spec.thickness / 2;
    offset += spec.thickness + 0.0015;
    return sleeves.map(({ side, group }) => {
      const { group: plate } = createPlate(load.kg);
      group.add(plate);
      return { load, side, home, plate };
    });
  });

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 20);
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const [va, vb] = [new THREE.Vector3(), new THREE.Vector3()];
  let shots = SHOTS.wide;
  let tall = false;
  let width = 1;
  let height = 1;
  let last = 0;

  const placeCamera = (p: number) => {
    let i = 0;
    while (i < shots.length - 2 && p > shots[i + 1].at) i++;
    const [a, b] = [shots[i], shots[i + 1]];
    const t = smoothstep(range(p, a.at, b.at));
    eye.copy(va.set(...a.eye)).lerp(vb.set(...b.eye), t);
    look.copy(va.set(...a.look)).lerp(vb.set(...b.look), t);
    camera.position.copy(eye);
    camera.lookAt(look);
    // Slide the picture off-centre to leave room for the words, then centre it for the lift.
    const lift = smoothstep(range(p, LIFT.start, LIFT.end));
    const shiftX = tall ? 0 : lerp(-0.19, 0, lift) * width;
    const shiftY = tall ? lerp(0.17, 0.12, lift) * height : lerp(0.0, 0.1, lift) * height;
    camera.setViewOffset(width, height, shiftX, shiftY, width, height);
  };

  const render = (p: number) => {
    last = p;

    let jolt = 0;
    for (const { load, side, home, plate } of plates) {
      const t = range(p, load.start, load.start + SLIDE);
      const arrive = easeOutCubic(t);
      plate.visible = t > 0;
      plate.position.x = side * lerp(home + 1.15, home, arrive);
      plate.rotation.x = side * (1 - arrive) * 2.4;
      // The bar takes the knock as a plate meets the stack.
      const after = range(p, load.start + SLIDE * 0.8, load.start + SLIDE * 1.7);
      if (side === 1 && after > 0 && after < 1) jolt = Math.sin(after * Math.PI * 3) * (1 - after) * 0.0035;
    }

    // Lift: the shaft bends first, the plates leave the floor after it, then it whips level.
    const pull = range(p, LIFT.start + 0.02, LIFT.end);
    const rise = smoothstep(range(pull, 0.12, 1)) * 0.62;
    const bend = pull > 0 ? Math.sin(clamp(pull * 1.25) * Math.PI) * 0.03 + smoothstep(pull) * 0.008 : 0;
    bar.position.set(jolt, PLATE_R + rise + bend, 0);

    for (let i = 0; i < shaftPositions.count; i++) {
      const x = shaftPositions.getX(i) / SHAFT_HALF;
      shaftPositions.setY(i, restY[i] - bend * x * x);
    }
    shaftPositions.needsUpdate = true;
    for (const { side, group } of sleeves) {
      group.position.y = -bend;
      group.rotation.z = -side * Math.atan((2 * bend) / SHAFT_HALF);
    }

    // While a plate is being described, the far end of the bar falls into the dark behind the words.
    const focus = smoothstep(range(p, 0.1, 0.2)) * (1 - smoothstep(range(p, LIFT.start, LIFT.start + 0.09)));
    fog.near = lerp(3, 1.75, focus);
    fog.far = lerp(8, 2.95, focus);

    placeCamera(p);
    renderer.render(scene, camera);
  };

  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    tall = width / height < 0.85;
    shots = tall ? SHOTS.tall : SHOTS.wide;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Between phone and desktop, widen the lens so the bar still fits.
    camera.fov = tall ? 36 : clamp(32 * Math.sqrt(1.6 / camera.aspect), 27, 42);
    camera.updateProjectionMatrix();
    render(last);
  };

  const dispose = () => {
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
        m.map?.dispose();
        m.bumpMap?.dispose();
        m.dispose();
      }
    });
    scene.environment?.dispose();
    renderer.dispose();
  };

  resize();
  return { render, resize, dispose };
}
