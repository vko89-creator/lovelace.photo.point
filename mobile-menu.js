/* Мобильное меню: на узких экранах пункты скрыты за кнопкой-цветком.
   Кнопка: цветок + три полоски + подпись «Меню». При открытии полоски
   превращаются в крестик, а подпись — в «Закрыть». */
(function () {
  'use strict';
  var header = document.getElementById('header-container');
  var btn = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');
  if (!header || !btn || !nav) return;
  var label = btn.querySelector('.nav-label');

  function setOpen(open) {
    header.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    label.textContent = open ? 'Закрыть' : 'Меню';
  }

  btn.addEventListener('click', function () {
    setOpen(!header.classList.contains('nav-open'));
  });
  // выбрали пункт — меню закрываем
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  // Esc и клик вне шапки
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
  document.addEventListener('click', function (e) {
    if (!header.contains(e.target)) setOpen(false);
  });
  // если окно расширили до десктопа — сбрасываем состояние
  window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) {
    if (e.matches) setOpen(false);
  });
})();
