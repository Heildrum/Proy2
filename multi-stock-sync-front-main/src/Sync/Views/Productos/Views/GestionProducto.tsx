import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "./GestionProducto.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faUpload, 
  faPlusCircle, 
  faBoxes, 
  faArrowRight 
} from "@fortawesome/free-solid-svg-icons";

const GestionProducto = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Gestión de Productos</h1>
        <p className={styles.subtitle}>
          Controla tu inventario, publica nuevos artículos y gestiona stock masivamente.
        </p>
      </header>

      <div className={styles.grid}>
        {/* CARGA INDIVIDUAL */}
        <div className={styles.card}>
          <div className={`${styles.iconWrapper}`} style={{ backgroundColor: '#ebf8ff', color: '#3182ce' }}>
            <FontAwesomeIcon icon={faPlusCircle} />
          </div>
          <h2 className={styles.cardTitle}>Producto Individual</h2>
          <p className={styles.cardDescription}>
            Carga un producto nuevo de forma manual ingresando todos sus atributos, imágenes y precios directamente a MercadoLibre.
          </p>
          <div className={styles.cardFooter}>
            <button 
              className={`${styles.actionBtn} ${styles.btnIndividual}`}
              onClick={() => navigate("/sync/productos/crear")}
            >
              Crear Nuevo <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>
        </div>

        {/* CARGA MASIVA */}
        <div className={styles.card}>
          <div className={`${styles.iconWrapper}`} style={{ backgroundColor: '#f0fff4', color: '#38a169' }}>
            <FontAwesomeIcon icon={faUpload} />
          </div>
          <h2 className={styles.cardTitle}>Carga Masiva (Excel)</h2>
          <p className={styles.cardDescription}>
            Sincroniza múltiples productos simultáneamente utilizando una plantilla de Excel estandarizada para ahorrar tiempo.
          </p>
          <div className={styles.cardFooter}>
            <button 
              className={`${styles.actionBtn} ${styles.btnMasivo}`}
              onClick={() => navigate("/sync/productos/carga-masiva")}
            >
              Ir a Carga Masiva <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>
        </div>

        {/* GESTIÓN DE PUBLICACIONES */}
        <div className={styles.card}>
          <div className={`${styles.iconWrapper}`} style={{ backgroundColor: '#faf5ff', color: '#805ad5' }}>
            <FontAwesomeIcon icon={faBoxes} />
          </div>
          <h2 className={styles.cardTitle}>Productos Publicados</h2>
          <p className={styles.cardDescription}>
            Visualiza y edita todos tus productos activos. Gestiona stocks, precios y descripciones de tus publicaciones existentes.
          </p>
          <div className={styles.cardFooter}>
            <button 
              className={`${styles.actionBtn} ${styles.btnGestion}`}
              onClick={() => navigate("/sync/productos/editar")}
            >
              Ver Inventario <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestionProducto;
