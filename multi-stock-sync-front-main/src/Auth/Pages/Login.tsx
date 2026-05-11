import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import styles from "../Css/Login.module.css";
import { LoadingDinamico } from "../../components/LoadingDinamico/LoadingDinamico";
import { UserContext } from "../../Sync/Context/UserContext";

export const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const userContext = useContext(UserContext);
  if (!userContext) {
    throw new Error("UserContext must be used within a UserProvider");
  }
  const { setUser } = userContext;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/login`,
        { email, password },
      );
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      setUser(response.data.user);
      navigate("/sync/seleccionar-conexion"); // Redirigir a la página de selección de conexión
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Credenciales inválidas");
      } else {
        setError("Error inesperado al iniciar sesión");
      }
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <LoadingDinamico variant="container" />}
      {!loading && (
        <div className={styles.loginContainer}>
          <div className={styles.loginBox__loginContainer}>
            <header className={styles.header__loginBox}>
              <h1 className={styles.title__header}>Multi-Stock-Sync</h1>
              <p>Inicia sesión en tu panel de control</p>
            </header>
            
            <form className={styles.form__loginContainer} onSubmit={handleSubmit}>
              <div className={styles.inputGroup}>
                <label htmlFor="username" className={styles.formLabel}>
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  className={styles.inputCustom}
                  id="username"
                  placeholder="ejemplo@empresa.com"
                  value={email}
                  required
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              <div className={styles.inputGroup}>
                <label htmlFor="password" className={styles.formLabel}>
                  Contraseña
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    className={styles.inputCustom}
                    id="password"
                    placeholder="••••••••"
                    value={password}
                    required
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'rgba(255,255,255,0.4)',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 600
                    }}
                    onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? "OCULTAR" : "MOSTRAR"}
                  </button>
                </div>
              </div>

              {error && <div className={styles.errorAlert}>{error}</div>}

              <button type="submit" className={styles.submitBtn}>
                ENTRAR AL SISTEMA
              </button>

              <Link to="/sync/register" className={styles.registerLink}>
                ¿No tienes cuenta? <span style={{ color: '#4299e1', fontWeight: 600 }}>Regístrate aquí</span>
              </Link>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
