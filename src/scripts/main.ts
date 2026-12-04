import "../assets/css/styles.css";

type BoardSize = "small" | "medium" | "large";
type Difficulty = "easy" | "medium" | "hard";

const boardSizeOptions: Record<BoardSize, number> = {
  small: 9,
  medium: 12,
  large: 15,
};

const difficultyOptions: Record<Difficulty, number> = {
  easy: 0.15,
  medium: 0.18,
  hard: 0.21,
};

let boardSize: number = boardSizeOptions.medium;
let currentDifficulty: Difficulty = "easy";

function calcMines(): number {
  return Math.floor(boardSize * boardSize * difficultyOptions[currentDifficulty]);
}

let numberOfMines: number = calcMines();
const boardElement = document.querySelector<HTMLDivElement>(".board")!;
const minesLeft = document.querySelector<HTMLDivElement>(".subtext")!;
const infoIcon = document.querySelector<HTMLButtonElement>("#infoIcon")!;
const infoModal = document.querySelector<HTMLDialogElement>("#infoModal")!;
const gameModal = document.querySelector<HTMLDialogElement>("#gameModal")!;
const boardSizeSelector = document.querySelector<HTMLDivElement>(
  ".board-size-selector"
)!;
const difficultySelector = document.querySelector<HTMLDivElement>(
  ".game-difficulty-selector"
)!;
const tiles: HTMLDivElement[] = [];
let flaggedCount = 0;
let unrevealedCount = 0;
let gameOver = false;
let gameModalTimeout: ReturnType<typeof setTimeout> | null = null;

function updateMinesLeft(count: number): void {
  minesLeft.textContent = `Radioactive rooms: ${count}`;
}

function createBoard(): void {
  boardElement.innerHTML = "";
  tiles.length = 0;
  boardElement.style.setProperty("--size", boardSize.toString());

  for (let i = 0; i < boardSize; i++) {
    for (let j = 0; j < boardSize; j++) {
      const tile = document.createElement("div");
      tile.classList.add("tile");
      tile.dataset.status = "hidden";

      tile.dataset.row = i.toString();
      tile.dataset.col = j.toString();

      boardElement.appendChild(tile);
      tiles.push(tile);
    }
  }
}

function placeMines() {
  let minesPlaced = 0;
  while (minesPlaced < numberOfMines) {
    const index = Math.floor(Math.random() * tiles.length);
    const tile = tiles[index];
    if (tile.dataset.mine !== "true") {
      tile.dataset.mine = "true";
      minesPlaced++;
    }
  }
}

function resetGame() {
  if (gameModalTimeout) {
    clearTimeout(gameModalTimeout);
    gameModalTimeout = null;
  }

  gameOver = false;
  flaggedCount = 0;
  updateMinesLeft(numberOfMines);
  createBoard();
  placeMines();
  unrevealedCount = tiles.filter((tile) => tile.dataset.mine !== "true").length;
  if (gameModal.open) gameModal.close();
}

boardElement.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (gameOver) return;

  const tile = e.target as HTMLDivElement;
  if (tile.classList.contains("tile")) {
    if (tile.dataset.status === "hidden") {
      if (flaggedCount >= numberOfMines) return;
      tile.dataset.status = "flagged";
      flaggedCount++;
      updateMinesLeft(numberOfMines - flaggedCount);
    } else if (tile.dataset.status === "flagged") {
      tile.dataset.status = "hidden";
      flaggedCount--;
      updateMinesLeft(numberOfMines - flaggedCount);
    }
  }
});

boardElement.addEventListener("click", (e) => {
  if (gameOver) return;

  const tile = e.target as HTMLDivElement;
  if (tile.classList.contains("tile")) {
    if (tile.dataset.status === "flagged") {
      return;
    }
    if (tile.dataset.mine === "true") {
      revealAllMines();
      updateGameStatus("lose");
    } else {
      revealTile(tile);
      if (unrevealedCount === 0) {
        updateGameStatus("win");
      }
    }
  }
});

