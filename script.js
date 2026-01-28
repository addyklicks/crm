/*
 * Lead Management Board Script
 *
 * This script powers the CRM board by managing the lifecycle of leads
 * and notes. It defines the data model, persists state to
 * localStorage, renders the board UI, and implements drag‑and‑drop
 * interactivity. The board supports adding, editing, deleting and
 * moving cards between predefined columns.
 */

// Column definitions for the board. Each object has a unique id used
// internally and a label shown in the UI.
const COLUMNS = [
    { id: 'lead-created', label: 'Lead Created' },
    { id: 'initial-email-sent', label: 'Initial Email Sent' },
    { id: 'followup-email-sent', label: 'Follow-up Email Sent' },
    { id: 'second-followup-sent', label: '2nd Follow-up Sent' },
    { id: 'response-received', label: 'Response Received' },
    { id: 'dead-lead', label: 'Dead Lead' },
    { id: 'note', label: 'Notes' }
];

// Key used for storing tasks in localStorage
const STORAGE_KEY = 'crmTasks';

// In-memory task array. Each task: { id, title, details, status, type }
let tasks = [];

// Elements
const board = document.getElementById('board');
const addLeadBtn = document.getElementById('add-lead-btn');
const addNoteBtn = document.getElementById('add-note-btn');
const exportBtn = document.getElementById('export-btn');
const modal = document.getElementById('modal');
const modalForm = document.getElementById('modal-form');
const modalTitle = document.getElementById('modal-title');
const itemIdInput = document.getElementById('item-id');
const itemTypeInput = document.getElementById('item-type');
const itemTitleInput = document.getElementById('item-title');
const itemDetailsInput = document.getElementById('item-details');
const modalCancelBtn = document.getElementById('modal-cancel-btn');

/* Utility functions */

// Generate a simple unique ID using timestamp and random number
function generateId() {
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).substr(2, 5);
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Load tasks from localStorage
function loadTasks() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
        try {
            tasks = JSON.parse(data);
        } catch (e) {
            console.error('Failed to parse stored tasks', e);
            tasks = [];
        }
    }
}

// Create card DOM element based on task object
function createCard(task) {
    const card = document.createElement('div');
    card.className = task.type === 'note' ? 'sticky-note' : 'card';
    card.setAttribute('draggable', 'true');
    card.dataset.id = task.id;
    card.dataset.status = task.status;
    card.dataset.type = task.type;

    // Drag events
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    // Click event for editing
    card.addEventListener('dblclick', () => openEditModal(task));

    // Card content container
    const content = document.createElement('div');
    content.className = 'card-content';

    const titleEl = document.createElement('div');
    titleEl.className = 'title';
    titleEl.textContent = task.title;
    content.appendChild(titleEl);

    if (task.details) {
        const detailsEl = document.createElement('div');
        detailsEl.className = 'details';
        detailsEl.textContent = task.details;
        content.appendChild(detailsEl);
    }

    card.appendChild(content);

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.innerHTML = '&times;';
    delBtn.title = 'Delete';
    delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeTask(task.id);
    });
    card.appendChild(delBtn);

    return card;
}

// Remove task from tasks array and save
function removeTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    renderBoard();
}

// Open modal for adding or editing item
function openModal({ type = 'lead', task = null }) {
    if (task) {
        modalTitle.textContent = `Edit ${type === 'note' ? 'Note' : 'Lead'}`;
        itemIdInput.value = task.id;
        itemTypeInput.value = task.type;
        itemTitleInput.value = task.title;
        itemDetailsInput.value = task.details || '';
    } else {
        modalTitle.textContent = `Add ${type === 'note' ? 'Note' : 'Lead'}`;
        itemIdInput.value = '';
        itemTypeInput.value = type;
        itemTitleInput.value = '';
        itemDetailsInput.value = '';
    }
    modal.classList.remove('hidden');
    itemTitleInput.focus();
}

function openEditModal(task) {
    openModal({ type: task.type, task });
}

function closeModal() {
    modal.classList.add('hidden');
}

// Handle modal form submission
modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = itemIdInput.value;
    const type = itemTypeInput.value || 'lead';
    const title = itemTitleInput.value.trim();
    const details = itemDetailsInput.value.trim();
    if (!title) return;

    if (id) {
        // Update existing task
        const existing = tasks.find((t) => t.id === id);
        if (existing) {
            existing.title = title;
            existing.details = details;
        }
    } else {
        // Create new task; default status based on type
        const status = type === 'note' ? 'note' : 'lead-created';
        const newTask = { id: generateId(), title, details, status, type };
        tasks.push(newTask);
    }
    saveTasks();
    renderBoard();
    closeModal();
});

modalCancelBtn.addEventListener('click', () => {
    closeModal();
});

addLeadBtn.addEventListener('click', () => {
    openModal({ type: 'lead' });
});

addNoteBtn.addEventListener('click', () => {
    openModal({ type: 'note' });
});

exportBtn.addEventListener('click', () => {
    const dataStr = JSON.stringify(tasks, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'crm-board-export.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

// Drag and drop handlers
let draggedElement = null;

function handleDragStart(e) {
    draggedElement = this;
    setTimeout(() => {
        this.classList.add('dragging');
    }, 0);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    draggedElement = null;
}

function handleDragOver(e) {
    e.preventDefault();
    const afterElement = getDragAfterElement(this, e.clientY);
    const draggable = draggedElement;
    if (!draggable) return;
    if (afterElement == null) {
        this.appendChild(draggable);
    } else {
        this.insertBefore(draggable, afterElement);
    }
}

function handleDrop(e) {
    e.preventDefault();
    const newStatus = this.parentElement.dataset.columnId;
    if (draggedElement) {
        const id = draggedElement.dataset.id;
        const task = tasks.find((t) => t.id === id);
        if (task && task.status !== newStatus) {
            task.status = newStatus;
            // If a lead is moved into the Notes column, convert it to a note.
            // Existing notes remain notes even if moved elsewhere.
            if (newStatus === 'note' && task.type !== 'note') {
                task.type = 'note';
            }
            saveTasks();
        }
    }
    renderBoard();
}

// Find the card after which to insert the dragged element
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('[draggable="true"]:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Render the board columns and cards
function renderBoard() {
    board.innerHTML = '';
    COLUMNS.forEach((col) => {
        const columnEl = document.createElement('div');
        columnEl.className = 'column';
        columnEl.dataset.columnId = col.id;
        // Column header
        const header = document.createElement('div');
        header.className = 'column-header';
        header.textContent = col.label;
        columnEl.appendChild(header);
        // Column content container
        const content = document.createElement('div');
        content.className = 'column-content';
        // Attach drag event listeners only to lead and note columns (all columns)
        content.addEventListener('dragover', handleDragOver);
        content.addEventListener('drop', handleDrop);
        // Filter tasks for this column
        const colTasks = tasks.filter((t) => t.status === col.id);
        colTasks.forEach((task) => {
            const cardEl = createCard(task);
            content.appendChild(cardEl);
        });
        columnEl.appendChild(content);
        board.appendChild(columnEl);
    });
}

// Initialize
function init() {
    loadTasks();
    renderBoard();
}

// Wait for DOM content to load
document.addEventListener('DOMContentLoaded', init);