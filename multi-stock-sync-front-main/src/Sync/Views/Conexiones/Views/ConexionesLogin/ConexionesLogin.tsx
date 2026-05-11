import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./ConexionesLogin.module.css";
import { LoadingDinamico } from "../../../../../components/LoadingDinamico/LoadingDinamico";
import axiosInstance from "../../../../../axiosConfig";
import axios from "axios";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

const ConexionesLogin: React.FC = () => {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId.trim() || !clientSecret.trim()) {
      MySwal.fire({
        title: "Atención",
        text: "Client ID y Client Secret son campos obligatorios.",
        icon: "warning",
      });
      return;
    }

    setLoading(true);

    try {
      const url = `${import.meta.env.VITE_API_URL}/mercadolibre/login`; // POST al backend (/auth/login original)
      const response = await axiosInstance.post(url, {
        client_id: clientId,
        client_secret: clientSecret,
      });

      if (response.data.status === "success") {
        // Redirigir a la URL de Auth provista por Mercado Libre/Backend
        window.location.href = response.data.redirect_url;
      } else {
        MySwal.fire({
          title: "Error",
          text: response.data.message || "Error al validar credenciales",
          icon: "error",
        });
      }
    } catch (err: unknown) {
      console.error("Error validando credenciales:", err);
      let errorMessage = "Ocurrió un error al intentar iniciar sesión en Mercado Libre.";
      
      if (axios.isAxiosError(err)) {
        errorMessage = err.response?.data?.message || errorMessage;
      }

      MySwal.fire({
        title: "Error",
        text: errorMessage,
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingDinamico variant="container" />;
  }

  return (
    <div className={styles.main__container}>
      <div className={styles.login__box}>
        <img
          src="/assets/img/Mercado_Libre_logo.svg"
          alt="Mercado Libre Logo"
          className={styles.logo}
        />
        <h2 className={styles.title}>Vincular Cuenta</h2>
        <p className={styles.subtitle}>
          Configura la conexión oficial con tu tienda de Mercado Libre para sincronizar stock y ventas automáticamente.
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.form__group}>
            <label htmlFor="clientId">Client ID (APP_ID)</label>
            <input
              type="text"
              id="clientId"
              className={styles.inputCustom}
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="Ej. 1234567890123456"
            />
          </div>
          <div className={styles.form__group}>
            <label htmlFor="clientSecret">Client Secret</label>
            <input
              type="password"
              id="clientSecret"
              className={styles.inputCustom}
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="••••••••••••••••"
            />
          </div>

          <div className={styles.form__actions}>
            <button type="submit" className={styles.btnPrimary}>
              VALIDAR Y CONTINUAR
            </button>
            <Link to="/sync/conexiones/home" className={styles.btnSecondary}>
              CANCELAR VINCULACIÓN
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConexionesLogin;
