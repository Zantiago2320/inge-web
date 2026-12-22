import { useEffect, useState } from "react";
import { SESSION_EXPIRED_EVENT, clearSession, getStoredUser } from "./reactApi.js";
import AuthScreen from "./components/AuthScreen.jsx";
import Workspace from "./components/Workspace.jsx";

/** Decide qué se ve: el acceso o la aplicación. */
export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [notice, setNotice] = useState("");

  useEffect(() => {
    function onSessionExpired() {
      setUser(null);
      setNotice("Tu sesión terminó. Inicia sesión nuevamente.");
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, []);

  function signIn(authenticatedUser) {
    setNotice("");
    setUser(authenticatedUser);
  }

  function signOut() {
    clearSession();
    setNotice("");
    setUser(null);
  }

  // Workspace guarda todos los datos de la cuenta: al salir se desmonta y no queda nada en memoria.
  return user
    ? <Workspace onSignOut={signOut} user={user} />
    : <AuthScreen notice={notice} onAuthenticated={signIn} />;
}
