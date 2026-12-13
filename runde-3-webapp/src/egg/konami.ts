import { emit } from '../core/events';

export function lausche() {
  const code = '↑↑↓↓←→←→ba';
  const tasten: Record<string,string> = { ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→', a:'a', b:'b' };
  const sterne = document.createElement('div');
  sterne.id = 'egg-sterne';
  sterne.innerHTML = '<button aria-label="B">B</button><button aria-label="A">A</button>';
  // Beim Blättern unterdrückt der Browser gelegentlich den synthetischen Klick.
  let letzterTipp = -Infinity;
  for (const b of sterne.querySelectorAll('button')) {
    b.onclick = () => {
      if (performance.now()-letzterTipp > 500) eingabe(b.textContent!.toLowerCase());
    };
  }
  let folge = '', zeit = 0, ende = 0;
  function reset() {
    clearTimeout(ende);
    folge = '';
    sterne.remove();
  }
  function eingabe(taste: string) {
    if (performance.now() - zeit > 4000) reset();
    zeit = performance.now();
    folge += taste;
    while (!code.startsWith(folge)) folge = folge.slice(1);
    if (folge === code) {
      reset();
      emit('egg:konami');
      return;
    }
    if (folge.length < 8) sterne.remove();
    else if (!sterne.isConnected) document.body.append(sterne);
    clearTimeout(ende);
    ende = window.setTimeout(reset, 4000);
  }
  const passiv = { passive:true, capture:true };
  window.addEventListener('keydown', ({repeat,key}) => {
    if (repeat || key === 'Shift' || document.querySelector('#egg[open]')) return;
    eingabe(tasten[key.length === 1 ? key.toLowerCase() : key] ?? '?');
  }, passiv);
  let start: Touch | undefined;
  window.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !document.querySelector('#egg[open]') ? e.touches[0] : undefined;
  }, passiv);
  window.addEventListener('touchcancel', () => { start = undefined; }, passiv);
  window.addEventListener('touchend', e => {
    if (!start) return;
    const x = e.changedTouches[0].clientX - start.clientX;
    const y = e.changedTouches[0].clientY - start.clientY;
    start = undefined;
    if (e.target instanceof HTMLButtonElement && sterne.contains(e.target) && Math.hypot(x,y)<20) {
      letzterTipp = performance.now();
      eingabe(e.target.textContent!.toLowerCase());
      return;
    }
    if (Math.max(Math.abs(x), Math.abs(y)) >= 40)
      eingabe(Math.abs(x) > Math.abs(y) ? (x > 0 ? '→' : '←') : (y > 0 ? '↓' : '↑'));
  }, passiv);
}
