// Vista "Ejercicio": registrar, consultar, editar y eliminar sesiones del usuario autenticado.
import { friendlyError } from "./api.js";
import { formatDate, localDate } from "./dates.js";
import { createExercise, deleteExercise, listExercises, updateExercise } from "./entries.js";

// Códigos que acepta el backend (ExerciseService) y el texto que ve el usuario.
const STRENGTH = "PESAS";
const TYPE_LABELS = { CARDIO: "Cardio", YOGA_PILATES: "Yoga o pilates", [STRENGTH]: "Pesas (fuerza)" };
const INTENSITY_LABELS = { BAJA: "Intensidad baja", MEDIA: "Intensidad media", ALTA: "Intensidad alta" };
const MAX_STRENGTH_EXERCISES = 30;

const form = document.querySelector("#exercise-form");
const submitButton = document.querySelector("#exercise-submit");
const cancelButton = document.querySelector("#exercise-cancel");
const formTitle = document.querySelector("#exercise-form-title");
const message = document.querySelector("#exercise-message");
const strengthFields = document.querySelector("#strength-fields");
const strengthRows = document.querySelector("#strength-rows");
const rowTemplate = document.querySelector("#strength-row-template");
const addButton = document.querySelector("#strength-add");
const list = document.querySelector("#exercise-list");
const listMessage = document.querySelector("#exercise-list-message");
const count = document.querySelector("#exercise-count");
const emptyMessage = document.querySelector("#exercise-empty");
const listError = document.querySelector("#exercise-error");

// Cambia al cerrar sesión, para descartar respuestas que lleguen tarde.
let sessionNumber = 0;
let lastRequest = 0;
// Id de la sesión que se está editando; null cuando el formulario crea una nueva.
let editingId = null;
let saving = false;

form.elements.activityType.addEventListener("change", updateTypeFields);
addButton.addEventListener("click", () => addStrengthRow().querySelector("input").focus());
document.querySelector("#exercise-retry").addEventListener("click", loadExercises);
cancelButton.addEventListener("click", () => {
  clearForm();
  showMessage("");
  formTitle.focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("");
  showListMessage("");
  const session = readForm();
  // El navegador da por válido un nombre hecho solo de espacios; el backend no.
  if (!session.activityName || session.strengthExercises?.some((exercise) => !exercise.exerciseName)) {
    showMessage("Escribe un nombre para la actividad y para cada ejercicio.");
    return;
  }

  const startedIn = sessionNumber;
  const id = editingId;
  saving = true;
  updateFormMode();
  try {
    if (id === null) await createExercise(session);
    else await updateExercise(id, session);
    if (startedIn !== sessionNumber) return;
    clearForm();
    showMessage(id === null
      ? "Tu sesión quedó guardada. Gracias por moverte a tu manera."
      : "Tus cambios quedaron guardados.", true);
    loadExercises();
  } catch (error) {
    if (startedIn === sessionNumber) showMessage(friendlyError(error));
  } finally {
    saving = false;
    updateFormMode();
  }
});

clearForm();

/** Pide las sesiones guardadas y actualiza el listado. */
export async function loadExercises() {
  const request = ++lastRequest;
  listError.classList.add("hidden");
  let sessions;
  try {
    sessions = await listExercises();
  } catch (error) {
    if (request !== lastRequest) return;
    document.querySelector("#exercise-error-text").textContent = friendlyError(error);
    listError.classList.remove("hidden");
    return;
  }
  if (request !== lastRequest) return;
  count.textContent = String(sessions.length);
  emptyMessage.classList.toggle("hidden", sessions.length > 0);
  list.replaceChildren(...sessions.map(createSessionCard));
}

/** Borra de la pantalla los datos del usuario al cerrar sesión. */
export function resetExercises() {
  sessionNumber++;
  lastRequest++;
  clearForm();
  showMessage("");
  showListMessage("");
  list.replaceChildren();
  count.textContent = "0";
  emptyMessage.classList.add("hidden");
  listError.classList.add("hidden");
}

function readForm() {
  const values = new FormData(form);
  const minutes = String(values.get("durationMinutes"));
  const session = {
    sessionDate: String(values.get("sessionDate")),
    activityType: String(values.get("activityType")),
    activityName: String(values.get("activityName")).trim(),
    durationMinutes: minutes ? Number(minutes) : null,
    intensity: String(values.get("intensity")),
    notes: String(values.get("notes")).trim() || null
  };
  // El backend rechaza ejercicios de fuerza en cardio o yoga, por eso solo se envían en pesas.
  if (session.activityType === STRENGTH) {
    session.strengthExercises = [...strengthRows.children].map((row) => {
      const field = (name) => row.querySelector(`[data-field="${name}"]`).value;
      return {
        exerciseName: field("exerciseName").trim(),
        sets: Number(field("sets")),
        repetitions: Number(field("repetitions")),
        weightKg: Number(field("weightKg"))
      };
    });
  }
  return session;
}

function clearForm() {
  editingId = null;
  form.reset();
  form.elements.sessionDate.value = localDate();
  strengthRows.replaceChildren();
  updateTypeFields();
  updateFormMode();
}

/** Ajusta el título y los botones según se esté creando, editando o guardando. */
function updateFormMode() {
  const editing = editingId !== null;
  formTitle.textContent = editing ? "Editar sesión" : "¿Qué actividad hiciste?";
  submitButton.disabled = saving;
  submitButton.textContent = saving ? "Guardando…" : editing ? "Guardar cambios" : "Guardar sesión";
  cancelButton.disabled = saving;
  cancelButton.classList.toggle("hidden", !editing);
}

