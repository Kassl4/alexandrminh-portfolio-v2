/* Вторая версия — язык, тема и ролики карточек. Тексты — только из window.I18N (i18n.js). */
(function () {
  var root = document.documentElement;
  var CV = { ru: 'assets/cv/alexandr-minh-cv-ru.pdf', en: 'assets/cv/alexandr-minh-cv-en.pdf' };

  function store(key, value) {
    try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); }
    catch (e) { return null; }   // file:// в некоторых браузерах без localStorage
  }

  /* hero.lede в словаре — одна строка «роль + описание».
     Роль встаёт рядом с портретом, описание — под ним, во всю колонку:
     первый перенос (после «…в профессии.») остаётся, остальные ручные переносы
     основного сайта становятся пробелами — строки ломает ширина колонки. */
  function splitLede(html) {
    var box = document.createElement('div');
    box.innerHTML = html;
    var role = box.querySelector('.home-role');
    var roleHTML = role ? role.outerHTML : '';
    if (role) role.remove();
    // слово, разбитое переносом по дефису («бренд-<br>коммуникациях»), склеиваем и не даём рвать
    var bio = box.innerHTML.replace(/^\s*<br>/, '')
      .replace(/([^\s<>]+)-<br>([^\s<>]+)/g, '<span class="nowrap">$1-$2</span>');
    var first = bio.indexOf('<br>');
    if (first > -1) bio = bio.slice(0, first + 4) + bio.slice(first + 4).replace(/<br>/g, ' ');
    return { role: roleHTML, bio: bio };
  }

  function setLang(lang) {
    var dict = (window.I18N && window.I18N[lang]) || {};
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n')];
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n-aria')];
      if (v != null) el.setAttribute('aria-label', v.replace(/&nbsp;/g, ' '));
    });
    if (dict['hero.lede']) {
      var lede = splitLede(dict['hero.lede']);
      document.querySelector('[data-lede="role"]').innerHTML = lede.role;
      document.querySelector('[data-lede="bio"]').innerHTML = lede.bio;
    }
    if (dict['title.index']) document.title = dict['title.index'];
    root.lang = lang;
    document.getElementById('lang-code').textContent = lang.toUpperCase();
    document.getElementById('cv').href = CV[lang];
    store('v2-lang', lang);
  }

  document.getElementById('lang').addEventListener('click', function () {
    setLang(root.lang === 'en' ? 'ru' : 'en');
  });
  setLang(store('v2-lang') === 'en' ? 'en' : 'ru');

  document.getElementById('theme').addEventListener('click', function () {
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    store('v2-theme', t);
  });

  /* ролики играют, только пока карточка на экране; при «меньше движения» — постер */
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var videos = document.querySelectorAll('.card-media video');
  if (!still && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); }
        else e.target.pause();
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { io.observe(v); });
  }
})();
