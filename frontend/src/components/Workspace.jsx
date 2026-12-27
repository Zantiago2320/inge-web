import { useEffect, useLayoutEffect, useState } from "react";
import {
  createEntry,
  createExercise,
  deleteEntry,
  deleteExercise,
  getProfile,
  getSuggestions,
  listEntries,
  listExercises,
  listFoods,
  updateEntry,
  updateExercise,
  updateProfile
} from "../data.js";
import { useResource } from "../useResource.js";
import AppShell from "./AppShell.jsx";
import Dashboard from "./Dashboard.jsx";
import Entries from "./Entries.jsx";
import Exercises from "./Exercises.jsx";
import Foods from "./Foods.jsx";
import Help from "./Help.jsx";
import History from "./History.jsx";
import Profile from "./Profile.jsx";
import Stats from "./Stats.jsx";

const PAGES = new Set(["dashboard", "entries", "history", "exercises", "stats", "foods", "profile", "help"]);

function pageFromHash() {
  const page = window.location.hash.slice(1);
  return PAGES.has(page) ? page : "dashboard";
}

/** Aplicación de la persona que inició sesión: sus datos y la sección que está viendo. */
export default function Workspace({ user, onSignOut }) {
  const [activePage, setActivePage] = useState(pageFromHash);
  const entries = useResource(listEntries);
  const exercises = useResource(listExercises);
  const foods = useResource(listFoods);
  const profile = useResource(getProfile);
  const suggestions = useResource(getSuggestions);

  useEffect(() => {
    function syncPage() {
      setActivePage(pageFromHash());
    }
    if (window.location.hash !== `#${activePage}`) {
      window.history.replaceState(null, "", `#${activePage}`);
    }
    window.addEventListener("hashchange", syncPage);
    window.addEventListener("popstate", syncPage);
    return () => {
      window.removeEventListener("hashchange", syncPage);
      window.removeEventListener("popstate", syncPage);
    };
  }, []);

  useEffect(() => {
    if (window.location.hash !== `#${activePage}`) {
      window.history.pushState(null, "", `#${activePage}`);
    }
  }, [activePage]);

  useLayoutEffect(() => { window.scrollTo(0, 0); }, [activePage]);

  async function saveEntry(payload, id) {
    if (id) await updateEntry(id, payload);
    else await createEntry(payload);
    await Promise.all([entries.reload(), suggestions.reload()]);
  }

  async function removeEntry(entry) {
    await deleteEntry(entry.id);
    await Promise.all([entries.reload(), suggestions.reload()]);
  }

  async function saveExercise(payload, id) {
    if (id) await updateExercise(id, payload);
    else await createExercise(payload);
    await Promise.all([exercises.reload(), suggestions.reload()]);
  }

  async function removeExercise(session) {
    await deleteExercise(session.id);
    await Promise.all([exercises.reload(), suggestions.reload()]);
  }

  async function saveProfile(payload) {
    profile.setData(await updateProfile(payload));
  }

  return (
    <AppShell activePage={activePage} onNavigate={setActivePage} onSignOut={onSignOut} user={user}>
      {activePage === "dashboard" && <Dashboard entries={entries} onNavigate={setActivePage} suggestions={suggestions} user={user} />}
      {activePage === "history" && <History entries={entries} onNavigate={setActivePage} />}
      {activePage === "stats" && <Stats entries={entries} />}
      {activePage === "foods" && <Foods foods={foods} />}
      {activePage === "help" && <Help onNavigate={setActivePage} />}
      {/* Los formularios siguen montados al cambiar de sección para no perder lo que se está escribiendo. */}
      <div hidden={activePage !== "entries"}><Entries entries={entries} foods={foods} onDelete={removeEntry} onSave={saveEntry} /></div>
      <div hidden={activePage !== "exercises"}><Exercises onDelete={removeExercise} onSave={saveExercise} sessions={exercises} /></div>
      <div hidden={activePage !== "profile"}><Profile onAccountDeleted={onSignOut} onSave={saveProfile} profile={profile} user={user} /></div>
    </AppShell>
  );
}
