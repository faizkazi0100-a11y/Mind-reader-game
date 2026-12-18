# MIND READER – PROJECT DOCUMENTATION
**Project Documentation | Domain: Games and Learning from Data**

## 1. Introduction
Mind Reader is a browser-based Rock-Paper-Scissors game that demonstrates how a computer can learn simple patterns from a player's previous moves. Instead of always choosing randomly, the learning mode counts earlier moves, predicts what the player may choose next, and selects the move that beats that prediction. The application also displays a plain-language explanation so that users can understand how the prediction was made.

## 2. Problem statement
Many players believe that they choose Rock, Paper and Scissors randomly. In practice, players may repeat a move after winning, change their move after losing, or follow other habits. These patterns can be counted. The project demonstrates learning from data using arrays, objects, conditions and basic frequency counting. It must also prove that the computer chooses its move before the player clicks.

## 3. Objectives
- Develop a responsive Rock-Paper-Scissors game using HTML, CSS and JavaScript.
- Store every move made by the player.
- Implement two prediction rules and compare them.
- Display a human-readable explanation for each prediction.
- Show scores, computer win rate and move history.
- Provide random mode as a comparison baseline.
- Export round-level results for a 20-player experiment.

## 4. Intended users
The first users are classmates participating in the experiment. The game can later be used by fest visitors and teachers to explain how patterns can be learned from data.

## 5. Technology stack
| Component | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 |
| Game logic | JavaScript |
| Events | JavaScript click events |
| Random selection | Math.random() |
| Data storage | Arrays, objects and browser localStorage |
| Experiment analysis | Google Sheets |
| Hosting | GitHub Pages |

## 6. System architecture
The application has five main parts:
1. **User interface:** presents the game buttons, mode selectors, score and history.
2. **Prediction engine:** applies the selected prediction rule to earlier player moves.
3. **Move selector:** chooses the computer's response before the player's current click.
4. **Result and scoring module:** compares both moves and updates the score.
5. **Experiment recorder:** stores each round and exports the records as CSV.

### Data flow
Previous player history → prediction rule → predicted player move → computer counter-move is locked → player clicks → result is calculated → player move is saved → history is ready for the next prediction.

## 7. Algorithms
### Rule 1: Most common move
The program counts how many times Rock, Paper and Scissors appear in the player's full previous history. The move with the highest count is selected as the predicted next move. If there is a tie, one of the tied moves is selected randomly.

### Rule 2: Move after the last move
The program checks the player's previous history for occasions when the most recent move occurred. It counts which move the player made immediately after each such occasion. The most frequent follow-up is selected as the prediction. If there is not enough data, the computer uses a random move.

### Computer response
- If the predicted player move is Rock, the computer selects Paper.
- If the predicted player move is Paper, the computer selects Scissors.
- If the predicted player move is Scissors, the computer selects Rock.

### Random mode
The computer selects one of the three moves using `Math.random()`. This is the baseline used to compare the learning mode.

## 8. How the project prevents cheating
The function `prepareRound()` runs when the page loads and after each completed round. It chooses a value and stores it in the `computerMove` variable. The player's buttons are enabled only after that selection. When the player clicks, `play(playerMove)` reads the already selected `computerMove`. The click handler does not select a new computer move. After the result is calculated, the player's move is added to the history. Therefore, the current click cannot influence the computer's current move.

Relevant code in `script.js`:
```javascript
function prepareRound() {
  // Predict from earlier history and store the computer move.
  computerMove = prediction.move ? COUNTER[prediction.move] : randomMove();
}

function play(playerMove) {
  // Read the move that was already selected before the click.
  const chosenComputerMove = computerMove;
  // Compare the two moves and calculate the result.
  // Save the player's move only after the round is complete.
  history.push(playerMove);
}
```
The actual implementation includes the complete mode and rule handling. The important point is that `prepareRound()` executes before the click and `play()` only reads the stored move.

## 9. Experiment methodology
**Target sample:** 20 classmates.

**Procedure:**
1. Assign each participant a non-identifying code from P01 to P20.
2. Ask each participant to play 30 rounds in Learning mode.
3. Export and save the session CSV.
4. Ask the same participant to play 30 rounds in Random mode.
5. Export and save that session CSV.
6. Combine the records in Google Sheets.
7. Calculate computer wins, player wins, draws and computer win rate for each mode.
8. Compare the two prediction rules using recorded results. Keep the rule selection and test procedure consistent and document any changes.

**Computer win rate formula:**
Computer win rate = (Number of computer wins ÷ Total completed rounds) × 100.

For this project, draws are included in the total completed rounds and are not counted as computer wins. State this definition in the final report.

## 10. Results
Do not fill this section until the real experiment is complete.

| Participant | Learning computer wins / 30 | Learning win rate | Random computer wins / 30 | Random win rate |
|---|---:|---:|---:|---:|
| P01–P20 | Enter actual results | Calculate | Enter actual results | Calculate |

**Best prediction rule:** To be completed from actual results.

**Participant who beat the computer:** Record the participant code, observed play strategy and evidence from the round data. Do not invent a participant or strategy.

## 11. Testing
| Test | Expected result |
|---|---|
| Click Rock, Paper or Scissors | One round is completed and the result appears |
| Select Random mode | Computer chooses randomly |
| Select Learning mode | Computer uses previous history when enough data exists |
| Change prediction rule | Explanation and next preselected move update |
| Complete a round | Player move is added to history after comparison |
| Check score | Correct winner/draw counter increases |
| Export CSV | Round-level data downloads as a CSV file |
| Refresh page | Current browser session is restored from local storage |

## 12. Limitations
- A player who truly chooses randomly may be difficult to predict.
- A player can change strategy after noticing the computer's behavior.
- A small sample of 20 participants cannot represent every player.
- The project uses simple frequency-based rules, not a neural network.
- Session data is stored in the current browser until exported.

## 13. Future scope
The project can be improved by adding a central database, more prediction strategies, participant-wise analytics, downloadable summary reports and a larger experiment with more players.

## 14. Conclusion
Mind Reader demonstrates that a computer can identify simple patterns by counting past observations. It makes its decision before the player's click, explains the prediction in plain language and records results for an experiment. The project helps users understand the basic idea of learning from data through an interactive game.

## 15. Viva preparation
**Q1. How do you know the computer is not looking at my click?**  
The computer move is selected and stored in `prepareRound()` before the player clicks. The click handler only reads that stored move. The player's move is added to history after the result.

**Q2. If a player plays truly at random, what should happen?**  
The player's next move has no reliable pattern to learn. Over many rounds, the learning strategy should not consistently outperform chance. The measured result must be taken from the experiment.

**Q3. Which rule performed better and why?**  
This must be answered using the actual experiment results. The transition rule may help when a player follows a repeated sequence after a particular move. The frequency rule may help when a player strongly favours one move.

**Q4. Is this a real AI model?**  
It is a simple rule-based learning demonstration. It learns patterns from stored observations using counting; it is not a neural network or a large AI model.

**Q5. What is `Math.random()` used for?**  
It selects a random move in random mode and is also used when there is not enough history or when prediction counts are tied.


## Gacha-style AI move preview
Before the player clicks, the game secretly selects and stores the computer move. The preview panel cycles through the three move icons to create a gacha-style suspense effect. When the player clicks, the animation stops and displays the computer move that was already selected. The animation is only visual; it does not choose or change the computer move. This keeps the game fair while making the reveal more exciting.
