import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faWarehouse,
  faMapPin,
  faBoxOpen,
} from "@fortawesome/free-solid-svg-icons";
import { useWarehouseManagement } from "../../Hooks/useWarehouseManagement";
import { LoadingDinamico } from "../../../../../components/LoadingDinamico/LoadingDinamico";
import { Button, Table, Tag } from "antd";
import styles from "./DetalleBodega.module.css";

const DetalleBodega = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fetchWarehouse, fetchProducts, warehouse, products, loading, error } =
    useWarehouseManagement();

  useEffect(() => {
    if (id) {
      fetchWarehouse(id);
      fetchProducts(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return <LoadingDinamico variant="container" />;
  }

  if (error) {
    return (
      <div className={styles.container}>
        <h2>Error al cargar bodega</h2>
        <p className={styles.errorText}>{error}</p>
        <Button onClick={() => navigate(-1)}>Volver</Button>
      </div>
    );
  }

  if (!warehouse) {
    return (
      <div className={styles.container}>
        <h2>Bodega no encontrada</h2>
        <Button onClick={() => navigate(-1)}>Volver</Button>
      </div>
    );
  }

  const columns = [
    {
      title: "Producto (MLC)",
      dataIndex: "id_mlc",
      key: "id_mlc",
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "Título",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Precio",
      dataIndex: "price",
      key: "price",
      render: (amount: number) =>
        `$ ${new Intl.NumberFormat("es-CL").format(amount)}`,
    },
    {
      title: "Cantidad Disponible",
      dataIndex: "available_quantity",
      key: "available_quantity",
      render: (qty: number) => (
        <Tag color={qty > 0 ? "green" : "red"}>{qty}</Tag>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <Button
          type="text"
          icon={<FontAwesomeIcon icon={faArrowLeft} />}
          onClick={() => navigate(-1)}
          className={styles.backButton}>
          Volver a bodegas
        </Button>
      </header>

      <div className={styles.content}>
        <h1 className={styles.title}>
          <FontAwesomeIcon icon={faWarehouse} className={styles.iconMargin} />
          {warehouse.name}
        </h1>

        <div className={styles.detailsGrid}>
          <div className={styles.detailCard}>
            <span className={styles.detailLabel}>Compañía Asignada</span>
            <span className={styles.detailValue}>{warehouse.company?.name || "Sin compañía asociada"}</span>
          </div>
          
          <div className={styles.detailCard}>
            <span className={styles.detailLabel}>
              <FontAwesomeIcon icon={faMapPin} /> Ubicación Física
            </span>
            <span className={styles.detailValue}>{warehouse.location || "No especificada"}</span>
          </div>

          <div className={styles.detailCard}>
            <span className={styles.detailLabel}>Fecha de Registro</span>
            <span className={styles.detailValue}>{new Date(warehouse.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>

        <div className={styles.inventorySection}>
          <h2 className={styles.subTitle}>
            <FontAwesomeIcon icon={faBoxOpen} className={styles.iconMargin} />
            Inventario en Tiempo Real
          </h2>
          <Table
            dataSource={products}
            columns={columns}
            rowKey="id"
            pagination={{ pageSize: 10, showSizeChanger: false }}
            locale={{
              emptyText: "Esta bodega no tiene productos registrados actualmente.",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default DetalleBodega;
