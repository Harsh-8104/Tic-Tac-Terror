/* =============================================
   theme.js — Theme management for Tic-Tac-Terror
   Handles: toggle, localStorage persistence, logo spin
   ============================================= */

(function () {
  'use strict';

  const STORAGE_KEY = 'ttt-theme';
  const THEMES = { OP: 'onepiece', RE: 'resident' };

  /* ---- State ---- */
  let currentTheme = localStorage.getItem(STORAGE_KEY) || THEMES.OP;

  /* ---- Apply theme to <html> ---- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    currentTheme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
  }

  /* ---- Toggle with logo spin ---- */
  function toggleTheme() {
    const next = currentTheme === THEMES.OP ? THEMES.RE : THEMES.OP;

    // Spin the logo if it exists on the page
    const logo = document.getElementById('logoContainer') || document.getElementById('mainLogo');
    if (logo) {
      logo.classList.remove('spinning');
      // Force reflow to restart animation
      void logo.offsetWidth;
      logo.classList.add('spinning');
      logo.addEventListener('animationend', () => logo.classList.remove('spinning'), { once: true });
    }

    applyTheme(next);

    // Dispatch custom event so other scripts can react
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
  }

  /* ---- Wire up toggle button ---- */
  function init() {
    applyTheme(currentTheme); // Apply saved theme immediately

    const btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', toggleTheme);

    // Spawn floating particles
    spawnParticles();
  }

  /* ---- Background Particles ---- */
  function spawnParticles() {
    const container = document.getElementById('bgParticles');
    if (!container) return;
    container.innerHTML = '';

    for (let i = 0; i < 40; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = [
        `left: ${Math.random() * 100}%`,
        `top: ${100 + Math.random() * 20}%`,
        `animation-delay: ${Math.random() * 10}s`,
        `animation-duration: ${7 + Math.random() * 8}s`,
        `width: ${2 + Math.random() * 5}px`,
        `height: ${2 + Math.random() * 5}px`,
        `opacity: 0`,
      ].join(';');
      container.appendChild(p);
    }
  }

  /* ---- Public API ---- */
  window.TTT_Theme = {
    toggle: toggleTheme,
    getCurrent: () => currentTheme,
    isResident: () => currentTheme === THEMES.RE,
    isOnePiece: () => currentTheme === THEMES.OP,
  };

  /* ---- Boot ---- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
