import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "segundum_auth";

export const AuthProvider = ({ children }) => {
  // Recupera la sesión si el usuario recarga la página (F5)
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    const response = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error("Correo electrónico o clave incorrectos");
    }

    const data = await response.json();

    // Normalizamos roles por si el backend devuelve un array o un texto suelto
    const roles = Array.isArray(data.roles)
      ? data.roles
      : data.roles
        ? [data.roles]
        : data.rol
          ? [data.rol]
          : [];

    const newSession = {
      token: data.token,
      user: {
        id: data.id,
        email: data.email || email,
        nombre: data.nombre || "",
        roles,
      },
    };

    setSession(newSession);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSession));
    return newSession.user; // Devolvemos el usuario para redirigir sin bugs
  };

  const logout = async () => {
    try {
      await fetch("/auth/logout", {
        method: "POST",
        headers: session?.token
          ? { Authorization: `Bearer ${session.token}` }
          : {},
      });
    } finally {
      setSession(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const isAdmin = (session?.user?.roles ?? []).some((r) => {
    const rol = r.toUpperCase();
    return rol === "ADMIN" || rol === "ADMINISTRADOR";
  });

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: Boolean(session?.token),
        isAdmin,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
