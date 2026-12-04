import {
  createBoard,
  minesRemaining,
  reveal,
  toggleFlag,
  type Board,
  type Cell,
  type GameOutcome,
} from "./board.ts";

const BOARD_SIZES = ["small", "medium", "large"] as const;
const DIFFICULTIES = ["easy", "medium", "hard"] as const;

type BoardSize = (typeof BOARD_SIZES)[number];
type Difficulty = (typeof DIFFICULTIES)[number];
type TileStatus = "hidden" | "flagged" | "number" | "mine";

const TILES_PER_SIDE: Record<BoardSize, number> = {
  small: 9,
  medium: 12,
  large: 15,
};

const MINE_DENSITY: Record<Difficulty, number> = {
  easy: 0.15,
  medium: 0.18,
  hard: 0.21,
};

const GAME_OVER_MESSAGE: Record<Exclude<GameOutcome, "playing">, string> = {
  won: "You Win!",
  lost: "You Lose!",
};

const GAME_OVER_MODAL_DELAY_MS = 1500;

function isBoardSize(value: string | undefined): value is BoardSize {
  return BOARD_SIZES.some((size) => size === value);
}

function isDifficulty(value: string | undefined): value is Difficulty {
  return DIFFICULTIES.some((difficulty) => difficulty === value);
}

function getElement<T extends Element>(
  selector: string,
  type: { new (): T },
): T {
  const element = document.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`Expected an element matching "${selector}"`);
  }
  return element;
}

const boardElement = getElement(".board", HTMLDivElement);
const minesCounter = getElement(".subtext", HTMLDivElement);
const gameModal = getElement("#gameModal", HTMLDialogElement);
const gameModalMessage = getElement("#modalMessage", HTMLSpanElement);
const infoModal = getElement("#infoModal", HTMLDialogElement);

let tilesPerSide = TILES_PER_SIDE.medium;
let difficulty: Difficulty = "easy";
let board: Board = createBoard(
  tilesPerSide,
  mineCountFor(tilesPerSide, difficulty),
);
let tiles: HTMLDivElement[] = [];
let gameOverModalTimer: ReturnType<typeof setTimeout> | null = null;

function mineCountFor(size: number, level: Difficulty): number {
  return Math.floor(size * size * MINE_DENSITY[level]);
}

function tileStatus(cell: Cell, outcome: GameOutcome): TileStatus {
  if (cell.isMine && (cell.status === "revealed" || outcome === "lost"))
    return "mine";
  if (cell.status === "revealed") return "number";
  return cell.status;
}

function buildTiles(): void {
  tiles = board.cells.map((_, index) => {
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.dataset.index = String(index);
    return tile;
  });
  boardElement.style.setProperty("--size", String(board.size));
  boardElement.replaceChildren(...tiles);
}

function render(): void {
  board.cells.forEach((cell, index) => {
    const tile = tiles[index];
    if (!tile) return;
    const status = tileStatus(cell, board.outcome);
    tile.dataset.status = status;
    tile.textContent =
      status === "number" && cell.adjacentMines > 0
        ? String(cell.adjacentMines)
        : "";
  });
  minesCounter.textContent = `Radioactive rooms: ${minesRemaining(board)}`;
}

function cancelGameOverModal(): void {
  if (gameOverModalTimer !== null) {
    clearTimeout(gameOverModalTimer);
    gameOverModalTimer = null;
  }
}

function newGame(): void {
  cancelGameOverModal();
  board = createBoard(tilesPerSide, mineCountFor(tilesPerSide, difficulty));
  buildTiles();
  render();
  if (gameModal.open) gameModal.close();
}

function endGame(outcome: Exclude<GameOutcome, "playing">): void {
  gameModalMessage.textContent = GAME_OVER_MESSAGE[outcome];
  gameOverModalTimer = setTimeout(() => {
    gameOverModalTimer = null;
    gameModal.showModal();
  }, GAME_OVER_MODAL_DELAY_MS);
}

function tileIndexFromEvent(e: Event): number | null {
  if (!(e.target instanceof Element)) return null;
  const tile = e.target.closest<HTMLElement>(".tile");
  if (!tile || !boardElement.contains(tile)) return null;
  const index = Number(tile.dataset.index);
  return Number.isInteger(index) ? index : null;
}

boardElement.addEventListener("click", (e) => {
  const index = tileIndexFromEvent(e);
  if (index === null || board.outcome !== "playing") return;

  reveal(board, index);
  render();
  if (board.outcome !== "playing") endGame(board.outcome);
});

boardElement.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const index = tileIndexFromEvent(e);
  if (index === null) return;

  toggleFlag(board, index);
  render();
});

function closeOnBackdropClick(dialog: HTMLDialogElement): void {
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

function bindOptionGroup(
  container: HTMLElement,
  attribute: "size" | "difficulty",
  apply: (value: string | undefined) => boolean,
): void {
  container.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const option = e.target.closest<HTMLElement>(`[data-${attribute}]`);
    if (!option || option.classList.contains("active")) return;
    if (!apply(option.dataset[attribute])) return;

    for (const button of container.querySelectorAll(`[data-${attribute}]`)) {
      const selected = button === option;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    newGame();
  });
}

getElement("[data-reset]", HTMLButtonElement).addEventListener(
  "click",
  newGame,
);
getElement("#replayButton", HTMLButtonElement).addEventListener(
  "click",
  newGame,
);
getElement("#closeButton", HTMLButtonElement).addEventListener("click", () =>
  gameModal.close(),
);
getElement("#okButton", HTMLButtonElement).addEventListener("click", () =>
  infoModal.close(),
);
getElement("#infoIcon", HTMLButtonElement).addEventListener("click", () =>
  infoModal.showModal(),
);

closeOnBackdropClick(gameModal);
closeOnBackdropClick(infoModal);

bindOptionGroup(
  getElement(".board-size-selector", HTMLDivElement),
  "size",
  (value) => {
    if (!isBoardSize(value)) return false;
    tilesPerSide = TILES_PER_SIDE[value];
    return true;
  },
);

bindOptionGroup(
  getElement(".game-difficulty-selector", HTMLDivElement),
  "difficulty",
  (value) => {
    if (!isDifficulty(value)) return false;
    difficulty = value;
    return true;
  },
);

newGame();
