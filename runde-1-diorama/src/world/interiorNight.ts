import * as T from 'three';
import { seed } from './craft';

let night: T.CanvasTexture | undefined;
export function nightView() {
  if (night) return night;
  const canvas = document.createElement('canvas'); canvas.width=896; canvas.height=640;
  const c=canvas.getContext('2d')!;
  const rng=seed(148), w=canvas.width, h=canvas.height;
  const sky=c.createLinearGradient(0,0,0,h); sky.addColorStop(0,'#061226'); sky.addColorStop(.58,'#314760'); sky.addColorStop(1,'#8797ad');
  c.fillStyle=sky; c.fillRect(0,0,w,h);
  const halo=c.createRadialGradient(672,138,4,672,138,114); halo.addColorStop(0,'#e1e3ccaf'); halo.addColorStop(1,'#abc8e000');
  c.fillStyle=halo;c.fillRect(540,5,264,266);
  c.fillStyle='#dedecd';c.beginPath();c.arc(672,138,28,0,2*Math.PI);c.fill();
  for(let i=0;i<34;i++){c.fillStyle=`rgba(110,126,133,${.06+rng()*.16})`;const a=rng()*6.28, r=rng()*22;c.beginPath();c.arc(672+Math.cos(a)*r,138+Math.sin(a)*r,1+rng()*4,0,6.29);c.fill();}
  for(let i=0;i<210;i++){c.fillStyle=`rgba(214,228,246,${.13+rng()*.62})`;const x=rng()*w,y=rng()*360;if(Math.hypot(x-672,y-138)>32)c.fillRect(x,y,.4+rng()*2,.4+rng()*2);}
  for(let l=0;l<3;l++){
    const y=330+l*74;c.fillStyle=['#354b62','#21364b','#152737'][l];c.beginPath();c.moveTo(0,h);
    for(let i=0;i<=24;i++)c.lineTo(i*w/24,y+31*Math.sin(i*.29+l)+17*Math.cos(i*.83+l*3)+(rng()-.5)*35);
    c.lineTo(w,h);c.fill();
    for(let i=0;i<48;i++){
      const x=rng()*w,z=y+49+rng()*83, s=12+rng()*(29+l*14);c.fillStyle=['#344b60','#1c3246','#102331'][l];
      for(let j=0;j<4;j++){const v=s*(.11+j*.19);c.beginPath();c.moveTo(x,z-s+j*s*.19);c.lineTo(x-v*.61,z-s+j*s*.19+v);c.lineTo(x+v*.54,z-s+j*s*.19+v);c.fill();}
    }
  }
  c.fillStyle='#71859a';c.beginPath();c.moveTo(0,h);c.lineTo(0,577);c.bezierCurveTo(322,536,493,617,w,570);c.lineTo(w,h);c.fill();
  night=new T.CanvasTexture(canvas); night.colorSpace=T.SRGBColorSpace; return night;
}
