import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLink, faTrash, faSyncAlt, faCopy, faDatabase } from '@fortawesome/free-solid-svg-icons';
import { SyncData } from '../interface';
import styles from "../Views/ListConexiones/ListConexiones.module.css";

interface Props {
  conexion: SyncData;
  loadingRowId: number | null;
  copyToClipboard: (token: string, message: string) => void;
  confirmDisconnect: (clientId: string, rowId: number) => void;
  testConnection: (clientId: string) => void;
  isOpen: boolean; // Mantener por compatibilidad si es necesario, pero usaremos botones directos
  handleMenuToggle: () => void;
}

const ItemTableConexion: React.FC<Props> = ({
  conexion,
  loadingRowId,
  copyToClipboard,
  confirmDisconnect,
  testConnection,
}) => {
  const noImageSrc = "/assets/img/no_image.jpg";

  return (
    <div className={styles.card}>
      <div className={styles.statusBadge}>Activo</div>
      
      <div className={styles.card__header}>
        <img
          src={conexion.profile_image || noImageSrc}
          alt="Profile"
          className={styles.profileImage}
        />
        <div className={styles.titleGroup}>
          <h3 className={styles.nickname}>{conexion.nickname || "Tienda Sin Nombre"}</h3>
          <span className={styles.clientId}>ID: {conexion.client_id}</span>
        </div>
      </div>

      <div className={styles.card__content}>
        <div className={styles.infoItem}>
          <FontAwesomeIcon icon={faEnvelope} className={styles.infoIcon} />
          {conexion.email}
        </div>
        <div className={styles.infoItem}>
          <FontAwesomeIcon icon={faSyncAlt} className={styles.infoIcon} />
          Actualizado: {new Date(conexion.updated_at).toLocaleDateString()}
        </div>
        <div className={styles.infoItem}>
          <FontAwesomeIcon icon={faDatabase} className={styles.infoIcon} />
          Registro # {conexion.id}
        </div>
      </div>

      <div className={styles.card__actions}>
        <button 
          className={`${styles.actionBtn} ${styles.btnTest}`}
          onClick={() => testConnection(conexion.client_id)}
          title="Refrescar Conexión"
        >
          <FontAwesomeIcon icon={faSyncAlt} />
          Refrescar
        </button>
        
        <button 
          className={`${styles.actionBtn} ${styles.btnCopy}`}
          onClick={() => copyToClipboard(conexion.access_token, "Token copiado al portapapeles!")}
          title="Copiar Token"
        >
          <FontAwesomeIcon icon={faCopy} />
          Token
        </button>

        <button 
          className={`${styles.actionBtn} ${styles.btnDelete}`}
          onClick={() => confirmDisconnect(conexion.client_id, conexion.id)}
          title="Eliminar Conexión"
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
      </div>
      
      {loadingRowId === conexion.id && (
        <div className={styles.loadingOverlay}>
          <div className={styles.spinner}></div>
        </div>
      )}
    </div>
  );
};

export default ItemTableConexion;

