import * as THREE from 'three';
import type { Ctx } from '../core/types';
import type { Candle } from './tree';
import { createTreeSmoke } from './tree-smoke';
import { treeRandom, type FirBough } from './tree-fir';

// Der Ring um den Docht liegt höher als der vertiefte Schmelzteller.
function waxGeometry() {
  const g = new THREE.LatheGeometry([
    [0, 0], [.014, 0], [.015, .005], [.015, .067], [.0142, .084],
    [.0121, .085], [.0105, .079], [.005, .075], [0, .076],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 16);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > .065) {
      const a = Math.atan2(p.getX(i), p.getZ(i));
      p.setY(i, y + (Math.sin(3 * a) + .55 * Math.cos(5 * a)) * (y - .065) * .094);
    }
  }
  g.computeVertexNormals();
  return g;
}

const vertexShader = /* glsl */ `
attribute vec4 flameState;
varying vec2 vFlame;
varying vec4 vState;
void main() {
  vFlame = uv;
  vState = flameState;
  vec4 origin = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  // Mittelpunkt am Docht, nicht am Mittelpunkt der Textur.
  origin.xy += vec2((uv.x - .5) * .145, (uv.y - .30) * .158);
  gl_Position = projectionMatrix * origin;
}
`;

const fragmentShader = /* glsl */ `
varying vec2 vFlame;
varying vec4 vState;
void main() {
  float energy = vState.x;
  float flicker = vState.y;
  float flash = vState.z;
  if (energy < .004) discard;
  vec2 p = vec2((vFlame.x - .5) * .145, (vFlame.y - .30) * .158);
  float flameHeight = .043 * flicker + .006 * flash;
  float h = (p.y + .001) / flameHeight;
  float t = clamp(h, 0.0, 1.0);
  float bend = vState.w * t * t;
  float x = p.x - bend;
  float width = .0135 * (1.0 + .22 * flash) * pow(max(0.0, sin(3.14159 * t)), .7) * (1.0 - .66 * t);
  float edge = max(fwidth(x) * .8, .00055);
  float body = (1.0 - smoothstep(width - edge, width + edge, abs(x))) * smoothstep(0.0, .075, h) * (1.0 - smoothstep(.91, 1.0, h));
  vec2 coreDist = vec2(x / .0048, (h - .43) * 3.1);
  float core = exp(-dot(coreDist, coreDist));
  float base = (1.0 - smoothstep(.05, .23, h)) * (1.0 - .85 * flash);
  vec3 heat = mix(vec3(1.34, .29, .025), vec3(3.5, 2.37, 1.25), core) * (1.0 + flash * .95);
  heat = mix(heat, vec3(.24, .46, 1.0), base * .69);
  vec2 aura = vec2((p.x - bend * .28) / .025, (p.y - .014) / .034);
  float halo = exp(-dot(aura, aura) * 1.4) * (.23 + .085 * flash) * smoothstep(.0, .09, vFlame.y);
  float opacity = (body + halo * (1.0 - body)) * energy;
  if (opacity < .005) discard;
  gl_FragColor = vec4(mix(vec3(.76, .23, .037), heat, body), opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function addTreeCandles(root: THREE.Group, tiers: FirBough[][], ctx: Ctx) {
  // Vier gut sichtbare Kerzen zuerst (Simon), danach der Rest von unten nach oben.
  // Winkelangaben werden an vorhandene Zweigspitzen gebunden, nicht ans Volumen.
  const slots = [
    [0, -.50], [1, .46], [2, -.24], [3, .64],
    [0, 1.13], [0, -2.05], [0, 2.45],
    [1, -.99], [1, 2.93],
    [2, 1.36], [2, -1.60],
    [3, -.90], [4, -.26], [4, 1.92], [5, .66],
  ];
  const used = new Set<FirBough>();
  const geometry = new THREE.PlaneGeometry(1, 1);
  const shader = new THREE.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false });
  const flames = new THREE.InstancedMesh(geometry, shader, slots.length);
  // Billboard-Flächen werden erst im Vertexshader positioniert.
  flames.frustumCulled = false;
  flames.renderOrder = 2;
  flames.name = 'tree-flames';
  const stateAttr = new THREE.InstancedBufferAttribute(new Float32Array(slots.length * 4), 4).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('flameState', stateAttr);

  const holder = new THREE.LatheGeometry([
    [0, .002], [.013, .002], [.023, .008], [.031, .012], [.034, .017],
    [.031, .020], [.025, .015], [.015, .016], [.017, .024], [.013, .026], [0, .026],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc98e42, roughness: .34, metalness: .37 });
  const holders = new THREE.InstancedMesh(holder, brass, slots.length);
  const clips = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .012, .037), brass, slots.length);
  const wax = new THREE.MeshStandardMaterial({ color: 0xf5dfb2, roughness: .43, emissive: 0xa8632d, emissiveIntensity: .10 });
  const waxShape = waxGeometry();
  const hitShape = new THREE.CapsuleGeometry(.034, .094, 4, 8);
  const hitMaterial = new THREE.MeshBasicMaterial();
  const smoke = createTreeSmoke(slots.length);
  const wicks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0011, .00165, .015, 6),
    new THREE.MeshStandardMaterial({ color: 0x26160e, emissive: 0x310f05, emissiveIntensity: .12 }), slots.length);

  const rnd = treeRandom(0xcade1), tmp = new THREE.Object3D();
  const lights = [0, 1].map(i => {
    const light = new THREE.PointLight(0xffa455, 0, .83, 2);
    light.name = `tree-candle-light-${i + 1}`;
    root.add(light);
    return { i, light };
  });

  const states = slots.map(([tier, angle], i) => {
    const bough = tiers[tier].filter(b => !used.has(b)).reduce((best, b) => (
      Math.cos(b.angle - angle) > Math.cos(best.angle - angle) ? b : best
    ));
    used.add(bough);
    const p = bough.at(.92);
    p.y += .006;
    const size = .88 + rnd() * .24, phase = rnd() * 18;
    const body = new THREE.Mesh(waxShape, wax.clone());
    body.name = `tree-candle-${i + 1}`;
    body.position.copy(p);
    body.position.y += .023;
    body.scale.y = size;
    body.rotation.y = phase;
    root.add(body);

    tmp.position.copy(p);
    tmp.rotation.set(0, 0, 0);
    tmp.updateMatrix();
    holders.setMatrixAt(i, tmp.matrix);
    tmp.position.y -= .004;
    tmp.rotation.y = bough.angle;
    tmp.updateMatrix();
    clips.setMatrixAt(i, tmp.matrix);
    tmp.position.y = body.position.y + .081 * size;
    tmp.rotation.set(.16, 0, -.22);
    tmp.updateMatrix();
    wicks.setMatrixAt(i, tmp.matrix);
    tmp.position.y += .007;
    tmp.rotation.set(0, 0, 0);
    tmp.updateMatrix();
    flames.setMatrixAt(i, tmp.matrix);
    smoke.mesh.setMatrixAt(i, tmp.matrix);
    for (const entry of lights) {
      if (entry.i === i) {
        entry.light.position.copy(tmp.position);
        entry.light.position.y += .029;
      }
    }

    const s = {
      lit: true, level: 1, remaining: 0, duration: 1, phase,
      hovered: false, smokeAt: -Infinity, relightAt: Infinity,
    };
    const candle: Candle = {
      object: body,
      get lit() { return s.lit; },
      setLit(on) {
        s.lit = on;
        s.relightAt = Infinity;
        if (on) s.smokeAt = -Infinity;
        else s.remaining = 0;
      },
      flash(ms) {
        if (Number.isFinite(ms) && ms > 0) s.remaining = s.duration = ms * .001;
      },
    };
    function relight() {
      candle.setLit(true);
      candle.flash?.(380);
    }
    // Der Raycaster prüft auch unsichtbare Meshes. Eigene Hülle statt zusätzlicher Render-Pässe.
    const hit = new THREE.Mesh(hitShape, hitMaterial);
    hit.name = `tree-candle-hit-${i + 1}`;
    hit.position.copy(body.position);
    hit.position.y += .066 * size;
    hit.visible = false;
    root.add(hit);
    ctx.picker.register({
      id: body.name, object: hit, priority: 0, enabled: () => ctx.state.current === 'room',
      hover: on => { s.hovered = on; },
      tap() {
        if (s.lit) {
          candle.setLit(false);
          s.level = 0;
          s.smokeAt = performance.now();
          s.relightAt = s.smokeAt + 20_000;
        } else {
          relight();
        }
        ctx.events.emit('room:tap', { id: s.lit ? 'candle:on' : 'candle:out' });
      },
    });
    return { s, candle, body, relight };
  });
  root.add(holders, clips, wicks, flames, smoke.mesh);

  function update(dt: number, t: number, hint = 0) {
    const ms = performance.now();
    let smoking = false;
    for (const [i, { s, body, relight }] of states.entries()) {
      if (ms >= s.relightAt) relight();
      const age = Math.min(1, (ms - s.smokeAt) / 2000);
      smoke.ages.setX(i, age);
      smoking ||= age < 1;
      const glow = ctx.state.current === 'room' && s.hovered ? 1 : hint;
      body.material.emissiveIntensity = .10 + .83 * glow;
      const lit = Number(s.lit);
      s.level = THREE.MathUtils.lerp(s.level, lit, 1 - Math.exp(-dt * 22));
      if (Math.abs(s.level - lit) < .003) s.level = lit;
      const pulse = s.remaining > 0 ? Math.min(1, 3 * s.remaining / s.duration) : 0;
      const now = t + s.phase;
      const f = .89 + .12 * Math.sin(now * 12.5) + .079 * Math.sin(now * 23.8) + .055 * Math.sin(now * 4.1);
      const sway = .006 * Math.sin(now * 7.7) + .003 * Math.sin(now * 16.3);
      const energy = Math.max(s.level, pulse);
      stateAttr.setXYZW(i, energy, f, pulse, sway);
      for (const [j, { i: index, light }] of lights.entries()) {
        if (i !== index) continue;
        light.visible = j === 0 || ctx.quality.level !== 'low';
        light.intensity = energy * (.58 + .36 * f + pulse * .74);
      }
      s.remaining = Math.max(0, s.remaining - dt);
    }
    stateAttr.needsUpdate = true;
    if (smoking || smoke.mesh.visible) smoke.ages.needsUpdate = true;
    smoke.mesh.visible = smoking;
  }
  update(0, 0, 0);
  return { candles: states.map(entry => entry.candle), update };
}
