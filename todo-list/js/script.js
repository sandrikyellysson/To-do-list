// -------------------------------------------------
// 0️⃣  Constantes / Configurações
// -------------------------------------------------
const STORAGE_KEY = "todoList";

// -------------------------------------------------
// 1️⃣  Variáveis de estado
// -------------------------------------------------
const todoList = loadTasks(); // carrega ao iniciar
let editingId = null; // id da tarefa em edição

// -------------------------------------------------
// 2️⃣  Funções utilitárias / helpers
// -------------------------------------------------
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todoList));
}
function loadTasks() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}
function findTask(value) {
  return todoList.find(
    (todo) => todo.value.toLowerCase() === value.toLowerCase(),
  );
}

// -------------------------------------------------
// 3️⃣  Funções de negócio (CRUD)
// -------------------------------------------------
function createTask(event) {
  event.preventDefault();
  const errorEl = document.getElementById("error-message");
  const inputEl = document.getElementById("todo-input");

  if (errorEl) errorEl.textContent = "";
  if (inputEl) inputEl.classList.remove("error");

  const value = event.target["todo-input"].value.trim();
  if (!value) {
    if (errorEl) errorEl.textContent = "Por favor, insira uma tarefa.";
    if (inputEl) inputEl.classList.add("error");
    return;
  }

  if (!findTask(value)) {
    todoList.push({ id: crypto.randomUUID(), value, isCompleted: false });
    event.target.reset();
    renderTodoList();
    saveTasks();
  }
}

function toggleCompleted(index) {
  const task = todoList[index];
  if (task) {
    task.isCompleted = !task.isCompleted;
    renderTodoList();
    saveTasks();
  }
}
function deleteTask(index) {
  todoList.splice(index, 1);
  renderTodoList();
  saveTasks();
}

// -------------------------------------------------
// 4️⃣  Funções de renderização
// -------------------------------------------------
function renderTodoList() {
  const pendingList = document.getElementById("pending-list");
  const completedList = document.getElementById("completed-list");

  pendingList.innerHTML = "";
  completedList.innerHTML = "";

  todoList.forEach((todo) => {
    const todoItem = `
      <li class="todo-item${todo.isCompleted ? " is-completed" : ""}" data-id="${todo.id}">
        <input type="checkbox"
               class="todo-item__checkbox"
               aria-label="${todo.isCompleted ? "Desmarcar como concluída" : "Marcar como concluída"}"
               ${todo.isCompleted ? "checked" : ""}
               data-id="${todo.id}" />
        <span class="todo-item__text">${todo.value}</span>
        <div class="todo-item__actions">
          <button type="button"
                  class="todo-item__action-btn todo-item__action-btn--edit"
                  data-id="${todo.id}"
                  aria-label="Editar tarefa">
            <i class="fa-solid fa-pencil"></i>
          </button>
          <button type="button"
                  class="todo-item__action-btn todo-item__action-btn--delete"
                  aria-label="Excluir tarefa"
                  data-id="${todo.id}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </li>`;

    if (todo.isCompleted) completedList.innerHTML += todoItem;
    else pendingList.innerHTML += todoItem;
  });

  if (pendingList.innerHTML.trim() === "")
    pendingList.innerHTML = `<li class="todo-item empty">Nenhuma tarefa pendente</li>`;
  if (completedList.innerHTML.trim() === "")
    completedList.innerHTML = `<li class="todo-item empty">Nenhuma tarefa concluída</li>`;
}

// -------------------------------------------------
// 5️⃣  Funções de interação / callbacks
// -------------------------------------------------
document.addEventListener("change", (event) => {
  if (event.target.matches(".todo-item__checkbox")) {
    const id = event.target.dataset.id;
    const index = todoList.findIndex((task) => task.id === id);
    if (index !== -1) toggleCompleted(index);
  }
});

document.addEventListener("click", (event) => {
  // ----- DELETE -----
  if (event.target.closest(".todo-item__action-btn--delete")) {
    const btn = event.target.closest("button");
    const id = btn.dataset.id;
    const index = todoList.findIndex((task) => task.id === id);
    if (index !== -1) {
      showConfirm("Deseja realmente excluir esta tarefa?", () =>
        deleteTask(index),
      );
    }
    return;
  }

  // ----- EDIT -----
  if (event.target.closest(".todo-item__action-btn--edit")) {
    const btn = event.target.closest("button");
    const id = btn.dataset.id;
    const index = todoList.findIndex((task) => task.id === id);
    if (index !== -1) {
      editingId = id;
      editInput.value = todoList[index].value;
      editDialog.showModal();
      editInput.focus();
    }
    return;
  }
});

// -------------------------------------------------
// 6️⃣  Diálogos e helpers UI
// -------------------------------------------------
const editDialog = document.getElementById("edit-dialog");
const editInput = document.getElementById("edit-input");
const confirmDialog = document.getElementById("confirm-dialog");
const confirmMessage = document.getElementById("confirm-message");
let confirmCallback = null;

document
  .getElementById("cancel-edit-btn")
  .addEventListener("click", () => editDialog.close());

document.getElementById("update-btn").addEventListener("click", (e) => {
  e.preventDefault();
  if (editingId !== null) {
    const index = todoList.findIndex((t) => t.id === editingId);
    if (index !== -1) {
      const newValue = editInput.value.trim();
      if (newValue) {
        todoList[index].value = newValue;
        renderTodoList();
        saveTasks();
      }
    }
    editingId = null;
    editDialog.close();
  }
});

document.getElementById("confirm-ok").addEventListener("click", () => {
  if (confirmCallback) confirmCallback();
  confirmDialog.close();
});

document
  .getElementById("confirm-cancel")
  .addEventListener("click", () => confirmDialog.close());

function showConfirm(message, callback) {
  confirmMessage.textContent = message;
  confirmCallback = callback;
  confirmDialog.showModal();
}

// -------------------------------------------------
// 7️⃣  Inicialização
// -------------------------------------------------
const form = document.getElementById("todo-form");
form.addEventListener("submit", createTask);

document.addEventListener("DOMContentLoaded", () => {
  renderTodoList();
});
