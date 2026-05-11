import { Navigate, Route, Routes } from "react-router-dom";
import ListConexiones from "../Views/ListConexiones/ListConexiones";
import AuthMercadoLibre from "../Views/AuthMercadoLibre/AuthMercadoLibre";
import ConexionesLogin from "../Views/ConexionesLogin/ConexionesLogin";

function RouterConexiones() {
  return (
    <Routes>
      <Route path="/home" element={<ListConexiones />}></Route>
      <Route path="/login" element={<ConexionesLogin />}></Route>
      <Route path="/auth" element={<AuthMercadoLibre />}></Route>
      <Route path="/*" element={<Navigate to="/sync/conexiones/home" />} />
    </Routes>
  );
}
export default RouterConexiones;
