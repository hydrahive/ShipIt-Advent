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

export function kruemel(canvas: HTMLCanvasElement, keks: HTMLElement, wert:number) {
  const ctx = canvas.getContext('2d')!;
  const {left,top,width,height} = keks.getBoundingClientRect();
  const start = performance.now();
  const splitter = Array.from({length:12},()=>[Math.random()*300-150,Math.random()*160+40]);
  function bild(jetzt:number) {
    if (!canvas.isConnected) return;
    canvas.width = innerWidth; canvas.height = innerHeight;
    const t = (jetzt-start)/700;
    if (t>=1) return;
    ctx.translate(left+width/2,top+height/2);
    ctx.globalAlpha = 1-t;
    ctx.fillStyle = '#ffc66b';
    for (const [x,y] of splitter) ctx.fillRect(x*t,300*t*t-y*t,7,5);
    ctx.font = 'bold 36px Georgia'; ctx.lineWidth=5;
    ctx.strokeText('+'+wert,0,-130*t);
    ctx.fillStyle='white'; ctx.fillText('+'+wert,0,-130*t);
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
}