/** Pasa los datos de una sesión guardada al formulario. */
function startEditing(session) {
  if (saving) return;
  clearForm();
  showMessage("");
  showListMessage("");
  editingId = session.id;
  for (const name of ["sessionDate", "activityType", "activityName", "durationMinutes", "intensity", "notes"]) {
    form.elements[name].value = session[name] ?? "";
  }
  for (const exercise of session.strengthExercises) {
    const row = addStrengthRow();
    row.querySelectorAll("[data-field]").forEach((input) => { input.value = exercise[input.dataset.field] ?? ""; });
  }
  updateTypeFields();
  updateFormMode();
  // En celular el formulario está encima de la lista: el foco también lo trae a la vista.
  formTitle.focus();
}

async function removeSession(session, button) {
  if (!window.confirm(`¿Eliminar la sesión “${session.activityName}” del ${formatDate(session.sessionDate)}? Esta acción no se puede deshacer.`)) return;
  const startedIn = sessionNumber;
  showListMessage("");
  button.disabled = true;
  try {
    await deleteExercise(session.id);
    if (startedIn !== sessionNumber) return;
    if (editingId === session.id) clearForm();
    await loadExercises();
    if (startedIn !== sessionNumber) return;
    showListMessage("La sesión se eliminó.", true);
    // El botón pulsado ya no existe: el foco pasa al aviso para no perder el lugar.
    listMessage.focus();
  } catch (error) {
    if (startedIn !== sessionNumber) return;
    showListMessage(`No se pudo eliminar la sesión. ${friendlyError(error)}`);
    button.disabled = false;
  }
}

/** Muestra los campos de fuerza solo en pesas, donde además la duración es opcional. */
function updateTypeFields() {
  const isStrength = form.elements.activityType.value === STRENGTH;
  strengthFields.classList.toggle("hidden", !isStrength);
  // Un fieldset deshabilitado no se valida, así sus campos ocultos no bloquean el formulario.
  strengthFields.disabled = !isStrength;
  form.elements.durationMinutes.required = !isStrength;
  document.querySelector("#duration-optional").classList.toggle("hidden", !isStrength);
  if (isStrength && !strengthRows.children.length) addStrengthRow();
}

function addStrengthRow() {
  const row = rowTemplate.content.firstElementChild.cloneNode(true);
  row.querySelector(".strength-remove").addEventListener("click", () => {
    row.remove();
    updateStrengthRows();
    addButton.focus();
  });
  strengthRows.append(row);
  updateStrengthRows();
  return row;
}

function updateStrengthRows() {
  const rows = [...strengthRows.children];
  rows.forEach((row, index) => {
    row.setAttribute("aria-label", `Ejercicio ${index + 1}`);
    row.querySelector(".strength-title").textContent = `Ejercicio ${index + 1}`;
    const removeButton = row.querySelector(".strength-remove");
    removeButton.setAttribute("aria-label", `Quitar ejercicio ${index + 1}`);
    removeButton.classList.toggle("hidden", rows.length === 1);
  });
  addButton.disabled = rows.length >= MAX_STRENGTH_EXERCISES;
}

function createSessionCard(session) {
  const card = document.createElement("article");
  card.className = "entry-card";
  const details = document.createElement("div");
  details.className = "entry-stats";
  details.append(
    textElement("span", formatDate(session.sessionDate)),
    textElement("span", TYPE_LABELS[session.activityType] ?? session.activityType)
  );
  if (session.durationMinutes) details.append(textElement("span", `${session.durationMinutes} min`));
  if (session.intensity) details.append(textElement("span", INTENSITY_LABELS[session.intensity] ?? session.intensity));
  card.append(textElement("h3", session.activityName, "exercise-name"), details);

  if (session.strengthExercises.length) {
    const exercises = document.createElement("ul");
    exercises.className = "strength-summary";
    for (const exercise of session.strengthExercises) {
      const item = document.createElement("li");
      item.append(textElement("strong", exercise.exerciseName), textElement("span", describeStrength(exercise)));
      exercises.append(item);
    }
    card.append(exercises);
  }
  if (session.notes) card.append(textElement("p", session.notes, "entry-notes"));

  const actions = document.createElement("div");
  actions.className = "card-actions";
  const editButton = actionButton("Editar", session, "card-action");
  editButton.addEventListener("click", () => startEditing(session));
  const deleteButton = actionButton("Eliminar", session, "card-action card-action-delete");
  deleteButton.addEventListener("click", () => removeSession(session, deleteButton));
  actions.append(editButton, deleteButton);
  card.append(actions);
  return card;
}

function actionButton(text, session, className) {
  const button = textElement("button", text, className);
  button.type = "button";
  button.setAttribute("aria-label", `${text} ${session.activityName}, ${formatDate(session.sessionDate)}`);
  return button;
}

function describeStrength({ sets, repetitions, weightKg }) {
  const setsText = `${sets} ${sets === 1 ? "serie" : "series"}`;
  const repetitionsText = `${repetitions} ${repetitions === 1 ? "repetición" : "repeticiones"}`;
  return `${setsText} × ${repetitionsText} · ${weightKg ? `${weightKg} kg` : "sin peso añadido"}`;
}

function showMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle("success", success);
}

function showListMessage(text, success = false) {
  listMessage.textContent = text;
  listMessage.classList.toggle("success", success);
  listMessage.classList.toggle("hidden", !text);
}

function textElement(tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}
