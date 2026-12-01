import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { Texture, TextureLoader, Vector3 } from 'three';
TextureLoader.prototype.load = () => new Texture();
const server = await createServer({server:{middlewareMode:true,ws:false},appType:'custom'});
try {
  const { buildVillage } = await server.ssrLoadModule('/src/world/village.ts');
  const { FEATURES } = await server.ssrLoadModule('/src/config/features.ts');
  const { BRIDGE, BROOK, GLOBE_RADIUS, GLOBE_CENTER } = await server.ssrLoadModule('/src/config/layout.ts');
  const { bridgeY, brookX, brookY } = await server.ssrLoadModule('/src/world/outerTerrain.ts');
  const { WINDMILL } = await server.ssrLoadModule('/src/world/windmill.ts');
  const names = ['ambient-water-wheel','ambient-windmill','ambient-brook-boat'];
  assert.equal(FEATURES.kugelLeben,false);
  const off=buildVillage('medium');
  assert.ok(names.every(n=>!off.root.getObjectByName(n)));
  FEATURES.kugelLeben=true;
  const on=buildVillage('medium');
  const [wheel,wind,boat]=names.map(n=>on.root.getObjectByName(n));
  assert.ok([wheel,wind,boat].every(o=>o.isMesh && !o.castShadow));
  const w0=wind.geometry.attributes.position.array.slice();
  on.update(.05,1);
  assert.notDeepEqual(wind.geometry.attributes.position.array,w0);
  assert.equal(wheel.rotation.x,-Math.PI/2);
  const p=new Vector3(), center=new Vector3(GLOBE_CENTER.x,GLOBE_CENTER.y,GLOBE_CENTER.z);
  const attr=boat.geometry.attributes.position;
  let clearance=Infinity, sides=Infinity, hullFloor=Infinity, radius=0, crosses=0;
  for(let t=0;t<=87.5;t+=.05) {
    on.update(.05,t); boat.updateMatrix();
    if (Math.abs(boat.position.z-BRIDGE.z)<.10) crosses++;
    for(let i=0;i<attr.count;i++) {
      p.fromBufferAttribute(attr,i).applyMatrix4(boat.matrix);
      if(Math.abs(p.z-BRIDGE.z)<BRIDGE.halfWidth+.065) clearance=Math.min(clearance,bridgeY-.24-p.y);
      const width=BROOK.halfWidth*Math.min(1,.15 + Math.min(p.z-BROOK.fromZ,BROOK.toZ-p.z)*32/(BROOK.toZ-BROOK.fromZ));
      sides=Math.min(sides,width-Math.abs(p.x-brookX(p.z)));
      hullFloor=Math.min(hullFloor, p.y-brookY(p.z));
    }
  }
  const wa=wind.geometry.attributes.position; for(let i=0;i<wa.count;i++) {
    p.fromBufferAttribute(wa,i).add(wind.position); radius=Math.max(radius,p.distanceTo(center));
  }
  assert.ok(clearance>.05 && sides>.1 && radius<GLOBE_RADIUS && crosses>=2,{clearance,sides,radius,crosses});
  console.log({clearance,sides,hullFloor,radius,crosses,windmill:WINDMILL, wheel:wheel.position.toArray()});
} finally { await server.close(); }
