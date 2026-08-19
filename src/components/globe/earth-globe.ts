/**
 * earth-globe.ts — the hero planet.
 *
 * A framework-free three.js scene built on the WebGPU renderer and TSL node
 * materials (adapted from the official three.js `webgpu_tsl_earth` example).
 * It is deliberately *not* react-three-fiber: `WebGPURenderer` needs an
 * `await renderer.init()` before its first frame, and r3f v8's `gl` factory is
 * synchronous. Keeping this vanilla also leaves the other r3f scenes
 * (FlightScene / GameWorld) on the plain `three` build, untouched.
 *
 * `WebGPURenderer` transparently falls back to its WebGL2 backend when
 * `navigator.gpu` is missing, so Safari and Firefox render the same scene.
 */

import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Clock,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicNodeMaterial,
  MeshStandardNodeMaterial,
  PerspectiveCamera,
  Points,
  PointsNodeMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGPURenderer,
  type Texture,
} from 'three/webgpu';
import {
  bumpMap,
  cameraPosition,
  color,
  max,
  mix,
  normalWorld,
  normalize,
  output,
  positionWorld,
  step,
  texture,
  uniform,
  uv,
  vec3,
  vec4,
} from 'three/tsl';
import { latLngToPoint } from './geo';

/** `geo.ts` stays framework-free, so wrap its output in our own `Vector3`. */
function latLng(lat: number, lng: number, radius: number): Vector3 {
  const { x, y, z } = latLngToPoint(lat, lng, radius);
  return new Vector3(x, y, z);
}

/** Radius of the planet in world units (kept small — the camera pulls back instead). */
export const GLOBE_RADIUS = 1;

/** Dar es Salaam — where the beacon lives. */
const DAR = { lat: -6.7924, lng: 39.2083 };

/** Sun directions for each satellite view. Lerped, never snapped. */
const SUN_DAY = new Vector3(0.62, 0.28, 0.74).normalize();
const SUN_NIGHT = new Vector3(-0.86, 0.16, -0.48).normalize();

export type GlobeView = 'day' | 'night';

/** Screen-space report for the Dar es Salaam beacon, so React can draw the button in DOM. */
export type BeaconState = { x: number; y: number; visible: boolean };

export type EarthGlobeOptions = {
  view?: GlobeView;
  /** Fired once the planet is on screen (or if textures fail) so the boot phase can't hang. */
  onReady?: () => void;
  /** Called every frame with the projected position of the Dar es Salaam marker. */
  onBeacon?: (state: BeaconState) => void;
};

export type EarthGlobeHandle = {
  setView(view: GlobeView): void;
  dispose(): void;
};

/* ------------------------------------------------------------------ */
/* Starfield                                                           */
/* ------------------------------------------------------------------ */

/**
 * Real point geometry rather than a painted sky-sphere: at a 26° field of view
 * an equirectangular star texture is magnified several times over and every dot
 * turns into a blob. Points stay a crisp pixel however far the camera pulls back.
 */
