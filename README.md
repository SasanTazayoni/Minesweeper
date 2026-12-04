# Nuclear Sweeper

## Introduction

![HTML](tech/html.png) ![CSS](tech/css.png) ![TypeScript](tech/typescript.png) ![Vite](tech/vite.png) ![ESLint](tech/eslint.png) ![VSCode](tech/vscode.png) ![ChatGPT](tech/chatgpt.png)

Welcome to Nuclear Sweeper, an exhilarating variation of the classic Minesweeper game with a radioactive twist! In this game, your objective is to open every safe room on the board without entering a radioactive one. Sweep the board by clicking on rooms to reveal their safety status, use flags to mark suspected radioactive rooms, and avoid uncovering any radioactive material to stay safe. Your first room is always safe, and the game can be played with a mouse, a touch screen or a keyboard. Adjust the board size and challenge yourself with different difficulty levels to enhance your gameplay experience. Dive into Nuclear Sweeper and test your strategic skills in this high-stakes environment!

You can access the game [here](https://sasantazayoni.github.io/Minesweeper/).

![Nuclear Sweeper with a game in progress on a desktop monitor, a laptop, a tablet and a phone](documentation/amiresponsive.png)

## Colour scheme

The chosen colors for Nuclear Sweeper are particularly well-suited for a radioactive/toxic theme, enhancing the overall aesthetic and user experience. Here's why each color fits this theme effectively:

1. rgb(81, 255, 0) - Neon Green (Labels and Footer Text):

- Radioactive Glow: This bright, almost neon green evokes the classic imagery of radioactive materials, which often glow in a similar shade. It creates an immediate association with radiation and toxicity.
- Visibility: The high luminosity of this green keeps labels such as "Board size" and "Difficulty" readable over the background photo.

2. rgb(255, 251, 0) - Yellow (Text/Buttons):

- Hazard Warning: Yellow is universally associated with caution and hazards. Using it for text and buttons emphasizes the danger and urgency inherent in the game.
- Attention-Grabbing: Its brightness ensures that essential game elements like text and buttons are instantly noticeable, guiding players effectively.

3. rgb(8, 73, 8) - Dark Green (Backgrounds such as Footer, Game Border and Dialogs):

- Contrasting Backdrop: This dark green provides a strong contrast against the lighter, more vibrant colors, making game elements stand out.
- Toxic Environment: Dark green can suggest a murky, hazardous environment, fitting the theme of a toxic, contaminated area.

4. rgb(188, 188, 255) - Light Blue (Clean Rooms):

- Safe Zone: Light blue provides a calming contrast to the more intense colors, indicating safe, non-radioactive rooms.
- Clarity and Relief: This color offers visual relief and clarity, helping players quickly identify safe areas amidst the toxic theme.

5. rgb(6, 161, 6) - Room Green (Unopened Rooms):

- Unexplored Territory: Unopened rooms share the board's toxic green, so the danger feels like it could be anywhere until a room is opened.
- Atmosphere: Unopened rooms are slightly see-through, letting the power station in the background photo show faintly through the board.

![Colour palette: dark green, neon green, yellow, light blue and room green, with their hex codes](documentation/coolors.png)

## Typography

Using 'Orbitron' for headings and 'Roboto' for body text is ideal for Nuclear Sweeper due to their complementary characteristics:

### 'Orbitron' for Headings

- Futuristic Look: Its sleek, geometric design fits the game's radioactive/toxic theme.
- Attention-Grabbing: Bold and distinctive, it highlights key information effectively.
- Unique Personality: Adds a memorable, high-tech vibe to the game.

### 'Roboto' for Body Text

- Readability: Clear and easy to read, even at smaller sizes.
- Modern and Neutral: Complements 'Orbitron' without visual conflict.
- Versatility: Maintains clarity across different devices and screen sizes.

### Combined Benefits

- Contrast and Hierarchy: Clear visual hierarchy enhances navigation.
- Consistent Style: Modern aesthetic creates a cohesive look.
- Engagement: Striking headings and readable body text keep players focused and engaged.

In essence, 'Orbitron' and 'Roboto' together enhance both the visual appeal and readability, fitting perfectly with Nuclear Sweeper's theme and ensuring an engaging user experience.

## Features

- The app consists of a main page with the game board and a footer. The GitHub link has a glow-effect when hovered upon or focused with the keyboard.

![Main page with a new medium board](documentation/mainpage.png)
![Footer with the copyright notice and the GitHub link](documentation/footer.png)
![GitHub link glowing on hover](documentation/github.png)

- All buttons have a transparent background with a green border and yellow text. When a button is hovered or focused with the keyboard, its text becomes dark green and the button displays a yellow glow-effect. The selected board size and difficulty are filled in yellow.

![OK button in its normal state](documentation/button.png)
![OK button glowing on hover](documentation/buttonhover.png)

- There is an information icon which behaves as a button. This opens the instructions, which cover the objective, how to play, the controls and the settings. The instructions close with the OK button, the Escape key or a click outside them.

![Information icon next to the title](documentation/infoicon.png)
![Instructions dialog](documentation/instructions.png)

- There is an indicator above the board with text "Radioactive rooms" indicating the number of rooms that are a hazard (i.e. lose the game). This decreases every time a room is flagged and increases again when the flag is removed. It never goes below zero, because you can't place more flags than there are radioactive rooms.

![Radioactive rooms indicator showing 21](documentation/indicator.png)

- There is a "Reset" button to start a new game.

![Reset button glowing on hover](documentation/reset.png)

- The main game board initially consists of hidden rooms.

![An unopened room](documentation/hidden.png)

- Your first room is always safe and opens up an area. Rooms open in a ripple that spreads outward from where you clicked. Players who have reduced motion turned on in their system settings see the rooms open instantly instead.

![A first click opening an area in a ripple on a large board](documentation/ripple.gif)

- When a room is "clean", it will appear as a blue room or a numbered blue room. The number shows how many of the 8 surrounding rooms, including diagonals, are radioactive. A clean room with no radioactive neighbours opens all of its neighbours automatically. Winning the game is achieved by opening all of the clean rooms; flags are optional.

![A clean room showing 1 above a clean room with no radioactive neighbours](documentation/cleantiles.png)

- Rooms can be flagged to mark a suspected radioactive room. Flag a room with a right-click, by pressing and holding on a touch screen, or with the F key. A flagged room can't be opened by accident until the flag is removed.

![A flagged room](documentation/flagged.png)

- Entering a radioactive room will show a radioactive symbol and this will lose the game. Every radioactive room on the board is then revealed.

![A radioactive room](documentation/mine.png)

- Winning or losing a game opens a dialog after a short pause, which gives the user an option to replay the game or to close the dialog and check out the board again.

![You Win dialog with Replay and Close buttons](documentation/win.png)
![You Lose dialog with Replay and Close buttons](documentation/lose.png)

- The board size can be adjusted to be small (9x9), medium (12x12) or large (15x15).

![Board size options with Large selected](documentation/boardsize.png)

- The difficulty of the game can be adjusted - Easy, Medium or Hard which have 15%, 18% and 21% radioactive rooms respectively. Changing the board size or difficulty starts a new game.

![Difficulty options with Easy selected](documentation/difficulty.png)

- The game can be played entirely with a keyboard. The board is a single stop when tabbing through the page; the arrow keys move between rooms, Home and End jump to the start and end of a row, Enter or Space opens a room and F flags it. The focused room has a thick yellow outline.

![Keyboard focus outline on an unopened room next to an opened area](documentation/keyboard.png)

- The game works with screen readers. Each room is announced with its state and position, for example "2 radioactive nearby, row 3, column 5", and changes to the "Radioactive rooms" indicator are announced as they happen.

- The game can be installed as an app from supported browsers, and links to the game show a preview image when shared.

## Accessibility

- The whole game can be played with a mouse, a touch screen or a keyboard.
- The board is exposed to screen readers as a grid of labelled buttons, and the instructions and game-over messages are proper dialogs that move keyboard focus into themselves and return it when closed.
- Every button, link and room has a visible keyboard focus style.
- Room numbers and the information icon meet WCAG contrast requirements against their backgrounds.
- The ripple animation is switched off for players who have reduced motion turned on.

## Technologies used

### Languages

- HTML5
- CSS3
- TypeScript

### Frameworks, libraries and programs used

- [Vite](https://vite.dev/) used as the development server and to build the site.
- [ESLint](https://eslint.org/) with [typescript-eslint](https://typescript-eslint.io/) used to check the code for problems.
- [Prettier](https://prettier.io/) used to format the code.
- [Google Fonts](https://fonts.google.com/) used to import 'Orbitron' and 'Roboto' fonts.
- [Octicons](https://primer.style/octicons/) used for the GitHub icon in the footer.
- [GitHub](https://github.com/) used for version control.
- [GitHub Actions](https://github.com/features/actions) used to check, build and deploy the site.
- [Dependabot](https://docs.github.com/en/code-security/dependabot) used to keep dependencies up to date.
- [VSCode](https://code.visualstudio.com/) used to develop project.
- [GitHub Pages](https://pages.github.com/) used to deploy and host the app.
- [ChatGPT](https://chat.openai.com/) used to generate placeholder text and to verify code.
- [Pexels](https://www.pexels.com/) used to obtain background for the main page. Thanks to Johannes Plenio.

## Running locally

You need [Node.js](https://nodejs.org/) 24 (LTS).

```
git clone https://github.com/SasanTazayoni/Minesweeper.git
cd Minesweeper
npm ci
npm run dev
```

| Command                | What it does                                       |
| ---------------------- | -------------------------------------------------- |
| `npm run dev`          | Starts the development server                      |
| `npm run build`        | Type-checks the code and builds the site to `dist` |
| `npm run preview`      | Serves the built site locally                      |
| `npm run lint`         | Checks the code with ESLint                        |
| `npm run format`       | Formats the code with Prettier                     |
| `npm run format:check` | Checks the code is formatted                       |

On Windows, stop the development server before running `npm ci` or `npm install`, otherwise the install fails because files are in use.

## Project structure

```
index.html                     Page markup, dialogs and in-game instructions
src/scripts/board.ts           Game rules: mines, opening rooms, flags, winning and losing
src/scripts/main.ts            Draws the board and handles mouse, touch and keyboard input
src/assets/css/styles.css      Styles and colour definitions
src/assets/images/             Background, flag and radioactive symbol images
public/                        Icons, web app manifest, sitemap and link preview image
.github/workflows/deploy.yml   Checks, builds and deploys the site
documentation/                 Screenshots used in this README
```

## Testing

There is no automated test suite yet. Every push and pull request is checked by GitHub Actions, which runs ESLint, checks the formatting, type-checks the code and builds the site.

## Deployment

The site is deployed to GitHub Pages by GitHub Actions.

1. In the [repository](https://github.com/SasanTazayoni/Minesweeper), open Settings, then Pages.
2. Under 'Build and deployment', set the Source to 'GitHub Actions'.
3. Every push to the `main` branch runs the workflow in `.github/workflows/deploy.yml`. It installs the dependencies, checks the code, builds the site and deploys it. Pull requests run the same checks without deploying.
4. To deploy without pushing, open the Actions tab, choose 'Deploy static content to Pages' and click 'Run workflow'.
5. The website URL is shown on the workflow run and in the Pages settings.

The deploy step automatically retries once if GitHub hasn't finished processing the uploaded site. If a deploy still fails, use 'Re-run failed jobs' rather than 'Re-run all jobs', because re-running everything uploads a second copy of the site and makes the deploy fail.

## Credits

- Thanks to [WebDevSimplified](https://www.youtube.com/@WebDevSimplified) for inspiration to build this project.
- The GitHub icon is the GitHub mark from [Octicons](https://github.com/primer/octicons), used under the MIT licence.
