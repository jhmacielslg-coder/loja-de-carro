import { createContext, useContext, useState } from "react";

const STORAGE_KEY = "loja_carro_auth";
const AuthContext = createContext(null);

function loadSavedAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { token: null, role: null, user: null };
  } catch {
    return { token: null, role: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSavedAuth);

  function saveSession({ token, role, user }) {
    const next = { token, role, user };
    setAuth(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function updateUser(user) {
    setAuth((prev) => {
      const next = { ...prev, user };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  function logout() {
    const empty = { token: null, role: null, user: null };
    setAuth(empty);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider
      value={{
        token: auth.token,
        role: auth.role,
        user: auth.user,
        isAuthenticated: Boolean(auth.token && auth.user),
        isStore: auth.role === "store",
        isClient: auth.role === "client",
        saveSession,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return ctx;
}
