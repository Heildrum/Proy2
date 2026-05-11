import { Navigate, Outlet } from "react-router-dom";

interface PrivateRouteProps {
  allowedRoles?: string[];
}

export const PrivateRoute = ({ allowedRoles }: PrivateRouteProps) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/sync/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        const roleName = user?.rol?.nombre?.toLowerCase() || '';
        if (!allowedRoles.includes(roleName)) {
          return <Navigate to="/sync/home" replace />;
        }
      } catch {
        return <Navigate to="/sync/login" replace />;
      }
    } else {
      return <Navigate to="/sync/login" replace />;
    }
  }

  return <Outlet />;
};
