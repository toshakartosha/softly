'use strict';

const toast = document.getElementById('toast');
let toastTimer;

function notify(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

const cart = [];
const cartCount = document.getElementById('cartCount');

document.querySelectorAll('.add-button').forEach((button) => {
  button.addEventListener('click', () => {
    const { product } = button.dataset;

    cart.push(product);
    cartCount.textContent = cart.length;
    notify(`${product} теперь в корзине!`);

    button.textContent = 'Добавлено ✓';
    setTimeout(() => (button.textContent = 'Добавить в корзину +'), 1400);
  });
});

document.getElementById('cartButton').addEventListener('click', () => {
  notify(cart.length
    ? `В корзине: ${cart.join(', ')}`
    : 'Корзина пока ждёт своего первого друга ♡');
});

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');

function setMenu(isOpen) {
  nav.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
}

menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));

const FIELD_NAMES = {
  name: 'Имя',
  email: 'Почта',
  kind: 'Персонаж',
  idea: 'Задумка',
  message: 'Сообщение',
};

const RULES = {
  name: (value) => value.length >= 2 || 'Имя должно содержать хотя бы 2 символа.',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Проверь адрес электронной почты.',
  idea: (value) => value.length >= 10 || 'Добавь подробностей — минимум 10 символов.',
  message: (value) => value.length >= 10 || 'Напиши чуть больше — минимум 10 символов.',
};

function readForm(form) {
  const entries = [...new FormData(form)].map(([key, value]) => [key, value.trim()]);
  return Object.fromEntries(entries);
}

function validate(data) {
  for (const [key, value] of Object.entries(data)) {
    if (!value) return 'Пожалуйста, заполни все поля.';

    const result = RULES[key] ? RULES[key](value) : true;
    if (result !== true) return result;
  }
  return '';
}

function save(storageKey, data) {
  try {
    const list = JSON.parse(localStorage.getItem(storageKey) || '[]');
    list.push({ ...data, createdAt: new Date().toISOString() });
    localStorage.setItem(storageKey, JSON.stringify(list));
  } catch (error) {
    console.warn('Не удалось сохранить данные:', error);
  }
}

function addLine(box, text, tag = 'p') {
  const element = document.createElement(tag);
  element.textContent = text; // textContent защищает от вставки HTML
  box.append(element);
}

function showData(box, data) {
  addLine(box, `Спасибо, ${data.name}! Отправлены данные:`, 'strong');
  Object.entries(data).forEach(([key, value]) => addLine(box, `${FIELD_NAMES[key]}: ${value}`));
}

function initForm(formId, storageKey) {
  const form = document.getElementById(formId);
  const box = form.querySelector('.form-result');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = readForm(form);
    const error = validate(data);

    box.replaceChildren();
    box.classList.toggle('error', Boolean(error));

    if (error) {
      addLine(box, error);
      return;
    }

    save(storageKey, data);
    showData(box, data);
    form.reset();
  });
}

initForm('orderForm', 'softly-orders');
initForm('contactForm', 'softly-messages');

const revealTargets = document.querySelectorAll(`
  .section-heading, .product-card, .about-art, .about-copy, .features article,
  .custom-copy, .order-form, .review-grid article, .faq-list details,
  .contacts > div, .contact-form
`);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach(({ target }) => {
        target.classList.add('visible');
        observer.unobserve(target);
      });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

  revealTargets.forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
  });
}
