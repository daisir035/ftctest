// The manual is static HTML. JavaScript adds filtering, checkmarks and shareable links.
const cards = [...document.querySelectorAll('article[data-category]')];
const groups = [...document.querySelectorAll('.category')];
const controls = document.querySelector('#filters');
const search = document.querySelector('#q');
const count = document.querySelector('#count');
const notice = document.querySelector('#storage-note');
let category = '全部';

function normalize(value) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

const entries = cards.map(card => ({
  card,
  text: normalize(card.dataset.category + ' ' + card.id + ' ' + card.textContent)
}));

function update() {
  const terms = normalize(search.value).split(' ').filter(Boolean);
  let visible = 0;
  for (const { card, text } of entries) {
    const matchesGroup = category === '全部' || category === card.dataset.category ||
      (category === '已禁用' && card.dataset.disabled === 'true');
    card.hidden = !(matchesGroup && terms.every(term => text.includes(term)));
    if (!card.hidden) visible++;
  }
  for (const group of groups) group.hidden = !group.querySelector('article:not([hidden])');
  for (const button of controls.children) button.setAttribute('aria-pressed', String(button.textContent === category));
  count.textContent = visible ? '显示 ' + visible + ' 个入口' : '没有匹配的入口。可缩短关键词或切回全部分类。';
}

for (const name of ['全部', ...groups.map(section => section.dataset.category), '已禁用']) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.addEventListener('click', () => { category = name; update(); });
  controls.append(button);
}
search.addEventListener('input', update);
document.querySelector('.controls').hidden = false;
update();

for (const box of document.querySelectorAll('[data-key]')) {
  const updateCard = () => {
    if (box.dataset.test !== undefined) box.closest('article').classList.toggle('checked', box.checked);
  };
  try {
    box.checked = localStorage.getItem(box.dataset.key) === '1';
  } catch {
    notice.textContent = '当前浏览器禁用了本地存储，勾选仅在本页有效。';
  }
  updateCard();
  box.addEventListener('change', () => {
    updateCard();
    try {
      localStorage.setItem(box.dataset.key, box.checked ? '1' : '0');
    } catch {
      notice.textContent = '当前浏览器无法保存，勾选仅在本页有效。';
    }
  });
}

function revealAnchor() {
  const target = document.getElementById(location.hash.slice(1));
  const card = target?.closest('article');
  if (!card) return;
  if (card.hidden) {
    category = '全部';
    search.value = '';
    update();
  }
  card.querySelector('details').open = true;
  if (target.matches('details')) target.open = true;
  target.scrollIntoView({ block: 'start' });
}
window.addEventListener('hashchange', revealAnchor);
revealAnchor();
