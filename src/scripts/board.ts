export type CellStatus = "hidden" | "flagged" | "revealed";
export type GameOutcome = "playing" | "won" | "lost";

export interface Cell {
  isMine: boolean;
  adjacentMines: number;
  status: CellStatus;
}

export interface Board {
  readonly size: number;
  readonly mineCount: number;
  readonly cells: Cell[];
  minesPlaced: boolean;
  flagCount: number;
  hiddenSafeCells: number;
  outcome: GameOutcome;
}

export interface RevealedCell {
  index: number;
  wave: number;
}

const SAFE_ZONE_MAX_CELLS = 9;

export function createBoard(size: number, mineCount: number): Board {
  const cellCount = size * size;
  if (!Number.isInteger(size) || size < 1) {
    throw new RangeError(`Board size must be a positive integer, got ${size}`);
  }
  if (
    !Number.isInteger(mineCount) ||
    mineCount < 0 ||
    mineCount > cellCount - SAFE_ZONE_MAX_CELLS
  ) {
    throw new RangeError(
      `Cannot fit ${mineCount} mines on a ${size}x${size} board`,
    );
  }

  return {
    size,
    mineCount,
    cells: Array.from({ length: cellCount }, (): Cell => ({
      isMine: false,
      adjacentMines: 0,
      status: "hidden",
    })),
    minesPlaced: false,
    flagCount: 0,
    hiddenSafeCells: cellCount - mineCount,
    outcome: "playing",
  };
}

export function neighbours(size: number, index: number): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const result: number[] = [];

  for (let r = Math.max(0, row - 1); r <= Math.min(size - 1, row + 1); r++) {
    for (let c = Math.max(0, col - 1); c <= Math.min(size - 1, col + 1); c++) {
      if (r !== row || c !== col) result.push(r * size + c);
    }
  }

  return result;
}

function placeMines(
  board: Board,
  safeIndex: number,
  random: () => number,
): void {
  const safeZone = new Set([safeIndex, ...neighbours(board.size, safeIndex)]);
  const mines = new Set<number>();

  while (mines.size < board.mineCount) {
    const index = Math.floor(random() * board.cells.length);
    if (!safeZone.has(index)) mines.add(index);
  }

  board.cells.forEach((cell, index) => {
    cell.isMine = mines.has(index);
  });
  board.cells.forEach((cell, index) => {
    cell.adjacentMines = neighbours(board.size, index).filter((n) =>
      mines.has(n),
    ).length;
  });
  board.minesPlaced = true;
}

export function reveal(
  board: Board,
  index: number,
  random: () => number = Math.random,
): RevealedCell[] {
  const target = board.cells[index];
  if (!target || board.outcome !== "playing" || target.status !== "hidden")
    return [];

  if (!board.minesPlaced) placeMines(board, index, random);

  if (target.isMine) {
    target.status = "revealed";
    board.outcome = "lost";
    return [];
  }

  const revealed: RevealedCell[] = [];
  const queue: RevealedCell[] = [{ index, wave: 0 }];
  for (let head = 0; head < queue.length; head++) {
    const item = queue[head];
    const cell = item && board.cells[item.index];
    if (!item || !cell || cell.status !== "hidden" || cell.isMine) continue;

    cell.status = "revealed";
    board.hiddenSafeCells--;
    revealed.push(item);
    if (cell.adjacentMines === 0) {
      for (const next of neighbours(board.size, item.index)) {
        queue.push({ index: next, wave: item.wave + 1 });
      }
    }
  }

  if (board.hiddenSafeCells === 0) board.outcome = "won";
  return revealed;
}

export function toggleFlag(board: Board, index: number): void {
  const cell = board.cells[index];
  if (!cell || board.outcome !== "playing") return;

  if (cell.status === "flagged") {
    cell.status = "hidden";
    board.flagCount--;
  } else if (cell.status === "hidden" && board.flagCount < board.mineCount) {
    cell.status = "flagged";
    board.flagCount++;
  }
}

export function minesRemaining(board: Board): number {
  return board.mineCount - board.flagCount;
}
