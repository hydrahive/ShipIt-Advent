import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type XYZ = [number, number, number];
const red = 0xc92236, felt = 0xa9182e, snow = 0xfff1de, ink = 0x261822;
const brass = 0xffc674, leather = 0x814231, fur = 0xbd8058, cream = 0xe9bb8f;

/** Kleine, ausgeleuchtete Formteile mit eingebackenem Mondlicht (keine Szenenlichter nötig). */
export function sleighModel() {
  const material = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const light = new T.Vector3(-0.45, 0.8, 0.65).normalize();
  const root = new T.Group();
  root.name = 'nikolaus-schlitten';

  function batch(parent: T.Object3D, draw: (b: ReturnType<typeof parts>) => void) {
    const b = parts();
    draw(b);
    const mesh = new T.Mesh(mergeGeometries(b.geometries), material);
    for (const g of b.geometries) g.dispose();
    parent.add(mesh);
  }
  function parts() {
    const geometries: T.BufferGeometry[] = [];
    function add(g: T.BufferGeometry, color: number) {
      const p = g.index ? g.toNonIndexed() : g;
      if (p !== g) g.dispose();
      p.computeVertexNormals();
      const n = p.getAttribute('normal'), rgb = [];
      const v = new T.Vector3(), c = new T.Color(color);
      for (let i = 0; i < n.count; i++) {
        const l = .49 + .51 * Math.max(0, v.fromBufferAttribute(n, i).dot(light));
        rgb.push(c.r * l, c.g * l, c.b * l);
      }
      p.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
      p.deleteAttribute('normal'); p.deleteAttribute('uv');
      geometries.push(p);
    }
    function ball(c: number, at: XYZ, size: XYZ, tilt = 0) {
      add(new T.SphereGeometry(1, 12, 8).scale(...size).rotateZ(tilt).translate(...at), c);
    }
    function rod(c: number, from: XYZ, to: XYZ, r: number, tip = r) {
      const a = new T.Vector3(...from), b = new T.Vector3(...to), delta = b.clone().sub(a);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.clone().normalize());
      const transform = new T.Matrix4().compose(a.lerp(b, .5), q, new T.Vector3(1, 1, 1));
      add(new T.CylinderGeometry(tip, r, delta.length(), 8).applyMatrix4(transform), c);
    }
    function curve(c: number, path: XYZ[], r: number) {
      add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), 18, r, 6), c);
    }
    return { geometries, add, ball, rod, curve };
  }

  batch(root, ({ add, ball, rod, curve }) => {
    const body = new T.Shape();
    body.moveTo(-.205, -.112); body.quadraticCurveTo(-.23, -.015, -.208, .072);
    body.quadraticCurveTo(-.142, .032, -.123, -.026);
    body.quadraticCurveTo(.007, -.05, .092, -.034);
    body.quadraticCurveTo(.146, -.031, .151, .023);
    body.quadraticCurveTo(.204, .018, .164, -.054);
    body.quadraticCurveTo(.123, -.128, .02, -.134); body.lineTo(-.205, -.112);
    add(new T.ExtrudeGeometry(body, { depth: .14, bevelSize: .009, bevelThickness: .009,
      bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -.07), felt);
    for (const z of [-.082, .082]) {
      curve(brass, [[-.235,-.157,z],[-.17,-.18,z],[.092,-.18,z],[.207,-.134,z],[.218,-.093,z],[.194,-.087,z]], .010);
      rod(brass, [-.137,-.173,z],[-.146,-.107,z], .009);
      rod(brass, [.084,-.174,z],[.107,-.105,z], .009);
      curve(brass, [[-.206,.061,z],[-.158,.02,z],[-.112,-.032,z],[.087,-.035,z],[.148,-.006,z],[.159,.019,z]], .006);
    }
    // Sack mit gebundenem Hals und Sitzfigur mit weißem Mantelbesatz.
    ball(0xc69b64, [-.155,.044,-.018],[.078,.09,.072], .23);
    ball(0xe4b883, [-.175,.124,-.026],[.033,.026,.032]);
    rod(leather, [-.195,.106,-.012],[-.151,.112,-.012],.006);
    ball(red, [-.02,.049,.008],[.076,.103,.068], .15);
    ball(ink, [-.008,.016,.051],[.072,.019,.032], -.12);
    ball(brass, [.012,.017,.081],[.015,.014,.006]);
    ball(snow, [-.014,.092,.03],[.058,.025,.052]);
    ball(ink, [.08,-.033,.028],[.043,.021,.033]);
    rod(red, [.022,.083,-.044],[.087,.053,-.043], .025,.019);
    ball(snow, [.087,.053,-.043],[.018,.017,.02]);
    ball(ink, [.104,.051,-.041],[.017,.015,.017]);

    ball(0xf4b08a, [.006,.148,.029],[.059,.063,.052]);
    ball(snow, [.025,.117,.052],[.051,.045,.045], .2);
    ball(snow, [.038,.104,.056],[.034,.046,.026], .34);
    ball(snow, [-.032,.145,.048],[.022,.031,.025]);
    ball(0xf5a27e, [.059,.151,.061],[.022,.018,.02]);
    ball(ink, [.036,.166,.07],[.007,.008,.003]);
    ball(snow, [.049,.136,.075],[.029,.011,.015]);
    ball(snow, [.001,.192,.028],[.067,.019,.058], .06);
    ball(red, [-.017,.22,.025],[.055,.046,.047], .31);
    rod(red, [-.016,.226,.025],[-.081,.241,.039], .045,.008);
    ball(snow, [-.087,.235,.042],[.021,.021,.02]);

    for (const z of [-.049,.049]) {
      curve(0xd0a36f, [[.112,.045,z],[.19,.018,z],[.27,-.012,z],[.37,.011,z],[.49,-.006,z],[.62,.022,z]], .0035);
    }
  });

  const arm = new T.Group(); arm.name = 'nikolaus-winkarm';
  arm.position.set(-.04,.083,.061); root.add(arm);
  batch(arm, ({ rod, ball }) => {
    rod(red, [0,0,0],[.053,-.018,.024],.027);
    ball(red,[.052,-.014,.023],[.023,.024,.024]);
    rod(red, [.053,-.018,.024],[.093,.012,.026],.023,.018);
    ball(snow,[.094,.013,.026],[.017,.019,.02]);
    ball(0x513039,[.112,.023,.027],[.023,.016,.015],.5);
  });

  const deer = [0, 1].map(i => {
    const animal = new T.Group(); animal.position.set(.307 + i * .305, .013, -.007 * i);
    root.add(animal);
    batch(animal, ({ ball, rod }) => {
      ball(fur, [-.027,0,0],[.098,.047,.046]);
      ball(cream, [-.015,-.021,.001],[.075,.029,.036]);
      ball(fur, [.051,.041,0],[.034,.061,.035], -.42);
      ball(fur, [.093,.085,.001],[.056,.031,.034], -.13);
      ball(cream, [.128,.075,.001],[.035,.023,.028], -.08);
      ball(ink, [.157,.081,.003],[.012,.013,.020]);
      ball(ink, [.1,.097,.03],[.007,.007,.004]);
      ball(cream, [-.118,.024,0],[.023,.012,.015], -.4);
      ball(felt, [.051,.022,0],[.044,.012,.04], .25);
      ball(brass, [.061,.01,.04],[.011,.013,.008]);
      for (const d of [-1,1]) {
        const z = .021*d, antler = 0xe9c9a1;
        ball(leather,[.059,.113,z*1.35],[.026,.011,.015], -.43);
        rod(antler,[.08,.109,z],[.052,.157,z*1.32], .007,.005);
        rod(antler,[.052,.157,z*1.32],[.024,.185,z*1.56],.005,.0027);
        rod(antler,[.052,.157,z*1.32],[.061,.188,z*1.45],.005,.0027);
        rod(antler,[.065,.134,z*1.18],[.091,.161,z*1.40],.005,.0025);
      }
    });
    const legs = Array.from({ length: 4 }, (_, j) => {
      const fore = j % 2 === 0;
      const leg = new T.Group(); leg.position.set(fore ? .029 : -.085,-.021,j < 2 ? .028 : -.026);
      animal.add(leg);
      batch(leg, ({ rod, ball }) => {
        const knee: XYZ = [fore ? .034 : -.028,-.045,0];
        const hoof: XYZ = [fore ? .071 : -.062,-.066,0];
        rod(j < 2 ? fur : leather,[0,0,0],knee,.018,.012);
        rod(leather,knee,hoof,.012,.009);
        ball(ink,hoof,[.014,.011,.012]);
      });
      return leg;
    });
    return { animal, legs };
  });
  return { root, arm, deer };
}
