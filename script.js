const MOVES = ["rock", "paper", "scissors"];
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
const COUNTER = { rock: "paper", paper: "scissors", scissors: "rock" };
const LABEL = { rock: "Rock", paper: "Paper", scissors: "Scissors" };
const EMOJI = { rock: "✊", paper: "✋", scissors: "✌️" };

let history = [];
let records = [];
let scores = { player: 0, computer: 0, draws: 0 };
let round = 1;
let computerMove = null;
let currentPrediction = null;
let currentExplanation = "";
let lastResult = null;
let rollTimer = null;
let roundMode = "learning";
let roundRule = "transition";
let isRevealing = false;

const $ = (id) => document.getElementById(id);
const modeSelect = $("modeSelect");
const ruleSelect = $("ruleSelect");
const participantInput = $("participantId");

function randomMove() {
  return MOVES[Math.floor(Math.random() * MOVES.length)];
}

// RULE 1: Count all of the player's previous moves and predict their most common move.
function predictByFrequency() {
  if (history.length === 0) return { move: null, explanation: "I need a few moves before I can spot your most common choice." };
  const counts = countMoves(history);
  const best = MOVES.reduce((bestMove, move) => counts[move] > counts[bestMove] ? move : bestMove, MOVES[0]);
  const tied = MOVES.filter(move => counts[move] === counts[best]);
  const prediction = tied.length > 1 ? tied[Math.floor(Math.random() * tied.length)] : best;
  return {
    move: prediction,
    explanation: `Your most common move is ${LABEL[prediction]} (${counts[prediction]} out of ${history.length} moves). I predict you may play it again.`
  };
}

// RULE 2: Count what the player did after their previous move.
function predictAfterLastMove() {
  if (history.length < 2) return { move: null, explanation: "I need at least two moves to learn what you tend to play after your last move." };
  const last = history[history.length - 1];
  const counts = { rock: 0, paper: 0, scissors: 0 };
  let total = 0;
  for (let i = 0; i < history.length - 1; i++) {
    if (history[i] === last) {
      counts[history[i + 1]]++;
      total++;
    }
  }
  if (total === 0) return { move: null, explanation: `You just played ${LABEL[last]}. I have not seen what you play after ${LABEL[last]} before, so this round is random.` };
  const bestCount = Math.max(...MOVES.map(move => counts[move]));
  const tied = MOVES.filter(move => counts[move] === bestCount);
  const prediction = tied.length > 1 ? tied[Math.floor(Math.random() * tied.length)] : tied[0];
  return {
    move: prediction,
    explanation: `After ${LABEL[last]}, you played ${LABEL[prediction]} ${counts[prediction]} out of ${total} times. I predict ${LABEL[prediction]}.`
  };
}

function countMoves(list) {
  const counts = { rock: 0, paper: 0, scissors: 0 };
  list.forEach(move => counts[move]++);
  return counts;
}

// IMPORTANT: This runs before the player clicks. The chosen move is stored in computerMove.
function startGachaRoll() {
  const panel = $("aiPreview");
  const icon = $("aiPreviewIcon");
  const move = $("aiPreviewMove");
  panel.classList.remove("is-revealed");
  panel.classList.add("is-rolling");
  $("aiPreviewLabel").textContent = "MYSTERY AI PICK";
  $("aiPreviewNote").textContent = "Choose your move to reveal the AI";
  $("aiPreviewTag").textContent = "🎲 ROLLING";
  move.textContent = "ROLLING…";
  let index = 0;
  if (rollTimer) clearInterval(rollTimer);
  rollTimer = setInterval(() => {
    icon.textContent = EMOJI[MOVES[index % MOVES.length]];
    index++;
  }, 105);
}

function stopGachaRollAndReveal(move) {
  if (rollTimer) {
    clearInterval(rollTimer);
    rollTimer = null;
  }
  const panel = $("aiPreview");
  panel.classList.remove("is-rolling");
  panel.classList.add("is-revealed");
  $("aiPreviewIcon").textContent = EMOJI[move];
  $("aiPreviewLabel").textContent = "AI MOVE REVEALED";
  $("aiPreviewMove").textContent = LABEL[move].toUpperCase();
  $("aiPreviewNote").textContent = "This move was locked before your click ✓";
  $("aiPreviewTag").textContent = "✦ REVEALED";
}

// Select and secretly lock the computer's real move BEFORE the player clicks.
// The rolling animation only displays changing symbols; it never changes computerMove.
function prepareRound() {
  roundMode = modeSelect.value;
  roundRule = ruleSelect.value;
  currentPrediction = null;
  if (roundMode === "random") {
    computerMove = randomMove();
    currentExplanation = "Random mode: I picked a move using Math.random(), without studying your history.";
    $("predictionChip").textContent = "PREDICTION: RANDOM";
  } else {
    const prediction = roundRule === "frequency" ? predictByFrequency() : predictAfterLastMove();
    currentPrediction = prediction.move;
    currentExplanation = prediction.explanation;
    computerMove = prediction.move ? COUNTER[prediction.move] : randomMove();
    $("predictionChip").textContent = prediction.move ? `PREDICTED: ${LABEL[prediction.move].toUpperCase()}` : "PREDICTION: BUILDING DATA";
    if (!prediction.move) currentExplanation += " I will make a random move until there is enough data.";
  }
  $("explanation").textContent = currentExplanation;
  $("yourMove").textContent = "—";
  $("computerMove").textContent = "WAITING…";
  $("lockStatus").textContent = "AI move secretly locked. Pick yours to reveal it.";
  $("roundNumber").textContent = round;
  isRevealing = false;
  document.querySelectorAll(".choice-btn").forEach(btn => btn.disabled = false);
  startGachaRoll();
}

