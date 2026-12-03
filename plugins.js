/* ============================================================
   Готовые плагины (задание 1)
   1) Fancybox 3  — просмотр фотографий по разделам (галерея)
   2) jQuery Masked Input — маска телефона в формах
   3) Slick — слайдер отзывов
   ============================================================ */
$(function () {

  /* ---------- 1. Fancybox: галерея «Работы учеников» ---------- */
  var $tiles = $('.gallery-item[data-prefix]');

  // Подбор имени и расширения файлов раздела.
  // Пробуем основное имя (data-prefix), запасные имена (data-alt, через запятую)
  // и расширения jpg/jpeg/png/webp. Найденное сохраняем в data-prefix и data-ext.
  var EXTS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'PNG'];
  $tiles.each(function () {
    var $t = $(this);
    var names = [$t.attr('data-prefix')];
    ($t.attr('data-alt') || '').split(',').forEach(function (n) {
      n = $.trim(n);
      if (n) names.push(n);
    });
    var cands = [];
    names.forEach(function (n) {
      EXTS.forEach(function (e) { cands.push({ name: n, ext: e }); });
    });
    (function tryNext(i) {
      if (i >= cands.length) {
        if (window.console) console.warn('Не найдены фото раздела «' + $t.attr('data-title') + '». Проверьте имена файлов: ' + names.join(', ') + ' + номер + расширение');
        return;
      }
      var c = cands[i], probe = new Image();
      probe.onload = function () {
        $t.attr('data-prefix', c.name).attr('data-ext', c.ext);
        $t.find('img').attr('src', c.name + '1.' + c.ext);
      };
      probe.onerror = function () { tryNext(i + 1); };
      probe.src = c.name + '1.' + c.ext;
    })(0);
  });

  function openGallery($tile) {
    var prefix = $tile.attr('data-prefix');
    var count = parseInt($tile.attr('data-count'), 10);
    var title = $tile.attr('data-title');
    var ext = $tile.attr('data-ext') || 'jpg';
    var items = [];
    for (var i = 1; i <= count; i++) {
      items.push({
        src: prefix + i + '.' + ext,
        opts: { caption: title + ' — фото ' + i + ' из ' + count }
      });
    }
    $.fancybox.open(items, {
      loop: true,
      buttons: ['zoom', 'slideShow', 'fullScreen', 'thumbs', 'close'],
      thumbs: { autoStart: true },
      lang: 'ru',
      i18n: {
        ru: {
          CLOSE: 'Закрыть', NEXT: 'Далее', PREV: 'Назад',
          ERROR: 'Не удалось загрузить фото.',
          PLAY_START: 'Слайд-шоу', PLAY_STOP: 'Пауза',
          FULL_SCREEN: 'Во весь экран', THUMBS: 'Миниатюры', ZOOM: 'Увеличить'
        }
      }
    });
  }

  // Если Fancybox не загрузился — открываем первое фото раздела в новой вкладке
  function openOrFallback($tile) {
    if ($.fancybox) openGallery($tile);
    else window.open($tile.attr('data-prefix') + '1.jpg', '_blank');
  }
  $tiles.on('click', function () { openOrFallback($(this)); });
  $tiles.on('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openOrFallback($(this)); }
  });

  /* ---------- 2. Masked Input: маска телефона ---------- */
  // Пользователь вводит только цифры, формат подставляется сам.
  // Неполный номер при потере фокуса очищается, и браузер не даст отправить форму (required).
  if ($.fn.mask) $('input[type="tel"]').mask('+7 (999) 999-99-99', { autoclear: false });

  /* ---------- 3. Slick: слайдер отзывов ---------- */
  if ($.fn.slick) $('.reviews-slider').slick({
    dots: true,
    arrows: false,
    adaptiveHeight: true,
    autoplay: true,
    autoplaySpeed: 5000,
    pauseOnHover: true,
    speed: 500
  });
});
