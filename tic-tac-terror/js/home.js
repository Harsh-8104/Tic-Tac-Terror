/* =============================================
   home.js — Home page interactions
   ============================================= */

(function () {
  'use strict';

  // Spawn background particles (theme.js handles container, but
  // home page needs them started on DOMContentLoaded)
  function init() {
    const bp = document.getElementById('bgParticles');
    if (bp && bp.children.length === 0) {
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
        ].join(';');
        bp.appendChild(p);
      }
    }

    // Logo click triggers theme toggle
    const logo = document.getElementById('logoContainer');
    if (logo) {
      logo.addEventListener('click', () => {
        if (window.TTT_Theme) TTT_Theme.toggle();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
