/* assets/js/holiday-effects.js
   Seasonal, date-triggered effects:
   - Dec 25:  Christmas lights along the top + ASCII nativity scene
   - Oct 31:  Small translucent white/green ghosts flying around
   - Feb 14:  Small red hearts floating around and beating
   - 4th Thu Nov: Small turkey zooming across the bottom of the window
   - Easter Sunday: Clickable egg that cracks open into "He is risen!" */
(function () {
  'use strict';

  var now = new Date();
  var month = now.getMonth();
  var day = now.getDate();
  var year = now.getFullYear();
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function easterSunday(y) {
    // Anonymous Gregorian (Meeus/Jones/Butcher) computus.
    var a = y % 19;
    var b = Math.floor(y / 100);
    var c = y % 100;
    var d = Math.floor(b / 4);
    var e = b % 4;
    var f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4);
    var k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var n = h + l - 7 * m + 114;
    return { month: Math.floor(n / 31) - 1, day: (n % 31) + 1 };
  }

  function thanksgivingDay(y) {
    var firstWeekday = new Date(y, 10, 1).getDay();
    var firstThursday = 1 + ((4 - firstWeekday + 7) % 7);
    return firstThursday + 21;
  }

  var holiday = null;
  if (month === 11 && day === 25) holiday = 'christmas';
  else if (month === 9 && day === 31) holiday = 'halloween';
  else if (month === 1 && day === 14) holiday = 'valentines';
  else if (month === 10 && day === thanksgivingDay(year)) holiday = 'thanksgiving';
  else {
    var easter = easterSunday(year);
    if (month === easter.month && day === easter.day) holiday = 'easter';
  }
  if (!holiday) return;

  function injectStyle(css) {
    var style = document.createElement('style');
    style.setAttribute('data-holiday-fx', holiday);
    style.textContent = css;
    document.head.appendChild(style);
  }

  function createCanvas(className) {
    var canvas = document.createElement('canvas');
    canvas.className = className;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;top:0;left:0;width:100%;height:100%;' +
      'pointer-events:none;z-index:10001;';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return null;
    }
    var state = { canvas: canvas, ctx: ctx, W: 0, H: 0 };
    state.resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.W = window.innerWidth;
      state.H = window.innerHeight;
      canvas.width = Math.round(state.W * dpr);
      canvas.height = Math.round(state.H * dpr);
      canvas.style.width = state.W + 'px';
      canvas.style.height = state.H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    state.resize();
    window.addEventListener('resize', state.resize);
    return state;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  /* ===================== Christmas ===================== */
  function initChristmas() {
    injectStyle(
      '.holiday-xmas-lights{position:fixed;top:34px;left:0;right:0;height:38px;display:flex;' +
      'justify-content:space-around;align-items:flex-start;pointer-events:none;z-index:10002}' +
      '.holiday-xmas-lights::before{content:"";position:absolute;left:0;right:0;top:8px;height:2px;background:#3a4a3f}' +
      '.holiday-xmas-bulb{position:relative;width:12px;height:19px;margin-top:9px;background:var(--bulb-color);' +
      'border-radius:0 0 6px 6px;box-shadow:0 0 7px var(--bulb-color);' +
      'animation:holiday-twinkle 2.8s ease-in-out infinite;animation-delay:var(--bulb-delay);transform-origin:top center}' +
      '.holiday-xmas-bulb::before{content:"";position:absolute;left:2.5px;top:-4px;width:7px;height:5px;' +
      'background:#5b675f;border-radius:1px 1px 0 0}' +
      '@keyframes holiday-twinkle{0%,100%{opacity:.72;filter:brightness(.9)}50%{opacity:1;filter:brightness(1.35)}}' +
      '.holiday-nativity{position:fixed;right:16px;bottom:14px;z-index:9990;margin:0;padding:10px 12px;' +
      'pointer-events:none;color:rgb(var(--accent-rgb));background:rgba(var(--bg-rgb),.82);' +
      'border:1px solid rgba(var(--accent-rgb),.35);font-family:"JetBrains Mono","Courier New",monospace;' +
      'font-weight:300;font-size:9px;line-height:1.08;white-space:pre;overflow:hidden;user-select:none}' +
      '@media(max-width:700px){.holiday-nativity{display:none}' +
      '.holiday-xmas-lights{height:30px}.holiday-xmas-lights::before{top:5px}' +
      '.holiday-xmas-bulb{width:9px;height:14px;margin-top:6px;border-radius:0 0 5px 5px}' +
      '.holiday-xmas-bulb::before{left:2px;top:-3px;width:5px;height:4px}}' +
      '@media(prefers-reduced-motion:reduce){.holiday-xmas-bulb{animation:none}}'
    );

    var art =
      '                 .:*:.\n' +
      '               .*  |  *.\n' +
      '                  /|\\\n' +
      '                 /_|_\\\n' +
      '        .-------\'---\'-------.\n' +
      '       /  .-.           .-.  \\\n' +
      '      /  ( o )         ( o )  \\\n' +
      '     |    \'-\'           \'-\'    |\n' +
      '     |    /|\\           /|\\    |\n' +
      '     |   / | \\         / | \\   |\n' +
      '  ___|__/_ | _\\_______/_ | _\\__|___\n' +
      ' |   Mary   Joseph     Baby Jesus  |\n' +
      ' |              .---.              |\n' +
      ' |             ( o o )             |\n' +
      ' |              \'---\'              |\n' +
      ' |_________________________________|';

    var lights = document.createElement('div');
    lights.className = 'holiday-xmas-lights';
    lights.setAttribute('aria-hidden', 'true');
    var palette = ['#ff5a5a', '#ffd166', '#4dff7a', '#6bd2ff', '#f5f0d8', '#ff8ad1'];
    var bulbCount = Math.max(12, Math.ceil(window.innerWidth / 42));
    for (var i = 0; i < bulbCount; i++) {
      var bulb = document.createElement('span');
      bulb.className = 'holiday-xmas-bulb';
      bulb.style.setProperty('--bulb-color', palette[i % palette.length]);
      bulb.style.setProperty('--bulb-delay', (-Math.random() * 2.8).toFixed(2) + 's');
      lights.appendChild(bulb);
    }
    document.body.appendChild(lights);

    var scene = document.createElement('pre');
    scene.className = 'holiday-nativity';
    scene.setAttribute('aria-label', 'ASCII nativity scene');
    scene.textContent = art;
    document.body.appendChild(scene);
  }

  /* ===================== Halloween ===================== */
  function initHalloween() {
    if (reduceMotion) return;
    var st = createCanvas('holiday-ghosts');
    if (!st) return;
    var ghosts = [];
    var count = Math.min(10, Math.max(6, Math.floor(st.W / 145)));

    function makeGhost() {
      var dir = Math.random() < 0.5 ? -1 : 1;
      return {
        x: rand(0, st.W),
        y: rand(0, st.H),
        vx: dir * rand(22, 48),
        vy: rand(-12, 12),
        size: rand(18, 30),
        alpha: rand(0.3, 0.55),
        color: Math.random() < 0.45 ? '#4dff7a' : '#ffffff',
        phase: rand(0, Math.PI * 2),
        speed: rand(1.2, 2.2),
        sway: rand(8, 18),
        flip: Math.random() < 0.5 ? 1 : -1
      };
    }
    for (var i = 0; i < count; i++) ghosts.push(makeGhost());

    function drawGhost(g) {
      var ctx = st.ctx;
      var w = g.size * 0.75;
      var h = g.size;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(Math.sin(g.phase) * 0.12);
      ctx.scale(g.flip, 1);
      ctx.globalAlpha = g.alpha * (0.82 + 0.18 * Math.sin(g.phase * 1.7));
      ctx.fillStyle = g.color;

      ctx.beginPath();
      ctx.moveTo(-w / 2, h * 0.45);
      ctx.lineTo(-w / 2, -h * 0.05);
      ctx.arc(0, -h * 0.05, w / 2, Math.PI, 0, false);
      ctx.lineTo(w / 2, h * 0.45);
      ctx.quadraticCurveTo(w * 0.42, h * 0.62, w * 0.25, h * 0.42);
      ctx.quadraticCurveTo(w * 0.12, h * 0.28, 0, h * 0.45);
      ctx.quadraticCurveTo(-w * 0.12, h * 0.62, -w * 0.25, h * 0.42);
      ctx.quadraticCurveTo(-w * 0.42, h * 0.28, -w / 2, h * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = g.alpha * 0.75;
      ctx.fillStyle = '#06100a';
      ctx.beginPath();
      ctx.ellipse(-w * 0.17, -h * 0.08, w * 0.07, h * 0.1, 0, 0, Math.PI * 2);
      ctx.ellipse(w * 0.17, -h * 0.08, w * 0.07, h * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, h * 0.1, w * 0.08, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    var last = performance.now();
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      st.ctx.clearRect(0, 0, st.W, st.H);
      for (var i = 0; i < ghosts.length; i++) {
        var g = ghosts[i];
        g.phase += g.speed * dt;
        g.x += g.vx * dt;
        g.y += (g.vy + Math.sin(g.phase) * g.sway) * dt;
        if (g.x < -50) g.x = st.W + 50;
        if (g.x > st.W + 50) g.x = -50;
        if (g.y < -50) g.y = st.H + 50;
        if (g.y > st.H + 50) g.y = -50;
        drawGhost(g);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ===================== Valentine's Day ===================== */
  function initValentines() {
    if (reduceMotion) return;
    var st = createCanvas('holiday-hearts');
    if (!st) return;
    var hearts = [];
    var palette = ['#ff3b5c', '#ff4d6d', '#e63950', '#ff5c77'];
    var count = Math.min(16, Math.max(9, Math.floor(st.W / 110)));

    function makeHeart(initial) {
      return {
        x: rand(0, st.W),
        y: initial ? rand(0, st.H) : st.H + rand(20, 70),
        size: rand(8, 17),
        vy: rand(14, 34),
        vx: rand(-10, 10),
        sway: rand(12, 28),
        swaySpeed: rand(0.7, 1.4),
        phase: rand(0, Math.PI * 2),
        beatPhase: rand(0, Math.PI * 2),
        beatSpeed: rand(4.6, 6.0),
        alpha: rand(0.65, 0.95),
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    }
    for (var i = 0; i < count; i++) hearts.push(makeHeart(true));

    function drawHeart(ctx, s) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.38);
      ctx.bezierCurveTo(-s * 0.95, -s * 0.22, -s * 0.55, -s * 0.95, 0, -s * 0.38);
      ctx.bezierCurveTo(s * 0.55, -s * 0.95, s * 0.95, -s * 0.22, 0, s * 0.38);
      ctx.closePath();
      ctx.fill();
    }

    var last = performance.now();
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      st.ctx.clearRect(0, 0, st.W, st.H);
      for (var i = 0; i < hearts.length; i++) {
        var h = hearts[i];
        h.phase += h.swaySpeed * dt;
        h.beatPhase += h.beatSpeed * dt;
        h.y -= h.vy * dt;
        h.x += (h.vx + Math.sin(h.phase) * h.sway) * dt;
        if (h.y < -45) {
          hearts[i] = makeHeart(false);
          hearts[i].x = rand(0, st.W);
          h = hearts[i];
        }
        if (h.x < -40) h.x = st.W + 40;
        if (h.x > st.W + 40) h.x = -40;

        var beat1 = Math.pow(Math.max(0, Math.sin(h.beatPhase)), 8);
        var beat2 = Math.pow(Math.max(0, Math.sin(h.beatPhase - 0.65)), 8) * 0.6;
        var scale = 1 + 0.16 * (beat1 + beat2);

        st.ctx.save();
        st.ctx.translate(h.x, h.y);
        st.ctx.rotate(Math.sin(h.phase) * 0.13);
        st.ctx.scale(scale, scale);
        st.ctx.globalAlpha = h.alpha;
        st.ctx.fillStyle = h.color;
        drawHeart(st.ctx, h.size);
        st.ctx.restore();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ===================== Thanksgiving ===================== */
  function initThanksgiving() {
    if (reduceMotion) return;
    var st = createCanvas('holiday-turkey');
    if (!st) return;
    var speed = 720;
    var turkey = { active: false, x: -80, baseY: 0, startedAt: 0 };
    var nextRun = performance.now() + 700;
    var featherColors = ['#e05a47', '#f0a23c', '#e8c94a', '#7fae4b', '#c66a3a'];

    function drawTurkey(x, y, t) {
      var ctx = st.ctx;
      var bob = Math.sin(t * 17) * 2.4;
      ctx.save();
      ctx.translate(x, y + bob);
      ctx.rotate(-0.06);

      // Tail fan
      for (var i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(-6, -8);
        ctx.rotate(2.35 + i * 0.3);
        ctx.fillStyle = featherColors[i];
        ctx.strokeStyle = 'rgba(0,0,0,.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(15, 0, 17, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Legs
      var legSwing = Math.sin(t * 24) * 4;
      ctx.strokeStyle = '#d58b2f';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 11);
      ctx.lineTo(-4 + legSwing, 23);
      ctx.lineTo(-8 + legSwing, 25);
      ctx.moveTo(6, 11);
      ctx.lineTo(6 - legSwing, 23);
      ctx.lineTo(10 - legSwing, 25);
      ctx.stroke();

      // Neck + head
      ctx.fillStyle = '#9a5a2e';
      ctx.beginPath();
      ctx.ellipse(12, -5, 7, 10, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(17, -11, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4b2914';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Wattle
      ctx.fillStyle = '#e04b4b';
      ctx.beginPath();
      ctx.ellipse(19, -3.5, 2.3, 4.2, 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Beak
      ctx.fillStyle = '#f0a23c';
      ctx.beginPath();
      ctx.moveTo(22, -13);
      ctx.lineTo(29, -10.5);
      ctx.lineTo(22, -8.5);
      ctx.closePath();
      ctx.fill();

      // Eye
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(18.5, -12.5, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Body + wing
      ctx.fillStyle = '#9a5a2e';
      ctx.strokeStyle = '#4b2914';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b57a45';
      ctx.beginPath();
      ctx.ellipse(-3, 2, 10, 7, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    var last = performance.now();
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      st.ctx.clearRect(0, 0, st.W, st.H);

      if (!turkey.active && now >= nextRun) {
        turkey.active = true;
        turkey.x = -80;
        turkey.baseY = st.H - 46;
        turkey.startedAt = now;
      }
      if (turkey.active) {
        turkey.x += speed * dt;
        drawTurkey(turkey.x, turkey.baseY, (now - turkey.startedAt) / 1000);
        if (turkey.x > st.W + 90) {
          turkey.active = false;
          nextRun = now + 6500;
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ===================== Easter ===================== */
  function initEaster() {
    injectStyle(
      '.holiday-easter-wrap{position:fixed;right:24px;bottom:22px;z-index:10002;pointer-events:none}' +
      '.holiday-easter-egg{pointer-events:auto;position:relative;width:54px;height:72px;padding:0;margin:0;' +
      'border:0;background:none;cursor:pointer;transition:transform .18s ease,outline-color .15s ease}' +
      '.holiday-easter-egg:hover{transform:translateY(-3px) rotate(-3deg)}' +
      '.holiday-easter-egg:active{transform:translateY(0) scale(.97)}' +
      '.holiday-easter-egg:focus-visible{outline:2px solid rgb(var(--accent-rgb));outline-offset:4px}' +
      '.holiday-easter-egg svg{display:block;width:54px;height:72px;overflow:visible}' +
      '.holiday-easter-egg .egg-half{transition:transform .7s cubic-bezier(.2,.7,.3,1),opacity .7s ease}' +
      '.holiday-easter-egg .egg-crack{opacity:0;transition:opacity .15s ease}' +
      '.holiday-easter-egg:hover .egg-crack,.holiday-easter-egg:focus-visible .egg-crack{opacity:.6}' +
      '.holiday-easter-wrap.cracked .egg-top{transform:translate(-12px,-17px) rotate(-20deg);opacity:0}' +
      '.holiday-easter-wrap.cracked .egg-bottom{transform:translate(10px,15px) rotate(15deg);opacity:0}' +
      '.holiday-easter-wrap.cracked .egg-crack{opacity:0}' +
      '.holiday-easter-egg:disabled{cursor:default}' +
      '.holiday-easter-text{position:absolute;right:0;bottom:18px;white-space:nowrap;' +
      'font-family:"JetBrains Mono","Courier New",monospace;font-weight:500;font-size:1.05rem;' +
      'letter-spacing:.02em;color:rgb(var(--accent-rgb));opacity:0;transform:translateY(6px) scale(.96);' +
      'transition:opacity .45s ease .18s,transform .45s ease .18s;pointer-events:none}' +
      '.holiday-easter-wrap.cracked .holiday-easter-text{opacity:1;transform:translateY(0) scale(1)}' +
      '.holiday-easter-wrap.gone{opacity:0;transition:opacity .9s ease}' +
      '@media(prefers-reduced-motion:reduce){.holiday-easter-egg,.holiday-easter-text,' +
      '.holiday-easter-egg .egg-half,.holiday-easter-wrap.gone{transition-duration:.01s}}'
    );

    var eggPath =
      '<path d="M30 4C46 4 55 25 55 47C55 65 44 75 30 75C16 75 5 65 5 47C5 25 14 4 30 4Z" ' +
      'fill="#f4efdc" stroke="#bdb593" stroke-width="2"/>';
    var specklesTop =
      '<circle cx="21" cy="26" r="2.1" fill="#d9d0ad"/>' +
      '<circle cx="38" cy="21" r="1.5" fill="#d9d0ad"/>' +
      '<circle cx="42" cy="31" r="1.8" fill="#d9d0ad"/>' +
      '<circle cx="17" cy="36" r="1.3" fill="#d9d0ad"/>';
    var specklesBottom =
      '<circle cx="20" cy="56" r="1.8" fill="#d9d0ad"/>' +
      '<circle cx="36" cy="52" r="2" fill="#d9d0ad"/>' +
      '<circle cx="43" cy="61" r="1.4" fill="#d9d0ad"/>' +
      '<circle cx="27" cy="66" r="1.5" fill="#d9d0ad"/>';

    var wrap = document.createElement('div');
    wrap.className = 'holiday-easter-wrap';
    wrap.innerHTML =
      '<div class="holiday-easter-text" role="status" aria-live="polite">He is risen!</div>' +
      '<button class="holiday-easter-egg" type="button" aria-label="Crack the Easter egg" title="Crack the egg">' +
        '<svg viewBox="0 0 60 80" width="54" height="72" aria-hidden="true">' +
          '<defs>' +
            '<clipPath id="holiday-egg-top"><path d="M0 0H60V38L50 33L40 43L30 33L20 43L10 33L0 38Z"/></clipPath>' +
            '<clipPath id="holiday-egg-bottom"><path d="M0 38L10 33L20 43L30 33L40 43L50 33L60 38V80H0Z"/></clipPath>' +
          '</defs>' +
          '<g class="egg-half egg-top" clip-path="url(#holiday-egg-top)">' + eggPath + specklesTop + '</g>' +
          '<g class="egg-half egg-bottom" clip-path="url(#holiday-egg-bottom)">' + eggPath + specklesBottom + '</g>' +
          '<path class="egg-crack" d="M4 39L10 33L20 43L30 33L40 43L50 33L56 39" fill="none" stroke="#bdb593" stroke-width="1.5"/>' +
        '</svg>' +
      '</button>';
    document.body.appendChild(wrap);

    var button = wrap.querySelector('.holiday-easter-egg');
    button.addEventListener('click', function (event) {
      // Only a real user click should crack the egg — never auto-trigger.
      if (!event.isTrusted) return;
      if (wrap.classList.contains('cracked')) return;
      wrap.classList.add('cracked');
      button.disabled = true;
      setTimeout(function () { wrap.classList.add('gone'); }, 2400);
      setTimeout(function () { wrap.remove(); }, 3500);
    });
  }

  if (holiday === 'christmas') initChristmas();
  else if (holiday === 'halloween') initHalloween();
  else if (holiday === 'valentines') initValentines();
  else if (holiday === 'thanksgiving') initThanksgiving();
  else if (holiday === 'easter') initEaster();
})();
