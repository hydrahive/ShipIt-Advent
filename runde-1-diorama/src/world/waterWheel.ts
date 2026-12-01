import * as T from 'three';
import { box, Cutouts, cylinder } from './craft';
import { brookX, brookY } from './outerTerrain';

export function wheelParts(b: Cutouts, x: number, y: number, scale = 1) {
  const ring = () => new T.TorusGeometry(1.47,.105,7,28).rotateY(Math.PI/2).scale(scale,scale,scale);
  for (const side of [-1,1]) b.add(ring(),0x9a7051,x+side*.22*scale,y,0);
  b.add(cylinder(.20,.20,.63,10).rotateZ(Math.PI/2).scale(scale,scale,scale),0x9e8a77,x,y,0);
  for (let i=0;i<10;i++) {
    const a=i*Math.PI/5;
    b.add(box(.14*scale,1.53*scale,.125*scale).rotateX(a),0x9a765c,x,y+.74*scale*Math.cos(a),.74*scale*Math.sin(a));
    b.add(box(.57*scale,.34*scale,.15*scale).rotateX(a),0x7d563e,x,y+1.50*scale*Math.cos(a),1.50*scale*Math.sin(a));
  }
}

// The mill faces π: positive local X points toward the brook to its west.
export function wheelSite(z: number) {
  // Lead #103: Schaufeln tauchen ein (Außenradius ca. 2,0 bei scale 1,25), vorher schwebte das Rad knapp über dem Wasser.
  return { x: brookX(z)+2.68, y: brookY(z)+1.52 };
}

export function addWaterWheel(root: T.Group, z: number) {
  const b = new Cutouts();
  wheelParts(b,0,0,1.25);
  const wheel = b.finish(root);
  const {x,y} = wheelSite(z);
  wheel.position.set(x,y,z);
  wheel.name = 'ambient-water-wheel';
  wheel.receiveShadow = true;
  return wheel;
}
