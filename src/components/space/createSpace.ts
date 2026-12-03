import type * as THREE_NS from 'three';
import type { SpaceTheme } from './themes';

type Three = typeof THREE_NS;

export interface SpaceController {
  /** 時代のテーマカラーへゆっくり移る */
  setTheme: (theme: SpaceTheme, instant?: boolean) => void;
  /** 次元ワープ：加速して構造を突き抜け、構造が粒子に散って新しい色で組み上がる（1.5秒） */
  warp: (theme: SpaceTheme) => void;
  /** 時代をまたぐときの小さな前進 */
  surge: () => void;
  /** 脳化度（order）と生命の躍動（chaos）を空間の動きに反映 */
  setMood: (order: number, chaos: number) => void;
  dispose: () => void;
}

interface Options {
  reduce: boolean;
  mobile: boolean;
}

const GAP = 30; // 構造の間隔（Z）
const STATIONS = 34; // 奥へ連なる層の数
const DEPTH = GAP * STATIONS;
const WARP_DURATION = 1.5;

// ---------- shaders ----------
const COMMON = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uScatter;
  uniform float uTime;
  uniform float uNear;
  uniform float uFar;
  uniform float uPixel;
`;

const LINE_VS = /* glsl */ `
  ${COMMON}
  attribute vec3 aRand;
  attribute float aMix;
  varying float vFade;
  varying float vMix;
  void main() {
    vec3 p = position + aRand * uScatter;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = -mv.z;
    vFade = smoothstep(uFar, uFar * 0.35, d) * smoothstep(0.5, uNear, d);
    vMix = aMix;
    gl_Position = projectionMatrix * mv;
  }
`;
const LINE_FS = /* glsl */ `
  ${COMMON}
  uniform float uLineAlpha;
  varying float vFade;
  varying float vMix;
  void main() {
    vec3 col = mix(uColorA, uColorB, vMix);
    gl_FragColor = vec4(col, uLineAlpha * vFade * 0.8);
  }
`;

// 構造の頂点：ワープ中だけ「ばらばらの粒子」として現れる
const VPOINT_VS = /* glsl */ `
  ${COMMON}
  attribute vec3 aRand;
  attribute float aMix;
  varying float vFade;
  varying float vMix;
  void main() {
    vec3 p = position + aRand * uScatter;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = max(-mv.z, 0.1);
    vFade = smoothstep(uFar, uFar * 0.35, d);
    vMix = aMix;
    gl_PointSize = clamp((1.5 + 2.5 * uScatter) * uPixel * 70.0 / d, 1.0, 24.0);
    gl_Position = projectionMatrix * mv;
  }
`;
const VPOINT_FS = /* glsl */ `
  ${COMMON}
  uniform float uPointAlpha;
  varying float vFade;
  varying float vMix;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.15, 0.5, r);
    vec3 col = mix(mix(uColorA, uColorB, vMix), vec3(1.0), 0.3);
    gl_FragColor = vec4(col, a * uPointAlpha * vFade);
    if (gl_FragColor.a < 0.004) discard;
  }
`;

// 浮遊する光の粒子：手前は大きくボケて淡く、奥は小さく鋭く
const DUST_VS = /* glsl */ `
  ${COMMON}
  uniform float uChaos;
  attribute float aSize;
  attribute float aMix;
  attribute float aPhase;
  varying float vAlpha;
  varying float vBlur;
  varying float vMix;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.5 + aPhase) * (0.3 + uChaos * 1.2);
    p.y += cos(uTime * 0.4 + aPhase * 1.7) * (0.3 + uChaos * 1.2);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = max(-mv.z, 0.2);
    float blur = 1.0 - smoothstep(1.5, 14.0, d);
    vBlur = blur;
    gl_PointSize = clamp(aSize * uPixel * (1.0 + blur * 9.0) * 60.0 / d, 0.8, 140.0);
    float twinkle = 0.65 + 0.35 * sin(uTime * 1.7 + aPhase * 5.0);
    vAlpha = mix(0.95, 0.12, blur) * smoothstep(uFar, uFar * 0.4, d) * twinkle;
    vMix = aMix;
    gl_Position = projectionMatrix * mv;
  }
`;
const DUST_FS = /* glsl */ `
  ${COMMON}
  varying float vAlpha;
  varying float vBlur;
  varying float vMix;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float soft = mix(0.32, 0.12, vBlur);
    float a = 1.0 - smoothstep(0.5 - soft, 0.5, r);
    // ボケた玉の縁がわずかに明るい（レンズのボケ味）
    a += vBlur * 0.35 * smoothstep(0.36, 0.46, r) * (1.0 - smoothstep(0.46, 0.5, r));
    vec3 col = mix(mix(uColorA, uColorB, vMix), vec3(1.0), 0.45 * (1.0 - vBlur));
    gl_FragColor = vec4(col, a * vAlpha);
    if (gl_FragColor.a < 0.003) discard;
  }
