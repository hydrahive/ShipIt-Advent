import * as T from 'three';
import { Batch, pose } from './batches';

export function wreath(root: T.Group, accents: Batch) {
  const at = pose(-2.914, 1.68, -1.46, Math.PI / 2, -.09);
  at.updateMatrix();
  const center = .208;
  accents.add(new T.TorusGeometry(center, .017, 6, 48), pose(0,0,0), 0x69543d, at);
  const shrub = new T.InstancedMesh(new T.ConeGeometry(1, 1, 4), new T.MeshStandardMaterial({ roughness: .88, flatShading: true }), 336);
  const axis = new T.Vector3(0, 1, 0), direction = new T.Vector3(), stem = new T.Object3D();
  for (let i = 0; i < shrub.count; i++) {
    const angle = Math.floor(i / 7) * Math.PI / 24 + .018 * Math.sin(i * 83);
    const r = center + .016 * Math.sin(i * 37);
    stem.position.set(r * Math.cos(angle), r * Math.sin(angle), .013 + .019 * Math.sin(i * 52));
    const fan = (i % 7 - 3) * .32;
    direction.set(Math.cos(angle + fan + 1.1), Math.sin(angle + fan + 1.1), .18 + .45 * Math.sin(i * 6)).normalize();
    stem.quaternion.setFromUnitVectors(axis, direction);
    stem.scale.set(.008 + .002 * Math.sin(i), .065 + .021 * Math.cos(i * 44), .006);
    stem.updateMatrix();
    shrub.setMatrixAt(i, stem.matrix.premultiply(at.matrix));
    shrub.setColorAt(i, new T.Color([0x3e5541, 0x465b42, 0x627254, 0x374b3a][i % 4]));
  }
  shrub.receiveShadow = true;
  root.add(shrub);
  const ribbon = new T.CatmullRomCurve3([[-.055,.186,.033],[-.042,.243,.012],[.001,.31,-.015],[.051,.235,.01],[.047,.186,.04]]
    .map(([x,y,z]) => new T.Vector3(x,y,z)));
  const tie = new T.TubeGeometry(ribbon, 22, .013, 6).scale(1,1,.6);
  accents.add(tie, pose(0,0,0), 0x7d3434, at);
  accents.add(new T.SphereGeometry(.02, 10, 7).scale(.7,.44,.55), pose(0,.307,-.034), 0x775743, at);
  for (const a of [.55, 1.36, 2.92, 3.9, 5.41]) for (let j = 0; j < 3; j++) {
    const angle = a + j * .08, r = center + .018 * Math.sin(j * 4);
    accents.add(new T.SphereGeometry(.0105, 7, 5), pose(r * Math.cos(angle), r * Math.sin(angle), .035 + .004 * j), j === 1 ? 0x9c202a : 0x741d24, at);
  }
}

export function stockings(cloth: Batch, fireplace: T.Object3D) {
  const shape = new T.Shape();
  shape.moveTo(-.051, 0); shape.bezierCurveTo(-.054,-.057,-.039,-.126,-.063,-.149);
  shape.bezierCurveTo(-.08,-.161,-.12,-.15,-.119,-.192);
  shape.bezierCurveTo(-.112,-.230,-.055,-.226,-.005,-.208);
  shape.bezierCurveTo(.039,-.198,.066,-.166,.057,-.123);
  shape.bezierCurveTo(.044,-.08,.055,-.028,.051,0); shape.closePath();
  const colors = [0x7d3228, 0x52654b, 0x7b505d];
  for (let i = 0; i < 3; i++) {
    const at = pose(-.37 + .344 * i, .968 + .013 * Math.sin(i * 3), .386, .07 * (i - 1), [-.08,.15,-.18][i], -.22);
    const sock = new T.ExtrudeGeometry(shape, { depth: .013, bevelSize: .007, bevelThickness: .009, bevelSegments: 3, curveSegments: 8 });
    const p = sock.getAttribute('position');
    for (let j = 0; j < p.count; j++) p.setZ(j, p.getZ(j) + .022 * Math.sin(-p.getY(j) * 11) + .004 * Math.cos(p.getX(j) * 80));
    sock.computeVertexNormals();
    const intoRoom = (local: T.Object3D) => {
      local.updateMatrix(); at.updateMatrix(); const combined = new T.Object3D();
      at.matrix.clone().multiply(local.matrix).decompose(combined.position, combined.quaternion, combined.scale);
      return combined;
    };
    cloth.add(sock, intoRoom(pose(0,0,0)), colors[i], fireplace);
    for (let j = 0; j < 12; j++) {
      const x = -.05 + j * .009;
      cloth.add(new T.SphereGeometry(.009, 7, 5).scale(1, 2.65, 1.5), intoRoom(pose(x, -.011 + .003 * Math.cos(j * 1.9), .016)), 0xcac1a6, fireplace);
    }
    cloth.add(new T.TorusGeometry(.026,.004,5,14).scale(.53,1,1), intoRoom(pose(.018,.021,.005)), colors[i], fireplace);
  }
}

