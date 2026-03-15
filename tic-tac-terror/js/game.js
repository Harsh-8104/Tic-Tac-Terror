/* =============================================
   game.js — Core game logic for Tic-Tac-Terror
   Features: PvP / AI, scoreboard, sounds, animations
   ============================================= */

(function () {
  'use strict';

  /* ---- Constants ---- */
  const WIN_PATTERNS = TTT_AI.WIN_PATTERNS;
  const STORAGE_SCORE_KEY = 'ttt-scores';

  /* ---- State ---- */
  let board         = Array(9).fill(null);
  let currentPlayer = 'X';
  let gameOver      = false;
  let mode          = 'pvp'; // 'pvp' | 'ai'
  let scores        = loadScores();
  let aiThinking    = false;

  /* ---- Win line coordinate map (for SVG line over 300x300 viewBox) ---- */
  // Each pattern → {x1, y1, x2, y2} within 300x300 grid with 8px gaps
  // Cell centers: col/row 0→50, 1→150, 2→250
  const cellCenters = [50, 150, 250];

  const WIN_LINE_COORDS = {
    '0,1,2': { x1: 20, y1: 50,  x2: 280, y2: 50  },
    '3,4,5': { x1: 20, y1: 150, x2: 280, y2: 150 },
    '6,7,8': { x1: 20, y1: 250, x2: 280, y2: 250 },
    '0,3,6': { x1: 50,  y1: 20, x2: 50,  y2: 280 },
    '1,4,7': { x1: 150, y1: 20, x2: 150, y2: 280 },
    '2,5,8': { x1: 250, y1: 20, x2: 250, y2: 280 },
    '0,4,8': { x1: 20,  y1: 20, x2: 280, y2: 280 },
    '2,4,6': { x1: 280, y1: 20, x2: 20,  y2: 280 },
  };

  /* ---- DOM references ---- */
  const cells           = document.querySelectorAll('.cell');
  const turnPlayerEl    = document.getElementById('turnPlayer');
  const scoreXEl        = document.getElementById('scoreXVal');
  const scoreOEl        = document.getElementById('scoreOVal');
  const scoreDrawEl     = document.getElementById('scoreDrawVal');
  const resultBanner    = document.getElementById('resultBanner');
  const resultText      = document.getElementById('resultText');
  const resultEmoji     = document.getElementById('resultEmoji');
  const winLineSvg      = document.getElementById('winLineSvg');
  const winLineEl       = document.getElementById('winLine');
  const pvpBtn          = document.getElementById('pvpBtn');
  const aiBtn           = document.getElementById('aiBtn');
  const restartBtn      = document.getElementById('restartBtn');
  const resetScoreBtn   = document.getElementById('resetScoreBtn');
  const scoreXCard      = document.getElementById('scoreX');
  const scoreOCard      = document.getElementById('scoreO');

  /* ---- Symbols per theme ---- */
  function getSymbol(player) {
    const isRE = TTT_Theme.isResident();
    if (player === 'X') return isRE ? '🧟' : '⚓';
    return isRE ? '🔫' : '🌊';
  }

  /* ---- Sound system (Web Audio API) ---- */
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function playTone(frequency, duration, type = 'sine', volume = 0.3, detune = 0) {
    try {
      const ctx  = getAudioContext();
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.value = frequency;
      osc.detune.value = detune;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch (e) { /* silent fail if audio context blocked */ }
  }

  function playClick() {
    if (TTT_Theme.isResident()) {
      // Horror thud
      playTone(80, 0.12, 'sawtooth', 0.25);
      setTimeout(() => playTone(60, 0.08, 'sawtooth', 0.15), 60);
    } else {
      // Pirate tap
      playTone(440, 0.08, 'triangle', 0.2);
      setTimeout(() => playTone(520, 0.06, 'triangle', 0.15), 50);
    }
  }

  function playWin() {
    if (TTT_Theme.isResident()) {
      // Sinister victory
      [200, 150, 100, 80].forEach((f, i) =>
        setTimeout(() => playTone(f, 0.3, 'sawtooth', 0.3), i * 120));
    } else {
      // Pirate fanfare
      [523, 659, 784, 1047].forEach((f, i) =>
        setTimeout(() => playTone(f, 0.25, 'triangle', 0.3), i * 100));
    }
  }

  function playLose() {
    if (TTT_Theme.isResident()) {
      [300, 200, 120, 80].forEach((f, i) =>
        setTimeout(() => playTone(f, 0.35, 'sawtooth', 0.28), i * 130));
    } else {
      [400, 350, 300, 220].forEach((f, i) =>
        setTimeout(() => playTone(f, 0.28, 'sine', 0.25), i * 110));
    }
  }

  function playDraw() {
    playTone(330, 0.2, 'square', 0.15);
    setTimeout(() => playTone(330, 0.2, 'square', 0.12), 240);
  }

  /* ---- Score management ---- */
  function loadScores() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_SCORE_KEY)) || { X: 0, O: 0, draw: 0 };
    } catch { return { X: 0, O: 0, draw: 0 }; }
  }

  function saveScores() {
    localStorage.setItem(STORAGE_SCORE_KEY, JSON.stringify(scores));
  }

  function renderScores() {
    scoreXEl.textContent   = scores.X;
    scoreOEl.textContent   = scores.O;
    scoreDrawEl.textContent = scores.draw;
  }

  function highlightActivePlayer() {
    scoreXCard.classList.toggle('active-player', currentPlayer === 'X' && !gameOver);
    scoreOCard.classList.toggle('active-player', currentPlayer === 'O' && !gameOver);
  }

  /* ---- Turn indicator ---- */
  function updateTurnDisplay() {
    const sym = getSymbol(currentPlayer);
    turnPlayerEl.textContent = `${currentPlayer} ${sym}`;
  }

  /* ---- Cell rendering ---- */
  function renderCell(index) {
    const cell = cells[index];
    const val  = board[index];
    cell.innerHTML = val
      ? `<span class="cell-inner">${getSymbol(val)}</span>`
      : '';
    cell.classList.toggle('taken', !!val);
    cell.classList.toggle('x-cell', val === 'X');
    cell.classList.toggle('o-cell', val === 'O');
  }

  /* ---- Check for winner ---- */
  function checkWinner() {
    for (const pattern of WIN_PATTERNS) {
      const [a, b, c] = pattern;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], pattern };
      }
    }
    if (board.every(v => v !== null)) return { winner: 'draw' };
    return null;
  }

  /* ---- Win line animation ---- */
  function showWinLine(pattern) {
    const key = pattern.join(',');
    const coords = WIN_LINE_COORDS[key];
    if (!coords || !winLineEl) return;

    winLineSvg.style.display = 'block';
    winLineEl.setAttribute('x1', coords.x1);
    winLineEl.setAttribute('y1', coords.y1);
    winLineEl.setAttribute('x2', coords.x2);
    winLineEl.setAttribute('y2', coords.y2);
    winLineEl.classList.remove('animate');
    void winLineEl.offsetWidth; // reflow
    winLineEl.classList.add('animate');
  }

  function hideWinLine() {
    if (winLineEl) winLineEl.classList.remove('animate');
    if (winLineSvg) winLineSvg.style.display = 'none';
  }

  /* ---- Show result banner ---- */
  function showResult(result) {
    const { winner, pattern } = result;
    let emoji = '', text = '';

    if (winner === 'draw') {
      emoji = '🤝';
      text  = "It's a Draw!";
      scores.draw++;
      playDraw();
    } else {
      const sym = getSymbol(winner);
      if (mode === 'ai' && winner === 'O') {
        emoji = TTT_Theme.isResident() ? '☣️' : '🌊';
        text  = 'AI Wins! You lost.';
        playLose();
      } else {
        emoji = TTT_Theme.isResident() ? '🩸' : '🏆';
        text  = `Player ${winner} ${sym} Wins!`;
        playWin();
      }
      scores[winner]++;

      // Highlight winning cells
      pattern.forEach(i => {
        cells[i].classList.add('winning');
      });
      showWinLine(pattern);
    }

    saveScores();
    renderScores();
    highlightActivePlayer();

    resultEmoji.textContent = emoji;
    resultText.textContent  = text;
    resultBanner.classList.add('visible');
    gameOver = true;

    // Remove active player highlights
    scoreXCard.classList.remove('active-player');
    scoreOCard.classList.remove('active-player');
  }

  /* ---- Handle a cell move ---- */
  function makeMove(index) {
    if (gameOver || board[index] || aiThinking) return;

    board[index] = currentPlayer;
    renderCell(index);

    // Pop animation
    const cell = cells[index];
    cell.classList.add('just-placed');
    cell.addEventListener('animationend', () => cell.classList.remove('just-placed'), { once: true });

    playClick();

    const result = checkWinner();
    if (result) {
      showResult(result);
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateTurnDisplay();
    highlightActivePlayer();

    // AI move
    if (mode === 'ai' && currentPlayer === 'O' && !gameOver) {
      triggerAIMove();
    }
  }

  /* ---- AI turn ---- */
  function triggerAIMove() {
    aiThinking = true;
    setTimeout(() => {
      const idx = TTT_AI.getBestMove(board);
      aiThinking = false;
      if (idx !== -1) makeMove(idx);
    }, 420); // slight delay so it feels like "thinking"
  }

  /* ---- Reset board ---- */
  function resetBoard() {
    board         = Array(9).fill(null);
    currentPlayer = 'X';
    gameOver      = false;
    aiThinking    = false;

    cells.forEach(cell => {
      cell.innerHTML = '';
      cell.className = 'cell';
    });

    resultBanner.classList.remove('visible');
    resultText.textContent  = '';
    resultEmoji.textContent = '';
    hideWinLine();
    updateTurnDisplay();
    highlightActivePlayer();
  }

  /* ---- Reset scores ---- */
  function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    saveScores();
    renderScores();
  }

  /* ---- Mode switching ---- */
  function setMode(newMode) {
    mode = newMode;
    pvpBtn.classList.toggle('active', newMode === 'pvp');
    aiBtn.classList.toggle('active', newMode === 'ai');
    resetBoard();
  }

  /* ---- Theme change: re-render all cells ---- */
  document.addEventListener('themechange', () => {
    board.forEach((val, i) => {
      if (val) renderCell(i);
    });
    updateTurnDisplay();
  });

  /* ---- Event listeners ---- */
  cells.forEach(cell => {
    cell.addEventListener('click', () => {
      const idx = parseInt(cell.dataset.index);
      if (mode === 'ai' && currentPlayer === 'O') return; // AI's turn
      makeMove(idx);
    });
  });

  pvpBtn.addEventListener('click', () => setMode('pvp'));
  aiBtn.addEventListener('click', () => setMode('ai'));

  restartBtn.addEventListener('click', () => {
    restartBtn.style.transform = 'scale(0.93)';
    setTimeout(() => restartBtn.style.transform = '', 150);
    resetBoard();
  });

  resetScoreBtn.addEventListener('click', () => {
    resetScoreBtn.style.transform = 'scale(0.93)';
    setTimeout(() => resetScoreBtn.style.transform = '', 150);
    resetScores();
    resetBoard();
  });

  /* ---- Initial render ---- */
  renderScores();
  updateTurnDisplay();
  highlightActivePlayer();
  hideWinLine();
})();
