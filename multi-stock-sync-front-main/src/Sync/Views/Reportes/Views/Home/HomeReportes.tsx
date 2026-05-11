import React, { useEffect, useState } from "react";
import styles from "./HomeReportes.module.css";
import {
  Row,
  Col,
  Select,
  Divider,
  Spin,
  Input,
  Button,
} from "antd";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartLine,
  faTags,
  faStar,
  faCalendarWeek,
  faClipboardList,
  faComments,
  faUndo,
} from "@fortawesome/free-solid-svg-icons";
import { LoadingOutlined } from "@ant-design/icons";
import { useReceptionManagements } from "../../hooks/useReceptionManagements";
import ToastComponent from "../../../../Components/ToastComponent/ToastComponent";

const { Option } = Select;
const { Search } = Input;

// Definición de los reportes disponibles junto con su categoría e ícono
const reportLinks = [
  { path: "ventas", label: "Ventas", icon: faChartLine, category: "Ventas" },
  { path: "ingreso-semana", label: "Ingresos por semana", icon: faCalendarWeek, category: "Ventas" },
  { path: "ingresos-categoria-producto", label: "Ingresos por categoría", icon: faTags, category: "Ventas" },
  { path: "productos-mas-vendidos", label: "Más vendidos", icon: faStar, category: "Productos" },
  { path: "plantillas", label: "Plantilla", icon: faClipboardList, category: "Productos" },
  { path: "Despachar-Producto", label: "A despachar", icon: faClipboardList, category: "Productos" },
  { path: "historial-Stock", label: "Historial Stock", icon: faChartLine, category: "Stock" },
  { path: "stock-Critico", label: "Stock Crítico", icon: faChartLine, category: "Stock" },
  { path: "Reporte-Disponible", label: "Disponibilidad", icon: faClipboardList, category: "Stock" },
  { path: "Reporte-Recepcion", label: "Recepción", icon: faClipboardList, category: "Stock" },
  { path: "opiniones-clientes", label: "Opiniones", icon: faComments, category: "Clientes" },
  { path: "devoluciones-reembolsos", label: "Devoluciones", icon: faUndo, category: "Clientes" },
  { path: "estados-ordenes-anual", label: "Estados de órdenes", icon: faClipboardList, category: "Órdenes" },
  { path: "historial", label: "Historial despacho", icon: faClipboardList, category: "Órdenes" },
];

// Categorías disponibles para filtrar reportes
const categories = ["Todos", "Ventas", "Stock", "Clientes", "Productos", "Órdenes"];

