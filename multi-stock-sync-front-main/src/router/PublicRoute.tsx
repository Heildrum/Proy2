import { Navigate, Outlet } from "react-router-dom";

export const PublicRoute = () => {
  const token = localStorage.getItem("token");

  if (token) {
    // Si ya está logueado, lo redirigimos al home del sistema
    return <Navigate to="/sync/home" replace />;
  }

  return <Outlet />;
};
