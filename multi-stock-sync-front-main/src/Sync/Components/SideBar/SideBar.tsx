import { useContext } from "react";
import { NavLink } from "react-router-dom";
import styles from "./SideBar.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faBoxOpen,
  faWarehouse,
  faPlug,
  faFolderOpen,
  faHandshake
} from "@fortawesome/free-solid-svg-icons";
import { UserContext } from "../../Context/UserContext";

const SideBar = () => {
  const context = useContext(UserContext);
  const user = context?.user;
  const roleName = user?.rol?.nombre?.toLowerCase() || '';

  const isAdmin = roleName === 'admin' || roleName === 'admin master';
  const isFinanzas = roleName === 'finanzas';
  const isRRHH = roleName === 'rrhh';

  return (
    <div>
      <div className={styles.container}>
        <ul className={styles.NavList}>
          <li>
            <NavLink to={"/sync/home"} className={styles.NavLink}>
              <FontAwesomeIcon icon={faHouse} />
              Inicio
            </NavLink>
          </li>
          <li>
            <NavLink to="/sync/productos/home" className={styles.NavLink}>
              <FontAwesomeIcon icon={faBoxOpen} />
              Productos
            </NavLink>
          </li>
          <li>
            <NavLink to="/sync/bodegas/home" className={styles.NavLink}>
              <FontAwesomeIcon icon={faWarehouse} />
              Bodegas
            </NavLink>
          </li>
          {(isAdmin || isRRHH) && (
            <li>
              <NavLink to="/sync/conexiones/home" className={styles.NavLink}>
                <FontAwesomeIcon icon={faPlug} />
                Conexiones a ML
              </NavLink>
            </li>
          )}
          {(isAdmin || isFinanzas || isRRHH) && (
            <li>
              <NavLink to="/sync/reportes/home" className={styles.NavLink}>
                <FontAwesomeIcon icon={faFolderOpen} />
                Reportes
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/sync/about" className={styles.NavLink}>
              <FontAwesomeIcon icon={faHandshake} />
              Sobre el proyecto <br /> (Developers)
            </NavLink>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SideBar;