export function snack(root: T.Group, wood: Batch, accents: Batch) {
  const x = -2.399, z = -.259;
  const at = pose(x, 0, z);
  wood.add(new T.CylinderGeometry(.224,.211,.044,32), pose(0,.468,0), 0xb08258, at);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + .46, dx = Math.cos(a), dz = Math.sin(a);
    const leg = pose(dx * .137,.217,dz * .137);
    leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), new T.Vector3(-dx * .07,.43,-dz * .07).normalize());
    wood.add(new T.CylinderGeometry(.024,.014,.444,8),leg,0x956649,at);
  }
  const mugX = -.084, mugZ = -.052;
  const profile = [[0,0],[.045,0],[.052,.008],[.057,.091],[.056,.098],[.052,.100],[.048,.095],[.047,.015],[0,.015]];
  accents.add(new T.LatheGeometry(profile.map(([r,y]) => new T.Vector2(r, y)), 32), pose(mugX,.491,mugZ), 0x7a9a99,at);
  accents.add(new T.TorusGeometry(.029,.006,8,24).scale(.83,1,1),pose(mugX-.048,.546,mugZ+.023,.67),0x7a9a99,at);
  accents.add(new T.CylinderGeometry(.048,.046,.006,28),pose(mugX,.575,mugZ),0x5c362a,at);
  const plateX = .075, plateZ = .024;
  const plate = [[0,0],[.086,0],[.118,.010],[.124,.016],[.122,.021],[.110,.019],[.080,.010],[0,.010]];
  accents.add(new T.LatheGeometry(plate.map(([r,y]) => new T.Vector2(r,y)), 32),pose(plateX,.491,plateZ),0xbab9a0,at);
  // Kekse und Schokostückchen in einem Instanzsatz teilen sich die runde Grundform.
  const cookie = new T.InstancedMesh(new T.SphereGeometry(1, 14, 8), new T.MeshStandardMaterial({ roughness: .91 }), 20);
  for (let i = 0; i < 4; i++) {
    const a = i * 2.21, r = i === 3 ? .027 : .051, cx = x + plateX + r * Math.cos(a), cz = z + plateZ + r * Math.sin(a);
    const y = .509 + (i === 3 ? .015 : 0);
    const p = pose(cx,y,cz,a,0,.07 * i);
    p.scale.set(.036 - i * .003,.009,.028 + .002 * i); p.updateMatrix();
    cookie.setMatrixAt(i,p.matrix); cookie.setColorAt(i,new T.Color([0x98603b,0xb87842,0xba8452,0xa26b39][i]));
    for (let j = 0; j < 4; j++) {
      const gamma = j * 2.5 + i, r = .011 + .0016 * j;
      const chip = pose(cx + Math.cos(gamma) * r,y+.007,cz + Math.sin(gamma) * r);
      chip.scale.set(.0041,.0026,.0032); chip.updateMatrix();
      const index = 4 + 4 * i + j;
      cookie.setMatrixAt(index,chip.matrix); cookie.setColorAt(index,new T.Color(0x513228));
    }
  }
  cookie.receiveShadow = true; root.add(cookie);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d')!, grad = c.createRadialGradient(32,32,1,32,32,31);
  grad.addColorStop(0,'rgba(255,255,255,.68)'); grad.addColorStop(.47,'rgba(255,255,255,.25)'); grad.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle = grad; c.fillRect(0,0,64,64);
  const steamGeometry = new T.BufferGeometry(), positions = new T.BufferAttribute(new Float32Array(24),3).setUsage(T.DynamicDrawUsage);
  steamGeometry.setAttribute('position',positions);
  const steam = new T.Points(steamGeometry,new T.PointsMaterial({ map: new T.CanvasTexture(canvas), color: 0xe7d9c7, size: .083, opacity: .21, transparent: true, depthWrite: false }));
  steam.frustumCulled = false; steam.position.set(x+mugX,.596,z+mugZ); root.add(steam);
  return (t: number) => {
    for (let i = 0; i < positions.count; i++) {
      const phase = ((t * .65 + i / positions.count) % 1);
      positions.setXYZ(i, .026 * Math.sin(phase * 5 + t * 1.3) * phase,
        -.023 + phase * .15, .026 * Math.cos(phase * 5 + i * .58) * phase);
    }
    positions.needsUpdate = true;
  };
}
