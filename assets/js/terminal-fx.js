/* assets/js/terminal-fx.js
   Terminal sound effects:
   - soft mouse click on clicks
   - floppy-disk insertion when the page loads

   Browsers block autoplay until the first user interaction. If the load
   sound is blocked it is played on the first pointerdown/keydown instead
   (and the click sound is skipped for that gesture so they don't overlap). */
(function () {
  'use strict';

  var scriptEl = document.currentScript || document.querySelector('script[src*="terminal-fx.js"]');

  function assetUrl(file) {
    try {
      if (scriptEl && scriptEl.src) {
        return new URL('../audio/' + file, scriptEl.src).href;
      }
    } catch (e) {}
    return '/assets/audio/' + file;
  }

  var CLICK_VOLUME = 0.35;
  var FLOPPY_VOLUME = 0.5;

  var floppyPlayed = false;
  var floppyPending = false;
  var suppressClickSoundUntil = 0;

  function playAudio(audio) {
    try {
      var result = audio.play();
      if (result && typeof result.then === 'function') return result;
    } catch (e) {}
    return Promise.resolve();
  }

  function playFloppy() {
    if (floppyPlayed) return;
    floppyPlayed = true;

    var audio = new Audio(assetUrl('floppy-insert.wav'));
    audio.preload = 'auto';
    audio.volume = FLOPPY_VOLUME;

    playAudio(audio).catch(function () {
      // Autoplay was blocked — retry once on the first user gesture.
      floppyPlayed = false;
      if (floppyPending) return;
      floppyPending = true;

      function retry() {
        floppyPending = false;
        window.removeEventListener('pointerdown', retry, true);
        window.removeEventListener('keydown', retry, true);
        suppressClickSoundUntil = performance.now() + 250;
        playFloppy();
      }

      window.addEventListener('pointerdown', retry, true);
      window.addEventListener('keydown', retry, true);
    });
  }

  function playClick() {
    var audio = new Audio(assetUrl('mouse-click.wav'));
    audio.preload = 'auto';
    audio.volume = CLICK_VOLUME;
    playAudio(audio).catch(function () {});
  }

  document.addEventListener('click', function (e) {
    if (typeof e.button === 'number' && e.button !== 0) return;
    if (performance.now() < suppressClickSoundUntil) return;
    playClick();
  }, true);

  // Defensive cleanup: remove any legacy flicker element left by cached HTML.
  document.querySelectorAll('.crt-flicker').forEach(function (el) { el.remove(); });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', playFloppy, { once: true });
  } else {
    playFloppy();
  }
})();