`;

// ---------- helpers ----------
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** ワープの加速カーブ（0→1→0） */
function warpEnvelope(t: number): number {
  if (t < 0) return 0;
  if (t < 0.25) return smooth(t / 0.25);
  if (t < 1.0) return 1;
  return 1 - smooth((t - 1.0) / 0.5);
}

/** 散って、また組み上がるカーブ */
function scatterCurve(t: number): number {
  if (t < 0) return 0;
  if (t < 0.4) return smooth(t / 0.4);
  if (t < 0.75) return 1;
  return 1 - smooth((t - 0.75) / 0.65);
}

export function createSpace(THREE: Three, canvas: HTMLCanvasElement, opts: Options): SpaceController {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.mobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 1200);

  const colorA = new THREE.Color('#b9a7ff');
  const colorB = new THREE.Color('#e8dcff');
  const uniforms = {
    uColorA: { value: colorA },
    uColorB: { value: colorB },
    uScatter: { value: 0 },
    uTime: { value: 0 },
    uNear: { value: 11 },
    uFar: { value: DEPTH * 0.62 },
    uPixel: { value: renderer.getPixelRatio() },
    uLineAlpha: { value: 1 },
    uPointAlpha: { value: 0 },
    uChaos: { value: 0.5 },
  };
  const shared = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms };
  const lineMat = new THREE.ShaderMaterial({ ...shared, vertexShader: LINE_VS, fragmentShader: LINE_FS });
  const vpointMat = new THREE.ShaderMaterial({ ...shared, vertexShader: VPOINT_VS, fragmentShader: VPOINT_FS });
  const dustMat = new THREE.ShaderMaterial({ ...shared, vertexShader: DUST_VS, fragmentShader: DUST_FS });

  const geometries: THREE_NS.BufferGeometry[] = [];

  /** 線分の頂点列に、散らばる方向（aRand）と色の混ぜ具合（aMix）を付ける */
  function decorate(geo: THREE_NS.BufferGeometry, mix: number, spread: number) {
    const n = geo.getAttribute('position').count;
    const rand = new Float32Array(n * 3);
    const mixes = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const m = spread * (0.35 + Math.random() * 0.65);
      rand[i * 3] = s * Math.cos(th) * m;
      rand[i * 3 + 1] = s * Math.sin(th) * m;
      rand[i * 3 + 2] = u * m;
      mixes[i] = mix;
    }
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 3));
    geo.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1));
    geometries.push(geo);
    return geo;
  }

  function wire(geo: THREE_NS.BufferGeometry, mix: number, spread: number) {
    decorate(geo, mix, spread);
    const g = new THREE.Group();
    g.add(new THREE.LineSegments(geo, lineMat));
    g.add(new THREE.Points(geo, vpointMat));
    return g;
  }

  function segmentsGeo(pts: number[]) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    return geo;
  }

  function circlePts(r: number, seg: number, out: number[], z = 0) {
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
      out.push(Math.cos(a0) * r, Math.sin(a0) * r, z, Math.cos(a1) * r, Math.sin(a1) * r, z);
    }
  }

  /** 曼荼羅のような同心円の光のリング */
  function mandalaRing(R: number) {
    const pts: number[] = [];
    const radii = [R, R * 0.93, R * 0.72, R * 0.46, R * 0.2];
    radii.forEach((r) => circlePts(r, Math.max(48, Math.round(r * 9)), pts));
    const spokes = 24;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const r0 = i % 2 ? R * 0.72 : R * 0.46, r1 = i % 2 ? R * 0.93 : R;
      pts.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * r1, Math.sin(a) * r1, 0);
    }
    // 目盛り
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2, l = i % 8 === 0 ? 1.6 : 0.6;
      pts.push(Math.cos(a) * R, Math.sin(a) * R, 0, Math.cos(a) * (R + l), Math.sin(a) * (R + l), 0);
    }
    // 内接する二つの三角形（六芒）
    for (const rot of [0, Math.PI]) {
      for (let i = 0; i < 3; i++) {
        const a0 = rot + (i / 3) * Math.PI * 2 - Math.PI / 2, a1 = rot + ((i + 1) / 3) * Math.PI * 2 - Math.PI / 2;
        const r = R * 0.72;
        pts.push(Math.cos(a0) * r, Math.sin(a0) * r, 0, Math.cos(a1) * r, Math.sin(a1) * r, 0);
      }
    }
    return wire(segmentsGeo(pts), 1, 9);
  }

  /** 天体軌道のように傾いた楕円リング */
  function orbitRings(R: number) {
    const g = new THREE.Group();
    const n = 2 + Math.floor(Math.random() * 2);
    for (let k = 0; k < n; k++) {
      const pts: number[] = [];
      circlePts(R * (0.7 + k * 0.18), 96, pts);
      const ring = wire(segmentsGeo(pts), 0.75, 7);
      ring.rotation.set(Math.random() * 1.2 - 0.6, Math.random() * 1.2 - 0.6, Math.random() * Math.PI);
      g.add(ring);
    }
    return g;
  }

  function polyhedron(kind: number, r: number) {
    const base =
      kind === 0 ? new THREE.IcosahedronGeometry(r, 0)
      : kind === 1 ? new THREE.IcosahedronGeometry(r, 1)
      : kind === 2 ? new THREE.OctahedronGeometry(r, 0)
      : new THREE.DodecahedronGeometry(r, 0);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    return wire(edges, 0, r * 0.9);
  }

  // ---------- stations along -Z ----------
  interface Station { group: THREE_NS.Group; spin: THREE_NS.Vector3 }
  const stations: Station[] = [];
  const world = new THREE.Group();
  scene.add(world);

  function placeStation(st: Station, z: number) {
    st.group.position.z = z;
    st.spin.set((Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.12, (Math.random() < 0.5 ? -1 : 1) * (0.03 + Math.random() * 0.08));
  }

  for (let i = 0; i < STATIONS; i++) {
    const group = new THREE.Group();
    const kind = i % 4;
    if (kind === 0) {
      group.add(mandalaRing(13 + Math.random() * 7));
    } else if (kind === 1) {
      // 巨大な正二十面体：カメラはこの内部を通り抜ける
      const p = polyhedron(Math.random() < 0.5 ? 0 : 1, 20 + Math.random() * 12);
      group.add(p);
    } else if (kind === 2) {
      group.add(orbitRings(10 + Math.random() * 8));
    } else {
      const side = Math.random() < 0.5 ? -1 : 1;
      const p = polyhedron(2 + Math.floor(Math.random() * 2), 5 + Math.random() * 5);
      p.position.set(side * (13 + Math.random() * 12), (Math.random() - 0.5) * 14, 0);
      group.add(p);
      const small = mandalaRing(4 + Math.random() * 3);
      small.position.copy(p.position);
      small.position.x *= -0.9;
      small.position.y *= -1;
      group.add(small);
    }
    group.rotation.set(Math.random() * 0.4, Math.random() * 0.4, Math.random() * Math.PI);
    const st = { group, spin: new THREE.Vector3() };
    placeStation(st, -40 - i * GAP);
    world.add(group);
    stations.push(st);
  }

  // ---------- floating dust ----------
  const DUST = opts.mobile ? 2200 : 4800;
  const dustGeo = new THREE.BufferGeometry();
  const dpos = new Float32Array(DUST * 3);
  const dsize = new Float32Array(DUST);
  const dmix = new Float32Array(DUST);
  const dphase = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const r = 2 + Math.pow(Math.random(), 0.7) * 70;
    const a = Math.random() * Math.PI * 2;
    dpos[i * 3] = Math.cos(a) * r;
    dpos[i * 3 + 1] = Math.sin(a) * r * 0.7;
    dpos[i * 3 + 2] = 20 - Math.random() * DEPTH;
    // 大小さまざま：ほとんどは小さく、ときどき大きい
    dsize[i] = 0.25 + Math.pow(Math.random(), 4) * 2.4;
    dmix[i] = Math.random();
    dphase[i] = Math.random() * 100;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dsize, 1));
  dustGeo.setAttribute('aMix', new THREE.BufferAttribute(dmix, 1));
  dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dphase, 1));
  geometries.push(dustGeo);
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  // ---------- state ----------
  const BASE_FOV = 62;
  let time = 0;
  let camZ = 0;
  let order = 0.1;
  let chaos = 0.5;
  let warpStart = -99;
  let surgeStart = -99;
  const pointer = { tx: 0, ty: 0, x: 0, y: 0, last: -99 };
  const color = {
    fromA: colorA.clone(), fromB: colorB.clone(),
    toA: colorA.clone(), toB: colorB.clone(),
    start: 0, dur: 0.001,
  };

  function retarget(theme: SpaceTheme, delay: number, dur: number) {
    color.fromA.copy(colorA);
    color.fromB.copy(colorB);
    color.toA.set(theme.a);
    color.toB.set(theme.b);
    color.start = time + delay;
    color.dur = dur;
  }

  // ---------- input ----------
  const onPointer = (x: number, y: number) => {
    pointer.tx = (x / window.innerWidth) * 2 - 1;
    pointer.ty = (y / window.innerHeight) * 2 - 1;
    pointer.last = time;
  };
  const onMove = (e: PointerEvent) => onPointer(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0];
    if (t) onPointer(t.clientX, t.clientY);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });

  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  // ---------- loop ----------
  const clock = new THREE.Clock();
  let raf = 0;
  const lookTarget = new THREE.Vector3();

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    uniforms.uTime.value = time;

    // ワープ
    const wt = time - warpStart;
    const env = wt <= WARP_DURATION + 0.1 ? warpEnvelope(wt) : 0;
    const scat = wt <= WARP_DURATION + 0.1 ? scatterCurve(wt) : 0;
    const st = time - surgeStart;
    const surge = st < 1.2 ? Math.sin((st / 1.2) * Math.PI) : 0;

    // カメラは待機中もゆっくり奥へ前進し続ける
    const base = opts.reduce ? 1.2 : 5.5 + chaos * 3;
    const speed = base + env * 230 + surge * 60;
    camZ -= speed * dt;

    // 視線追従（マウス／タッチ）。入力がなければゆっくり漂う
    if (time - pointer.last > 3) {
      pointer.tx = Math.sin(time * 0.13) * 0.45;
      pointer.ty = Math.cos(time * 0.1) * 0.3;
    }
    const follow = 1 - Math.exp(-dt * 2.4);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;
    const reach = opts.reduce ? 0.3 : 1;
    camera.position.set(pointer.x * 9 * reach, -pointer.y * 6 * reach, camZ);
    // 位置と反対側を見る → 構造の側面や裏側が覗ける
    lookTarget.set(-pointer.x * 10 * reach, pointer.y * 7 * reach, camZ - 60);
    camera.lookAt(lookTarget);
    camera.rotateZ(-pointer.x * 0.09 * reach);
    const fov = BASE_FOV + env * 36 + surge * 10;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    // 構造の回転（躍動が高いほど速く、脳化が高いほど静かに揃う）
    const spinRate = (0.35 + chaos * 1.1) * (1 - order * 0.55) * (1 + env * 3);
    for (const s of stations) {
      s.group.rotation.x += s.spin.x * dt * spinRate;
      s.group.rotation.y += s.spin.y * dt * spinRate;
      s.group.rotation.z += s.spin.z * dt * spinRate * 2;
      // 通り過ぎた層は、いちばん奥へ送り直す（無限に続く回廊）
      if (s.group.position.z > camZ + 30) placeStation(s, s.group.position.z - DEPTH);
    }

    // 粒子も同様に送り直す
    const pos = dustGeo.getAttribute('position') as THREE_NS.BufferAttribute;
    const arr = pos.array as Float32Array;
    let moved = false;
    for (let i = 0; i < DUST; i++) {
      const zi = i * 3 + 2;
      if (arr[zi] > camZ + 8) {
        arr[zi] -= DEPTH;
        moved = true;
      }
    }
    if (moved) pos.needsUpdate = true;

    // 色即是空：線が粒子に散り、新しい色で再び組み上がる
    uniforms.uScatter.value = scat;
    uniforms.uLineAlpha.value = 1 - scat * 0.92;
    uniforms.uPointAlpha.value = scat;
    uniforms.uChaos.value = chaos;

    const ct = smooth((time - color.start) / color.dur);
    colorA.copy(color.fromA).lerp(color.toA, ct);
    colorB.copy(color.fromB).lerp(color.toB, ct);

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    setTheme(theme, instant) {
      if (instant) {
        colorA.set(theme.a);
        colorB.set(theme.b);
        retarget(theme, 0, 0.001);
        return;
      }
      if (color.toA.getHexString() === new THREE.Color(theme.a).getHexString()) return;
      retarget(theme, 0, 1.2);
    },
    warp(theme) {
      if (opts.reduce) {
        retarget(theme, 0, 0.6);
        return;
      }
      warpStart = time;
      retarget(theme, 0.35, 0.65);
    },
    surge() {
      if (!opts.reduce) surgeStart = time;
    },
    setMood(o, c) {
      order = o;
      chaos = c;
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('resize', resize);
      geometries.forEach((g) => g.dispose());
      [lineMat, vpointMat, dustMat].forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
