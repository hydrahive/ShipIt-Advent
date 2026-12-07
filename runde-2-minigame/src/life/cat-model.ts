import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type XYZ = [number, number, number];
const ginger = 0xc27d45, stripe = 0x753f28, milk = 0xf0cd9d, dark = 0x39211b, rose = 0xb86e63;
const c = (hex: number) => new T.Color(hex);
const colour = (hex: number) => () => c(hex);

/** Eine gemeinsame Felloberfläche, aber je beweglicher Partie maximal ein Mesh. */
export function catModel() {
  const root = new T.Group(); root.name = 'teppichkatze';
  const material = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .98,
    sheen: .74, sheenColor: new T.Color(0xbf8a58), sheenRoughness: .82,
    emissive: 0xffb069, emissiveIntensity: 0 });
  const eyes = material.clone();
  // Acht Außenlagen, in einem Draw Call je beweglicher Partie. Identische
  // Rauschzellen bilden Faserwurzeln; höhere Shells lassen nur deren Spitzen stehen.
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
      attribute float shellDepth;
      attribute float coat;
      varying vec3 furRoot;
      varying vec2 furLayer;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      furRoot = position;
      furLayer = vec2(shellDepth, coat);
      transformed += coat * shellDepth * (normal * .013 + vec3(.002, -.004, -.003));`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 furRoot;
      varying vec2 furLayer;
      float furHash(vec3 cell) {
        cell = fract(cell * .1031);
        cell += dot(cell, cell.yzx + 33.33);
        return fract((cell.x + cell.y) * cell.z);
      }`).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 grain = vec3(furRoot.x + .21 * furRoot.z, furRoot.y * .72, furRoot.z - .23 * furRoot.x);
      vec3 cell = floor(grain * vec3(525., 333., 690.));
      float bunch = furHash(floor(grain * vec3(126., 98., 117.)));
      float strand = mix(furHash(cell), bunch, .25);
      if (furLayer.x > 0. && (furLayer.y < .01 || strand < .25 + .57 * furLayer.x)) discard;
      diffuseColor.rgb *= mix(1., mix(.68, 1.21, furLayer.x) * (.72 + .26 * strand + .25 * bunch), furLayer.y);`);
  };
  function shells(base: T.BufferGeometry) {
    const layers = new T.InstancedBufferGeometry();
    layers.index = base.index;
    for (const [key, attr] of Object.entries(base.attributes)) layers.setAttribute(key, attr);
    layers.setAttribute('shellDepth', new T.InstancedBufferAttribute(Float32Array.from({ length: 9 }, (_, i) => i / 8), 1));
    layers.instanceCount = 9;
    return layers;
  }
  function batch(parent: T.Object3D, name: string, draw: (p: ReturnType<typeof parts>) => void) {
    const p = parts(); draw(p);
    const g = mergeGeometries(p.geometries);
    for (const piece of p.geometries) piece.dispose();
    const face = name.includes('augen');
    const m = new T.Mesh(face ? g : shells(g), face ? eyes : material); m.name = name; parent.add(m);
    return m;
  }
  function parts() {
    const geometries: T.BufferGeometry[] = [];
    function add(g: T.BufferGeometry, paint: (x: number, y: number, z: number) => T.Color, pose?: (g: T.BufferGeometry) => void, coat = 1) {
      const pos = g.getAttribute('position'), colors = [];
      for (let i = 0; i < pos.count; i++) {
        const col = paint(pos.getX(i), pos.getY(i), pos.getZ(i)); colors.push(col.r, col.g, col.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      g.setAttribute('coat', new T.Float32BufferAttribute(new Float32Array(pos.count).fill(coat), 1));
      pose?.(g);
      const piece = g.index ? g.toNonIndexed() : g;
      if (piece !== g) g.dispose();
      piece.deleteAttribute('uv'); geometries.push(piece);
    }
    function oval(at: XYZ, size: XYZ, paint: Parameters<typeof add>[1], rz = 0, ry = 0, coat = 1) {
      add(new T.SphereGeometry(1, 40, 24), paint, g => g.scale(...size).rotateZ(rz).rotateY(ry).translate(...at), coat);
    }
    function tube(hex: number, path: XYZ[], r: number) {
      add(new T.TubeGeometry(spline(path), 8, r, 5), colour(hex), undefined, 0);
    }
    function ear(side: number, x = 0, y = 0) {
      const shape = new T.Shape();
      shape.moveTo(-.039, -.009); shape.quadraticCurveTo(-.028,.033,-.006,.068);
      shape.quadraticCurveTo(.002,.076,.008,.066); shape.quadraticCurveTo(.032,.026,.041,-.015);
      shape.lineTo(-.039,-.009);
      add(new T.ExtrudeGeometry(shape, { depth: .018, bevelThickness: .009, bevelSize: .008,
        bevelSegments: 2, curveSegments: 6 }).rotateZ(-side*.24).translate(x,y,0), colour(ginger));
      const inner = new T.Shape();
      inner.moveTo(-.025,.001); inner.quadraticCurveTo(-.015,.034,.002,.058);
      inner.quadraticCurveTo(.016,.039,.028,.002); inner.quadraticCurveTo(0,-.013,-.025,.001);
      add(new T.ShapeGeometry(inner, 6).translate(0,0,.027).rotateZ(-side*.24).translate(x,y,0), colour(rose), undefined, 0);
    }
    return { geometries, oval, tube, ear };
  }
  const blend = (v: number, lo: number, hi: number) => T.MathUtils.smoothstep(v, lo, hi);
  const tabby = (x: number, y: number, z: number) => {
    const bands = Math.sin(14*x + 5*z*z + 2.4*y + .82 * Math.sin(z*7));
    return c(ginger).lerp(c(stripe), .83 * blend(bands, .41, .96)).lerp(c(milk), .7*blend(-y,.42,.98));
  };
  // Brust und Hüfte gehen in derselben eiförmigen Silhouette ineinander über.
  const body = batch(root, 'katze-atmung', ({ oval }) => {
    oval([.034, .109, -.041],[.246,.122,.170], tabby, .035, .22);
  });
  const paws = new T.Group(); paws.name = 'katze-vorderpfoten'; root.add(paws);
  batch(paws, 'katze-pfotenfell', ({ oval }) => {
    for (const x of [-.133, -.032]) {
      oval([x,.055,.092],[.038,.041,.093], tabby, 0, -.12);
      oval([x-.01,.033,.162],[.041,.027,.049], colour(milk));
    }
  });
  const head = new T.Group(); head.name = 'katze-kopf'; root.add(head);
  const ear = new T.Group(); head.add(ear); ear.position.set(.079,.067,0); ear.name = 'katze-ohr';
  batch(ear, 'katze-ohrfell', p => p.ear(1));
  batch(head, 'katze-gesicht', ({ oval, tube, ear }) => {
    oval([0,0,0],[.108,.088,.088], (x,y,z) => {
      const brow = blend(Math.sin(19*x + 3*y), .35, .91) * blend(y, -.12, .7);
      return c(ginger).lerp(c(stripe), brow*.85).lerp(c(milk), blend(-y,.34,.92));
    });
    ear(-1,-.078,.067);
    oval([-.032,-.032,.073],[.039,.028,.035],colour(milk));
    oval([.032,-.032,.073],[.039,.028,.035],colour(milk));
    oval([0,-.052,.07],[.046,.023,.03],colour(milk));
    oval([0,-.024,.105],[.019,.011,.011],colour(dark), 0, 0, 0);
    oval([0,-.020,.113],[.012,.006,.003],colour(rose), 0, 0, 0);
    for (const d of [-1,1]) for (const j of [-1,1]) {
      tube(0xf5dfc4, [[d*.046,-.032,.093],[d*.081,-.034+j*.007,.097],[d*.131,-.036+j*.014,.082]],.0018);
    }
  });
  const eyesShut = batch(head, 'katze-augen-zu', ({ tube }) => {
    for (const d of [-1,1]) tube(dark, [[d*.03,.005,.087],[d*.049,-.003,.094],[d*.072,.005,.076]],.0048);
  });
  const eyesOpen = batch(head, 'katze-augen-offen', ({ oval }) => {
    for (const d of [-1,1]) {
      oval([d*.047,.011,.079],[.027,.017,.013],colour(dark),d*.10,d*.26);
      oval([d*.045,.011,.088],[.019,.013,.007],colour(0x9cad57));
      oval([d*.045,.011,.095],[.006,.013,.003],colour(dark));
      oval([d*.041,.016,.097],[.004,.003,.0015],colour(0xffefd9));
    }
  });
  eyesOpen.visible = false;

  // Ein gebogenes Fellrohr, in der Spitze über zwei Winkel verformt. Ringe im Vertex-Fell.
  const tail = new T.Mesh(new T.BufferGeometry(), material); root.add(tail); tail.name = 'katze-schwanz';
  const along = 40, sides = 14;
  const tubePos = new T.BufferAttribute(new Float32Array((along+1)*sides*3),3).setUsage(T.DynamicDrawUsage);
  const tubeCol = [], indices = [];
  for (let i=0; i<=along; i++) for (let j=0; j<sides; j++) {
    const tone = c(ginger).lerp(c(stripe), .92*blend(Math.cos(i*.94),-.13,.7));
    const a=i*sides+j, b=i*sides+(j+1)%sides;
    tubeCol.push(tone.r,tone.g,tone.b);
    if (i<along) indices.push(a,a+sides,b,b,a+sides,b+sides);
  }
  tail.geometry.setIndex(indices); tail.geometry.setAttribute('position',tubePos);
  tail.geometry.setAttribute('color',new T.Float32BufferAttribute(tubeCol,3));
  tail.frustumCulled = false;
  const path = spline([[.15,.095,-.13],[.248,.065,-.076],[.263,.043,.037],[.20,.036,.145],[.095,.032,.183],[.026,.038,.181]]);
  const positions = path.getSpacedPoints(along), frame = path.computeFrenetFrames(along,false), v = new T.Vector3();
  function curlTail(twitch: number, wake: number) {
    for (let i=0; i<=along; i++) {
      const u=i/along, tip=u**4;
      const radius=.035*(1-.39*u)*Math.sqrt(Math.min(1,(1-u)*7));
      for (let j=0; j<sides; j++) {
        const angle=j/sides*Math.PI*2;
        v.copy(positions[i]).addScaledVector(frame.normals[i],radius*Math.cos(angle))
          .addScaledVector(frame.binormals[i],-radius*Math.sin(angle));
        tubePos.setXYZ(i*sides+j,v.x+tip*(.048*wake+.026*twitch),v.y+tip*(.039*wake+.048*twitch),v.z+tip*.017*wake);
      }
    }
    tubePos.needsUpdate = true;
    tail.geometry.computeVertexNormals();
  }

  curlTail(0, 0);
  tail.geometry.setAttribute('coat', new T.Float32BufferAttribute(new Float32Array(tubePos.count).fill(.82), 1));
  tail.geometry = shells(tail.geometry);

  // Weicher Kontakt zum Teppich, ohne zusätzlichen Schattenpass.
  const shadow = new T.Mesh(new T.PlaneGeometry(.76,.58), new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:'varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p; void main(){float a=1.-smoothstep(.15,1.,length(p));gl_FragColor=vec4(.08,.035,.02,a*.56);}',
  }));
  shadow.raycast = () => {};
  shadow.rotation.x=-Math.PI/2; shadow.position.set(.028,.001,-.017); root.add(shadow);
  return { root, body, head, ear, paws, tail, eyesShut, eyesOpen, material, curlTail };
}
function spline(path: XYZ[]) { return new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))); }
