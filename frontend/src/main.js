import { clearToken, getToken } from "./api.js";
import { authenticate, deleteAccount, signOut } from "./auth.js";
import { createEntry, listEntries, listFoods } from "./entries.js";

const authView = document.querySelector("#auth-view");
const appView = document.querySelector("#app-view");
const authForm = document.querySelector("#auth-form");
const authMessage = document.querySelector("#auth-message");
const entryForm = document.querySelector("#entry-form");
const entryMessage = document.querySelector("#entry-message");
const entriesList = document.querySelector("#entries-list");
const entriesEmpty = document.querySelector("#entries-empty");
const feedback = document.querySelector("#feedback");
const foodCatalog = document.querySelector("#food-catalog");
let authMode = "login";
let currentUser = null;

document.querySelector("#login-tab").addEventListener("click", () => setAuthMode("login"));
document.querySelector("#register-tab").addEventListener("click", () => setAuthMode("register"));
document.querySelector("#logout-button").addEventListener("click", () => {
  signOut();
  currentUser = null;
  showAuth();
});

document.querySelectorAll(".section-tab").forEach((tab) => {
  tab.addEventListener("click", () => setView(tab.dataset.view));
});
document.querySelectorAll("[data-go-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.goView));
});

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage(authMessage);
  const values = new FormData(authForm);
  const payload = {
    email: String(values.get("email")).trim(),
    password: String(values.get("password"))
  };
  if (authMode === "register") payload.name = String(values.get("name")).trim();

  try {
    currentUser = await authenticate(authMode, payload);
    await showApp();
  } catch (error) {
    setMessage(authMessage, error.message);
  }
});

entryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage(entryMessage);
  const values = new FormData(entryForm);
  const entry = {
    entryDate: String(values.get("entryDate")),
    sleepHours: Number(values.get("sleepHours")),
    waterGlasses: Number(values.get("waterGlasses")),
    mood: String(values.get("mood")) || null,
    notes: String(values.get("notes")).trim() || null
  };

  try {
    await createEntry(entry);
    entryForm.reset();
    entryForm.elements.entryDate.value = localDate();
    setMessage(entryMessage, "Tu registro quedó guardado. Gracias por hacer una pausa.", true);
    await refreshEntries();
  } catch (error) {
    setMessage(entryMessage, error.message);
  }
});

document.querySelector("#delete-account-button").addEventListener("click", async () => {
  const confirmed = window.confirm("¿Eliminar tu cuenta y todos tus registros asociados? Esta acción no se puede deshacer.");
  if (!confirmed) return;
  try {
    await deleteAccount();
    currentUser = null;
    showAuth();
  } catch (error) {
    window.alert(`No se pudo eliminar la cuenta: ${error.message}`);
  }
});

function setAuthMode(mode) {
  authMode = mode;
  const registering = mode === "register";
  document.querySelector("#name-field").classList.toggle("hidden", !registering);
  authForm.elements.name.required = registering;
  authForm.elements.password.autocomplete = registering ? "new-password" : "current-password";
  document.querySelector("#auth-title").textContent = registering ? "Empecemos con calma" : "Qué bueno verte";
  document.querySelector("#auth-subtitle").textContent = registering
    ? "Crea tu cuenta para guardar tus registros de forma privada."
    : "Ingresa para continuar con tu registro.";
  document.querySelector("#auth-submit").textContent = registering ? "Crear mi cuenta" : "Iniciar sesión";
  document.querySelector("#login-tab").classList.toggle("active", !registering);
  document.querySelector("#register-tab").classList.toggle("active", registering);
  document.querySelector("#login-tab").setAttribute("aria-selected", String(!registering));
  document.querySelector("#register-tab").setAttribute("aria-selected", String(registering));
  clearMessage(authMessage);
}

async function showApp() {
  authView.classList.add("hidden");
  appView.classList.remove("hidden");
  setView("help");
  document.querySelector("#logout-button").classList.remove("hidden");
  document.querySelector("#greeting").textContent = `Hola, ${currentUser?.name || "qué bueno verte"}.`;
  document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("es", {
    weekday: "long", day: "numeric", month: "long"
  }).format(new Date());
  entryForm.elements.entryDate.value = localDate();
  await Promise.all([refreshEntries(), refreshFoods()]);
}