const HomeReportes: React.FC = () => {
  const [selectedConnection, setSelectedConnection] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [loadingResumen, setLoadingResumen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");

  const {
    fetchConnections,
    connections,
    fetchStoreSummary,
    storeSummary,
    toastType,
  } = useReceptionManagements();

  // Cargar conexiones disponibles al iniciar
  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  // Maneja cambio de conexión seleccionada y carga el resumen de tienda
  const handleConnectionChange = async (value: string) => {
    setSelectedConnection(value);
    if (value) {
      try {
        setLoadingResumen(true);
        await fetchStoreSummary(value);
      } catch {
        setToastMessage("No se pudo obtener el resumen de la tienda.");
      } finally {
        setLoadingResumen(false);
      }
    }
  };

  const currentMonth = new Date().toLocaleString("default", { month: "long" });
  const customIcon = <LoadingOutlined style={{ fontSize: 36, color: "#213f99" }} spin />;

  // Filtrar los reportes por categoría seleccionada y por búsqueda
  const filteredReports = reportLinks
    .filter((r) => selectedCategory === "Todos" || r.category === selectedCategory)
    .filter((r) => r.label.toLowerCase().includes(searchText.toLowerCase()))
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className={styles.container}>
      {toastMessage && (
        <ToastComponent
          message={toastMessage}
          type={toastType}
          timeout={2000}
          onClose={() => setToastMessage(null)}
        />
      )}

      <header className={styles.header}>
        <h1 className={styles.title}>Centro Analítico</h1>
        <p className={styles.subtitle}>Analiza el rendimiento de tus ventas y el estado de tu inventario en tiempo real.</p>
      </header>

      <div className={styles.connectionPicker}>
        <p style={{ fontWeight: 600, color: '#4a5568', marginBottom: '1rem' }}>Sincronización de Datos</p>
        <Select
          style={{ width: 350, height: 45 }}
          placeholder="Selecciona una conexión comercial"
          onChange={handleConnectionChange}
          value={selectedConnection || undefined}
        >
          {connections.map(({ client_id, nickname }) => (
            <Option key={client_id} value={client_id}>
              {nickname} #{client_id.slice(-6)}
            </Option>
          ))}
        </Select>
      </div>

      {loadingResumen && (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <Spin indicator={customIcon} />
          <p style={{ marginTop: "1rem", color: "#3182ce", fontWeight: 600 }}>Procesando métricas...</p>
        </div>
      )}

      {!loadingResumen && storeSummary && (
        <div className={styles.content}>
          <div className={styles.kpiGrid}>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Ventas Totales</span>
              <span className={styles.kpiValue}>$ {storeSummary.total_sales.toLocaleString('es-CL')}</span>
            </div>
            <div className={styles.kpiCard}>
              <span className={styles.kpiLabel}>Ventas {currentMonth}</span>
              <span className={styles.kpiValue}>$ {storeSummary.monthly_sales.toLocaleString('es-CL')}</span>
            </div>
            <div className={styles.kpiCard} style={{ borderLeft: '4px solid #38a169' }}>
              <span className={styles.kpiLabel}>Rendimiento Anual</span>
              <span className={styles.kpiValue}>$ {storeSummary.annual_sales.toLocaleString('es-CL')}</span>
            </div>
          </div>

          <Row gutter={[24, 24]} style={{ marginTop: '2.5rem' }}>
            <Col xs={24} lg={16}>
              <div className={styles.statsBox}>
                <Divider orientation="left" style={{ borderTopColor: '#e2e8f0' }}>Top 5 Productos más Vendidos</Divider>
                <div className={styles.listItems}>
                  {storeSummary.top_selling_products.length > 0 ? (
                    storeSummary.top_selling_products.map((product, i) => (
                      <div className={styles.listItem} key={i}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <span style={{ color: '#3182ce', fontWeight: 800 }}># {i + 1}</span>
                          <span style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.title}</span>
                        </div>
                        <div style={{ fontWeight: 700 }}>
                          <span style={{ color: '#718096', fontSize: '0.85rem', marginRight: '8px' }}>{product.quantity} uds.</span>
                          <span>$ {product.total_amount.toLocaleString('es-CL')}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p style={{ textAlign: 'center', color: '#a0aec0', padding: '1rem' }}>Aún no hay datos de ventas para este periodo.</p>
                  )}
                </div>
              </div>
            </Col>

            <Col xs={24} lg={8}>
              <div className={styles.statsBox}>
                <Divider orientation="left">Métodos de Pago</Divider>
                <div className={styles.listItems}>
                  <div className={styles.listItem}>
                    <span>💳 Tarjeta Crédito</span>
                    <span style={{ color: '#3182ce' }}>{storeSummary.top_payment_methods.credit_card ?? 0}</span>
                  </div>
                  <div className={styles.listItem}>
                    <span>🏦 Tarjeta Débito</span>
                    <span style={{ color: '#3182ce' }}>{storeSummary.top_payment_methods.debit_card ?? 0}</span>
                  </div>
                  <div className={styles.listItem}>
                    <span>💰 Dinero Cuenta</span>
                    <span style={{ color: '#3182ce' }}>{storeSummary.top_payment_methods.account_money ?? 0}</span>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      )}

      {selectedConnection && (
        <div className={styles.reportsSection} style={{ marginTop: '3rem' }}>
          <Divider orientation="left" style={{ fontSize: '1.2rem', fontWeight: 700 }}>Explorar Reportes Específicos</Divider>
          
          <div className={styles.searchBar}>
            <Search
              placeholder="¿Qué reporte necesitas buscar?..."
              onChange={(e) => setSearchText(e.target.value)}
              style={{ flex: 1, minWidth: '250px' }}
              allowClear
              size="large"
            />
            <Select
              size="large"
              style={{ width: 220 }}
              value={selectedCategory}
              onChange={(value) => setSelectedCategory(value)}
            >
              {categories.map((cat) => (
                <Option key={cat} value={cat}>{cat}</Option>
              ))}
            </Select>
          </div>

          <div className={styles.reportGrid}>
            {filteredReports.map(({ path, label, icon }, index) => (
              <Link to={`/sync/reportes/${path}/${selectedConnection}`} key={index} className={styles.reportCard}>
                <FontAwesomeIcon icon={icon} className={styles.reportIcon} />
                <span className={styles.reportLabel}>{label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div style={{ textAlign: "center", marginTop: "4rem" }}>
        <Link to="/sync/home">
          <Button type="primary" shape="round" size="large" style={{ paddingLeft: '2rem', paddingRight: '2rem' }}>
            Regresar al Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default HomeReportes;
// Este componente es la página principal de reportes, donde se pueden ver estadísticas generales de la tienda y acceder a diferentes reportes disponibles.
// Utiliza hooks personalizados para manejar la lógica de negocio y la interacción con la API. También incluye un sistema de notificaciones para mostrar mensajes al usuario.