function play(playerMove) {
  if (!computerMove || isRevealing) return;
  isRevealing = true;
  // Stop the visual roll and reveal the move secretly locked before this click.
  const chosenComputerMove = computerMove;
  stopGachaRollAndReveal(chosenComputerMove);
  const mode = roundMode;
  const rule = roundRule;
  let outcome;
  if (playerMove === chosenComputerMove) outcome = "draw";
  else if (BEATS[playerMove] === chosenComputerMove) outcome = "player";
  else outcome = "computer";

  if (outcome === "player") scores.player++;
  else if (outcome === "computer") scores.computer++;
  else scores.draws++;

  const record = {
    participantId: participantInput.value.trim() || "Anonymous",
    round,
    mode,
    rule,
    playerMove,
    computerMove: chosenComputerMove,
    predictedPlayerMove: currentPrediction || "none",
    outcome,
    timestamp: new Date().toISOString()
  };
  records.push(record);
  history.push(playerMove); // Save the player's move only AFTER the round is complete.
  lastResult = { playerMove, computerMove: chosenComputerMove, outcome };
  showResult(lastResult);
  updateDashboard();
  round++;
  computerMove = null;
  document.querySelectorAll(".choice-btn").forEach(btn => btn.disabled = true);
  saveSession();
  // Leave the revealed move visible briefly, then roll for the next round.
  setTimeout(() => prepareRound(), 950);
}

function showResult(result) {
  $("yourMove").textContent = LABEL[result.playerMove];
  $("computerMove").textContent = `${EMOJI[result.computerMove]} ${LABEL[result.computerMove]}`;
  $("lockStatus").textContent = "The revealed AI move was locked before your click ✓";
  const titles = { player: "You win this round!", computer: "I win this round!", draw: "It's a draw!" };
  const details = {
    player: `${LABEL[result.playerMove]} beats ${LABEL[result.computerMove]}. Nice one!`,
    computer: `${LABEL[result.computerMove]} beats ${LABEL[result.playerMove]}. I spotted your move!`,
    draw: `You both chose ${LABEL[result.playerMove]}.`
  };
  $("resultTitle").textContent = titles[result.outcome];
  $("resultText").textContent = details[result.outcome];
  $("resultBox").style.borderColor = result.outcome === "computer" ? "#8b5cf6" : result.outcome === "player" ? "#2dd4bf" : "#64748b";
  $("resultBox").querySelector(".result-icon").textContent = result.outcome === "computer" ? "✦" : result.outcome === "player" ? "✓" : "＝";
}

function updateDashboard() {
  $("playerScore").textContent = scores.player;
  $("computerScore").textContent = scores.computer;
  $("drawScore").textContent = scores.draws;
  const total = records.length;
  const rate = total ? Math.round((scores.computer / total) * 100) : 0;
  $("winRate").textContent = `${rate}%`;
  $("winRateBar").style.width = `${rate}%`;
  $("historyCount").textContent = `${history.length} moves`;
  $("historyList").innerHTML = history.length ? history.map((move, i) => `<span class="history-item"><b>${String(i + 1).padStart(2, "0")}</b> ${LABEL[move]}</span>`).join("") : '<p class="empty-state">Your moves will appear here after the first round.</p>';
  $("learningRounds").textContent = records.filter(r => r.mode === "learning").length;
  $("randomRounds").textContent = records.filter(r => r.mode === "random").length;
}

function saveSession() {
  try {
    localStorage.setItem("mindReaderSession", JSON.stringify({
      history, records, scores, round, participantId: participantInput.value
    }));
  } catch (error) {
    console.warn("Session could not be saved in this browser.", error);
  }
}

function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem("mindReaderSession") || "null");
    if (!saved) return;
    history = saved.history || [];
    records = saved.records || [];
    scores = saved.scores || { player: 0, computer: 0, draws: 0 };
    round = saved.round || (records.length + 1);
    participantInput.value = saved.participantId || "";
    updateDashboard();
  } catch (error) {
    console.warn("Saved session could not be loaded.", error);
  }
}

function exportCSV() {
  if (!records.length) {
    alert("No rounds recorded yet. Play some rounds first.");
    return;
  }
  const columns = ["participantId", "round", "mode", "rule", "playerMove", "computerMove", "predictedPlayerMove", "outcome", "timestamp"];
  const escapeCSV = value => `"${String(value).replaceAll('"', '""')}"`;
  const rows = [columns.join(","), ...records.map(record => columns.map(key => escapeCSV(record[key])).join(","))];
  const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `mind-reader-${(participantInput.value.trim() || "participant").replace(/[^a-z0-9_-]/gi, "_")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function resetSession() {
  if (!confirm("Start a new player session? Export your results first if you need them.")) return;
  history = [];
  records = [];
  scores = { player: 0, computer: 0, draws: 0 };
  round = 1;
  lastResult = null;
  localStorage.removeItem("mindReaderSession");
  updateDashboard();
  $("resultTitle").textContent = "Ready when you are";
  $("resultText").textContent = "Your first round starts with a fair random computer move.";
  $("resultBox").style.borderColor = "#263149";
  participantInput.value = "";
  prepareRound();
}

document.querySelectorAll(".choice-btn").forEach(btn => {
  btn.addEventListener("click", () => play(btn.dataset.move));
});
modeSelect.addEventListener("change", () => { if (!isRevealing) prepareRound(); });
ruleSelect.addEventListener("change", () => { if (!isRevealing) prepareRound(); });
$("exportBtn").addEventListener("click", exportCSV);
$("resetBtn").addEventListener("click", resetSession);

loadSession();
prepareRound();
