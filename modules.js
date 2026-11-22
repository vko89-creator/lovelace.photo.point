/* ============================================================
   Собственные модули на JavaScript + jQuery (задание 2)
   Модуль 1. Акционный попап («Закрепить скидку»)
   Модуль 2. Калькулятор стоимости курсов
   ============================================================ */

/* ============================================================
   МОДУЛЬ 1. АКЦИОННЫЙ ПОПАП
   Идея: показать посетителю предложение «−20%» в самый подходящий момент
   и собрать телефон. Попап появляется ОДИН раз, по первому из событий:
     • прошло 25 секунд на странице;
     • прокручено больше 60% страницы;
     • курсор ушёл за верхний край окна (exit-intent — человек собирается закрыть вкладку).
   После закрытия попап не показывается 24 часа (запоминаем в localStorage).
   Если акция закончилась — не показывается совсем.
   ============================================================ */
(function ($) {
  'use strict';

  var $popup = $('#promo-popup');
  if (!$popup.length) return;

  var END = new Date($popup.data('end')).getTime(); // дата конца акции из атрибута data-end
  var KEY = 'promoClosedAt';                        // ключ в localStorage
  var HIDE_HOURS = 24;                              // сколько часов не беспокоить
  var shown = false, lastFocus = null, timerId = null;

  // --- хранение «уже закрывал» (try/catch: localStorage может быть недоступен)
  function recentlyClosed() {
    try {
      var t = Number(localStorage.getItem(KEY));
      return t && Date.now() - t < HIDE_HOURS * 3600 * 1000;
    } catch (e) { return false; }
  }
  function remember() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }

  // --- склонение: 1 день, 2 дня, 5 дней
  function plural(n, f) {
    n = Math.abs(n) % 100;
    var n1 = n % 10;
    if (n > 10 && n < 20) return f[2];
    if (n1 > 1 && n1 < 5) return f[1];
    if (n1 === 1) return f[0];
    return f[2];
  }
  function leftText() {
    var s = Math.max(0, Math.floor((END - Date.now()) / 1000));
    var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600);
    return d + ' ' + plural(d, ['день', 'дня', 'дней']) + ' ' +
           h + ' ' + plural(h, ['час', 'часа', 'часов']);
  }

  // --- открытие
  function open() {
    if (shown) return;
    if (Date.now() >= END || recentlyClosed()) return;      // акции нет или уже закрывали
    if ($('.fancybox-is-open').length) {                      // не перекрываем галерею
      setTimeout(open, 5000);
      return;
    }
    shown = true;
    stopTriggers();
    lastFocus = document.activeElement;
    $('#promo-left').text(leftText());                        // «через 9 дней 3 часа»
    $popup.prop('hidden', false);
    $('body').addClass('promo-open');
    $popup.find('input[type="tel"]').trigger('focus');
    $(document).on('keydown.promoEsc', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  // --- закрытие
  function close() {
    $popup.prop('hidden', true);
    $('body').removeClass('promo-open');
    $(document).off('keydown.promoEsc');
    remember();
    if (lastFocus) $(lastFocus).trigger('focus');
  }

  // --- триггеры показа
  function stopTriggers() {
    clearTimeout(timerId);
    $(document).off('mouseleave.promo');
    $(window).off('scroll.promo');
  }
  timerId = setTimeout(open, 25000);                           // 1) по времени
  $(document).on('mouseleave.promo', function (e) {            // 2) exit-intent
    if (e.clientY <= 0) open();
  });
  $(window).on('scroll.promo', function () {                   // 3) по прокрутке
    var el = document.documentElement;
    var max = el.scrollHeight - el.clientHeight;
    if (max > 0 && el.scrollTop / max > 0.6) open();
  });

  // --- закрытие по крестику, «Нет, спасибо» и клику по затемнению
  $popup.on('click', '.promo-close, .promo-skip', function (e) {
    e.preventDefault();
    close();
  });
  $popup.on('click', function (e) { if (e.target === this) close(); });

  // --- отправка формы
  $('#promo-form').on('submit', function (e) {
    e.preventDefault();
    $('#promo-msg').text('Спасибо! Скидка закреплена, мы скоро перезвоним.');
    this.reset();
    setTimeout(close, 2500);
  });
})(jQuery);


/* ============================================================
   МОДУЛЬ 2. КАЛЬКУЛЯТОР СТОИМОСТИ
   Идея: человек сам собирает набор курсов и сразу видит итог со скидкой —
   это снимает вопрос «сколько это будет стоить» и подталкивает к записи.
   Как работает:
     1. при каждом клике по чекбоксу пересчитываем сумму (data-price);
     2. если акция ещё идёт — вычитаем 20%;
     3. числа плавно «накручиваются» через jQuery .animate();
     4. кнопка «Записаться» переносит выбор в форму заявки
        (выбирает курс в списке и пишет итог в комментарий) и прокручивает к форме.
   ============================================================ */
(function ($) {
  'use strict';

  var $calc = $('#calc');
  if (!$calc.length) return;

  var DISCOUNT = 0.2;
  var promoActive = Date.now() < new Date($calc.data('end')).getTime();

  var $boxes = $calc.find('input[name="course"]');
  var $btn = $('#calc-go');

  // «6 000 ₽»: разделители тысяч по-русски
  function fmt(n) { return Math.round(n).toLocaleString('ru-RU') + ' ₽'; }

  // Плавная смена числа: анимируем свойство v обычного объекта,
  // а в step() записываем текущее значение в элемент.
  var anim = {};
  function setMoney($el, key, to) {
    if (!anim[key]) anim[key] = $({ v: 0 });
    anim[key].stop(true).animate({ v: to }, {
      duration: 400,
      step: function (now) { $el.text(fmt(now)); },
      complete: function () { $el.text(fmt(to)); }
    });
  }

  function selected() {
    return $boxes.filter(':checked').map(function () { return this.value; }).get();
  }

  function update() {
    var sum = 0;
    $boxes.filter(':checked').each(function () {
      sum += Number($(this).data('price'));
    });
    var discount = promoActive ? sum * DISCOUNT : 0;
    setMoney($('#calc-old'), 'old', sum);
    setMoney($('#calc-discount'), 'disc', discount);
    setMoney($('#calc-total'), 'total', sum - discount);
    $('#calc-promo-line').toggle(promoActive);       // нет акции — строку скидки прячем
    $btn.prop('disabled', sum === 0);
    $('.calc-item').each(function () {                // подсветка выбранных
      $(this).toggleClass('is-on', $(this).find('input').prop('checked'));
    });
  }

  $boxes.on('change', update);

  $btn.on('click', function () {
    var names = selected();
    if (!names.length) return;
    var total = promoActive
      ? Math.round($boxes.filter(':checked').toArray()
          .reduce(function (s, el) { return s + Number($(el).data('price')); }, 0) * (1 - DISCOUNT))
      : null;

    // 1) выбираем первый курс в списке формы
    $('#order-form select[name="service"]').val(names[0]);
    // 2) все выбранные курсы и итог — в комментарий
    var text = 'Интересуют курсы: ' + names.join(', ') + '.';
    if (total !== null) text += ' Итого со скидкой: ' + fmt(total) + '.';
    $('#order-form textarea[name="comment"]').val(text);
    // 3) прокручиваем к форме и ставим курсор в поле имени
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('order').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { $('#order-form input[name="name"]').trigger('focus'); }, 600);
  });

  update();
})(jQuery);
