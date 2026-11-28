'use strict';

const STORAGE_KEY = 'todo_mood_log_v1';

const state = loadState();

const moodButtons = document.querySelectorAll('.mood-btn');
const moodStatus = document.getElementById('mood-status');
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoSummary = document.getElementById('todo-summary');

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { mood: '', todos: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      mood: typeof parsed.mood === 'string' ? parsed.mood : '',
      todos: Array.isArray(parsed.todos) ? parsed.todos : []
    };
  } catch (err) {
    return { mood: '', todos: [] };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderMood() {
  moodButtons.forEach((btn) => {
    const isSelected = btn.dataset.mood === state.mood;
    btn.classList.toggle('is-selected', isSelected);
  });
  moodStatus.textContent = state.mood ? `選択中：${state.mood}` : '未選択';
}

function renderTodos() {
  todoList.textContent = '';

  state.todos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = `todo-item${todo.done ? ' is-done' : ''}`;

    const label = document.createElement('label');
    label.className = 'todo-label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(todo.done);
    checkbox.addEventListener('change', () => {
      todo.done = checkbox.checked;
      saveState();
      renderTodos();
    });

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    label.appendChild(checkbox);
    label.appendChild(span);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = '削除';
    deleteBtn.addEventListener('click', () => {
      state.todos = state.todos.filter((item) => item.id !== todo.id);
      saveState();
      renderTodos();
    });

    li.appendChild(label);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });

  const doneCount = state.todos.filter((item) => item.done).length;
  todoSummary.textContent = `${doneCount} / ${state.todos.length} 完了`;
}

moodButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.mood = btn.dataset.mood || '';
    saveState();
    renderMood();
  });
});

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  state.todos.unshift({
    id: String(Date.now()),
    text,
    done: false
  });

  todoInput.value = '';
  saveState();
  renderTodos();
});

renderMood();
renderTodos();
