/* =============================================
   ai.js — Medium Difficulty AI for Tic-Tac-Terror
   Strategy: Win > Block > Strategic > Random
   ============================================= */

(function () {
  'use strict';

  const WIN_PATTERNS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6],            // diagonals
  ];

  /**
   * Find the best move for the AI (plays as 'O').
   * @param {Array} board - 9-element array ('X', 'O', or null)
   * @returns {number} Index of the chosen cell
   */
  function getBestMove(board) {
    // 1. Try to WIN
    const winMove = findWinningMove(board, 'O');
    if (winMove !== -1) return winMove;

    // 2. BLOCK opponent from winning
    const blockMove = findWinningMove(board, 'X');
    if (blockMove !== -1) return blockMove;

    // 3. Strategic: prefer center → corners → edges
    if (board[4] === null) return 4; // center

    const corners = [0, 2, 6, 8].filter(i => board[i] === null);
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

    const edges = [1, 3, 5, 7].filter(i => board[i] === null);
    if (edges.length) return edges[Math.floor(Math.random() * edges.length)];

    // 4. Fallback: any empty cell
    const empty = board.reduce((acc, v, i) => (v === null ? [...acc, i] : acc), []);
    return empty[Math.floor(Math.random() * empty.length)] ?? -1;
  }

  /**
   * Returns the index of a cell that would complete 3-in-a-row for `player`,
   * or -1 if none exists.
   */
  function findWinningMove(board, player) {
    for (const [a, b, c] of WIN_PATTERNS) {
      const cells = [board[a], board[b], board[c]];
      const playerCount = cells.filter(v => v === player).length;
      const emptyCount = cells.filter(v => v === null).length;

      if (playerCount === 2 && emptyCount === 1) {
        // Return the empty cell index
        return [a, b, c].find(i => board[i] === null);
      }
    }
    return -1;
  }

  /* ---- Public API ---- */
  window.TTT_AI = { getBestMove, WIN_PATTERNS };
})();
