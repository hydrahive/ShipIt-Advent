let audio: AudioContext | undefined;
export function knacken() {
  if (!window.AudioContext) return;
  const ctx = audio ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime;
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(810,t).exponentialRampToValueAtTime(140,t+.055);
  gain.gain.setValueAtTime(.14,t).exponentialRampToValueAtTime(.001,t+.06);
  osc.connect(gain).connect(ctx.destination);
  osc.start(); osc.stop(t+.065);
}

// Alle schnellen Tipper teilen sich einen Zeichenlauf. Die Zeichenfläche
// wird nur bei Größenänderungen neu angelegt, nicht pro Krümel und Frame.
export function partikel(canvas: HTMLCanvasElement, keks: HTMLElement) {
  const ctx = canvas.getContext('2d');
  const wolken: { start:number; wert:number; x:number; y:number; splitter:number[][] }[] = [];
  function bild(jetzt:number) {
    if (!canvas.isConnected || !ctx) return;
    if (canvas.width !== innerWidth) canvas.width = innerWidth;
    if (canvas.height !== innerHeight) canvas.height = innerHeight;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    while (wolken.length && jetzt-wolken[0].start >= 700) wolken.shift();
    for (const w of wolken) {
      const t = Math.max(0,jetzt-w.start)/700;
      ctx.save();
      ctx.translate(w.x,w.y);
      ctx.globalAlpha = 1-t;
      ctx.fillStyle = '#ffc66b';
      for (const [x,y] of w.splitter) ctx.fillRect(x*t,300*t*t-y*t,7,5);
      ctx.font = 'bold 36px Georgia'; ctx.lineWidth=5;
      ctx.strokeText('+'+w.wert,0,-130*t);
      ctx.fillStyle='white'; ctx.fillText('+'+w.wert,0,-130*t);
      ctx.restore();
    }
    if (wolken.length) requestAnimationFrame(bild);
  }
  return (wert:number) => {
    const {left,top,width,height} = keks.getBoundingClientRect();
    if (!wolken.length) requestAnimationFrame(bild);
    wolken.push({ start:performance.now(), wert, x:left+width/2, y:top+height/2,
      splitter:Array.from({length:12},()=>[Math.random()*300-150,Math.random()*160+40]) });
  };
}
