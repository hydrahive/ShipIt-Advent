import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

type ModelSpec = { height: number; yaw?: number; centerX?: number };
const specs = {
  santa: { height: 1.8 },
} satisfies Record<string, ModelSpec>;
export type WorldModel = keyof typeof specs;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<WorldModel, T.Group>();
const pending = new Map<WorldModel, Promise<void>>();
const legacy = typeof location !== 'undefined' && new URLSearchParams(location.search).get('models') === 'legacy';

// Meshopt liefert hier quantisierte Attribute. Vor Baking und Shader-Arbeit in Meter umwandeln.
function bake(scene: T.Group, spec: ModelSpec) {
  scene.updateMatrixWorld(true);
  const yaw = new T.Matrix4().makeRotationY(spec.yaw ?? 0);
  const flat = new T.Group();
  scene.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const geometry: T.BufferGeometry = o.geometry.clone();
    for (const name of ['position', 'normal']) {
      const a = geometry.getAttribute(name);
      if (!a) continue;
      const f = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) { f[3 * i] = a.getX(i); f[3 * i + 1] = a.getY(i); f[3 * i + 2] = a.getZ(i); }
      geometry.setAttribute(name, new T.BufferAttribute(f, 3));
    }
    geometry.applyMatrix4(yaw.clone().multiply(o.matrixWorld));
    const m = new T.Mesh(geometry, o.material);
    m.castShadow = m.receiveShadow = true;
    flat.add(m);
  });
  const bounds = new T.Box3().setFromObject(flat), size = bounds.getSize(new T.Vector3()), center = bounds.getCenter(new T.Vector3());
  if (bounds.isEmpty() || size.y <= 0) throw new Error('Modell enthält keine nutzbare Geometrie');
  const k = spec.height / size.y;
  for (const o of flat.children as T.Mesh[]) {
    o.geometry.translate(-(spec.centerX ?? center.x), -bounds.min.y, -center.z).scale(k, k, k);
    o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();
  }
  return flat;
}

function load(id: WorldModel): Promise<void> {
  if (legacy) return Promise.resolve();
  const existing = pending.get(id);
  if (existing) return existing;
  const url = `${import.meta.env.BASE_URL}models/${id}.glb`;
  const job = loader.loadAsync(url).then(asset => { cache.set(id, bake(asset.scene, specs[id])); })
    .catch((error: unknown) => { console.warn(`Figurenmodell ${id} nicht verfügbar; Ersatzfigur bleibt.`, error); });
  pending.set(id, job);
  return job;
}

/** Optional für Startbildschirme; ein Fehler lässt gezielt nur das betroffene Modell im Fallback. */
export async function preloadWorldModels(): Promise<void> {
  await Promise.all((Object.keys(specs) as WorldModel[]).map(load));
}

/** Cache-Treffer erscheinen synchron. Geometrie und Texturen werden geteilt. */
export function attachWorldModel(id: WorldModel, parent: T.Object3D, ready: (group: T.Group) => void) {
  function attach() {
    const source = cache.get(id);
    if (!source) return;
    const clone = source.clone(true);
    clone.name = `model:${id}`;
    ready(clone);
    parent.add(clone);
  }
  if (cache.has(id)) attach();
  else void load(id).then(attach);
}
