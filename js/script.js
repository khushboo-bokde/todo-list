const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");

const clearAllButton = document.getElementById("clearAllButton");

const allFilterButton = document.getElementById("allFilterButton");
const activeFilterButton = document.getElementById("activeFilterButton");
const completedFilterButton = document.getElementById("completedFilterButton");

let tasks = [];

try {
  const storedTasks = JSON.parse(localStorage.getItem("tasks"));
  tasks = Array.isArray(storedTasks) ? storedTasks : [];
} catch (error) {
  tasks = [];
}

let currentFilter = "all";
let editingTaskId = null;

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function generateId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return Date.now().toString(36) + Math.random().toString(16).slice(2);
}

function normalizeTasks() {
  tasks = tasks.map((task) => {
    return {
      id: task.id || generateId(),
      text: task.text || "",
      completed: Boolean(task.completed)
    };
  });
}

normalizeTasks();
saveTasks();

function updateFilterButtons() {
  allFilterButton.classList.toggle("active", currentFilter === "all");
  activeFilterButton.classList.toggle("active", currentFilter === "active");
  completedFilterButton.classList.toggle("active", currentFilter === "completed");
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function addTask() {
  const taskText = taskInput.value.trim();

  if (taskText === "") {
    alert("Please enter a task");
    return;
  }

  tasks.push({
    id: generateId(),
    text: taskText,
    completed: false
  });

  taskInput.value = "";

  currentFilter = "all";

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);

  if (editingTaskId === id) {
    editingTaskId = null;
  }

  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  const task = tasks.find((task) => task.id === id);

  if (!task) {
    return;
  }

  task.completed = !task.completed;

  saveTasks();
  renderTasks();
}

function startEdit(id) {
  editingTaskId = id;
  renderTasks();

  const editInput = taskList.querySelector(".edit-input");

  if (editInput) {
    editInput.focus();
  }
}

function cancelEdit() {
  editingTaskId = null;
  renderTasks();
}

function saveEdit(id, newText) {
  const trimmedText = newText.trim();

  if (trimmedText === "") {
    alert("Task cannot be empty");
    return;
  }

  const task = tasks.find((task) => task.id === id);

  if (!task) {
    return;
  }

  task.text = trimmedText;

  editingTaskId = null;

  saveTasks();
  renderTasks();
}

function clearAllTasks() {
  if (tasks.length === 0) {
    alert("No tasks to clear");
    return;
  }

  const confirmed = confirm("Are you sure you want to clear all tasks?");

  if (!confirmed) {
    return;
  }

  tasks = [];
  editingTaskId = null;

  saveTasks();
  renderTasks();
}

function setFilter(filter) {
  currentFilter = filter;
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  updateFilterButtons();

  const visibleTasks = getFilteredTasks();

  if (visibleTasks.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = "No tasks to show";
    emptyMessage.classList.add("empty-message");
    taskList.appendChild(emptyMessage);
    return;
  }

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");

    if (task.completed) {
      li.classList.add("completed");
    }

    if (task.id === editingTaskId) {
      li.classList.add("editing");

      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.value = task.text;
      editInput.classList.add("edit-input");

      editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          saveEdit(task.id, editInput.value);
        }

        if (event.key === "Escape") {
          cancelEdit();
        }
      });

      const saveButton = document.createElement("button");
      saveButton.textContent = "Save";
      saveButton.classList.add("save-button");

      saveButton.addEventListener("click", () => {
        saveEdit(task.id, editInput.value);
      });

      const cancelButton = document.createElement("button");
      cancelButton.textContent = "Cancel";
      cancelButton.classList.add("cancel-button");

      cancelButton.addEventListener("click", () => {
        cancelEdit();
      });

      li.appendChild(editInput);
      li.appendChild(saveButton);
      li.appendChild(cancelButton);
    } else {
      const span = document.createElement("span");
      span.textContent = task.text;

      span.addEventListener("click", () => {
        toggleTask(task.id);
      });

      const editButton = document.createElement("button");
      editButton.textContent = "Edit";
      editButton.classList.add("edit-button");

      editButton.addEventListener("click", () => {
        startEdit(task.id);
      });

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.classList.add("delete-button");

      deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
      });

      li.appendChild(span);
      li.appendChild(editButton);
      li.appendChild(deleteButton);
    }

    taskList.appendChild(li);
  });
}

addButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

clearAllButton.addEventListener("click", clearAllTasks);

allFilterButton.addEventListener("click", () => {
  setFilter("all");
});

activeFilterButton.addEventListener("click", () => {
  setFilter("active");
});

completedFilterButton.addEventListener("click", () => {
  setFilter("completed");
});

renderTasks();