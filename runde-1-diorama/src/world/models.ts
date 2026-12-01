import { FEATURES } from '../config/features';
import * as T from 'three';
import { registerFigureContact } from './figure-contact';
import { addReflectedFurUV } from './reindeer-uv';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

type ModelSpec = { height: number; yaw?: number; centerX?: number; centerZ?: number; separateSantaSack?: boolean; largestComponent?: boolean };
const specs = {
  santa: { height: 1.8 }, // Lead #032: Modell v2 (nikolaus-front, 29 774 Dreiecke, ohne Sack); Sack-Abtrennung galt nur für v1
  elf: { height: 1.62 },
  singer: { height: 1.77 },
  villager: { height: 1.79 },
  baker: { height: 1.75 },
  snowman: { height: 1.85 },
  'deer-doe': { height: 1.12, yaw: -Math.PI / 2, largestComponent: true },
  'child-sled': { height: 1.0, yaw: -Math.PI / 2 },
  'horse-sleigh': { height: 1.48, yaw: -Math.PI / 2 }, // GLB-Längsachse +x → Fahrtrichtung +z
  'child-b': { height: 1.38 },
  reindeer: { height: 2.46, yaw: -Math.PI / 2, largestComponent: true },
} satisfies Record<string, ModelSpec>;
export type WorldModel = keyof typeof specs;
// Übergabe für den Weltbau: Alles hier bleibt bis zum expliziten Anheften unsichtbar.
export const worldLifeModels = {
  'horse-sleigh': null,
  'child-sled': null,
  'deer-doe': 'quadruped',
} as const satisfies Partial<Record<WorldModel, 'quadruped' | 'resident' | null>>;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<WorldModel, T.Group>();
const pending = new Map<WorldModel, Promise<void>>();
const legacy = typeof location !== 'undefined' && new URLSearchParams(location.search).get('models') === 'legacy';

// Das Rentier hat isolierte Rekonstruktionsinseln aus dem Studioboden.
// UV-Nähte vor der Komponentensuche positionsgleich verbinden, aber UVs erhalten.
function retainLargest(source: T.BufferGeometry) {
  const p = source.getAttribute('position'), index = source.getIndex();
  if (!index) return source;
  const roots = Int32Array.from({ length: p.count }, (_, i) => i);
  function find(i: number) { while (roots[i] !== i) { roots[i] = roots[roots[i]]; i = roots[i]; } return i; }
  function union(a: number, b: number) { roots[find(a)] = find(b); }
  const cells = new Map<string, number>(), grid = (x: number) => Math.round(x * 1e5);
  for (let i = 0; i < p.count; i++) {
    const k = `${grid(p.getX(i))}:${grid(p.getY(i))}:${grid(p.getZ(i))}`;
    const prev = cells.get(k);
    if (prev === undefined) cells.set(k, i); else union(prev, i);
  }
  for (let i = 0; i < index.count; i += 3) { const a = index.getX(i); union(a, index.getX(i + 1)); union(a, index.getX(i + 2)); }
  const sizes = new Map<number, number>();
  for (let i = 0; i < index.count; i += 3) { const a = find(index.getX(i)); sizes.set(a, (sizes.get(a) ?? 0) + 1); }
  if (sizes.size < 2) return source;
  const largest = [...sizes].sort((a, b) => b[1] - a[1])[0][0];
  return selectTriangles(source, a => find(a) === largest);
}

function selectTriangles(source: T.BufferGeometry, keep: (i: number) => boolean, all = true) {
  const index = source.getIndex();
  if (!index) return source;
  const remap = new Map<number, number>(), kept: number[] = [];
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
    if (all ? !keep(a) || !keep(b) || !keep(c) : !keep(a) && !keep(b) && !keep(c)) continue;
    for (const j of [a, b, c]) {
      if (!remap.has(j)) remap.set(j, remap.size);
      kept.push(remap.get(j)!);
    }
  }
  const result = new T.BufferGeometry().setIndex(kept);
  for (const [name, attr] of Object.entries(source.attributes)) {
    const values = new Float32Array(remap.size * attr.itemSize);
    remap.forEach((b, a) => { for (let i = 0; i < attr.itemSize; i++) values[b * attr.itemSize + i] = attr.getComponent(a, i); });
    result.setAttribute(name, new T.BufferAttribute(values, attr.itemSize));
  }
  return result;
}

