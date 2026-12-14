import { kabel } from './licht';

type Anker = { fenster:number[]; kamin_licht:number[] };
type Kante = { x:number; y:number; breite:number; profil:Float32Array; art:string };
let ersatz: Anker | undefined;
export function anker() {
  const w = window as Window & {__R3__?:{huette?:{anker():Anker}}};
  return w.__R3__?.huette?.anker() ?? ersatz;
}
async function laden() {
  const quer = innerWidth>=innerHeight;
  try {
    const bild:Anker = await (await fetch(`./bilder/huette/${quer?'quer':'hoch'}/anker.json`)).json();
    const format = quer ? 2560/1440 : 1080/2340;
    const w = Math.max(innerWidth,innerHeight*format), h = w/format;
    const x = (innerWidth-w)/2, y = (innerHeight-h)/2;
    const [fx,fy,fw,fh] = bild.fenster;
    ersatz = {fenster:[x+fx*w,y+fy*h,fw*w,fh*h],kamin_licht:[x+bild.kamin_licht[0]*w,y+bild.kamin_licht[1]*h]};
  } catch { /* Ohne Hütte und ohne Netz bleibt nur die Tischszene. */ }
}

// Weiche Tiefensprites einmalig rasterisieren, kein blur im Zeichenpfad.
function sprite(schicht:number) {
  const feld = document.createElement('canvas');
  feld.width = feld.height = 32;
  const g = feld.getContext('2d')!;
  const licht = g.createRadialGradient(16,16,0,16,16,16);
  licht.addColorStop(0,'white');
  licht.addColorStop([.1,.55,.7,.82][schicht],'#fff9ecdd');
  licht.addColorStop(1,'#e2f5ff00');
  g.fillStyle = licht;
  g.fillRect(0,0,32,32);
  if (schicht===2) {
    g.strokeStyle='white'; g.lineWidth=2; g.translate(16,16);
    for(let i=0;i<6;i++) {
      g.beginPath(); g.moveTo(0,0); g.lineTo(0,16); g.stroke(); g.rotate(Math.PI/3);
    }
  }
  return feld;
}

