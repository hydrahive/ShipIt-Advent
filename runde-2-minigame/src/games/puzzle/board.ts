export const SIZE = 3;
export const EMPTY = SIZE * SIZE - 1;
export const GOAL = Object.freeze(Array.from({ length: EMPTY + 1 }, (_, i) => i));

export function distance(a: number, b: number): number {
  return Math.abs(a % SIZE - b % SIZE) + Math.abs(Math.floor(a / SIZE) - Math.floor(b / SIZE));
}

export function isSolved(board: readonly number[]): boolean {
  return GOAL.every((tile, i) => board[i] === tile);
}

// Auf dem 3×3-Feld ist eine gerade Inversionszahl (ohne Lücke) notwendig und hinreichend.
export function isSolvable(board: readonly number[]): boolean {
  if (board.length !== GOAL.length || !GOAL.every(tile => board.includes(tile))) return false;
  const tiles = board.filter(tile => tile !== EMPTY);
  return tiles.reduce((count, tile, i) => count + tiles.slice(0, i).filter(other => other > tile).length, 0) % 2 === 0;
}

export function slide(board: number[], tile: number): boolean {
  const from = board.indexOf(tile), gap = board.indexOf(EMPTY);
  if (from < 0 || distance(from, gap) !== 1) return false;
  [board[from], board[gap]] = [board[gap], board[from]];
  return true;
}

/** Mischzüge je Stufe: Stufe 1 ist in wenigen Zügen lösbar, damit man den Lösungsjubel sicher erlebt. */
export const STAGE_STEPS = Object.freeze([6, 14, 26, 45]);

export function shuffle(random = Math.random, steps = 45): number[] {
  const board = [...GOAL];
  let gap = EMPTY, previous = -1;
  // `steps` legale Zufallszüge ohne direktes Zurückschieben. Bei vollem Mischen sehr einfache Endstellungen nachmischen.
  const minSpread = steps >= 45 ? 10 : 1;
  for (let step = 0; ; step++) {
    const neighbors = GOAL.filter(pos => pos !== previous && distance(pos, gap) === 1);
    const next = neighbors[Math.floor(random() * neighbors.length)];
    slide(board, board[next]);
    previous = gap;
    gap = next;
    if (step >= steps - 1 && !isSolved(board) && isSolvable(board)
      && board.reduce((sum, tile, pos) => sum + (tile === EMPTY ? 0 : distance(tile, pos)), 0) >= minSpread) return board;
  }
}