// Meshopt liefert hier quantisierte Attribute. Vor Baking und Shader-Arbeit in Meter umwandeln.
function bake(scene: T.Group, spec: ModelSpec) {
  scene.updateMatrixWorld(true);
  const yaw = new T.Matrix4().makeRotationY(spec.yaw ?? 0);
  const flat = new T.Group();
  scene.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    let geometry: T.BufferGeometry = o.geometry.clone();
    for (const name of ['position', 'normal']) {
      const a = geometry.getAttribute(name);
      if (!a) continue;
      const f = new Float32Array(a.count * 3);
      for (let i = 0; i < a.count; i++) { f[3 * i] = a.getX(i); f[3 * i + 1] = a.getY(i); f[3 * i + 2] = a.getZ(i); }
      geometry.setAttribute(name, new T.BufferAttribute(f, 3));
    }
    geometry.applyMatrix4(yaw.clone().multiply(o.matrixWorld));
    if (spec.largestComponent) {
      const clean = retainLargest(geometry);
      if (clean !== geometry) { geometry.dispose(); geometry = clean; }
    }
    if (spec.separateSantaSack) {
      const p = geometry.getAttribute('position');
      // Die Probe hat zwei Körper, verbunden nur durch einen dünnen Rest des Studiobodens.
      // Das originale Sackgewebe an die Schulter versetzen; keine schwebende Bodenrequisite.
      const sackPart = (i: number) => p.getX(i) > .115 && p.getY(i) < .68 && p.getZ(i) < .132;
      const bag = selectTriangles(geometry, sackPart);
      const body = selectTriangles(geometry, i => !sackPart(i));
      geometry.dispose(); geometry = body;
      bag.translate(-.39, .59, -.19).scale(.77, .77, .77).translate(.13, .29, -.10);
      const pack = new T.Mesh(bag, o.material); pack.name = 'model-santa-sack'; pack.castShadow = true;
      flat.add(pack);
    }
    const m = new T.Mesh(geometry, o.material);
    m.castShadow = m.receiveShadow = true;
    flat.add(m);
  });
  const bounds = new T.Box3().setFromObject(flat), size = bounds.getSize(new T.Vector3()), center = bounds.getCenter(new T.Vector3());
  if (bounds.isEmpty() || size.y <= 0) throw new Error('Modell enthält keine nutzbare Geometrie');
  const k = spec.height / size.y;
  for (const o of flat.children as T.Mesh[]) {
    o.geometry.translate(-(spec.centerX ?? center.x), -bounds.min.y, -(spec.centerZ ?? center.z)).scale(k, k, k);
    if (spec.largestComponent) addReflectedFurUV(o.geometry);
    o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();
  }
  return flat;
}

// GLTFLoader kennzeichnet Albedo üblicherweise bereits als sRGB. Die explizite
// Konvention gilt nur für Farbkarten, nie für Normal/Roughness/AO.
function prepareMaterial(material: T.Material, id: WorldModel) {
  if (!(material instanceof T.MeshStandardMaterial)) return;
  for (const map of [material.map, material.emissiveMap]) {
    if (!map || map instanceof T.CompressedTexture) continue;
    map.colorSpace = T.SRGBColorSpace;
    map.generateMipmaps = true;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.anisotropy = 8; // WebGLRenderer begrenzt auf das Hardwaremaximum.
    map.needsUpdate = true;
  }
  material.roughness = id === 'reindeer' || id === 'snowman' ? .69 : id === 'santa' ? .59 : .65;
  // Lead #109: Wolle, Filz und Fell sind matt. Mit dorfLook gilt das für ALLE Figuren
  // (gpt-5: „excessive metallic/specular response … overpowering local lamp lighting“).
  if (FEATURES.dorfLook) {
    material.roughness = id === 'snowman' ? .92 : .88; material.metalness = 0;
    if (material instanceof T.MeshPhysicalMaterial) { material.clearcoat = 0; material.sheen = .35; material.sheenRoughness = .8; }
  }
  material.envMapIntensity = FEATURES.dorfLook ? (id === 'snowman' ? .29 : .24) : id === 'santa' ? .80 : .65;
}

function load(id: WorldModel): Promise<void> {
  if (legacy) return Promise.resolve();
  const existing = pending.get(id);
  if (existing) return existing;
  const url = `${import.meta.env.BASE_URL}models/${id}.glb`;
  const job = loader.loadAsync(url).then(asset => { const model = bake(asset.scene, specs[id]);
    model.traverse(o => {
      if (o instanceof T.Mesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) prepareMaterial(m, id);
    });
    cache.set(id, model); })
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
    clone.traverse(o => {
      if (!(o instanceof T.Mesh)) return;
      const beforeRender = o.onBeforeRender;
      o.onBeforeRender = (renderer, scene, camera, geometry, material, group) => {
        beforeRender.call(o, renderer, scene, camera, geometry, material, group);
        registerFigureContact(scene, parent, id === 'reindeer' || id === 'deer-doe' ? 'deer'
          : id === 'snowman' || id === 'horse-sleigh' || id === 'child-sled' ? 'body'
          : id === 'child-b' ? 'small' : 'biped');
        if (!(material instanceof T.MeshStandardMaterial)) return;
        // Dieselbe vorhandene Umgebung pro Material zuweisen: sonst setzt Three
        // im Renderer die globale scene.environmentIntensity an ihre Stelle.
        if (material.envMap !== scene.environment) {
          material.envMap = scene.environment;
          material.needsUpdate = true;
        }
      };
    });
    parent.add(clone);
  }
  if (cache.has(id)) attach();
  else void load(id).then(attach);
}
