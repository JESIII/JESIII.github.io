/* assets/js/birthday-confetti.js
   Drops a short celebratory confetti shower on September 17 (John's birthday).
   The overlay is a fixed, pointer-events: none canvas so the site stays usable. */
(function () {
  'use strict';

  var today = new Date();
  if (today.getMonth() !== 8 || today.getDate() !== 17) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var PANE = 15; // seconds before the shower fades out
  var canvas = document.createElement('canvas');
  canvas.className = 'birthday-confetti';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;top:0;left:0;width:100%;height:100%;' +
    'pointer-events:none;z-index:10001;';
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  var accent = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
  var accentColor = accent ? 'rgb(' + accent + ')' : '#4dff7a';
  var accentSoft = accent ? 'rgba(' + accent + ', 0.72)' : '#8dffb0';
  var colors = [accentColor, accentSoft, '#dcf5e1', '#ffd166', '#ff79c6'];

  var W = 0;
  var H = 0;
  var dpr = 1;
  var particles = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeParticle(initial) {
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H * 1.15 - H * 0.15 : -20 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 35,
      vy: 85 + Math.random() * 120,
      size: 5 + Math.random() * 7,
      ratio: 0.35 + Math.random() * 0.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 6,
      sway: 18 + Math.random() * 42,
      swaySpeed: 0.8 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() < 0.18 ? 'circle' : 'rect'
    };
  }

  function seed() {
    var count = Math.min(95, Math.max(45, Math.floor(W / 16)));
    particles = [];
    for (var i = 0; i < count; i++) particles.push(makeParticle(true));
  }

  function draw(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    // Flutter like a small piece of paper turning in the air.
    var flutter = 0.45 + Math.abs(Math.cos(p.phase * 1.6)) * 0.55;
    ctx.scale(1, flutter);
    ctx.fillStyle = p.color;
    if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      var w = p.size;
      var h = p.size * p.ratio;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }
    ctx.restore();
  }

  var started = performance.now();
  var last = started;
  var fading = false;
  var fadeStart = 0;

  function frame(now) {
    var elapsed = now - started;

    if (!fading && elapsed > PANE * 1000) {
      fading = true;
      fadeStart = now;
      canvas.style.transition = 'opacity 1.2s ease';
      canvas.style.opacity = '0';
    }
    if (fading && now - fadeStart > 1400) {
      canvas.remove();
      return;
    }

    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.phase += p.swaySpeed * dt;
      p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;

      if (p.y > H + 30) {
        if (!fading) particles[i] = makeParticle(false);
        continue;
      }
      if (p.x < -40) p.x = W + 40;
      if (p.x > W + 40) p.x = -40;

      draw(p);
    }
    requestAnimationFrame(frame);
  }

  resize();
  seed();
  window.addEventListener('resize', function () {
    resize();
    seed();
  });
  requestAnimationFrame(frame);
})();
