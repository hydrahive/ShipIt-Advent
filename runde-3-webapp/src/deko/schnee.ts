type Anker = { fenster:number[]; kamin_licht:number[] };
export function anker() {
  const w = window as Window & {__R3__?:{huette?:{anker():Anker|undefined}}};
  // Auch der Bildrückfall liefert Bildschirmkoordinaten. Beim Laden nicht raten.
  return w.__R3__?.huette?.anker();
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
  // World zeichnet bereits feinen Fensterschnee und Mehlstaub. Hier nur die Böen
  // und das äußere Fensterbrett, in einem auf die Scheibe begrenzten Raster.
  const flocken=Array.from({length:44},(_,i)=>({x:Math.random(),y:Math.random(),
    s:i===0?3:i%9<5?0:i%9<8?1:2,p:Math.random()*6.28}));
  const profil=new Float32Array(32);
  let anzahl=0, zeit=0, frames=0, ms=0, raf=0, zuletzt=0;
  let naechste=6, richtung=1, wind=0, abtrag=0, boeen=0;
  let links=-1, oben=-1;
  function ausrichten() {
    const feld=anker()?.fenster;
    if(!feld || feld.length!==4 || !feld.every(Number.isFinite)) return false;
    const [x,y,b,h]=feld;
    // Innenabstand für Holzrahmen, Kamerabewegung und ganzzahlige Pixel.
    const l=Math.ceil(x+b*.065), o=Math.ceil(y+h*.06);
    const breite=Math.floor(x+b*.935)-l, hoehe=Math.floor(y+h*.94)-o;
    if(breite<8 || hoehe<8 || l>=innerWidth || o>=innerHeight || l+breite<=0 || o+hoehe<=0) return false;
    if(links!==l || oben!==o) {
      links=l; oben=o;
      canvas.style.left=`${l}px`; canvas.style.top=`${o}px`;
    }
    if(canvas.width!==breite) canvas.width=breite;
    if(canvas.height!==hoehe) canvas.height=hoehe;
    anzahl=Math.min(flocken.length,Math.max(14,Math.round(breite*hoehe/600)));
    return true;
  }
  function schritt(dt:number, fall=true) {
    zeit+=dt;
    if(zeit>=naechste) { richtung*=-1; boeen++; naechste=zeit+6+9*Math.random(); }
    const stoss=Math.max(0,1-Math.abs(naechste-zeit-1.6)/1.6);
    wind=richtung*(6+stoss*65)+Math.sin(zeit*2.7)*4;
    for(let i=0;i<profil.length;i++) {
      const wachstum=fall ? .08+.03*Math.sin(i)+Math.random()*.04 : 0;
      profil[i]=Math.max(0,Math.min(5,profil[i]+dt*(wachstum-.035)));
      if(stoss>.7 && profil[i]>.7 && Math.random()<dt*.12) {
        profil[i]-=.6;
        const f=flocken[abtrag++%anzahl];
        f.x=i/profil.length; f.y=1-(profil[i]+2)/canvas.height;
      }
    }
    for(let i=0;i<anzahl;i++) {
      const f=flocken[i], tiefe=.55+f.s*.37;
      const wirbel=zeit*3+f.p+f.y*4;
      f.x=(1+f.x+dt*tiefe*(wind+Math.sin(wirbel)*(8+30*stoss))/canvas.width)%1;
      f.y=(1+f.y+dt*tiefe*(21+f.p*2+Math.cos(wirbel)*stoss*55)/canvas.height)%1;
    }
  }
  function malen() {
    const {width:w,height:h}=canvas;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    // Die beiden Stege des Fensterkreuzes bleiben vor den Flocken.
    ctx.beginPath();
    for(const x of [0,.54]) for(const y of [0,.54]) ctx.rect(x*w,y*h,.46*w,.46*h);
    ctx.clip();
    ctx.beginPath(); ctx.moveTo(0,h);
    for(let i=0;i<profil.length;i++) ctx.lineTo(i*w/(profil.length-1),h-profil[i]);
    ctx.lineTo(w,h); ctx.fillStyle='#fffcf4da'; ctx.fill();
    for(let i=0;i<anzahl;i++) {
      const f=flocken[i], r=[1.8,1.3,2.4,4][f.s]*(1+.2*Math.sin(zeit*3+f.p));
      ctx.globalAlpha=[.5,.75,.9,.16][f.s];
      ctx.drawImage(bilder[f.s],f.x*w-r,f.y*h-r,2*r,2*r);
    }
    ctx.restore();
  }
  function zeichne(t:number) {
    raf=requestAnimationFrame(zeichne);
    const start=performance.now();
    if(!ausrichten()) { canvas.hidden=true; return; }
    if(!canvas.hidden && t-zuletzt<32) return;
    canvas.hidden=false;
    schritt(Math.min(.06,(t-zuletzt)/1000)); zuletzt=t;
    malen(); frames++; ms+=performance.now()-start;
  }
  return {
    messung:()=>({frames,ms:ms/Math.max(1,frames),anzahl,wind,boeen,abtrag,
      hauben:{fenster:Math.max(...profil)}}),
    zeitraffer(sekunden:number,fall=true) {
      if(canvas.hidden || !ausrichten()) return;
      for(let i=0;i<Math.min(120,sekunden)*30;i++) schritt(1/30,fall);
      malen();
    },
    aktiv(an:boolean) {
      cancelAnimationFrame(raf); canvas.hidden=true;
      if(an) raf=requestAnimationFrame(zeichne);
    }
  };
}
