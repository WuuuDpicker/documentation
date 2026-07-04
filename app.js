function sanitize(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

const KEY = 'star-tasks';
let tasks = [];
let filter = 'all';

function load() {
  try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { tasks = []; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(tasks)); }

const list = document.getElementById('taskList');
const empty = document.getElementById('emptyState');
const info = document.getElementById('info');

function render() {
  const visible = tasks.filter(t =>
    filter === 'all' ? true : filter === 'active' ? !t.done : t.done
  );
  list.innerHTML = visible.map(t => `
    <li class="${t.done ? 'done' : ''}" data-id="${t.id}">
      <input type="checkbox" data-action="toggle" ${t.done ? 'checked' : ''}>
      <span>${sanitize(t.text)}</span>
      <button data-action="delete">✕</button>
    </li>
  `).join('');
  empty.hidden = visible.length > 0;
  const left = tasks.filter(t => !t.done).length;
  info.textContent = tasks.length ? `Осталось: ${left} из ${tasks.length}` : '';
}

document.getElementById('addForm').addEventListener('submit', e => {
  e.preventDefault();
  const inp = document.getElementById('taskInput');
  const text = inp.value.trim().slice(0, 200);
  if (!text) return;
  tasks.unshift({ id: Date.now(), text, done: false });
  save(); render();
  inp.value = '';
});

list.addEventListener('change', e => {
  if (e.target.dataset.action !== 'toggle') return;
  const id = Number(e.target.closest('[data-id]').dataset.id);
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); render(); }
});

list.addEventListener('click', e => {
  if (e.target.dataset.action !== 'delete') return;
  const id = Number(e.target.closest('[data-id]').dataset.id);
  tasks = tasks.filter(t => t.id !== id);
  save(); render();
});

document.querySelectorAll('.f').forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.f').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

load(); render();