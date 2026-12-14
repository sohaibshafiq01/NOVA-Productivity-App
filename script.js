
// ================================
// NOVA - Personal Productivity App
// ================================

// Get HTML Elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const remainingTasks = document.getElementById("remainingTasks");

const taskCount = document.getElementById("taskCount");
const progressBar = document.getElementById("progressBar");
const progressPercent = document.getElementById("progressPercent");

const searchInput = document.getElementById("searchInput");
const filterPriority = document.getElementById("filterPriority");
const currentDate = document.getElementById("currentDate");
const submitBtn = document.getElementById("submitBtn");

const sectionTitle = document.getElementById("sectionTitle");
const sectionSubtitle = document.getElementById("sectionSubtitle");

// Toast Notification Element
const toast = document.getElementById("toast");
let toastTimer;

// Show Notification
function showToast(message) {
    if (!toast) return;

    toast.textContent = "✓ " + message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {
        toast.classList.remove("show");
    }, 2500);
}

// App Data
let tasks = JSON.parse(localStorage.getItem("novaTasks")) || [];
let currentFilter = "all";
let currentCategory = "";
let editingTaskId = null;

// Display Date
const today = new Date();

currentDate.textContent = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

// Save Tasks
function saveTasks() {
    localStorage.setItem("novaTasks", JSON.stringify(tasks));
}

// Update Section Heading
function updateHeading(title, subtitle) {
    sectionTitle.textContent = title;
    sectionSubtitle.textContent = subtitle;
}

// Add / Update Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();
    const wasEditing = editingTaskId !== null;

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (wasEditing) {
        tasks = tasks.map(function(task) {
            if (task.id === editingTaskId) {
                return {
                    ...task,
                    title: title,
                    category: taskCategory.value,
                    priority: taskPriority.value
                };
            }
            return task;
        });

        editingTaskId = null;
        submitBtn.textContent = "+ Add Task";
    } else {
        const newTask = {
            id: Date.now(),
            title: title,
            category: taskCategory.value,
            priority: taskPriority.value,
            completed: false,
            important: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    renderTasks();
    taskForm.reset();

    showToast(wasEditing ? "Task updated successfully!" : "Task added successfully!");
});

// Display Tasks
function renderTasks() {

    const searchValue = searchInput.value.toLowerCase();
    const priorityValue = filterPriority.value;

    let filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.title.toLowerCase().includes(searchValue);

        const matchesPriority =
            priorityValue === "all" || task.priority === priorityValue;

        const matchesCategory =
            currentCategory === "" || task.category === currentCategory;

        let matchesFilter = true;

        if (currentFilter === "today") {
            const taskDate = new Date(task.createdAt).toDateString();
            matchesFilter = taskDate === new Date().toDateString();
        }

        if (currentFilter === "completed") {
            matchesFilter = task.completed;
        }

        if (currentFilter === "important") {
            matchesFilter = task.important;
        }

        if (currentFilter === "pending") {
            matchesFilter = !task.completed;
        }

        return matchesSearch && matchesPriority &&
            matchesCategory && matchesFilter;
    });

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">✦</div>
                <h3>No tasks found</h3>
                <p>Add a new task or change your filters.</p>
            </div>
        `;
    } else {

        filteredTasks.forEach(function(task) {

            const taskElement = document.createElement("div");

            taskElement.className = `task-item ${task.completed ? "completed" : ""}`;

            taskElement.innerHTML = `
                <div class="task-left">

                    <input
                        type="checkbox"
                        class="task-check"
                        ${task.completed ? "checked" : ""}
                        onchange="toggleTask(${task.id})"
                    >

                    <div class="task-details">
                        <h3>${escapeHTML(task.title)}</h3>
                        <p>${escapeHTML(task.category)} • ${task.createdAt ? new Date(task.createdAt).toLocaleDateString() : ""}</p>
                    </div>

                </div>

                <div class="task-actions">

                    <span class="priority ${task.priority}">
                        ${task.priority}
                    </span>

                    <button onclick="toggleImportant(${task.id})">
                        ${task.important ? "★" : "☆"}
                    </button>

                    <button onclick="editTask(${task.id})">✎</button>

                    <button class="delete-btn" onclick="deleteTask(${task.id})">
                        ✕
                    </button>

                </div>
            `;

            taskList.appendChild(taskElement);
        });
    }

    updateStats();
}

// Prevent HTML Injection
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, function(character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// Complete Task
function toggleTask(id) {

    let completedNow = false;

    tasks = tasks.map(function(task) {
        if (task.id === id) {
            completedNow = !task.completed;
            return { ...task, completed: completedNow };
        }
        return task;
    });

    saveTasks();
    renderTasks();

    showToast(completedNow ? "Task completed!" : "Task marked as pending!");
}

// Important Task
function toggleImportant(id) {

    let markedImportant = false;

    tasks = tasks.map(function(task) {
        if (task.id === id) {
            markedImportant = !task.important;
            return { ...task, important: markedImportant };
        }
        return task;
    });

    saveTasks();
    renderTasks();

    showToast(markedImportant ? "Added to Important!" : "Removed from Important!");
}

// Delete Task
function deleteTask(id) {

    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (!confirmDelete) return;

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    renderTasks();

    showToast("Task deleted successfully!");
}

// Edit Task
function editTask(id) {

    const task = tasks.find(function(task) {
        return task.id === id;
    });

    if (!task) return;

    taskInput.value = task.title;
    taskCategory.value = task.category;
    taskPriority.value = task.priority;

    editingTaskId = id;
    submitBtn.textContent = "Update Task";

    taskInput.focus();
    showToast("Ready to edit task!");
}

// Update Statistics
function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const remaining = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    remainingTasks.textContent = remaining;

    taskCount.textContent = `${total} ${total === 1 ? "task" : "tasks"}`;

    progressPercent.textContent = percentage + "%";
    progressBar.style.width = percentage + "%";
}

// Search
searchInput.addEventListener("input", renderTasks);

// Priority Filter
filterPriority.addEventListener("change", renderTasks);

// Sidebar Navigation
document.querySelectorAll(".nav-link").forEach(function(link) {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        document.querySelectorAll(".nav-link").forEach(function(item) {
            item.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;
        currentCategory = "";

        const headings = {
            all: ["My Tasks", "Organize your day and get things done."],
            today: ["Today's Tasks", "Focus on what you need to do today."],
            important: ["Important Tasks", "Your most important tasks in one place."],
            completed: ["Completed Tasks", "Look at everything you have accomplished."],
            pending: ["Pending Tasks", "Keep track of the work still remaining."]
        };

        const heading = headings[currentFilter] || headings.all;

        updateHeading(heading[0], heading[1]);

        document.querySelectorAll(".category-btn").forEach(function(item) {
            item.style.background = "transparent";
            item.style.color = "";
        });

        renderTasks();
    });
});

// Category Filters
document.querySelectorAll(".category-btn").forEach(function(button) {

    button.addEventListener("click", function() {

        currentCategory = this.dataset.category;
        currentFilter = "all";

        document.querySelectorAll(".nav-link").forEach(function(link) {
            link.classList.remove("active");
        });

        document.querySelectorAll(".category-btn").forEach(function(item) {
            item.style.background = "transparent";
            item.style.color = "";
        });

        this.style.background = "rgba(139, 92, 246, 0.16)";
        this.style.color = "#F1F5F9";

        updateHeading(
            this.dataset.category + " Tasks",
            "Manage your " + this.dataset.category.toLowerCase() + " tasks."
        );

        renderTasks();
    });
});

// Initial Load
updateHeading("My Tasks", "Organize your day and get things done.");
renderTasks();
