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

export function shuffle(random = Math.random): number[] {
  const board = [...GOAL];
  let gap = EMPTY, previous = -1;
  // 45 legale Zufallszüge ohne direktes Zurückschieben. Sehr einfache Endstellungen nachmischen.
  for (let step = 0; ; step++) {
    const neighbors = GOAL.filter(pos => pos !== previous && distance(pos, gap) === 1);
    const next = neighbors[Math.floor(random() * neighbors.length)];
    slide(board, board[next]);
    previous = gap;
    gap = next;
    if (step >= 44 && board.reduce((sum, tile, pos) => sum + (tile === EMPTY ? 0 : distance(tile, pos)), 0) >= 10
      && isSolvable(board)) return board;
  }
}
