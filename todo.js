// 1. Initialize tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// 2. Get DOM elements
const input = document.getElementById("heretask");
const addBtn = document.getElementById("addtask");
const taskList = document.getElementById("list");
const emptyMessage = document.getElementById("emptyMessage");
const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const clearAllBtn = document.getElementById("clearAll");

// 3. Event Listeners
addBtn.addEventListener("click", addTask);
input.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});
clearAllBtn.addEventListener("click", clearAllTasks);

// 4. Add Task Function
function addTask() {
    const taskText = input.value.trim();

    if (taskText === "") {
        alert("Please enter your task");
        return;
    }

    const newTask = {
        id: Date.now(),
        Text: taskText,
        completed: false,
        date: new Date().toLocaleDateString(),
        locked: false // ✅ New: Lock status
    };

    tasks.push(newTask);
    input.value = "";
    saveToLocalStorage();
    displayTasks();
    input.focus();
}

// 5. Display Tasks Function
function displayTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        emptyMessage.style.display = "block";
        updateStats();
        return;
    }

    emptyMessage.style.display = "none";

    tasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        li.innerHTML = `
            <div class="task-content">
                <input type="checkbox" class="task-checkbox" 
                    ${task.completed ? 'checked' : ''} 
                    data-id="${task.id}"
                    ${task.completed ? 'onclick="return false;" style="cursor:not-allowed;"' : ''}>
                
                <span class="task-text ${task.completed ? 'completed' : ''}">${task.Text}</span>
                
                ${task.locked ? '<i class="fas fa-lock lock-icon" title="Locked - Task completed"></i>' : ''}
                
                <small class="task-date">${task.date}</small>
            </div>
            <div class="task-actions">
                <button class="edit-btn" data-id="${task.id}" 
                    ${task.locked ? 'disabled style="opacity:0.5;"' : ''}
                    title="${task.locked ? 'Cannot edit completed task' : 'Edit'}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" data-id="${task.id}" 
                    ${task.locked ? 'disabled style="opacity:0.5;"' : ''}
                    title="${task.locked ? 'Cannot delete completed task' : 'Delete'}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        taskList.appendChild(li);
    });

    attachEventListeners();
    updateStats();
}

// 6. Attach Event Listeners
function attachEventListeners() {
    // Checkboxes (only for incomplete tasks)
    document.querySelectorAll('.task-checkbox:not(:disabled)').forEach(checkbox => {
        checkbox.addEventListener("change", function () {
            const taskId = parseInt(this.getAttribute('data-id'));
            toggleComplete(taskId);
        });
    });

    // Edit buttons (only for unlocked tasks)
    document.querySelectorAll(".edit-btn:not(:disabled)").forEach(btn => {
        btn.addEventListener("click", function () {
            const taskId = parseInt(this.getAttribute('data-id'));
            editTask(taskId);
        });
    });

    // Delete buttons (only for unlocked tasks)
    document.querySelectorAll(".delete-btn:not(:disabled)").forEach(btn => {
        btn.addEventListener("click", function () {
            const taskId = parseInt(this.getAttribute('data-id'));
            deleteTask(taskId);
        });
    });
}

// 7. Toggle Complete
function toggleComplete(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            const updatedTask = {
                ...task,
                completed: !task.completed
            };

            // ✅ Lock task when completed
            if (updatedTask.completed) {
                updatedTask.locked = true;
                alert(`Task "${task.Text}" completed and locked!`);
            }

            return updatedTask;
        }
        return task;
    });

    saveToLocalStorage();
    displayTasks();
}

// 8. Edit Task
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // ✅ Check if task is locked
    if (task.locked || task.completed) {
        alert("Cannot edit completed task!");
        return;
    }

    const newText = prompt("Edit your task:", task.Text);
    if (newText !== null && newText.trim() !== "") {
        task.Text = newText.trim();
        saveToLocalStorage();
        displayTasks();
    }
}

// 9. Delete Task
function deleteTask(taskId) {
    const task = tasks.find(t => t.id === taskId);

    // ✅ Check if task is locked
    if (task && task.locked) {
        alert("Cannot delete completed task!");
        return;
    }

    if (confirm("Are you sure to delete this task?")) {
        tasks = tasks.filter(task => task.id !== taskId);
        saveToLocalStorage();
        displayTasks();
    }
}

// 10. Clear All Tasks
function clearAllTasks() {
    if (tasks.length === 0) {
        alert("There are no tasks to delete");
        return;
    }

    if (confirm("Are you sure to delete all tasks?")) {
        tasks = [];
        saveToLocalStorage();
        displayTasks();
    }
}

// 11. Update Statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;

    totalTasksEl.textContent = `Total Tasks: ${total}`;
    completedTasksEl.textContent = `Completed Tasks: ${completed}`;
}

// 12. Save to LocalStorage
function saveToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 13. Add CSS for lock feature
const lockStyles = document.createElement("style");
lockStyles.textContent = `
    .lock-icon {
        color: #dc3545;
        margin-left: 8px;
        font-size: 12px;
    }
    
    .task-text.completed {
        text-decoration: line-through;
        color: #6c757d;
    }
    
    button:disabled {
        cursor: not-allowed;
    }
    
    .task-item.completed {
        background-color: #f8f9fa;
        border-left: 4px solid #28a745;
    }
    
    input[type="checkbox"]:disabled {
        cursor: not-allowed;
    }
`;
document.head.appendChild(lockStyles);

// 14. Initialize on Page Load
document.addEventListener('DOMContentLoaded', function () {
    displayTasks();
    input.focus();
});