export function schneefall(canvas: HTMLCanvasElement) {
  const ctx=canvas.getContext('2d')!, bilder=[0,1,2,3].map(sprite);
  const flocken=Array.from({length:185},(_,i)=>({x:0,y:0,s:i%43===0?3:i%9<5?0:i%9<8?1:2,p:Math.random()*6.28}));
  let kanten:Kante[]=[], anzahl=0, zeit=0, neu=0, frames=0, ms=0, raf=0, zuletzt=0;
  let naechste=6, richtung=1, wind=0, abtrag=0, boeen=0;
  function groesse() {
    canvas.width=innerWidth; canvas.height=innerHeight;
    anzahl=innerWidth<600?76:flocken.length;
    for(const f of flocken) { f.x=Math.random()*innerWidth; f.y=Math.random()*innerHeight; }
    neu=0;
    void laden();
  }
  groesse(); addEventListener('resize',groesse);
  function messen() {
    const alt=kanten;
    kanten=[];
    function kante(art:string,x:number,y:number,breite:number) {
      if(breite<8 || y<0 || y>innerHeight) return;
      const n=Math.ceil(breite/7)+1;
      const vorher=alt.find(k=>k.art===art && k.profil.length===n);
      kanten.push({art,x,y,breite,profil:vorher?.profil??new Float32Array(n)});
    }
    kante('kabel',0,0,innerWidth);
    const buch=document.querySelector('.buch-einband,.buch-papier')?.closest('.buch-bogen');
    const deckel=document.querySelector('.buch-einband');
    const b=(deckel??buch??document.querySelector('.buch'))?.getBoundingClientRect();
    if(b) kante('buch',b.left,b.top-7,b.width);
    document.querySelectorAll('#buch-reiter a,.buch-zettel,.zettel-reiter').forEach((el,i)=>{
      const r=el.getBoundingClientRect();
      if(r.width && (!b || r.left>=b.right-8 || r.top<b.top)) kante('reiter'+i,r.left,r.top,r.width);
    });
    const fenster=anker()?.fenster;
    if(fenster && document.querySelector('#huette')) {
      const [x,y,w,h]=fenster;
      kante('fenster',x,y+h,w);
    }
  }
  function hoehe(k:Kante,u:number) { return k.art==='kabel'?kabel(u):k.y; }
  function schritt(dt:number, niederschlag=true) {
    zeit+=dt;
    if(zeit>=naechste) { richtung*=-1; boeen++; naechste=zeit+6+9*Math.random(); }
    const stoss=Math.max(0,1-Math.abs(naechste-zeit-1.6)/1.6);
    wind=richtung*(10+stoss*185)+Math.sin(zeit*2.7)*6;
    const feuer=anker()?.kamin_licht;
    for(const k of kanten) {
      const p=k.profil;
      for(let i=0;i<p.length;i++) {
        const u=i/(p.length-1), x=k.x+u*k.breite;
        const hitze=feuer?Math.max(0,1-Math.hypot((x-feuer[0])/innerWidth,(k.y-feuer[1])/innerHeight)*1.8):0;
        const zuwachs=niederschlag ? .16+.06*Math.sin(x*.036)+Math.random()*.09 : 0;
        p[i]=Math.max(0,Math.min(10,p[i]+dt*(zuwachs-.032-.165*hitze)));
        if(stoss>.7 && p[i]>.7 && Math.random()<dt*.12) {
          p[i]-=.6;
          const f=flocken[abtrag++%anzahl]; f.x=x; f.y=hoehe(k,u)-p[i]-2;
        }
      }
    }
    for(let i=0;i<anzahl;i++) {
      const f=flocken[i], tiefe=.55+f.s*.37;
      const wirbel=zeit*3+f.p+f.y*.017;
      const altY=f.y;
      f.x=(f.x+innerWidth+dt*tiefe*(wind+Math.sin(wirbel)*(16+78*stoss)))%innerWidth;
      f.y+=dt*tiefe*(43+f.p*3+Math.cos(wirbel)*stoss*125);
      for(const k of kanten) {
        const u=(f.x-k.x)/k.breite;
        if(u<0 || u>1) continue;
        const j=Math.round(u*(k.profil.length-1)), y=hoehe(k,u)-k.profil[j];
        if(niederschlag && altY<=y && f.y>=y && Math.random()<.32) {
          k.profil[j]=Math.min(10,k.profil[j]+.6); f.y=-6; break;
        }
      }
      if(f.y>innerHeight+8) f.y=-8;
    }
  }
  function malen() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.globalAlpha=1;
    for(const k of kanten) {
      const p=k.profil;
      ctx.beginPath();
      for(let i=0;i<p.length;i++) {
        const u=i/(p.length-1);
        ctx.lineTo(k.x+u*k.breite,hoehe(k,u)-p[i]);
      }
      for(let i=p.length-1;i>=0;i--) {
        const u=i/(p.length-1); ctx.lineTo(k.x+u*k.breite,hoehe(k,u));
      }
      ctx.closePath(); ctx.fillStyle='#fffcf4ef'; ctx.fill();
      ctx.strokeStyle='#d5efff65'; ctx.lineWidth=1.5; ctx.stroke();
    }
    for(let i=0;i<anzahl;i++) {
      const f=flocken[i], r=[2.6,2.1,4,11][f.s]*(1+.2*Math.sin(zeit*3+f.p));
      ctx.globalAlpha=[.42,.78,.85,.18][f.s];
      ctx.drawImage(bilder[f.s],f.x-r,f.y-r,2*r,2*r);
    }
  }
  function zeichne(t:number) {
    raf=requestAnimationFrame(zeichne);
    if(t-zuletzt<(anzahl<100?32:15)) return;
    const start=performance.now();
    if(t>=neu) { messen(); neu=t+350; }
    schritt(Math.min(.06,(t-zuletzt)/1000)); zuletzt=t;
    malen(); frames++; ms+=performance.now()-start;
  }
  return {
    messung:()=>({frames,ms:ms/Math.max(1,frames),anzahl,wind,boeen,abtrag,
      hauben:Object.fromEntries(kanten.map(k=>[k.art,Math.max(...k.profil)]))}),
    zeitraffer(sekunden:number,fall=true) {
      if(canvas.hidden) return;
      messen();
      for(let i=0;i<Math.min(120,sekunden)*30;i++) schritt(1/30,fall);
      malen();
    },
    aktiv(an:boolean) {
      cancelAnimationFrame(raf); canvas.hidden=!an;
      if(an) raf=requestAnimationFrame(zeichne);
    }
  };
}
