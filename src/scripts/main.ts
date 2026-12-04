import {
  createBoard,
  minesRemaining,
  reveal,
  toggleFlag,
  type Board,
  type Cell,
  type GameOutcome,
  type RevealedCell,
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

const TILE_STATE_LABEL: Record<Exclude<TileStatus, "number">, string> = {
  hidden: "unexplored",
  flagged: "flagged",
  mine: "radioactive",
};

const GAME_OVER_MODAL_DELAY_MS = 1500;
const LONG_PRESS_MS = 450;
const LONG_PRESS_MOVE_TOLERANCE_PX = 10;
const REVEAL_WAVE_STEP_MS = 45;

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
let tiles: HTMLButtonElement[] = [];
let focusIndex = 0;
let gameOverModalTimer: ReturnType<typeof setTimeout> | null = null;
let longPress: {
  timer: ReturnType<typeof setTimeout>;
  x: number;
  y: number;
  flagged: boolean;
} | null = null;
let suppressClickUntil = 0;

function mineCountFor(size: number, level: Difficulty): number {
  return Math.floor(size * size * MINE_DENSITY[level]);
}

function tileStatus(cell: Cell, outcome: GameOutcome): TileStatus {
  if (cell.isMine && (cell.status === "revealed" || outcome === "lost"))
    return "mine";
  if (cell.status === "revealed") return "number";
  return cell.status;
}

function tileLabel(status: TileStatus, cell: Cell, index: number): string {
  const state =
    status !== "number"
      ? TILE_STATE_LABEL[status]
      : cell.adjacentMines > 0
        ? `${cell.adjacentMines} radioactive nearby`
        : "clear";
  const row = Math.floor(index / board.size) + 1;
  const column = (index % board.size) + 1;
  return `${state}, row ${row}, column ${column}`;
}

function buildTiles(): void {
  tiles = board.cells.map((_, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.dataset.index = String(index);
    tile.tabIndex = -1;
    return tile;
  });

  const rows = Array.from({ length: board.size }, (_, row) => {
    const rowElement = document.createElement("div");
    rowElement.className = "board-row";
    rowElement.setAttribute("role", "row");
    for (const tile of tiles.slice(row * board.size, (row + 1) * board.size)) {
      const cellElement = document.createElement("div");
      cellElement.setAttribute("role", "gridcell");
      cellElement.append(tile);
      rowElement.append(cellElement);
    }
    return rowElement;
  });

  boardElement.style.setProperty("--size", String(board.size));
  boardElement.setAttribute(
    "aria-label",
    `Minefield, ${board.size} by ${board.size}`,
  );
  boardElement.replaceChildren(...rows);
  setFocusIndex(0);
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
    const label = tileLabel(status, cell, index);
    if (tile.getAttribute("aria-label") !== label) {
      tile.setAttribute("aria-label", label);
    }
  });

  const counterText = `Radioactive rooms: ${minesRemaining(board)}`;
  if (minesCounter.textContent !== counterText) {
    minesCounter.textContent = counterText;
  }
}

function setFocusIndex(index: number): void {
  const previous = tiles[focusIndex];
  const next = tiles[index];
  if (!next) return;
  if (previous) previous.tabIndex = -1;
  next.tabIndex = 0;
  focusIndex = index;
}

function moveFocus(index: number): void {
  setFocusIndex(index);
  tiles[index]?.focus();
}

function keyboardTarget(e: KeyboardEvent, index: number): number | null {
  const size = board.size;
  const row = Math.floor(index / size);
  const column = index % size;

  switch (e.key) {
    case "ArrowUp":
      return row > 0 ? index - size : index;
    case "ArrowDown":
      return row < size - 1 ? index + size : index;
    case "ArrowLeft":
      return column > 0 ? index - 1 : index;
    case "ArrowRight":
      return column < size - 1 ? index + 1 : index;
    case "Home":
      return e.ctrlKey ? 0 : index - column;
    case "End":
      return e.ctrlKey ? size * size - 1 : index - column + size - 1;
    default:
      return null;
  }
}

function cancelLongPress(): void {
  if (longPress) clearTimeout(longPress.timer);
  longPress = null;
}

function flagTile(index: number): void {
  toggleFlag(board, index);
  render();
}

function animateReveal(cells: RevealedCell[]): void {
  for (const { index, wave } of cells) {
    const tile = tiles[index];
    if (!tile) continue;
    tile.style.animationDelay = `${wave * REVEAL_WAVE_STEP_MS}ms`;
    tile.classList.add("tile--revealing");
  }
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
  if (e.timeStamp < suppressClickUntil) return;

  const revealed = reveal(board, index);
  render();
  animateReveal(revealed);
  if (board.outcome !== "playing") endGame(board.outcome);
});

boardElement.addEventListener("animationend", (e) => {
  if (!(e.target instanceof HTMLElement)) return;
  if (!e.target.classList.contains("tile--revealing")) return;
  e.target.classList.remove("tile--revealing");
  e.target.style.removeProperty("animation-delay");
});

boardElement.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const index = tileIndexFromEvent(e);
  if (index === null || longPress) return;

  flagTile(index);
});

boardElement.addEventListener("keydown", (e) => {
  const index = tileIndexFromEvent(e);
  if (index === null || e.altKey || e.metaKey) return;

  if ((e.key === "f" || e.key === "F") && !e.ctrlKey) {
    e.preventDefault();
    flagTile(index);
    return;
  }

  const target = keyboardTarget(e, index);
  if (target === null) return;
  e.preventDefault();
  moveFocus(target);
});

boardElement.addEventListener("focusin", (e) => {
  const index = tileIndexFromEvent(e);
  if (index !== null) setFocusIndex(index);
});

boardElement.addEventListener("pointerdown", (e) => {
  cancelLongPress();
  if (e.pointerType === "mouse") return;
  const index = tileIndexFromEvent(e);
  if (index === null) return;

  const press = {
    x: e.clientX,
    y: e.clientY,
    flagged: false,
    timer: setTimeout(() => {
      press.flagged = true;
      flagTile(index);
      navigator.vibrate?.(30);
    }, LONG_PRESS_MS),
  };
  longPress = press;
});

boardElement.addEventListener("pointermove", (e) => {
  if (!longPress || longPress.flagged) return;
  const distance = Math.hypot(e.clientX - longPress.x, e.clientY - longPress.y);
  if (distance > LONG_PRESS_MOVE_TOLERANCE_PX) cancelLongPress();
});

boardElement.addEventListener("pointerup", (e) => {
  if (longPress?.flagged) suppressClickUntil = e.timeStamp + 600;
  cancelLongPress();
});

boardElement.addEventListener("pointercancel", cancelLongPress);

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
getElement("#replayButton", HTMLButtonElement).addEventListener("click", () => {
  newGame();
  moveFocus(focusIndex);
});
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
