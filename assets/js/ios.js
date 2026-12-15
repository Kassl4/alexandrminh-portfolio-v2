/* ==================================================================
   portfolio-2 · iOS-система: язык, тема, ролики, панель, разделы кейса.
   Тексты — из window.I18N (i18n.js). Модель, сравнение и ролики
   с прозрачностью перенесены копией из ../portfolio/assets/js/main.js.
   ================================================================== */
(function () {
  var root = document.documentElement;
  var CV = { ru: 'assets/cv/alexandr-minh-cv-ru.pdf', en: 'assets/cv/alexandr-minh-cv-en.pdf' };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function dict(lang) { var all = window.I18N || {}; return all[lang] || {}; }

  /* --- набор ---
     Ручные <br> в словаре расставлены под колонки основного сайта.
     Здесь текст течёт сам: одиночный перенос — пробел, перенос после
     дефиса склеивает слово, пара <br><br> остаётся абзацем, строка
     после жирного подзаголовка — тоже. */
  var BR = /<br\s*\/?>/gi;
  function flow(html) {
    return String(html)
      .replace(/-\s*<br\s*\/?>\s*/gi, '-')
      .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\u0000')
      .replace(/(<\/b>|<\/strong>)\s*<br\s*\/?>/gi, '$1\u0001')
      .replace(/\s*<br\s*\/?>\s*/gi, ' ')
      .replace(/\u0000/g, '<br><br>')
      .replace(/\u0001/g, '<br>');
  }
  // теги «МЕДИА/GUIDE LINE/<br>ВИЗУАЛЬНАЯ СИСТЕМА» → «МЕДИА · GUIDE LINE · ВИЗУАЛЬНАЯ СИСТЕМА»
  function tags(html) {
    return String(html).replace(/\/\s*<br\s*\/?>/gi, '/').replace(BR, ' ')
      .split('/').map(function (s) { return s.trim(); }).filter(Boolean).join(' · ');
  }
  var FMT = { flow: flow, tags: tags, line: function (h) { return String(h).replace(BR, ' '); } };
  var FLOW_SEL = '.case-body, .case-label, .map-a, .map-b, .b-note > .case-cap, .art-title, .card-title, .end-name, .navbar-title, .row-title, .row-sub, .art-role span, .model-hint, .profile-geo span';
  function format(el) {
    var kind = el.getAttribute('data-fmt') || 'flow';
    if (FMT[kind]) el.innerHTML = FMT[kind](el.innerHTML);
  }

  /* --- типограф (по просьбе автора, 14.12.2026): предлоги, союзы, частицы, тире и числа
     не отрываются от соседнего слова, а последнее слово абзаца не остаётся на строке одно.
     Тексты в i18n.js не меняются: неразрывные пробелы ставятся в DOM после подстановки языка. */
  var NB = ' ';
  var SHORT_RU = 'в|во|и|с|со|к|ко|о|об|обо|у|а|я|на|по|за|от|до|не|ни|из|изо|для|без|под|над|при|про|что|как|но|или|то|он|мы|их|это|все|всё|так|уже|ещё|еще';
  var SHORT_EN = 'a|an|the|i|of|to|in|on|at|by|or|and|for';
  var RE_SHORT = new RegExp('(^|[\\s\\u00A0(«„"\'])(' + SHORT_RU + '|' + SHORT_EN + ')[ \\t\\n\\r]+(?=\\S)', 'gi');
  var RE_PART = /[ \t\n\r]+(же|ли|ль|бы|б|ж)(?=[\s .,!?:;…»)]|$)/gi;
  var RE_DASH = /[ \t\n\r]+([—–])(?=[\s ])/g;
  var RE_THOUS = /(\d)[ \t\n\r]+(?=\d{3}(?!\d))/g;
  var RE_NUM = /(\d)[ \t\n\r]+(?=[^\s \d—–-])/g;
  var TYPO_SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|SVG|USE)$/;
  var TYPO_TAIL = '.case-body, .b-note > .case-cap, .case-label, .art-title, .card-title, .card-sub, .row-title, .row-sub, .end-name, .end-lede, .outro-title, .outro-sub, .win-txt, [data-lede="bio"], main p, main li, main figcaption';
  function typoText(t) {
    var v = t.nodeValue, o = v;
    // два прохода: в «и в доме» левый пробел второго предлога съеден первым совпадением
    v = v.replace(RE_SHORT, '$1$2' + NB).replace(RE_SHORT, '$1$2' + NB)
      .replace(RE_PART, NB + '$1').replace(RE_DASH, NB + '$1')
      .replace(RE_THOUS, '$1' + NB).replace(RE_NUM, '$1' + NB);
    if (v !== o) t.nodeValue = v;
  }
  function typoTail(block) {
    if (block.querySelector(TYPO_TAIL)) return;   // только «листовые» блоки — иначе хвост склеится дважды
    if (block.clientWidth < 240) return;          // в узких плитках склеенная пара не помещается в строку
    // абзац делят <br> и блоки .fmt — у каждого куска свой хвост
    var ends = [], last = null, n;
    var w = document.createTreeWalker(block, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while ((n = w.nextNode())) {
      if (n.nodeType === 1) {
        if ((n.tagName === 'BR' || n.classList.contains('fmt')) && last) { ends.push(last); last = null; }
        continue;
      }
      if (/[^ \t\n\r]/.test(n.nodeValue)) last = n;
    }
    if (last) ends.push(last);
    // склеенная пара не должна занимать больше ~80% строки — иначе в крупном или узком наборе она вылезет
    var room = block.clientWidth * 0.8 / (parseFloat(getComputedStyle(block).fontSize) * 0.55);
    ends.forEach(function (t) {
      var m = /([^ \t\n\r]*)([ \t\n\r]+)([^ \t\n\r]+)[ \t\n\r]*$/.exec(t.nodeValue);
      if (!m) return;
      var glue = m[1].length + 1 + m[3].length <= room;
      var tail = glue ? m[1] + NB + m[3] : m[3];
      var head = t.nodeValue.slice(0, m.index) + (glue ? '' : m[1] + m[2]);
      if (tail.indexOf('-') < 0) { t.nodeValue = head + tail; return; }
      // по дефису браузер переносит и внутри неразрывной пары («Telegram-|канале») — хвост держит nowrap
      var span = document.createElement('span');
      span.className = 'nowrap';
      span.textContent = tail;
      t.nodeValue = head;
      t.parentNode.insertBefore(span, t.nextSibling);
    });
  }
  function typograph() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (t) {
        for (var e = t.parentNode; e && e !== document.body; e = e.parentNode) {
          if (TYPO_SKIP.test(e.nodeName.toUpperCase())) return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var list = [], t;
    while ((t = w.nextNode())) list.push(t);
    list.forEach(typoText);
    $$(TYPO_TAIL).forEach(typoTail);
  }

  /* --- hero.lede на главной: роль встаёт под имя, описание — в карточку --- */
  function splitLede(html) {
    var box = document.createElement('div');
    box.innerHTML = html;
    var role = box.querySelector('.home-role');
    var roleHtml = role ? flow(role.innerHTML).replace(/\.\s*$/, '') : '';
    if (role) role.parentNode.removeChild(role);
    var bio = flow(box.innerHTML.replace(/^\s*<br\s*\/?>/i, ''));
    return { role: roleHtml, bio: bio };
  }

  /* --- язык --- */
  function lang() { return store('v2-lang') === 'en' ? 'en' : 'ru'; }
  function applyLang(l) {
    var d = dict(l);
    root.lang = l;
    $$('[data-i18n]').forEach(function (el) {
      var v = d[el.getAttribute('data-i18n')];
      if (v != null) el.innerHTML = v;
    });
    $$('[data-fmt]').forEach(format);
    $$(FLOW_SEL).forEach(function (el) { if (!el.hasAttribute('data-fmt')) el.innerHTML = flow(el.innerHTML); });
    $$('[data-i18n-aria]').forEach(function (el) {
      var v = d[el.getAttribute('data-i18n-aria')];
      if (v != null) el.setAttribute('aria-label', String(v).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' '));
    });
    if (d['hero.lede'] && $('[data-lede]')) {
      var p = splitLede(d['hero.lede']);
      $$('[data-lede="role"]').forEach(function (el) { el.innerHTML = p.role; });
      $$('[data-lede="bio"]').forEach(function (el) { el.innerHTML = p.bio; });
    }
    var tk = root.getAttribute('data-title-key');
    if (tk && d[tk]) document.title = String(d[tk]).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
    $$('[data-cv]').forEach(function (a) { a.href = CV[l]; });
    $$('[data-lang-code]').forEach(function (el) { el.textContent = l.toUpperCase(); });
    typograph();
    $$('.segmented[data-lang-seg]').forEach(function (s) {
      s.setAttribute('data-on', l === 'en' ? '1' : '0');
      $$('button', s).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === l ? 'true' : 'false'); });
    });
  }
  function setLang(l) { store('v2-lang', l); applyLang(l); }

  /* --- тема: по умолчанию — как в системе, выбор запоминается --- */
  function theme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function syncTheme() {
    var dark = theme() === 'dark';
    $$('.switch[data-theme-toggle]').forEach(function (s) { s.setAttribute('aria-checked', dark ? 'true' : 'false'); });
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', getComputedStyle(document.body).backgroundColor);
  }
  function setTheme(t) { root.setAttribute('data-theme', t); store('v2-theme', t); syncTheme(); }

  /* --- ролики: играют, только пока видны; при «меньше движения» стоит постер --- */
  function bindVideos() {
    var vids = $$('video').filter(function (v) { return !v.controls && !v.closest('[data-player]'); });
    vids.forEach(function (v) { v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; });
    if (reduced || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.12 });
    vids.forEach(function (v) { io.observe(v); });
  }

  /* --- панель: материал появляется, когда страница уехала; заголовок — когда ушёл большой --- */
  /* прогрессивный блюр у края экрана: пять слоёв, силу и полосы задаёт ios.css (.edge-blur) */
  function edgeBlur(side) {
    var d = document.createElement('div');
    d.className = 'edge-blur is-' + side;
    d.setAttribute('aria-hidden', 'true');
    for (var k = 0; k < 5; k++) d.appendChild(document.createElement('i'));
    return d;
  }

  function bindNavbar() {
    var bar = $('.navbar');
    if (!bar) return;
    bar.insertBefore(edgeBlur('top'), bar.firstChild);
    /* название — в body: у панели свой слой, и «Разница» смешивала бы надпись только с ним, а не со страницей */
    var title = $('.navbar-title', bar);
    if (title) document.body.appendChild(title);
    function onScroll() { bar.classList.toggle('is-scrolled', (window.scrollY || pageYOffset) > 6); }
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    var src = $('[data-title-src]');
    if (src && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var on = !e.isIntersecting && e.boundingClientRect.top < 80;
          bar.classList.toggle('show-title', on);
          if (title) title.classList.toggle('is-on', on);
        });
      }, { rootMargin: '-64px 0px 0px 0px' }).observe(src);
    }
  }

  /* --- разделы кейса: капсула текущего раздела закрашена --- */
  function bindChips() {
    var bar = $('.chips');
    if (!bar) return;
    var blur = edgeBlur('bottom');
    bar.parentNode.insertBefore(blur, bar);   /* пока полоса плывёт внизу экрана — под ней мягкий блюр */
    var chips = $$('a.chip', bar);
    var secs = chips.map(function (c) { return document.getElementById(c.getAttribute('href').slice(1)); });
    var cur = -1, ticking = false;
    function sync() {
      ticking = false;
      /* sticky-полоса остановилась перед «Следующим» (поднялась над своим местом у края) — блюр гасим */
      var parked = bar.getBoundingClientRect().bottom < innerHeight - (parseFloat(getComputedStyle(bar).bottom) || 0) - 2;
      blur.classList.toggle('is-off', parked);
      var line = 150, i = -1;
      secs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top < line) i = k; });
      if ((innerHeight + (window.scrollY || pageYOffset)) >= document.documentElement.scrollHeight - 4) {
        var last = secs.length - 1;
        if (secs[last] && secs[last].getBoundingClientRect().top < innerHeight) i = last;
      }
      if (i === cur) return;
      cur = i;
      chips.forEach(function (c, k) { c.classList.toggle('is-on', k === i); if (k === i) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
      if (i >= 0) {
        var c = chips[i], left = c.offsetLeft - 16;   /* полоса позиционирована — отсчёт от её края */
        bar.scrollTo({ left: Math.max(0, left), behavior: reduced ? 'auto' : 'smooth' });
      }
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
    sync();
  }

  /* --- ролики с прозрачностью (webm VP9 alpha) — копия main.js --- */
  function isWebKit() {
    var ua = navigator.userAgent || '';
    if (navigator.vendor === 'Apple Computer, Inc.') return true;
    return /AppleWebKit/.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua);
  }
  function bindAlphaVideos() {
    $$('video.alpha').forEach(function (v) {
      var alt = v.getAttribute('data-alpha');
      if (!alt || isWebKit() || !v.canPlayType('video/webm; codecs="vp9"')) return;
      v.src = alt;
      var c = document.createElement('canvas');
      c.className = 'alpha-canvas';
      c.setAttribute('aria-hidden', 'true');
      v.parentNode.insertBefore(c, v.nextSibling);
      v.classList.add('is-mirrored');
      function draw() {
        if (v.videoWidth) {
          if (c.width !== v.videoWidth || c.height !== v.videoHeight) { c.width = v.videoWidth; c.height = v.videoHeight; }
          var ctx = c.getContext('2d');
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.drawImage(v, 0, 0, c.width, c.height);
        }
        if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(draw); else requestAnimationFrame(draw);
      }
      v.addEventListener('loadeddata', draw, { once: true });
      draw();
    });
  }

  /* --- модель, которую можно вращать — копия main.js (свой WebGL без библиотек) --- */
  function bindModels() {
    $$('[data-model]').forEach(function (box) {
      var cv = document.createElement('canvas');
      box.appendChild(cv);
      var gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
      if (!gl || !gl.getExtension('OES_element_index_uint')) { box.classList.add('is-failed'); return; }
      var VS = 'attribute vec3 p; attribute vec3 n; uniform mat4 m; uniform mat3 nm; uniform vec3 lo; uniform vec3 hi; uniform float a;'
        + 'varying vec3 vn; void main(){ vec3 q = lo + (p * 0.5 + 0.5) * (hi - lo); vn = nm * n;'
        + 'vec4 c = m * vec4(q, 1.0); gl_Position = vec4(c.x / a, c.y, -c.z * 0.5, 1.0); }';
      var FS = 'precision mediump float; varying vec3 vn; void main(){ vec3 N = normalize(vn);'
        + 'float k = max(dot(N, normalize(vec3(-0.5, 0.7, 0.6))), 0.0); float f = max(dot(N, normalize(vec3(0.6, 0.1, 0.4))), 0.0);'
        + 'float r = pow(1.0 - max(N.z, 0.0), 3.0); float l = 0.30 + 0.55 * k + 0.15 * f + 0.10 * r;'
        + 'gl_FragColor = vec4(vec3(0.74) * l, 1.0); }';
      function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
      var pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      var U = {}; ['m', 'nm', 'lo', 'hi', 'a'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
      var count = 0, lo, hi, yaw = 0.5, pitch = 0.08, dragging = false, idleAt = 0, inview = false, raf = 0, last = 0;
      function load() {
        if (box.__loading) return;
        box.__loading = true;
        var url = box.getAttribute('data-model'), gz = window.DecompressionStream ? url + '.gz' : url;
        fetch(gz).then(function (r) { return r.arrayBuffer(); }).then(function (raw) {
          var b = new Uint8Array(raw, 0, 2);
          if (b[0] !== 0x1f || b[1] !== 0x8b) return raw;
          return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        }).then(function (buf) {
          var h = new DataView(buf), n = h.getUint32(0, true), ni = h.getUint32(4, true);
          lo = [0, 1, 2].map(function (i) { return h.getFloat32(8 + i * 4, true); });
          hi = [0, 1, 2].map(function (i) { return h.getFloat32(20 + i * 4, true); });
          var o = 32, pb = n * 6; pb += pb % 4;
          var nb = n * 3; nb += (4 - nb % 4) % 4;
          function buffer(target, data) { var b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); }
          buffer(gl.ARRAY_BUFFER, new Int16Array(buf, o, n * 3));
          var ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 3, gl.SHORT, true, 0, 0);
          buffer(gl.ARRAY_BUFFER, new Int8Array(buf, o + pb, n * 3));
          var an = gl.getAttribLocation(pr, 'n'); gl.enableVertexAttribArray(an); gl.vertexAttribPointer(an, 3, gl.BYTE, true, 0, 0);
          buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(buf, o + pb + nb, ni));
          count = ni;
          box.classList.add('is-ready');
          kick();
        }).catch(function () { box.classList.add('is-failed'); });
      }
      function draw(now) {
        raf = 0;
        if (!inview || !count) return;
        var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
        if (!dragging && now > idleAt) yaw += dt * 0.35;
        var w = Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)), hh = Math.round(cv.clientHeight * Math.min(2, devicePixelRatio || 1));
        if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
        gl.viewport(0, 0, w, hh);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        var c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
        var s = 1.68 / Math.max(hi[1] - lo[1], hi[0] - lo[0], hi[2] - lo[2]);
        var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        var R = [cy, sy * sp, -sy * cp, 0, cp, sp, sy, -cy * sp, cy * cp];
        var m = new Float32Array([
          R[0] * s, R[1] * s, R[2] * s, 0,
          R[3] * s, R[4] * s, R[5] * s, 0,
          R[6] * s, R[7] * s, R[8] * s, 0,
          -(R[0] * c[0] + R[3] * c[1] + R[6] * c[2]) * s, -(R[1] * c[0] + R[4] * c[1] + R[7] * c[2]) * s, -(R[2] * c[0] + R[5] * c[1] + R[8] * c[2]) * s, 1]);
        gl.uniformMatrix4fv(U.m, false, m);
        gl.uniformMatrix3fv(U.nm, false, new Float32Array(R));
        gl.uniform3fv(U.lo, lo); gl.uniform3fv(U.hi, hi);
        gl.uniform1f(U.a, w / hh);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
        kick();
      }
      function kick() { if (!raf && inview) raf = requestAnimationFrame(draw); }
      var px = 0, py = 0;
      cv.addEventListener('pointerdown', function (e) {
        dragging = true; px = e.clientX; py = e.clientY; cv.setPointerCapture(e.pointerId); box.classList.add('is-drag');
      });
      cv.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var k = 5 / Math.max(200, box.getBoundingClientRect().width);
        yaw += (e.clientX - px) * k; pitch = Math.max(-0.6, Math.min(0.6, pitch + (e.clientY - py) * k));
        px = e.clientX; py = e.clientY;
      });
      function up() { dragging = false; idleAt = performance.now() + 2000; box.classList.remove('is-drag'); }
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) load(); });
      }, { rootMargin: '600px 0px' }).observe(box);
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { inview = e.isIntersecting; last = 0; kick(); });
      }).observe(box);
    });
  }

  /* --- сравнение «тогда / сейчас» — копия main.js --- */
  function bindCompare() {
    $$('[data-compare]').forEach(function (box) {
      var line = box.querySelector('.compare-line'), pos = 50, drag = false;
      function set(p) {
        pos = Math.max(0, Math.min(100, p));
        box.style.setProperty('--pos', pos + '%');
        if (line) line.setAttribute('aria-valuenow', Math.round(pos));
      }
      function fromEvent(e) { var r = box.getBoundingClientRect(); if (r.width) set((e.clientX - r.left) / r.width * 100); }
      box.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        drag = true;
        try { box.setPointerCapture(e.pointerId); } catch (err) {}
        fromEvent(e);
      });
      box.addEventListener('pointermove', function (e) { if (drag) fromEvent(e); });
      function stop() { drag = false; }
      box.addEventListener('pointerup', stop);
      box.addEventListener('pointercancel', stop);
      if (line) line.addEventListener('keydown', function (e) {
        var step = e.shiftKey ? 10 : 2;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(pos - step);
        else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(pos + step);
        else if (e.key === 'Home') set(0);
        else if (e.key === 'End') set(100);
        else return;
        e.preventDefault();
      });
      set(50);
    });
  }

  /* --- «Солянка»: нажатие открывает работу на весь экран; листать — стрелками или пальцем,
     закрыть — крестиком, Esc, нажатием мимо кадра или смахиванием вниз --- */
  function bindViewer() {
    var dlg = $('.viewer'), opens = $$('.pg-open');
    if (!dlg || !opens.length || !dlg.showModal) return;
    var stage = $('.viewer-stage', dlg), cap = $('.viewer-cap', dlg), cur = 0, sx = null, sy = 0;
    function show(i) {
      cur = (i + opens.length) % opens.length;
      var b = opens[cur], box = document.createElement('div'), m = b.firstElementChild.cloneNode(true);
      box.style.setProperty('--r', getComputedStyle(b).getPropertyValue('--r'));
      box.appendChild(m);
      stage.textContent = '';
      stage.appendChild(box);
      cap.textContent = document.getElementById(b.getAttribute('aria-labelledby')).textContent;
      if (m.tagName === 'VIDEO') {
        m.muted = true; m.preload = 'auto';
        if (reduced) m.controls = true;
        else { var p = m.play(); if (p && p.catch) p.catch(function () { m.controls = true; }); }
      }
    }
    opens.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); dlg.showModal(); root.style.overflow = 'hidden'; });
    });
    dlg.addEventListener('close', function () { stage.textContent = ''; root.style.overflow = ''; });
    dlg.addEventListener('click', function (e) {
      if (e.target.closest('.viewer-prev')) show(cur - 1);
      else if (e.target.closest('.viewer-next')) show(cur + 1);
      else if (e.target.closest('.viewer-close') || !e.target.closest('.viewer-stage > *')) dlg.close();
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
    });
    dlg.addEventListener('touchstart', function (e) {
      sx = e.touches.length === 1 ? e.touches[0].clientX : null;
      sy = e.touches[0].clientY;
    }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
      else if (dy > 90) dlg.close();
    }, { passive: true });
  }

  function init() {
    applyLang(lang());
    syncTheme();
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-theme-toggle], [data-lang-toggle], [data-set-lang]');
      if (!t) return;
      if (t.hasAttribute('data-theme-toggle')) setTheme(theme() === 'dark' ? 'light' : 'dark');
      else if (t.hasAttribute('data-lang-toggle')) setLang(lang() === 'en' ? 'ru' : 'en');
      else setLang(t.getAttribute('data-set-lang'));
    });
    bindAlphaVideos();
    bindVideos();
    bindNavbar();
    bindChips();
    bindModels();
    bindCompare();
    bindViewer();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
