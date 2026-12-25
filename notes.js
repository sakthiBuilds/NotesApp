// ===== DOM Elements =====
const noteForm = document.getElementById('noteForm');
const noteTitleInput = document.getElementById('noteTitle');
const noteContentInput = document.getElementById('noteContent');
const formTitle = document.getElementById('formTitle');
const saveBtn = document.getElementById('saveBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const feedbackMsg = document.getElementById('feedbackMsg');

const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const notesGrid = document.getElementById('notesGrid');
const emptyState = document.getElementById('emptyState');
const themeToggle = document.getElementById('themeToggle');

// ===== State & LocalStorage Keys =====
const NOTES_STORAGE_KEY = 'day6_notes_app_data';
const THEME_STORAGE_KEY = 'day6_notes_app_theme';

let notes = loadNotesFromStorage();
let editingNoteId = null;

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  renderNotes();
});

// ===== LocalStorage Helpers =====
function loadNotesFromStorage() {
  const stored = localStorage.getItem(NOTES_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveNotesToStorage() {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

// ===== Feedback Message Helper =====
function showFeedback(message, type) {
  feedbackMsg.textContent = message;
  feedbackMsg.className = `feedback-msg ${type}`;
  setTimeout(() => {
    feedbackMsg.textContent = '';
    feedbackMsg.className = 'feedback-msg';
  }, 3000);
}

// ===== Format Current Timestamp =====
function getFormattedTimestamp() {
  const now = new Date();
  return now.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// ===== Add or Update Note =====
noteForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = noteTitleInput.value.trim();
  const content = noteContentInput.value.trim();

  // Validation: prevent empty title or content
  if (!title || !content) {
    showFeedback('Please enter both a title and note content.', 'error');
    return;
  }

  if (editingNoteId) {
    // Update existing note (Bonus: Edit)
    notes = notes.map((note) =>
      note.id === editingNoteId
        ? {
            ...note,
            title,
            content,
            timestamp: `Edited: ${getFormattedTimestamp()}`
          }
        : note
    );
    showFeedback('Note updated successfully!', 'success');
    resetFormState();
  } else {
    // Create new note object
    const newNote = {
      id: Date.now(),
      title,
      content,
      timestamp: getFormattedTimestamp(),
      createdAt: Date.now()
    };
    notes.unshift(newNote);
    showFeedback('Note saved successfully!', 'success');
    noteForm.reset();
  }

  saveNotesToStorage();
  renderNotes();
});

// ===== Cancel Edit Mode =====
cancelEditBtn.addEventListener('click', () => {
  resetFormState();
});

function resetFormState() {
  editingNoteId = null;
  noteForm.reset();
  formTitle.textContent = 'Create a New Note';
  saveBtn.textContent = 'Save Note';
  cancelEditBtn.classList.add('hidden');
}

// ===== Start Editing a Note =====
function startEditNote(id) {
  const noteToEdit = notes.find((note) => note.id === id);
  if (!noteToEdit) return;

  editingNoteId = id;
  noteTitleInput.value = noteToEdit.title;
  noteContentInput.value = noteToEdit.content;
  formTitle.textContent = 'Edit Note';
  saveBtn.textContent = 'Update Note';
  cancelEditBtn.classList.remove('hidden');

  // Scroll smoothly to the form
  window.scrollTo({ top: 0, behavior: 'smooth' });
  noteTitleInput.focus();
}

// ===== Delete Note =====
function deleteNote(id) {
  const confirmDelete = confirm('Are you sure you want to delete this note?');
  if (!confirmDelete) return;

  notes = notes.filter((note) => note.id !== id);

  // If the deleted note was being edited, reset the form
  if (editingNoteId === id) {
    resetFormState();
  }

  saveNotesToStorage();
  renderNotes();
  showFeedback('Note deleted.', 'success');
}

// ===== Render Notes (with Search & Sort) =====
function renderNotes() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const sortBy = sortSelect.value;

  // 1. Filter by search term
  let filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm) ||
      note.content.toLowerCase().includes(searchTerm)
  );

  // 2. Sort notes
  filteredNotes.sort((a, b) => {
    if (sortBy === 'newest') return b.createdAt - a.createdAt;
    if (sortBy === 'oldest') return a.createdAt - b.createdAt;
    if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
    return 0;
  });

  // 3. Clear grid
  notesGrid.innerHTML = '';

  // 4. Handle Empty State
  if (filteredNotes.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.textContent =
      notes.length === 0
        ? 'No notes yet. Create your first note!'
        : 'No matching notes found.';
    return;
  }

  emptyState.classList.add('hidden');

  // 5. Create and append note cards
  filteredNotes.forEach((note) => {
    const card = document.createElement('article');
    card.className = 'note-card';

    const titleEl = document.createElement('h3');
    titleEl.className = 'note-card-title';
    titleEl.textContent = note.title;

    const contentEl = document.createElement('p');
    contentEl.className = 'note-card-content';
    contentEl.textContent = note.content;

    const footerEl = document.createElement('div');
    footerEl.className = 'note-card-footer';

    const timeEl = document.createElement('span');
    timeEl.className = 'note-timestamp';
    timeEl.textContent = note.timestamp;

    const actionsEl = document.createElement('div');
    actionsEl.className = 'note-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-edit';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => startEditNote(note.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteNote(note.id));

    actionsEl.appendChild(editBtn);
    actionsEl.appendChild(deleteBtn);

    footerEl.appendChild(timeEl);
    footerEl.appendChild(actionsEl);

    card.appendChild(titleEl);
    card.appendChild(contentEl);
    card.appendChild(footerEl);

    notesGrid.appendChild(card);
  });
}

// ===== Search & Sort Event Listeners =====
searchInput.addEventListener('input', renderNotes);
sortSelect.addEventListener('change', renderNotes);

// ===== Dark Mode Toggle (Bonus Feature) =====
function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️ Light Mode';
  }
}

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}); 