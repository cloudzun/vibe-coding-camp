// ============================================================
// TodoFlow app.js — Iteration 1：骨架搭建
//
// 功能：
//   1. 添加任务
//   2. checkbox 切换完成/未完成（todo ↔ done）
//   3. 删除任务
//   4. localStorage 持久化
//   5. 更新底部状态栏
// ============================================================

// ──────────────── 常量 ────────────────

const STORAGE_KEY = 'todoflow-tasks';

// ──────────────── 状态 ────────────────

let tasks = []; // [{id, title, status, priority, dueDate, createdAt}]

// ──────────────── 初始化 ────────────────

function init() {
  loadTasks();
  bindEvents();
  renderTaskList();
}

// ──────────────── 事件绑定 ────────────────

function bindEvents() {
  // 表单提交：添加任务
  document.getElementById('add-task-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const input = document.getElementById('task-title-input');
    const title = input.value.trim();
    if (!title) return;
    addTask(title);
    input.value = '';
    input.focus();
  });

  // 视图切换按钮
  document.getElementById('btn-list-view').addEventListener('click', function() {
    setView('list');
  });
  document.getElementById('btn-board-view').addEventListener('click', function() {
    setView('board');
  });
}

// ──────────────── 视图切换 ────────────────

let currentView = 'list'; // 'list' | 'board'

function setView(view) {
  currentView = view;
  document.getElementById('list-view').style.display  = view === 'list'  ? 'block' : 'none';
  document.getElementById('board-view').style.display = view === 'board' ? 'block' : 'none';

  const btnList  = document.getElementById('btn-list-view');
  const btnBoard = document.getElementById('btn-board-view');
  btnList.classList.toggle('active',  view === 'list');
  btnBoard.classList.toggle('active', view === 'board');
}

// ──────────────── 添加任务 ────────────────

function addTask(title) {
  const task = {
    id:        'task_' + Date.now(),
    title:     title,
    status:    'todo',    // todo | in_progress | done
    priority:  'medium',  // high | medium | low
    dueDate:   '',
    createdAt: Date.now(),
    order:     tasks.length,
  };
  tasks.unshift(task); // 新任务放最前
  saveTasks();
  renderTaskList();
}

// ──────────────── 切换完成状态 ────────────────

/**
 * 点击 checkbox 时，在 todo ↔ done 之间切换
 * @param {string} id
 */
function toggleTaskDone(id) {
  const task = tasks.find(function(t) { return t.id === id; });
  if (!task) return;
  task.status = task.status === 'done' ? 'todo' : 'done';
  saveTasks();
  renderTaskList();
}

// ──────────────── 删除任务 ────────────────

function deleteTask(id) {
  tasks = tasks.filter(function(t) { return t.id !== id; });
  saveTasks();
  renderTaskList();
}

// ──────────────── 渲染列表 ────────────────

function renderTaskList() {
  const list = document.getElementById('task-list');

  if (tasks.length === 0) {
    list.innerHTML = '<li class="empty-tip">还没有任务，添加第一个吧！</li>';
    updateStatusBar();
    return;
  }

  list.innerHTML = tasks.map(function(task) {
    const isDone = task.status === 'done';
    return `
      <li class="task-card ${isDone ? 'is-done' : ''}" data-id="${task.id}">
        <input type="checkbox" class="task-checkbox" ${isDone ? 'checked' : ''}
               onchange="toggleTaskDone('${task.id}')" />
        <div class="task-main">
          <div class="task-title">${escapeHtml(task.title)}</div>
          <div class="task-meta">
            <span class="priority-dot ${task.priority}"></span>
            ${task.dueDate ? `<span class="task-due-date">📅 ${task.dueDate}</span>` : ''}
          </div>
        </div>
        <button class="btn-delete-task" onclick="deleteTask('${task.id}')"
                title="删除任务">🗑</button>
      </li>
    `;
  }).join('');

  updateStatusBar();
}

// ──────────────── 状态栏 ────────────────

function updateStatusBar() {
  const todoCount       = tasks.filter(function(t) { return t.status === 'todo'; }).length;
  const inProgressCount = tasks.filter(function(t) { return t.status === 'in_progress'; }).length;
  const doneCount       = tasks.filter(function(t) { return t.status === 'done'; }).length;

  document.getElementById('stat-todo').textContent       = '待办：' + todoCount;
  document.getElementById('stat-inprogress').textContent = '进行中：' + inProgressCount;
  document.getElementById('stat-done').textContent       = '已完成：' + doneCount;
}

// ──────────────── localStorage ────────────────

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    tasks = stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.warn('任务加载失败：', e.message);
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ──────────────── 工具函数 ────────────────

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ──────────────── 启动 ────────────────
init();
