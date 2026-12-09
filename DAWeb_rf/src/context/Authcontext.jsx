import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "segundum_auth";

export const AuthProvider = ({ children }) => {
  // Recupera la sesión si se recarga la página (F5)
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

    const newSession = {
      token: data.token,
      user: {
        id: data.id,
        email: email,
        nombreCompleto: data.nombreCompleto,
        roles: data.roles,
      },
    };

    setSession(newSession);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSession));
    return newSession.user;
  };

  const logout = async () => {
    if (session) {
      await fetch("/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.token}` },
      });
    }
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const isAdmin = session
    ? session.user.roles.some(
        (r) => r.toUpperCase() === "ADMINISTRADOR"
      )
    : false;

  return (
    <AuthContext.Provider
      value={{
        user: session ? session.user : null,
        token: session ? session.token : null,
        isAuthenticated: session !== null,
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