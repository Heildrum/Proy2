import { Navigate, Route, Routes } from "react-router-dom";
import GestionProducto from "../Views/GestionProducto";
import CrearProducto from "../Views/components/CrearProducto";
import CargaMasiva from "../Views/CargaMasiva";
import EditarProducto from "../Views/EditarProducto"; // ✅ faltaba

const RouterProducto = () => {
  return (
    <Routes>
      <Route path="/" element={<GestionProducto />} />
      <Route path="/home" element={<GestionProducto />} />
      <Route path="/crear" element={<CrearProducto />} />
      <Route path="/carga-masiva" element={<CargaMasiva />} />
      <Route path="/editar" element={<EditarProducto />} />
      <Route path="/*" element={<Navigate to="/sync/productos/home" />} />
    </Routes>
  );
};

export default RouterProducto;
