import { Navigate, Route, Routes } from "react-router-dom";
import LayoutSync from "../Layout/LayoutSync";
import RouterProductos from "../Views/Productos/Router/RouterProducto";
import RouterBodegas from "../Views/Bodegas/Router/RouterBodega";
import RouterConexiones from "../Views/Conexiones/Router/RouterConexiones";
import RouterReportes from "../Views/Reportes/Router/RouterReportes";
import RouterCompania from "../Views/Compania/Router/RouterCompania";
import Info from "../Views/Info/Info";
import HomeSync from "../Views/Home/HomeSync";
import About from "../Views/About/About";
import { Login } from "../../Auth/Pages";
import Register from "../../Auth/Pages/Register";
import Logout from "../../Auth/Pages/Logout";
import SeleccionConexion from "../Views/SeleccionConexion/SeleccionConexion";
import GestionEnvios from "../Views/GestionEnvios/GestionEnvios"; // ✅ Nuevo
import RouterGestionEnvio from "../Views/GestionEnvios/Router/RouterGestionEnvio";
import RouterPuntodeVenta from "../Views/PuntoVenta/Router/RouterPuntodeVenta";
import { PrivateRoute } from "../../router/PrivateRoute";
import { PublicRoute } from "../../router/PublicRoute";

function RouterSync() {
  return (
    <LayoutSync>
      <Routes>
        {/* Rutas Públicas (Solo accesibles sin token) */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Rutas Privadas Sensibles (Role Guards) */}
        <Route element={<PrivateRoute allowedRoles={['admin', 'admin master', 'rrhh']} />}>
          <Route path="/conexiones/*" element={<RouterConexiones />} />
        </Route>

        <Route element={<PrivateRoute allowedRoles={['admin', 'admin master', 'finanzas', 'rrhh']} />}>
          <Route path="/reportes/*" element={<RouterReportes />} />
        </Route>

        {/* Rutas Privadas Comunes (Requieren solo token) */}
        <Route element={<PrivateRoute />}>
          <Route path="/home" element={<HomeSync />} />
          <Route path="/productos/*" element={<RouterProductos />} />
          <Route path="/companias/*" element={<RouterCompania />} />
          <Route path="/bodegas/*" element={<RouterBodegas />} />
          <Route path="/info" element={<Info />} />
          <Route path="/envios/*" element={<RouterGestionEnvio />} />
          <Route path="/envios" element={<GestionEnvios />} />
          <Route path="/punto-de-venta/*" element={<RouterPuntodeVenta />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="/about" element={<About />} />
          <Route path="/seleccionar-conexion" element={<SeleccionConexion />} />
        </Route>

        <Route path="/*" element={<Navigate to="/sync/home" />} />
      </Routes>
    </LayoutSync>
  );
}

export default RouterSync;
