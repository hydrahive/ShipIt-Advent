import * as T from 'three';
import { Cutouts, cylinder } from './craft';

type Point = readonly [number, number, number];

// Own folded model after docs/wettbewerb-aufgabe1.png. The bow points along +Z.
export function addPaperBoat(parent: T.Group) {
  const pieces = new Cutouts();
  // Paper sheets have two independently lit sides; the rim itself has a
  // narrow lip instead of an outlined silhouette or a solid deck.
  const sheet = (pts: readonly Point[], outside: number, inside: number = outside) => {
    for (const [flip, color] of [[false, outside], [true, inside]] as const) {
      const p: number[] = [];
      for (let i=1; i<pts.length-1; i++) p.push(...pts[0], ...pts[flip ? i+1 : i], ...pts[flip ? i : i+1]);
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p,3));
      g.computeVertexNormals(); pieces.add(g,color,0,0,0);
    }
  };
  const bow: Point = [0,.45,2.01], stern: Point = [0,.39,-1.75];
  const tip: Point = [0,1.58,.04];
  for (const side of [-1,1]) {
    const across = (x:number,y:number,z:number): Point => [x*side,y,z];
    const aft = across(.59,.44,-.90), fore = across(.59,.46,1.10), lip = across(.67,.47,.02);
    const aftKeel = across(.23,-.16,-1.11), foreKeel = across(.23,-.16,1.25);
    const center = across(.36,-.17,.02), fold = across(.63,.135,.02);
    const panel = (pts: readonly Point[], a:number,b?:number) => sheet(side>0?pts:[...pts].reverse(),a,b);
    panel([fore,bow,foreKeel],0xf4f3ec,0xd7d8d6);
    panel([lip,fore,foreKeel,fold],0xf9f8f2,0xd7d8d6);
    panel([fold,foreKeel,center],0xe9e9e3,0xcecfce);
    panel([aft,lip,fold,aftKeel],0xf0f0ea,0xd1d4d7);
    panel([aftKeel,fold,center],0xe2e3e1,0xcacdd0);
    panel([stern,aft,aftKeel],0xf7f7f0,0xd4d6d7);
    const rim: Point[] = [stern,aft,lip,fore,bow];
    const tucked = rim.map(([x,y,z]): Point => [x*.968,y-.034,z*.993]);
    for (let i=0;i<rim.length-1;i++) panel([rim[i],rim[i+1],tucked[i+1],tucked[i]],0xaab0b8);

    const sailFront: Point = [0,.28,1.46], sailBack: Point = [0,.27,-1.42];
    const hinge = across(.27,.29,.02);
    panel([sailBack,tip,hinge],0xdfe2e2,0xe9eae5);
    panel([hinge,tip,sailFront],0xfdfcf5,0xe7e9e7);
    // Tucked diagonal corner, barely darker than the paper it overlaps.
    const lock = across(.608,.397,.38), lockUpper = across(.665,.465,.06), lockLower = across(.623,.156,.019);
    panel([lockUpper,lock,lockLower],0xd1d4d7);
  }
  pieces.add(cylinder(.036,.040,.38,6),0x6a6b70,0,1.70,.04);
  const flagTop: Point = [0,1.87,.04], flagBase: Point = [0,1.55,.04];
  const flagFold: Point = [.055,1.76,-.22], flagTip: Point = [.006,1.71,-.57];
  sheet([flagTop,flagBase,flagFold],0xe74740,0xe74740);
  sheet([flagTop,flagFold,flagTip],0xf05850,0xf05850);
  sheet([flagFold,flagBase,flagTip],0xd53735,0xd53735);
  const mesh = pieces.finish(parent); mesh.name = 'ambient-brook-boat';
  return mesh;
}
