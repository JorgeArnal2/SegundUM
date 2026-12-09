import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, rol }) => {
  const { isAuthenticated, isAdmin } = useAuth();

  // 1. Si no tiene sesión iniciada, al login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si la ruta es de admin y entra un usuario normal, a la home
  if (rol === "ADMINISTRADOR" && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // 3. Si la ruta es de usuario normal y entra un admin, a su panel
  if (rol === "USUARIO" && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  // 4. Si cumple las condiciones, renderiza la página que envuelve
  return children;
};

export default ProtectedRoute;
