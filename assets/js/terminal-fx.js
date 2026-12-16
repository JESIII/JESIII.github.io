/* assets/js/terminal-fx.js
   Terminal sound effects: soft mouse click on clicks. */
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

  function playAudio(audio) {
    try {
      var result = audio.play();
      if (result && typeof result.then === 'function') return result;
    } catch (e) {}
    return Promise.resolve();
  }

  function playClick() {
    var audio = new Audio(assetUrl('mouse-click.wav'));
    audio.preload = 'auto';
    audio.volume = CLICK_VOLUME;
    playAudio(audio).catch(function () {});
  }

  document.addEventListener('click', function (e) {
    if (typeof e.button === 'number' && e.button !== 0) return;
    playClick();
  }, true);
})();
