
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function PublicRoute() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user?.role === "provider") {
    return <Navigate to="/proveedor/panel" replace />;
  }

  if (isAuthenticated && user?.role === "client") {
    return <Navigate to="/cliente/panel" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;
