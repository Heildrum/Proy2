import React, { useEffect, useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import { Link } from "react-router-dom";
import styles from "./ListConexiones.module.css";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { LoadingDinamico } from "../../../../../components/LoadingDinamico/LoadingDinamico";
import ItemTableConexion from "../../Components/ItemTableConexion";
import { SyncData } from "../../interface";
import { copyToClipboard } from "../../helpers";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faStore, faHome } from "@fortawesome/free-solid-svg-icons";
import axiosInstance from "../../../../../axiosConfig";
const MySwal = withReactContent(Swal);

const ListConexiones: React.FC = () => {
  const [conexiones, setConexiones] = useState<SyncData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingRowId, setLoadingRowId] = useState<number | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const API_URL = `${import.meta.env.VITE_API_URL}/mercadolibre/credentials`;

  const confirmDisconnect = async (clientId: string, rowId: number) => {
    const result = await MySwal.fire({
      title: "¿Está seguro que desea desconectar esta conexión?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, desconectar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c53030",
    });

    if (result.isConfirmed) {
      setLoadingRowId(rowId);
      await disconnectConexion(clientId);
    }
  };

  const disconnectConexion = async (clientId: string) => {
    if (!clientId) return;
    const url = `${import.meta.env.VITE_API_URL}/mercadolibre/credentials/${clientId}`;
    MySwal.fire({
      title: "Desconectando",
      text: "Por favor, espere mientras se desconecta la conexión...",
      icon: "info",
      showConfirmButton: false,
      allowOutsideClick: false,
    });

    try {
      const response = await axiosInstance.delete(url);
      if (response.data.status === "success") {
        setConexiones(
          conexiones.filter((conexion) => conexion.client_id !== clientId),
        );
        await MySwal.fire({
          title: "Éxito",
          text: response.data.message,
          icon: "success",
        });
      } else {
        await MySwal.fire({
          title: "Error",
          text: response.data.error,
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Error al desconectar la conexión:", error);
      await MySwal.fire({
        title: "Error",
        text: "Error al desconectar la conexión",
        icon: "error",
      });
    } finally {
      setLoadingRowId(null);
    }
  };

  const testConnection = async (clientId: string) => {
    const url = `${import.meta.env.VITE_API_URL}/mercadolibre/test-connection/${clientId}`;
    MySwal.fire({
      title: "Refrescar Conexión",
      text: "Refrescando la conexión...",
      icon: "info",
      showConfirmButton: false,
      allowOutsideClick: false,
    });
    try {
      const response = await axiosInstance.get(url);
      if (response.data.status === "success") {
        MySwal.fire({
          title: "Éxito",
          text: response.data.message,
          icon: "success",
        });
      } else {
        MySwal.fire({
          title: "Error",
          text: `Error en la conexión: ${response.data.message}`,
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Error al probar la conexión:", error);
      MySwal.fire({
        title: "Error",
        text: "Ocurrió un error al intentar probar la conexión.",
        icon: "error",
      });
    }
  };

  const handleMenuToggle = (id: number) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  useEffect(() => {
    const fetchConexiones = async () => {
      try {
        const response = await axiosInstance.get(API_URL);
        if (response.data.status === "success") {
          setConexiones(response.data.data);
        }
      } catch (error) {
        console.error("Error al obtener conexiones:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchConexiones();
  }, [API_URL]);

  if (loading) {
    return <LoadingDinamico variant="container" />;
  }

  return (
    <div className={styles.main__container}>
      <header className={styles.container__header}>
        <h1 className={styles.header__title}>
          Conexiones a MercadoLibre
        </h1>
        <p className={styles.header__subtitle}>
          Administra las tiendas vinculadas y sincronización de stock.
        </p>
      </header>

      {conexiones.length === 0 ? (
        <div className={styles.emptyState}>
          <img src="/assets/img/icons/link_notfound.svg" alt="No Connections" />
          <strong>
            No se han encontrado conexiones. Empieza agregando tu primera tienda de MercadoLibre.
          </strong>
        </div>
      ) : (
        <div className={styles.gridContainer}>
          {conexiones.map((conexion) => (
            <ItemTableConexion
              key={conexion.id}
              conexion={conexion}
              loadingRowId={loadingRowId}
              copyToClipboard={copyToClipboard}
              confirmDisconnect={confirmDisconnect}
              testConnection={testConnection}
              isOpen={openDropdownId === conexion.id}
              handleMenuToggle={() => handleMenuToggle(conexion.id)}
            />
          ))}
        </div>
      )}

      <footer className={styles.container__footer}>
        <Link to="/sync/conexiones/login" className={`${styles.footerBtn} ${styles.btnPrimary}`}>
          <FontAwesomeIcon icon={faPlus} />
          Agregar Conexión
        </Link>
        <Link to="/sync/conexiones/auth" className={`${styles.footerBtn} ${styles.btnSecondary}`}>
          <FontAwesomeIcon icon={faStore} />
          Tienda Default
        </Link>
        <Link to="/sync/home" className={`${styles.footerBtn} ${styles.btnSecondary}`}>
          <FontAwesomeIcon icon={faHome} />
          Inicio
        </Link>
      </footer>
    </div>
  );
};

export default ListConexiones;

