import { Navigate, Route, Routes } from "react-router-dom";

import HomeBodega from "../Views/Home/HomeBodega";
import DetalleBodega from "../Views/DetalleBodega/DetalleBodega";

function RouterBodegas() {
  return (
    <Routes>
      <Route path="/home" element={<HomeBodega />} />
      <Route path="/DetalleBodega/:id" element={<DetalleBodega />} />
      <Route path="/*" element={<Navigate to="/sync/bodegas/home" />} />
    </Routes>
  );
}

export default RouterBodegas;
