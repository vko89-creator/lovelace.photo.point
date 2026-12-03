/* Проверка форм заявки (order-form, quick-form, promo-form).
   Имя: только русские буквы, минимум 2 буквы (пробел или дефис — только между буквами).
   Телефон: российский мобильный +7 (9XX) XXX-XX-XX — номер начинается с 9 и введён полностью.
   Неверные данные: заявка не отправляется, под полем появляется подсказка,
   а в сообщении формы — «Введены неправильные данные». */
(function () {
  'use strict';

  var MSG = 'Введены неправильные данные — заявка не отправлена. Исправьте поля, отмеченные красным.';
  var MSG_IDS = { 'order-form': 'form-message', 'quick-form': 'quick-message', 'promo-form': 'promo-msg' };

  function validateName(v) {
    v = v.trim();
    if (!v) return 'Введите имя.';
    if (/[^А-Яа-яЁё\s-]/.test(v)) return 'Имя пишется русскими буквами, без цифр и символов.';
    if (!/^[А-Яа-яЁё]+(?:[ -][А-Яа-яЁё]+)*$/.test(v)) return 'Пробел или дефис ставятся только между буквами.';
    if (v.replace(/[^А-Яа-яЁё]/g, '').length < 2) return 'Имя слишком короткое: нужно минимум 2 буквы.';
    return '';
  }

  function validatePhone(v) {
    var d = v.replace(/\D/g, '');
    if (d[0] === '7' || d[0] === '8') d = d.slice(1);     // убираем код страны (+7 / 8)
    if (!d) return 'Введите номер телефона.';
    if (d[0] !== '9') return 'Номер должен начинаться с +7 (9…): укажите мобильный номер.';
    if (d.length < 10) return 'Номер введён не полностью: после +7 нужно 10 цифр.';
    if (d.length > 10) return 'В номере слишком много цифр.';
    return '';
  }

  function fieldError(input) {
    if (input.name === 'name') return validateName(input.value);
    if (input.type === 'tel') return validatePhone(input.value);
    return '';
  }

  function errBox(input) {
    var n = input.nextElementSibling;
    if (n && n.classList.contains('field-error')) return n;
    n = document.createElement('small');
    n.className = 'field-error';
    n.setAttribute('role', 'alert');
    n.hidden = true;
    input.insertAdjacentElement('afterend', n);
    return n;
  }

  // показывает/убирает ошибку; возвращает true, если поле верное
  function show(input, msg) {
    var box = errBox(input);
    if (msg) {
      box.textContent = msg;
      box.hidden = false;
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
    } else {
      box.textContent = '';
      box.hidden = true;
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    }
    return !msg;
  }

  function formMsg(form) {
    return MSG_IDS[form.id] ? document.getElementById(MSG_IDS[form.id]) : null;
  }

  // Слушаем в фазе перехвата: срабатываем РАНЬШЕ обработчиков из script.js и modules.js
  // и при ошибке останавливаем их — заявка «не уходит».
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!MSG_IDS[form.id]) return;
    var ok = true;
    form.querySelectorAll('input[name="name"], input[type="tel"]').forEach(function (i) {
      if (!show(i, fieldError(i))) ok = false;
    });
    var m = formMsg(form);
    if (!ok) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (m) { m.textContent = MSG; m.classList.add('is-error'); }
      var first = form.querySelector('.is-invalid');
      if (first) first.focus();
    } else if (m) {
      m.classList.remove('is-error');
    }
  }, true);

  // Исправление ошибки: как только человек правит поле — подсказка обновляется сразу.
  // (Проверку при уходе из поля не делаем: подсказка сдвигала бы кнопку «Отправить» из-под пальца.)
  document.addEventListener('input', function (e) {
    var i = e.target;
    if (!i.classList || !i.classList.contains('is-invalid')) return;
    show(i, fieldError(i));
    var form = i.form, m = form && formMsg(form);
    if (m && !form.querySelector('.is-invalid') && m.classList.contains('is-error')) {
      m.textContent = '';
      m.classList.remove('is-error');
    }
  }, true);

  // после reset() (после успешной отправки) убираем следы ошибок
  document.addEventListener('reset', function (e) {
    var form = e.target;
    if (!MSG_IDS[form.id]) return;
    form.querySelectorAll('.is-invalid').forEach(function (i) { show(i, ''); });
  }, true);
})();
