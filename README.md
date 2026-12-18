# Mind Reader – Rock-Paper-Scissors Learning Game

A browser-based Rock-Paper-Scissors game that learns player patterns, explains its guesses, compares two prediction rules, and records experiment data.

## Run locally
1. Extract the ZIP.
2. Open `index.html` in Chrome, Edge, Firefox, or Safari.
3. No installation or server is required.

## Files
- `index.html` – page structure
- `style.css` – responsive visual design
- `script.js` – game logic, prediction rules, pre-click move selection, history, scores and CSV export
- `documentation.md` – architecture, algorithms, testing and viva notes
- `experiment_template.csv` – blank 20-participant results sheet

## Important fairness design
`prepareRound()` selects and stores `computerMove` before any player button is clicked. The click handler `play(playerMove)` reads that already stored value. Only after the result is calculated does the program append the player's move to history. Then it prepares the next round. This prevents the computer from using the current click to choose its current move.

## Prediction rules
1. **Most common move:** counts Rock, Paper and Scissors across all earlier player moves; predicts the most frequent one.
2. **After your last move:** looks at earlier occasions where the player's previous move occurred and counts the move played immediately afterward. It predicts the most frequent follow-up move.

The computer chooses the move that beats the prediction. If there is insufficient history, it falls back to a random move.

## Experiment
For each of 20 participants:
- Ask them to play 30 rounds in Learning mode.
- Ask them to play 30 rounds in Random mode.
- Keep the participant ID consistent across the two sessions.
- Export the CSV after each session and combine the rows in Google Sheets.
- Do not invent or pre-fill results. Report actual outcomes.

For a fair comparison, use the same rule for all learning-mode participants, or deliberately split and document rule groups. Keep the order of modes consistent or alternate it to reduce order effects.

## Publish on GitHub Pages
1. Create a GitHub account and a new public repository, e.g. `mind-reader-game`.
2. Upload `index.html`, `style.css`, and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for the published URL to appear in the Pages section and test it on a phone and computer.

## Limitations
- The experiment records are stored in the browser's local storage and exported as CSV; they are not automatically sent to a central database.
- Clearing browser data can remove an unexported session.
- This is a simple pattern-learning demonstration, not a trained neural network.

## Gacha-style AI reveal
Before each player choice, the AI's actual move is secretly selected and stored. The preview panel cycles through Rock, Paper and Scissors as a visual roll. When the player clicks, the animation stops and reveals the already-locked move. The animation does not affect the selected move.
