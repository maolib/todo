// DOM要素
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');

// 状態管理
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// LocalStorageに保存
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// タスク数を更新
function updateCount() {
  const activeCount = todos.filter(todo => !todo.completed).length;
  todoCount.textContent = `${activeCount} 件の未完了タスク`;
}

// Todoリストをレンダリング
function renderTodos() {
  const filteredTodos = todos.filter(todo => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  if (filteredTodos.length === 0) {
    const message = currentFilter === 'all'
      ? 'タスクがありません。新しいタスクを追加しましょう！'
      : currentFilter === 'active'
      ? '未完了のタスクはありません。'
      : '完了したタスクはありません。';
    todoList.innerHTML = `<li class="empty-message">${message}</li>`;
  } else {
    todoList.innerHTML = filteredTodos.map(todo => `
      <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
        <input
          type="checkbox"
          class="todo-checkbox"
          ${todo.completed ? 'checked' : ''}
        >
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <button class="delete-btn">削除</button>
      </li>
    `).join('');
  }

  updateCount();
}

// HTMLエスケープ
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// タスクを追加
function addTodo(text) {
  const todo = {
    id: Date.now(),
    text: text.trim(),
    completed: false
  };
  todos.unshift(todo);
  saveTodos();
  renderTodos();
}

// タスクを削除
function deleteTodo(id) {
  todos = todos.filter(todo => todo.id !== id);
  saveTodos();
  renderTodos();
}

// タスクの完了状態を切り替え
function toggleTodo(id) {
  todos = todos.map(todo =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  renderTodos();
}

// 完了済みタスクを削除
function clearCompleted() {
  todos = todos.filter(todo => !todo.completed);
  saveTodos();
  renderTodos();
}

// フィルターを設定
function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderTodos();
}

// イベントリスナー
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text) {
    addTodo(text);
    todoInput.value = '';
  }
});

todoList.addEventListener('click', (e) => {
  const todoItem = e.target.closest('.todo-item');
  if (!todoItem) return;

  const id = parseInt(todoItem.dataset.id);

  if (e.target.classList.contains('delete-btn')) {
    deleteTodo(id);
  } else if (e.target.classList.contains('todo-checkbox')) {
    toggleTodo(id);
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    setFilter(btn.dataset.filter);
  });
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// 初期レンダリング
renderTodos();
