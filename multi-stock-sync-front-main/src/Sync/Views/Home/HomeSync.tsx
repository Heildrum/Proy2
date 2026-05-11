import React, { useEffect, useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Typography } from "antd";
import { 
  ShoppingOutlined, 
  ShopOutlined, 
  CarOutlined, 
  SettingOutlined,
  ArrowUpOutlined,
  UserOutlined,
  InboxOutlined,
  BarChartOutlined
} from "@ant-design/icons";
import { UserContext } from "../../Context/UserContext";
import styles from "./HomeSync.module.css";
import axiosInstance from "../../../axiosConfig";

const { Title } = Typography;

const HomeSync: React.FC = () => {
  const navigate = useNavigate();
  const userContext = useContext(UserContext);
  const user = userContext?.user;
  
  const [stats, setStats] = useState({
    products: 0,
    sales: 0,
    clients: 0,
    stockCritico: 0
  });

  useEffect(() => {
    const conexionSeleccionada = localStorage.getItem("conexionSeleccionada");
    if (!conexionSeleccionada) {
      navigate("/sync/seleccionar-conexion");
    }

    const fetchStats = async () => {
      try {
        const conexion = JSON.parse(localStorage.getItem("conexionSeleccionada") || "{}");
        if (!conexion.client_id) return;

        const { data } = await axiosInstance.get(`${import.meta.env.VITE_API_URL}/mercadolibre/dashboard-stats/${conexion.client_id}`);
        
        if (data.status === "success") {
          setStats({
            products: data.data.products,
            clients: data.data.clients,
            sales: data.data.sales,
            stockCritico: data.data.stockCritico
          });
        }
      } catch (error) {
        console.error("Error al cargar estadísticas reales:", error);
      }
    };

    fetchStats();
  }, [navigate]);

  const modules = [
    {
      title: "Gestión de Productos",
      description: "Administra tu inventario, actualiza stock y realiza cargas masivas de forma eficiente.",
      icon: <ShoppingOutlined />,
      link: "/sync/productos",
    },
    {
      title: "Punto de Venta",
      description: "Genera notas de venta, facturas y gestiona tu cartera de clientes en tiempo real.",
      icon: <ShopOutlined />,
      link: "/sync/punto-de-venta",
    },
    {
      title: "Gestión de Envíos",
      description: "Controla el ciclo logístico, desde el despacho hasta el tracking de entrega final.",
      icon: <CarOutlined />,
      link: "/sync/envios",
    },
    {
      title: "Centro de Reportes",
      description: "Analiza el rendimiento de tu negocio con gráficas e informes detallados.",
      icon: <BarChartOutlined />,
      link: "/sync/reportes",
    },
    {
      title: "Conexiones a ML",
      description: "Gestiona tus vínculos con MercadoLibre, tokens y sincronización de tiendas.",
      icon: <SettingOutlined />,
      link: "/sync/conexiones",
    },
  ];

  const currentDate = new Date().toLocaleDateString('es-ES', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  return (
    <div className={styles.container}>
      {/* SECCIÓN DE BIENVENIDA */}
      <div className={styles.welcomeSection}>
        <div className={styles.welcomeText}>
          <h1>¡Hola, {user?.nombre || 'john'}! 👋</h1>
          <p>Bienvenido de vuelta. Hoy es {currentDate}.</p>
        </div>
        <div className={styles.welcomeStats}>
          <span style={{ color: '#3182ce', fontWeight: 600 }}>Tus operaciones están sincronizadas</span>
        </div>
      </div>

      {/* KPI GRID */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon}`} style={{ backgroundColor: '#ebf8ff', color: '#3182ce' }}>
            <InboxOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Productos</h3>
            <div className={styles.statValue}>{stats.products}</div>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={`${styles.statIcon}`} style={{ backgroundColor: '#f0fff4', color: '#38a169' }}>
            <BarChartOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Ventas Totales</h3>
            <div className={styles.statValue}>{stats.sales}</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon}`} style={{ backgroundColor: '#fffaf0', color: '#dd6b20' }}>
            <UserOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Clientes</h3>
            <div className={styles.statValue}>{stats.clients}</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={`${styles.statIcon}`} style={{ backgroundColor: '#fff5f5', color: '#e53e3e' }}>
            <ShoppingOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Stock Crítico</h3>
            <div className={styles.statValue}>{stats.stockCritico}</div>
          </div>
        </div>
      </div>

      <Title level={3} style={{ fontWeight: 600, color: '#2d3748', margin: 0 }}>Módulos Principales</Title>

      {/* MODULOS GRID */}
      <div className={styles.modulesGrid}>
        {modules.map((module, index) => (
          <Link to={module.link} key={index} style={{ textDecoration: 'none' }}>
            <div className={styles.moduleCard}>
              <div className={styles.moduleIcon}>
                {module.icon}
              </div>
              <h2>{module.title}</h2>
              <p>{module.description}</p>
              <div style={{ marginTop: 'auto', color: '#3182ce', fontWeight: 600 }}>
                Explorar módulo <ArrowUpOutlined style={{ transform: 'rotate(45deg)' }} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default HomeSync;

