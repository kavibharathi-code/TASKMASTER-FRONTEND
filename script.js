
const API_URL = "http://localhost:5000/api/tasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

let currentFilter = "all";

// Fetch tasks
async function fetchTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const tasks = await response.json();
        displayTasks(tasks);

    } catch (error) {
        console.error(error);
        taskList.textContent = "Unable to load tasks. Check your backend.";
    }
}

// Display tasks
function displayTasks(tasks) {
    taskList.innerHTML = "";

    totalTasks.textContent = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    completedTasks.textContent = completed;
    pendingTasks.textContent = tasks.length - completed;

    const searchText = searchInput.value.toLowerCase();

    let filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    if (currentFilter === "pending") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        taskList.textContent = "No matching tasks found.";
        return;
    }

    filteredTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            updateTask(task._id, checkbox.checked);
        });

        const span = document.createElement("span");
        span.textContent = task.title;

        if (task.completed) {
            span.classList.add("completed");
        }

        const priority = document.createElement("span");
        priority.textContent = (task.priority || "medium").toUpperCase();
        priority.className = `priority ${task.priority || "medium"}`;

        label.appendChild(checkbox);
        label.appendChild(span);
        label.appendChild(priority);

        // Edit Button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            editTask(task);
        });

        // Delete Button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTask(task._id);
        });

        item.appendChild(label);
        item.appendChild(editButton);
        item.appendChild(deleteButton);

        taskList.appendChild(item);
    });
}

// Add task
taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                priority: taskPriority.value
            })
        });

        if (!response.ok) {
            throw new Error("Failed to add task");
        }

        taskInput.value = "";
        fetchTasks();

    } catch (error) {
        alert("Unable to add task. Check your backend.");
        console.error(error);
    }
});

// Edit task
async function editTask(task) {
    const newTitle = prompt("Edit your task:", task.title);

    if (newTitle === null) return;

    const title = newTitle.trim();

    if (!title) {
        alert("Task title cannot be empty.");
        return;
    }

    const newPriority = prompt(
        "Enter priority: high, medium or low",
        task.priority || "medium"
    );

    if (newPriority === null) return;

    const priority = newPriority.trim().toLowerCase();

    if (!["high", "medium", "low"].includes(priority)) {
        alert("Please enter high, medium or low.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${task._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                priority: priority
            })
        });

        if (!response.ok) {
            throw new Error("Failed to edit task");
        }

        alert("Task updated successfully!");
        fetchTasks();

    } catch (error) {
        alert("Unable to edit task.");
        console.error(error);
    }
}

// Update task completion
async function updateTask(id, completed) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ completed })
        });

        if (!response.ok) {
            throw new Error("Failed to update task");
        }

        fetchTasks();

    } catch (error) {
        alert("Unable to update task.");
        console.error(error);
    }
}

// Delete task
async function deleteTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete task");
        }

        fetchTasks();

    } catch (error) {
        alert("Unable to delete task.");
        console.error(error);
    }
}

// Search
searchInput.addEventListener("input", () => {
    fetchTasks();
});

// Filters
function filterTasks(filter) {
    currentFilter = filter;
    fetchTasks();
}

// Load tasks
fetchTasks();
