import React, { useEffect, useState } from 'react';
import axios from 'axios';
import styles from './Info.module.css';
import { Link } from 'react-router-dom';
import { LoadingDinamico } from '../../../components/LoadingDinamico/LoadingDinamico';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faDatabase, 
    faMemory, 
    faHdd, 
    faClock, 
    faCheckCircle,
    faArrowLeft,
    faMicrochip
} from '@fortawesome/free-solid-svg-icons';

const Info: React.FC = () => {
    const [info, setInfo] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchInfo = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/info`);
                setInfo(response.data);
            } catch (error) {
                console.error('Error fetching info:', error);
                setError('No se pudo conectar con el servicio de monitoreo.');
            }
        };

        fetchInfo();
    }, []);

    const getStatusBadge = (status: string) => {
        const lower = status?.toLowerCase() || '';
        if (lower.includes('running') || lower.includes('up') || lower.includes('ok')) {
            return <span className={`${styles.badge} ${styles.badgeSuccess}`}>Operacional</span>;
        }
        if (lower.includes('warning') || lower.includes('limited')) {
            return <span className={`${styles.badge} ${styles.badgeWarning}`}>Limitado</span>;
        }
        return <span className={`${styles.badge} ${styles.badgeError}`}>Crítico</span>;
    };

    const getStatusColor = (status: string) => {
        const lower = status?.toLowerCase() || '';
        if (lower.includes('running') || lower.includes('up') || lower.includes('ok')) return '#48bb78';
        if (lower.includes('warning') || lower.includes('limited')) return '#ed8936';
        return '#f56565';
    };

    if (!info && !error) return <LoadingDinamico variant="fullScreen" />;

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.title}>Estado del Sistema</h1>
                    <p style={{ color: '#718096', margin: 0 }}>Monitoreo en tiempo real de servicios y recursos de hardware.</p>
                </div>
                <Link to="/sync/home" className={styles.backBtn}>
                    <FontAwesomeIcon icon={faArrowLeft} /> Volver al Inicio
                </Link>
            </header>

            {error ? (
                <div className={styles.badgeError} style={{ padding: '1rem', borderRadius: '1rem', textAlign: 'center' }}>
                    {error}
                </div>
            ) : (
                <div className={styles.monitoringGrid}>
                    {/* SERVIDOR CORE */}
                    <div className={styles.statusCard}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>Servidor API</span>
                            <div className={styles.statusIndicator} style={{ color: getStatusColor(info.status) }}></div>
                        </div>
                        <div className={styles.statusValue}>{info.status}</div>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faClock} style={{ color: '#cbd5e0' }} />
                            <span style={{ fontSize: '0.85rem', color: '#718096' }}>Uptime: {info.uptime}</span>
                        </div>
                        {getStatusBadge(info.status)}
                    </div>

                    {/* BASE DE DATOS */}
                    <div className={styles.statusCard}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>Base de Datos</span>
                            <FontAwesomeIcon icon={faDatabase} style={{ color: '#cbd5e0' }} />
                        </div>
                        <div className={styles.statusValue}>{info.database_status}</div>
                        {getStatusBadge(info.database_status)}
                    </div>

                    {/* REDIS / CACHE */}
                    <div className={styles.statusCard}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>Motor de Caché</span>
                            <div className={styles.statusIndicator} style={{ color: getStatusColor(info.redis_status) }}></div>
                        </div>
                        <div className={styles.statusValue}>Redis: {info.redis_status}</div>
                        <span style={{ fontSize: '0.85rem', color: '#718096' }}>Caché: {info.cache_status}</span>
                        {getStatusBadge(info.redis_status)}
                    </div>

                    {/* MEMORIA RAM */}
                    <div className={styles.statusCard}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>Memoria RAM</span>
                            <FontAwesomeIcon icon={faMemory} style={{ color: '#cbd5e0' }} />
                        </div>
                        <div className={styles.statusValue}>{info.memory_usage?.memory_usage}</div>
                        <div className={styles.progressContainer}>
                            <div className={styles.progressBar} style={{ width: '65%' }}></div>
                        </div>
                        <span style={{ fontSize: '0.85rem', color: '#718096' }}>Límite: {info.memory_usage?.memory_limit}</span>
                    </div>

                    {/* DISCO DURO */}
                    <div className={styles.statusCard}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>Almacenamiento</span>
                            <FontAwesomeIcon icon={faHdd} style={{ color: '#cbd5e0' }} />
                        </div>
                        <div className={styles.statusValue}>{info.disk_space?.free} Libres</div>
                        <div className={styles.progressContainer}>
                            <div className={styles.progressBar} style={{ width: '40%', background: '#38a169' }}></div>
                        </div>
                        <span style={{ fontSize: '0.85rem', color: '#718096' }}>Total: {info.disk_space?.total}</span>
                    </div>

                    {/* COLA DE PROCESOS */}
                    <div className={styles.statusCard}>
                        <div className={styles.cardHeader}>
                            <span className={styles.cardTitle}>Cola de Procesos</span>
                            <FontAwesomeIcon icon={faMicrochip} style={{ color: '#cbd5e0' }} />
                        </div>
                        <div className={styles.statusValue}>{info.queue_status}</div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#48bb78' }} />
                            <span style={{ fontSize: '0.85rem', color: '#718096' }}>Sincronización activa</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Info;
