import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import styles from "./NavbarSync.module.css";
import { UserContext } from "../../Context/UserContext";

const Navbar = () => {
  const userContext = useContext(UserContext);
  if (!userContext) {
    throw new Error("UserContext must be used within a UserProvider");
  }
  const { user, setUser } = userContext;
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/sync/logout");
    setUser(null);
  };

  return (
    <nav className={styles.navbar}>
      <Link to="/sync/home" className={styles.logoLink}>
        <img src="/assets/img/logo/logo-blanco-text.svg" alt="Logo" className={styles.logoImage} />
      </Link>
      
      <div className={styles.userInfo}>
        {user ? (
          <>
            <span className={styles.userName}>
              {user.nombre} {user.apellidos}
            </span>
            <button className={styles.logoutBtn} onClick={handleLogout}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <div className={styles.authButtons}>
            <Link to="/sync/login" className={`${styles.authBtn} ${styles.btnOutline}`}>Iniciar sesión</Link>
            <Link to="/sync/register" className={`${styles.authBtn} ${styles.btnPrimary}`}>Registrarse</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
