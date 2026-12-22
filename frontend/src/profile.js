// Vista "Perfil": consulta y edición de los datos del usuario autenticado.
import { SESSION_EXPIRED_EVENT, friendlyError, getUser } from "./api.js";
import { getProfile, updateProfile } from "./entries.js";

// Niveles que acepta el backend (UserProfileService) y el texto que ve el usuario.
const ACTIVITY_LABELS = { SEDENTARIO: "Sedentario", MODERADO: "Moderado", ACTIVO: "Activo" };
const NOT_SET = "Sin indicar";
const UNKNOWN_USER = "Se mostrará cuando vuelvas a iniciar sesión";

const content = document.querySelector("#profile-content");
const form = document.querySelector("#profile-form");
const submitButton = document.querySelector("#profile-submit");
const message = document.querySelector("#profile-message");
const loadError = document.querySelector("#profile-error");

// Cambia en cada carga y al cerrar sesión, para descartar respuestas que lleguen tarde.
let lastRequest = 0;
let saving = false;
// Indica si hay cambios escritos sin guardar, para no pisarlos al volver a la pestaña.
let hasChanges = false;

form.addEventListener("input", () => {
  hasChanges = true;
  showMessage("");
});
document.querySelector("#profile-retry").addEventListener("click", loadProfile);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("");
  const request = ++lastRequest;
  setSaving(true);
  try {
    const profile = await updateProfile(readForm());
    if (request !== lastRequest) return;
    showProfile(profile);
    showMessage("Tu perfil quedó guardado.", true);
  } catch (error) {
    if (request === lastRequest && !handleExpiredSession(error)) showMessage(friendlyError(error));
  } finally {
    setSaving(false);
  }
});

/** Pide el perfil guardado y lo muestra, tanto en el resumen como en el formulario. */
export async function loadProfile() {
  if (saving || hasChanges) return;
  const request = ++lastRequest;
  showMessage("");
  loadError.classList.add("hidden");
  try {
    const profile = await getProfile();
    // Si se empezó a escribir mientras cargaba, se respeta lo escrito.
    if (request !== lastRequest || hasChanges) return;
    showProfile(profile);
    content.classList.remove("hidden");
  } catch (error) {
    if (request !== lastRequest || handleExpiredSession(error)) return;
    // Sin los datos actuales no se ofrece el formulario: guardarlo vacío los borraría.
    content.classList.add("hidden");
    document.querySelector("#profile-error-text").textContent = friendlyError(error);
    loadError.classList.remove("hidden");
  }
}

/** Borra de la pantalla los datos del usuario al cerrar sesión. */
export function resetProfile() {
  lastRequest++;
  setSaving(false);
  showProfile({ weightKg: null, heightCm: null, activityLevel: null });
  showMessage("");
  content.classList.add("hidden");
  loadError.classList.add("hidden");
}

function showProfile({ weightKg, heightCm, activityLevel }) {
  // El nombre y el correo llegan al iniciar sesión; /api/profile no los incluye.
  const user = getUser();
  setText("#profile-name", user?.name ?? UNKNOWN_USER);
  setText("#profile-email", user?.email ?? UNKNOWN_USER);
  setText("#profile-weight", weightKg === null ? NOT_SET : `${weightKg} kg`);
  setText("#profile-height", heightCm === null ? NOT_SET : `${heightCm} cm`);
  setText("#profile-activity", activityLevel === null ? NOT_SET : ACTIVITY_LABELS[activityLevel] ?? activityLevel);

  form.elements.weightKg.value = weightKg ?? "";
  form.elements.heightCm.value = heightCm ?? "";
  form.elements.activityLevel.value = activityLevel ?? "";
  hasChanges = false;
}

/** Un campo vacío se envía como null, que es como el backend guarda un dato sin indicar. */
function readForm() {
  const { weightKg, heightCm, activityLevel } = form.elements;
  return {
    weightKg: weightKg.value === "" ? null : Number(weightKg.value),
    heightCm: heightCm.value === "" ? null : Number(heightCm.value),
    activityLevel: activityLevel.value || null
  };
}

/** Si el backend ya no acepta el token, avisa a main.js para volver al inicio de sesión. */
function handleExpiredSession(error) {
  if (error.status !== 401) return false;
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  return true;
}

function setSaving(value) {
  saving = value;
  submitButton.disabled = value;
  submitButton.textContent = value ? "Guardando…" : "Guardar perfil";
}

function showMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle("success", success);
}

function setText(selector, text) {
  document.querySelector(selector).textContent = text;
}
