import type { Anker } from './buehne';
import { Art, type lichtzug } from './licht';

const { sin, cos, PI } = Math;
const anteil = (v:number) => v-Math.floor(v);
const samen = Array.from({length:160},(_,i)=>anteil(sin(i+21)*37412.37));

export function zeichne(zug:ReturnType<typeof lichtzug>, a:Anker, t:number, klein:boolean, still:boolean) {
  const { punkt } = zug;
  const [x,y,b,h] = a.feuer;
  const [lx,ly] = a.kamin_licht;
  const [ox,oy,ob,oh] = a.ofen_glut;
  const [ax,ay] = a.ofen_abzug;
  const [mx,my,mb,mh] = a.mehl_licht;
  const [fx,fy,fb,fh] = a.fenster;
  const flackern = still ? .3 : .52+.21*sin(7*t)+.16*sin(12.7*t)+.09*sin(21*t);
  const s = klein ? .74 : 1;
  // Gebrochene Luft vor dem Foto, danach die warmen Reflexe.
  if (!still) {
    punkt(ox+ob*.5,oy-oh*.55,ob*.66,oh*1.35,0,.8,Art.Hitze);
    punkt(lx,y+h*.15,b*.56,h*.58,0,.65,Art.Hitze);
  }
  punkt(lx,ly,3.8*b,2.7*h,0xff8024,.07+.11*flackern);
  punkt(mx,my+mh*.46,mb*.93,mh*.94,0xff9f48,.03+.09*flackern);
  punkt(x+.5*b,y+.83*h,.68*b,.26*h,0xff4406,.28+.15*sin(t*3.5));
  punkt(ox+ob*.5,oy+oh*.56,ob*.65,oh*.72,0xff4b09,.36+.17*sin(2.4*t)+.08*cos(4.5*t));
  if (!still) {
    punkt(x+b*.5,y+h*.44,b*.52,h*.56,0,.28+.23*flackern,Art.Feuer);
    // Funken: langsamer Auftrieb mit gelegentlichem kurzen Funkenstoß.
    for (let i=0;i<(klein?12:24);i++) {
      const u = anteil(samen[i]+t*(.42+.45*samen[i+11]));
      const px = x+b*(.21+.53*samen[i+3]+.07*sin(8*u+i));
      const py = y+h*(.84-u*(.82+.53*samen[i+7]));
      const hell = sin(PI*u)**1.35*(i%3 ? .95 : Math.max(0,cos(t*1.8))**9);
      punkt(px,py,2.3*s,4.2*s,0xffce65,hell*1.16);
      punkt(px,py,6*s,6*s,0xff6405,.26*hell);
    }
    for (let i=0;i<6;i++) {
      const u=anteil(i/6+t*.32);
      punkt(lx+b*.13*sin(t+u*5),y+h*(.52-u),b*(.14+.24*u),h*.39,0xb9a797,.13*sin(PI*u),Art.Dampf);
      const v=anteil(i/6+t*.21);
      punkt(ax+ob*.22*sin(5*v+t),ay-v*ob,ob*(.17+.28*v),ob*.36,0xf5dfcb,
        .22*sin(PI*v)*(.5+.5*cos(t*.85)),Art.Dampf);
    }
    const flocken=document.documentElement.hasAttribute('data-schnee-aus')?0:klein?36:78;
    for(let i=0;i<flocken;i++) {
      const u=anteil(samen[i]+t*(.1+.16*samen[i+8]));
      const v=anteil(samen[i+24]+.14*sin(3*u+t*.66)+.07*t);
      const r=1.2+1.6*samen[i+30];
      punkt(fx+fb*v,fy+fh*u,r,r*1.24,0xe6f4ff,.92*sin(PI*u)*sin(PI*v));
    }
    for(let i=0;i<(klein?25:58);i++) {
      const u=anteil(samen[i]+t*(.028+.02*samen[i+11]));
      const px=mx+mb*(samen[i+70]+.045*cos(6*u+i+t*.31));
      const py=my+mh*(u+.045*sin(i+t*.83));
      const r=1.2+2*samen[i+23];
      punkt(px,py,r,r,0xffedc4,(.4+.22*cos(t+i))*sin(PI*u));
    }
  }
  a.baumlichter.forEach(([px,py],i)=>{
    const hell=still ? .24 : .34+.24*sin(t*(1.9+samen[i])+i*19)+.15*sin(t*5.2+i);
    const r=(10+9*samen[i+1]+18*hell)*s;
    punkt(px,py,r,r,0xffab3d,hell*.6);
    punkt(px,py,4*s,5*s,0xffedbd,hell);
    if(still) return;
    // Wandernder Lamettareflex und pendelnder Glanz auf dem Schmuck.
    const phase=anteil(t*.32+samen[i]);
    punkt(px+(phase-.5)*a.baum[2]*.13,py+r*.6,8*s,10*s,0xffedbe,.95*sin(PI*phase)**14,Art.Stern);
    punkt(px+sin(t*1.8+i)*r*.23,py+r*.85,3*s,3*s,0xffce85,.24+.18*sin(t*2+i));
  });
  zug.ausgabe(t);
  return flackern;
}
