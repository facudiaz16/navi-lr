
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import ServiceDetail from "./pages/ServiceDetail";
import ProviderProfile from "./pages/ProviderProfile";
import Register from "./pages/Register";
import RegisterSuccess from "./pages/RegisterSuccess";
import Login from "./pages/Login";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import ProviderDashboard from "./pages/ProviderDashboard";
import CreateService from "./pages/CreateService";
import EditService from "./pages/EditService";
import ClientDashboard from "./pages/ClientDashboard";
import Favorites from "./pages/Favorites";
import PublicRoute from "./components/auth/PublicRoute";
import ProviderProfileEdit from "./pages/ProviderProfileEdit";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgotPassword";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUserDetail from "./pages/AdminUserDetail";
import AdminServices from "./pages/AdminServices";
import AdminServiceDetail from "./pages/AdminServiceDetail";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/servicio/:id" element={<ServiceDetail />} />
        <Route path="/proveedor/:id" element={<ProviderProfile />} />
        <Route element={<PublicRoute />}>
  <Route path="/registro" element={<Register />} />
  <Route path="/registro-exitoso" element={<RegisterSuccess />} />
  <Route path="/login" element={<Login />} />
  <Route path="/recuperar-password" element={<ForgotPassword />} />
</Route>
<Route
  path="/reset-password"
  element={<ResetPassword />}
/>

        {/* Rutas para proveedores */}
        <Route element={<ProtectedRoute allowedRoles={["provider"]} />}>
          <Route
            path="/proveedor/panel"
            element={<ProviderDashboard />}
          />
          <Route
          path="/proveedor/perfil"
          element={<ProviderProfileEdit />}
            />
          <Route
            path="/proveedor/nuevo-servicio"
            element={<CreateService />}
          />
          <Route
            path="/proveedor/editar-servicio/:id"
            element={<EditService />}
          />
        </Route>

        {/* Rutas para clientes */}
        <Route element={<ProtectedRoute allowedRoles={["client"]} />}>
          <Route
            path="/cliente/panel"
            element={<ClientDashboard />}
          />
          <Route
            path="/cliente/favoritos"
            element={<Favorites />}
          />
        </Route>
        {/* Rutas para administradores */}
<Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
  <Route
    path="/admin"
    element={<AdminDashboard />}
  />

  <Route
    path="/admin/usuarios/:id"
    element={<AdminUserDetail />}
  />
</Route>
<Route path="/admin/servicios" element={<AdminServices />} />
<Route
  path="/admin/servicios/:id"
  element={<AdminServiceDetail />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
