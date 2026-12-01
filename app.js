"use strict";

const STORAGE_KEY = "notes.v1";

const listView = document.getElementById("list-view");
const editView = document.getElementById("edit-view");
const listEl = document.getElementById("notes");
const emptyEl = document.getElementById("empty");
const titleEl = document.getElementById("title");
const bodyEl = document.getElementById("body");

let notes = load();
let currentId = null;

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Render the front page. textContent is used throughout so note text is never parsed as HTML.
function renderList() {
  listEl.replaceChildren();
  const sorted = [...notes].sort((a, b) => b.updated - a.updated);
  for (const n of sorted) {
    const li = document.createElement("li");
    const t = document.createElement("div");
    t.className = "t";
    t.textContent = n.title || "Untitled";
    const p = document.createElement("div");
    p.className = "p";
    p.textContent = n.body.split("\n")[0] || "";
    li.append(t, p);
    li.addEventListener("click", () => openEditor(n.id));
    listEl.append(li);
  }
  emptyEl.hidden = notes.length > 0;
}

function showList() {
  editView.hidden = true;
  listView.hidden = false;
  renderList();
}

function openEditor(id) {
  history.pushState({ edit: id }, "");
  currentId = id;
  const n = notes.find((x) => x.id === id);
  titleEl.value = n.title;
  bodyEl.value = n.body;
  listView.hidden = true;
  editView.hidden = false;
  if (!n.title && !n.body) titleEl.focus();
}

function createNote() {
  const n = { id: newId(), title: "", body: "", updated: Date.now() };
  notes.push(n);
  save();
  openEditor(n.id);
}

// Leave the editor via browser history so the Android back button and the on-screen button behave the same.
function goBack() {
  history.back();
}

// Auto-save on every edit.
function onEdit() {
  const n = notes.find((x) => x.id === currentId);
  if (!n) return;
  n.title = titleEl.value;
  n.body = bodyEl.value;
  n.updated = Date.now();
  save();
}

function closeEditor() {
  // Discard notes that were created but left empty.
  const n = notes.find((x) => x.id === currentId);
  if (n && !n.title.trim() && !n.body.trim()) {
    notes = notes.filter((x) => x !== n);
    save();
  }
  currentId = null;
  showList();
}

function deleteCurrent() {
  if (!confirm("Delete this note?")) return;
  notes = notes.filter((x) => x.id !== currentId);
  save();
  goBack();
}

document.getElementById("add").addEventListener("click", createNote);
document.getElementById("back").addEventListener("click", goBack);
document.getElementById("delete").addEventListener("click", deleteCurrent);
titleEl.addEventListener("input", onEdit);
bodyEl.addEventListener("input", onEdit);

// Android back button / gesture (or goBack) returns to the list.
window.addEventListener("popstate", () => {
  if (!editView.hidden) closeEditor();
});

showList();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
