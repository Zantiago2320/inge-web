import { SESSION_EXPIRED_EVENT, clearToken, friendlyError, getToken } from "./api.js";
import { authenticate, deleteAccount, signOut } from "./auth.js";
import { formatDate, localDate } from "./dates.js";
import { createEntry, listEntries, listFoods } from "./entries.js";
import { loadExercises, resetExercises } from "./exercises.js";
import { loadProfile, resetProfile } from "./profile.js";
import { loadStats, resetStats } from "./stats.js";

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
const foodMessage = document.querySelector("#food-message");
const foodError = document.querySelector("#food-error");
const entryFoods = document.querySelector("#entry-foods");
const entryFoodsMessage = document.querySelector("#entry-foods-message");
const entryFoodsError = document.querySelector("#entry-foods-error");
const entryFoodsOptions = document.querySelector("#entry-foods-options");
let authMode = "login";
let currentUser = null;
let lastFoodRequest = 0;
let loadingFoods = false;

document.querySelector("#login-tab").addEventListener("click", () => setAuthMode("login"));
document.querySelector("#register-tab").addEventListener("click", () => setAuthMode("register"));
document.querySelector("#logout-button").addEventListener("click", () => {
  signOut();
  currentUser = null;
  showAuth();
});
window.addEventListener(SESSION_EXPIRED_EVENT, () => {
  signOut();
  currentUser = null;
  showAuth();
  setMessage(authMessage, "Tu sesión terminó. Inicia sesión nuevamente.");
});

document.querySelectorAll(".section-tab").forEach((tab) => {
  tab.addEventListener("click", () => setView(tab.dataset.view));
});
document.querySelector("#food-retry").addEventListener("click", refreshFoods);
document.querySelector("#entry-foods-retry").addEventListener("click", refreshFoods);
entryFoodsOptions.addEventListener("change", updateFoodCount);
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
    notes: String(values.get("notes")).trim() || null,
    foodIds: values.getAll("foodIds").map(Number)
  };

  try {
    await createEntry(entry);
    entryForm.reset();
    entryForm.elements.entryDate.value = localDate();
    entryFoods.open = false;
    updateFoodCount();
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
  resetExercises();
  resetProfile();
  resetStats();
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
  if (entry.foods?.length) {
    const foods = document.createElement("p");
    foods.className = "entry-notes";
    // El grupo va junto al nombre porque un mismo alimento puede estar en dos grupos.
    const names = entry.foods.map((food) => `${food.name} (${food.foodGroup})`);
    foods.textContent = `Alimentos: ${names.sort((a, b) => a.localeCompare(b, "es")).join(", ")}`;
    card.append(foods);
  }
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
  const request = ++lastFoodRequest;
  loadingFoods = true;
  foodCatalog.replaceChildren();
  entryFoodsOptions.replaceChildren();
  updateFoodCount();
  foodError.classList.add("hidden");
  entryFoodsError.classList.add("hidden");
  showFoodMessage("Cargando alimentos…");
  try {
    const foods = await listFoods();
    // Si se pidió el catálogo otra vez mientras cargaba, solo cuenta la última respuesta.
    if (request !== lastFoodRequest) return;
    showFoodMessage(foods.length ? "" : "Todavía no hay alimentos en el catálogo.");
    const groups = Map.groupBy
      ? Map.groupBy(foods, (food) => food.foodGroup)
      : foods.reduce((map, food) => map.set(food.foodGroup, [...(map.get(food.foodGroup) || []), food]), new Map());
    for (const [group, items] of groups) {
      const section = document.createElement("section");
      section.className = "food-group";
      section.setAttribute("aria-label", group);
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
      entryFoodsOptions.append(createFoodOptions(group, items));
    }
  } catch (error) {
    if (request !== lastFoodRequest) return;
    showFoodMessage("");
    document.querySelector("#food-error-text").textContent = friendlyError(error);
    foodError.classList.remove("hidden");
    document.querySelector("#entry-foods-error-text").textContent = friendlyError(error);
    entryFoodsError.classList.remove("hidden");
  } finally {
    if (request === lastFoodRequest) loadingFoods = false;
  }
}

function showFoodMessage(text) {
  foodMessage.textContent = text;
  foodMessage.classList.toggle("hidden", !text);
  entryFoodsMessage.textContent = text;
  entryFoodsMessage.classList.toggle("hidden", !text);
}

// Casillas de un grupo de alimentos para el formulario de Mi día.
function createFoodOptions(group, items) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "food-options";
  const legend = document.createElement("legend");
  legend.textContent = group;
  fieldset.append(legend);
  for (const food of items) {
    const option = document.createElement("label");
    option.className = "food-option";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "foodIds";
    checkbox.value = food.id;
    const name = document.createElement("span");
    name.textContent = food.name;
    option.append(checkbox, name);
    fieldset.append(option);
  }
  return fieldset;
}

function updateFoodCount() {
  const count = entryFoodsOptions.querySelectorAll("input:checked").length;
  document.querySelector("#entry-foods-count").textContent = count
    ? `${count} ${count === 1 ? "elegido" : "elegidos"}`
    : "";
}

function setView(view) {
  const views = {
    entries: document.querySelector("#entries-view"),
    exercises: document.querySelector("#exercises-view"),
    stats: document.querySelector("#stats-view"),
    foods: document.querySelector("#foods-view"),
    profile: document.querySelector("#profile-view"),
    help: document.querySelector("#help-view")
  };
  for (const [name, element] of Object.entries(views)) {
    element.classList.toggle("hidden", name !== view);
  }
  document.querySelectorAll(".section-tab").forEach((tab) => {
    const active = tab.dataset.view === view;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-current", active ? "page" : "false");
    if (active) keepTabVisible(tab);
  });
  if (view === "exercises") loadExercises();
  if (view === "stats") loadStats();
  if (view === "profile") loadProfile();
  // El catálogo se carga al entrar; aquí solo se vuelve a pedir si falló o llegó vacío.
  if ((view === "foods" || view === "entries") && !loadingFoods && !foodCatalog.children.length) refreshFoods();
}

// En celulares las pestañas se deslizan: si la activa quedó fuera de la vista, la acerca.
function keepTabVisible(tab) {
  const bar = tab.parentElement;
  const barBox = bar.getBoundingClientRect();
  const tabBox = tab.getBoundingClientRect();
  if (tabBox.left < barBox.left) bar.scrollLeft -= barBox.left - tabBox.left;
  else if (tabBox.right > barBox.right) bar.scrollLeft += tabBox.right - barBox.right;
}

function stat(text) {
  const item = document.createElement("span");
  item.textContent = text;
  return item;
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
