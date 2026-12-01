import { wunschzettel } from '../config/wunschzettel';
import './wish-scroll.css';

export function createWishScroll(parent: HTMLElement) {
  const dialog = document.createElement('dialog');
  dialog.id = 'wish-scroll';
  dialog.setAttribute('aria-labelledby', 'wish-title');
  const paper = document.createElement('article');
  const label = document.createElement('p');
  label.className = 'wish-label'; label.textContent = 'Ein Gruß aus der Schneekugel';
  const title = document.createElement('h2');
  title.id = 'wish-title'; title.textContent = wunschzettel.title;
  paper.append(label, title);
  for (const text of wunschzettel.paragraphs) {
    const paragraph = document.createElement('p'); paragraph.textContent = text; paper.append(paragraph);
  }
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'wish-seal'; close.textContent = 'Schriftrolle schließen';
  close.autofocus = true;
  paper.append(close); dialog.append(paper); parent.append(dialog);
  close.onclick = () => dialog.close();
  // Ein auf dem Papier begonnener Drag ist kein Klick auf den Hintergrund.
  let backdropDown = false;
  dialog.onpointerdown = e => { backdropDown = e.target === dialog; };
  dialog.onclick = e => { if (backdropDown && e.target === dialog) dialog.close(); backdropDown = false; };
  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('keyup', e => e.stopPropagation());
  return {
    open() { if (!dialog.open) { backdropDown = false; paper.scrollTop = 0; dialog.showModal(); } },
    close() { if (dialog.open) dialog.close(); },
  };
}