function makeStarfield(count = 3200, radius = 90): Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    // Uniform on the sphere — acos keeps them from bunching at the poles.
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const sinPhi = Math.sin(phi);
    positions[i * 3] = radius * sinPhi * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi);
    positions[i * 3 + 2] = radius * sinPhi * Math.sin(theta);

    // Mostly white, with a scattering of warm and cool stars, and a wide
    // brightness spread so the field reads as depth rather than noise.
    const b = 0.25 + Math.random() ** 2 * 0.75;
    const tint = Math.random();
    const r = tint > 0.92 ? 0.76 : tint < 0.06 ? 1 : 1;
    const g = tint > 0.92 ? 0.86 : tint < 0.06 ? 0.9 : 1;
    const bl = tint > 0.92 ? 1 : tint < 0.06 ? 0.76 : 1;
    colors[i * 3] = r * b;
    colors[i * 3 + 1] = g * b;
    colors[i * 3 + 2] = bl * b;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));

  const material = new PointsNodeMaterial({
    size: 1.6,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  return new Points(geometry, material);
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

export async function createEarthGlobe(
  container: HTMLElement,
  options: EarthGlobeOptions = {},
): Promise<EarthGlobeHandle> {
  const { view = 'day', onReady, onBeacon } = options;

  let disposed = false;
  const coarse = window.matchMedia('(max-width: 640px)').matches;
  const segments = coarse ? 64 : 128;

  /* ---- camera & scene ---- */

  const camera = new PerspectiveCamera(26, 1, 0.1, 200);
  camera.position.set(0, 0.45, 5.4);

  const scene = new Scene();
  scene.background = new Color('#05070d');

  /* ---- sun ---- */

  const sunDir = SUN_DAY.clone();
  const sunTarget = (view === 'night' ? SUN_NIGHT : SUN_DAY).clone();
  sunDir.copy(sunTarget);

  const sun = new DirectionalLight('#ffffff', 2);
  sun.position.copy(sunDir).multiplyScalar(3);
  scene.add(sun);

  /* ---- uniforms ---- */

  // The sun direction is a uniform (not baked from `sun.position`) so the
  // day/night toggle can swing the terminator across the surface at runtime.
  const sunDirection = uniform(sunDir.clone());
  const atmosphereDayColor = uniform(color('#4db2ff'));
  const atmosphereTwilightColor = uniform(color('#bc490b'));
  const roughnessLow = uniform(0.25);
  const roughnessHigh = uniform(0.35);

  /* ---- textures ---- */

  const loader = new TextureLoader();
  const loaded: Texture[] = [];

  const load = (url: string, srgb: boolean) =>
    new Promise<Texture>((resolve, reject) => {
      loader.load(
        url,
        (t) => {
          if (srgb) t.colorSpace = SRGBColorSpace;
          t.anisotropy = 8;
          loaded.push(t);
          resolve(t);
        },
        undefined,
        reject,
      );
    });

  let dayTexture: Texture;
  let nightTexture: Texture;
  let bumpRoughnessCloudsTexture: Texture;

  try {
    [dayTexture, nightTexture, bumpRoughnessCloudsTexture] = await Promise.all([
      load('/textures/earth-day-4k.webp', true),
      load('/textures/earth-night-4k.webp', true),
      load('/textures/earth-brc-4k.webp', false),
    ]);
  } catch {
    // Never strand the visitor on the boot screen because an image 404'd.
    onReady?.();
    return { setView: () => {}, dispose: () => {} };
  }

  if (disposed) {
    loaded.forEach((t) => t.dispose());
    return { setView: () => {}, dispose: () => {} };
  }

  /* ---- shared shader plumbing ---- */

  const viewDirection = positionWorld.sub(cameraPosition).normalize();
  const fresnel = viewDirection.dot(normalWorld).abs().oneMinus().toVar();

  const sunOrientation = normalWorld.dot(normalize(sunDirection)).toVar();

  const atmosphereColor = mix(
    atmosphereTwilightColor,
    atmosphereDayColor,
    sunOrientation.smoothstep(-0.25, 0.75),
  );

  /* ---- globe ---- */

  const globeMaterial = new MeshStandardNodeMaterial();

  const cloudsStrength = texture(bumpRoughnessCloudsTexture, uv()).b.smoothstep(0.2, 1);

  globeMaterial.colorNode = mix(texture(dayTexture), vec3(1), cloudsStrength.mul(2));

  const roughness = max(texture(bumpRoughnessCloudsTexture).g, step(0.01, cloudsStrength));
  globeMaterial.roughnessNode = roughness.remap(0, 1, roughnessLow, roughnessHigh);

  const night = texture(nightTexture);
  const dayStrength = sunOrientation.smoothstep(-0.25, 0.5);

  const atmosphereDayStrength = sunOrientation.smoothstep(-0.5, 1);
  const atmosphereMix = atmosphereDayStrength.mul(fresnel.pow(2)).clamp(0, 1);

  let finalOutput = mix(night.rgb, output.rgb, dayStrength);
  finalOutput = mix(finalOutput, atmosphereColor, atmosphereMix);

  globeMaterial.outputNode = vec4(finalOutput, output.a);

  const bumpElevation = max(texture(bumpRoughnessCloudsTexture).r, cloudsStrength);
  globeMaterial.normalNode = bumpMap(bumpElevation);

  const sphereGeometry = new SphereGeometry(GLOBE_RADIUS, segments, segments);
  const globe = new Mesh(sphereGeometry, globeMaterial);

  // Park East Africa in front of the camera so the beacon is never hunting for
  // the visitor — the planet only breathes, it does not spin away.
  const darDir = latLng(DAR.lat, DAR.lng, 1);
  const baseY = -Math.atan2(darDir.x, darDir.z);
  const baseX = -0.1;
  globe.rotation.set(baseX, baseY, 0.04);

  // Globe and atmosphere ride in a group so the planet can be slid sideways to
  // clear the dashboard column. Offsetting the group (rather than the camera's
  // view offset) keeps `project()` and the DOM beacon in exact agreement.
  const planet = new Group();
  planet.add(globe);
  scene.add(planet);

  /* ---- atmosphere shell ---- */

  const atmosphereMaterial = new MeshBasicNodeMaterial({ side: BackSide, transparent: true });
  // Rim falls off toward the centre of the disk, then fades out entirely on the
  // night side so the halo only glows where the sun actually reaches.
  const alpha = fresnel
    .remap(0.73, 1, 1, 0)
    .pow(3)
    .mul(sunOrientation.smoothstep(-0.5, 1));
  atmosphereMaterial.outputNode = vec4(atmosphereColor, alpha);

  const atmosphere = new Mesh(sphereGeometry, atmosphereMaterial);
  atmosphere.scale.setScalar(1.04);
  atmosphere.rotation.copy(globe.rotation);
  planet.add(atmosphere);

  /* ---- starfield ---- */

  const stars = makeStarfield();
  scene.add(stars);

  /* ---- renderer ---- */

  const renderer = new WebGPURenderer({ antialias: !coarse });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  await renderer.init();

  if (disposed) {
    renderer.dispose();
    loaded.forEach((t) => t.dispose());
    return { setView: () => {}, dispose: () => {} };
  }

  container.appendChild(renderer.domElement);

  /* ---- controls ----
     A pared-down orbit drag. OrbitControls lives in `three/addons`, which
     resolves to the plain `three` build — importing it here would ship a whole
     second copy of the core just for pointer maths we barely use. */

  const MIN_POLAR = Math.PI / 2.6;
  const MAX_POLAR = Math.PI / 1.7;
  let radius = camera.position.length();
  let azimuth = Math.atan2(camera.position.x, camera.position.z);
  let polar = Math.acos(camera.position.y / radius);
  let targetAzimuth = azimuth;
  let targetPolar = polar;
  let pointerId: number | null = null;
  let lastX = 0;
  let lastY = 0;

  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';
  el.style.cursor = 'grab';

  const onPointerDown = (e: PointerEvent) => {
    if (pointerId !== null) return;
    pointerId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    el.setPointerCapture(e.pointerId);
    el.style.cursor = 'grabbing';
  };
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    const size = Math.min(el.clientWidth, el.clientHeight) || 1;
    targetAzimuth -= ((e.clientX - lastX) / size) * Math.PI * 0.8;
    targetPolar = Math.min(
      MAX_POLAR,
      Math.max(MIN_POLAR, targetPolar - ((e.clientY - lastY) / size) * Math.PI * 0.8),
    );
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    el.releasePointerCapture?.(e.pointerId);
    el.style.cursor = 'grab';
  };

  el.addEventListener('pointerdown', onPointerDown);
  el.addEventListener('pointermove', onPointerMove);
  el.addEventListener('pointerup', onPointerUp);
  el.addEventListener('pointercancel', onPointerUp);

  const updateCamera = (damping: number) => {
    azimuth += (targetAzimuth - azimuth) * damping;
    polar += (targetPolar - polar) * damping;
    const sinPolar = Math.sin(polar);
    camera.position.set(
      radius * sinPolar * Math.sin(azimuth),
      radius * Math.cos(polar),
      radius * sinPolar * Math.cos(azimuth),
    );
    camera.lookAt(0, 0, 0);
  };

  /* ---- sizing ---- */

  const resize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    // Pull back on narrow screens, and on wide ones slide the planet right so it
    // sits clear of the dashboard column instead of under it.
    const portrait = w / h < 0.85;
    radius = portrait ? 6.8 : 5.4;
    camera.updateProjectionMatrix();

    const visibleH = 2 * radius * Math.tan((camera.fov * Math.PI) / 360);
    planet.position.x = portrait ? 0 : visibleH * camera.aspect * 0.13;
    renderer.setSize(w, h, false);
  };
  resize();

  const observer = new ResizeObserver(resize);
  observer.observe(container);

  /* ---- day / night ---- */

  let currentView: GlobeView = view;
  const setView = (next: GlobeView) => {
    currentView = next;
    sunTarget.copy(next === 'night' ? SUN_NIGHT : SUN_DAY);
  };

  /* ---- beacon projection ---- */

  const beaconLocal = latLng(DAR.lat, DAR.lng, GLOBE_RADIUS * 1.01);
  const beaconWorld = new Vector3();
  const toCamera = new Vector3();
  const lastBeacon: BeaconState = { x: 0, y: 0, visible: false };
  const screen = new Vector2();

  const updateBeacon = () => {
    if (!onBeacon) return;
    // project() reads matrixWorldInverse, which the renderer only refreshes
    // during render() — refresh it here so the marker never trails a frame.
    camera.updateMatrixWorld();
    beaconWorld.copy(beaconLocal).applyQuaternion(globe.quaternion).add(planet.position);
    toCamera.copy(camera.position).sub(beaconWorld).normalize();
    // Hide it once Dar rotates around the far side of the planet.
    const facing = beaconWorld.clone().sub(planet.position).normalize().dot(toCamera) > 0.12;

    const p = beaconWorld.clone().project(camera);
    screen.set(
      (p.x * 0.5 + 0.5) * container.clientWidth,
      (-p.y * 0.5 + 0.5) * container.clientHeight,
    );

    if (
      Math.abs(screen.x - lastBeacon.x) > 0.5 ||
      Math.abs(screen.y - lastBeacon.y) > 0.5 ||
      facing !== lastBeacon.visible
    ) {
      lastBeacon.x = screen.x;
      lastBeacon.y = screen.y;
      lastBeacon.visible = facing;
      onBeacon({ ...lastBeacon });
    }
  };

  /* ---- loop ---- */

  const clock = new Clock();
  let elapsed = 0;
  let announced = false;

  const animate = () => {
    const delta = Math.min(clock.getDelta(), 0.1);
    elapsed += delta;

    // Ease the sun toward the requested view instead of snapping the terminator.
    sunDir.lerp(sunTarget, 1 - Math.exp(-delta * 3)).normalize();
    sunDirection.value.copy(sunDir);
    sun.position.copy(sunDir).multiplyScalar(3);
    sun.intensity = currentView === 'night' ? 1.4 : 2;

    // A slow breath rather than a full rotation — keeps Tanzania on screen.
    globe.rotation.y = baseY + Math.sin(elapsed * 0.16) * 0.06;
    globe.rotation.x = baseX + Math.sin(elapsed * 0.11) * 0.02;
    atmosphere.rotation.copy(globe.rotation);
    stars.rotation.y = elapsed * 0.004;

    updateCamera(1 - Math.exp(-delta * 8));
    updateBeacon();
    renderer.render(scene, camera);

    if (!announced) {
      announced = true;
      onReady?.();
    }
  };

  renderer.setAnimationLoop(animate);

  /* ---- teardown ---- */

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    renderer.setAnimationLoop(null);
    observer.disconnect();
    el.removeEventListener('pointerdown', onPointerDown);
    el.removeEventListener('pointermove', onPointerMove);
    el.removeEventListener('pointerup', onPointerUp);
    el.removeEventListener('pointercancel', onPointerUp);
    sphereGeometry.dispose();
    stars.geometry.dispose();
    (stars.material as PointsNodeMaterial).dispose();
    globeMaterial.dispose();
    atmosphereMaterial.dispose();
    loaded.forEach((t) => t.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { setView, dispose };
}