function showAuth() {
  appView.classList.add("hidden");
  authView.classList.remove("hidden");
  document.querySelector("#logout-button").classList.add("hidden");
  authForm.reset();
  setAuthMode("login");
}

async function refreshEntries() {
  try {
    const entries = await listEntries();
    entriesList.replaceChildren();
    document.querySelector("#entry-count").textContent = String(entries.length);
    entriesEmpty.classList.toggle("hidden", entries.length > 0);
    for (const entry of entries) entriesList.append(createEntryCard(entry));
    renderFeedback(entries);
  } catch (error) {
    entriesEmpty.textContent = error.message;
    entriesEmpty.classList.remove("hidden");
  }
}

function createEntryCard(entry) {
  const card = document.createElement("article");
  card.className = "entry-card";
  const date = document.createElement("p");
  date.className = "entry-date";
  date.textContent = formatDate(entry.entryDate);
  const stats = document.createElement("div");
  stats.className = "entry-stats";
  stats.append(
    stat(`☾ ${entry.sleepHours} h de sueño`),
    stat(`◌ ${entry.waterGlasses} vasos de agua`)
  );
  if (entry.mood) stats.append(stat(`· ${entry.mood}`));
  card.append(date, stats);
  if (entry.notes) {
    const notes = document.createElement("p");
    notes.className = "entry-notes";
    notes.textContent = entry.notes;
    card.append(notes);
  }
  return card;
}

function renderFeedback(entries) {
  const todayEntry = entries.find((entry) => entry.entryDate === localDate());
  feedback.classList.toggle("hidden", !todayEntry);
  if (!todayEntry) return;
  let message = `Registraste ${todayEntry.waterGlasses} vasos de agua. Escucha tu sed y tu contexto; cada día puede ser distinto.`;
  if (todayEntry.sleepHours < 6) {
    message = "Dormiste menos de 6 horas. Si te es posible, priorizar el descanso puede ser un gesto amable contigo.";
  } else if (todayEntry.sleepHours >= 7 && todayEntry.sleepHours <= 9) {
    message = "Registraste entre 7 y 9 horas de sueño. Ojalá el descanso te haya sentado bien.";
  }
  feedback.textContent = message;
}

async function refreshFoods() {
  try {
    const foods = await listFoods();
    foodCatalog.replaceChildren();
    const groups = Map.groupBy
      ? Map.groupBy(foods, (food) => food.foodGroup)
      : foods.reduce((map, food) => map.set(food.foodGroup, [...(map.get(food.foodGroup) || []), food]), new Map());
    for (const [group, items] of groups) {
      const section = document.createElement("section");
      section.className = "food-group";
      const title = document.createElement("h3");
      title.textContent = group;
      section.append(title);
      for (const food of items) {
        const item = document.createElement("div");
        item.className = "food-item";
        const name = document.createElement("strong");
        name.textContent = food.name;
        item.append(name);
        if (food.description) {
          const description = document.createElement("p");
          description.textContent = food.description;
          item.append(description);
        }
        section.append(item);
      }
      foodCatalog.append(section);
    }
  } catch (error) {
    setMessage(document.querySelector("#food-message"), error.message);
  }
}

function setView(view) {
  const views = {
    entries: document.querySelector("#entries-view"),
    foods: document.querySelector("#foods-view"),
    help: document.querySelector("#help-view")
  };
  for (const [name, element] of Object.entries(views)) {
    element.classList.toggle("hidden", name !== view);
  }
  document.querySelectorAll(".section-tab").forEach((tab) => {
    const active = tab.dataset.view === view;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-current", active ? "page" : "false");
  });
}

function stat(text) {
  const item = document.createElement("span");
  item.textContent = text;
  return item;
}

function localDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(`${value}T12:00:00`));
}

function setMessage(element, message, success = false) {
  element.textContent = message;
  element.classList.toggle("success", success);
}

function clearMessage(element) {
  element.textContent = "";
  element.classList.remove("success");
}

if (getToken()) {
  currentUser = null;
  showApp().catch((error) => {
    clearToken();
    showAuth();
    setMessage(authMessage, error.message);
  });
}