function revealTile(tile: HTMLDivElement): void {
  const row = Number(tile.dataset.row);
  const col = Number(tile.dataset.col);

  if (tile.dataset.status !== "hidden" || tile.dataset.mine === "true") {
    return;
  }

  tile.dataset.status = "number";
  unrevealedCount--;
  const adjacentTiles = getAdjacentTiles(row, col);

  const mineCount = adjacentTiles.filter(
    (adjTile) => adjTile.dataset.mine === "true"
  ).length;

  if (mineCount > 0) {
    tile.textContent = mineCount.toString();
  } else {
    adjacentTiles.forEach((adjTile) => revealTile(adjTile));
  }
}

function getAdjacentTiles(row: number, col: number) {
  const adjacentTiles = [];

  for (let i = row - 1; i <= row + 1; i++) {
    for (let j = col - 1; j <= col + 1; j++) {
      if (i >= 0 && i < boardSize && j >= 0 && j < boardSize) {
        const adjTile = tiles.find(
          (t) => Number(t.dataset.row) === i && Number(t.dataset.col) === j
        );
        if (adjTile && !(i === row && j === col)) {
          adjacentTiles.push(adjTile);
        }
      }
    }
  }

  return adjacentTiles;
}

function revealAllMines() {
  tiles.forEach((tile) => {
    if (tile.dataset.mine === "true") {
      tile.dataset.status = "mine";
    }
  });
}

function updateGameStatus(condition: "win" | "lose") {
  const modalMessage = document.querySelector<HTMLDivElement>("#modalMessage")!;

  if (condition === "lose") {
    modalMessage.textContent = "You Lose!";
  } else if (condition === "win") {
    modalMessage.textContent = "You Win!";
  }

  gameOver = true;
  showGameModal();
}

function showGameModal() {
  gameModalTimeout = setTimeout(() => {
    gameModalTimeout = null;
    // showModal() makes the page behind inert, moves focus to the autofocus
    // button, closes on Escape and returns focus to where it was on close.
    gameModal.showModal();
  }, 1500);
}

// The visible box is .modal-content, so a click targeting the <dialog>
// element itself landed on its ::backdrop.
function closeOnBackdropClick(dialog: HTMLDialogElement): void {
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

document
  .querySelector<HTMLButtonElement>("#replayButton")
  ?.addEventListener("click", resetGame);

document
  .querySelector<HTMLButtonElement>("#closeButton")
  ?.addEventListener("click", () => gameModal.close());

document
  .querySelector<HTMLButtonElement>("#okButton")
  ?.addEventListener("click", () => infoModal.close());

document
  .querySelector<HTMLButtonElement>("[data-reset]")!
  .addEventListener("click", resetGame);

infoIcon.addEventListener("click", () => infoModal.showModal());

closeOnBackdropClick(gameModal);
closeOnBackdropClick(infoModal);

function handleSelectorClick(
  dataAttr: string,
  containerSelector: string,
  onSelect: (target: HTMLElement) => void
) {
  return (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.matches(`[${dataAttr}]`)) return;
    // Keyboard activation bypasses the CSS pointer-events guard, so re-selecting
    // the current option must be ignored here or it would reset the game.
    if (target.classList.contains("active")) return;

    document.querySelectorAll(`${containerSelector} [${dataAttr}]`).forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-pressed", "false");
    });
    target.classList.add("active");
    target.setAttribute("aria-pressed", "true");

    onSelect(target);
    numberOfMines = calcMines();
    resetGame();
  };
}

boardSizeSelector.addEventListener(
  "click",
  handleSelectorClick("data-size", ".board-size-selector", (target) => {
    boardSize = boardSizeOptions[target.dataset.size as keyof typeof boardSizeOptions];
  })
);

difficultySelector.addEventListener(
  "click",
  handleSelectorClick("data-difficulty", ".game-difficulty-selector", (target) => {
    currentDifficulty = target.dataset.difficulty as Difficulty;
  })
);

resetGame();
