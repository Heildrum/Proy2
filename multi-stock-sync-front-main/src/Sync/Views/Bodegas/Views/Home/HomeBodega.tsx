import { useState, useEffect, useCallback } from "react";
import styles from "./HomeBodega.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWarehouse,
  faMapPin,
  faCalendarPlus,
  faArrowLeft,
  faTrashAlt,
} from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import { LoadingDinamico } from "../../../../../components/LoadingDinamico/LoadingDinamico";
import { Warehouse } from "../../Types/warehouse.type";
import { useWarehouseManagement } from "../../Hooks/useWarehouseManagement";
import DropdownFilter from "../../Components/DropdownFilterBodega";
import { DrawerCreateWarehouse } from "../../Components/DrawerCreateWarehouse";
import { message } from "antd";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

const HomeBodega = () => {
  const [filteredWarehouses, setFilteredWarehouses] = useState<Warehouse[]>([]);
  const [companyFilter, setCompanyFilter] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<string>("");
  const { fetchWarehouses, warehouses, loading, error, deleteWarehouse } =
    useWarehouseManagement();
  const [messageApi, contextHolder] = message.useMessage();

  const handleDelete = useCallback(async (e: React.MouseEvent, warehouse: Warehouse) => {
    e.preventDefault();
    e.stopPropagation();

    const result = await MySwal.fire({
      title: '¿Eliminar bodega?',
      html: `<p>Estás a punto de eliminar <strong>${warehouse.name}</strong>.</p><p style="color:#e53e3e;font-size:0.9rem;">Esta acción no se puede deshacer.</p>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e53e3e',
      cancelButtonColor: '#718096',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (result.isConfirmed) {
      try {
        await deleteWarehouse(warehouse.id);
        messageApi.success(`Bodega "${warehouse.name}" eliminada correctamente.`);
      } catch {
        messageApi.error('Error al eliminar la bodega.');
      }
    }
  }, [deleteWarehouse, messageApi]);

  useEffect(() => {
    fetchWarehouses();
  }, [fetchWarehouses]);

  useEffect(() => {
    let filtered = warehouses || [];

    if (companyFilter) {
      filtered = filtered.filter(
        (warehouse) => warehouse.company?.name === companyFilter,
      );
    }

    if (sortOrder === "asc") {
      filtered = filtered.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
    } else if (sortOrder === "desc") {
      filtered = filtered.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    }

    setFilteredWarehouses(filtered);
  }, [warehouses, companyFilter, sortOrder]);

  const companyOptions = [
    { value: "", label: "Todas" },
    ...Array.from(new Set(warehouses.map((w) => w.company?.name || "")))
      .filter((name) => name) // Filter out empty names
      .map((company) => ({
        value: company,
        label: company,
      })),
  ];

  const sortOptions = [
    { value: "", label: "Sin ordenar" },
    { value: "asc", label: "Ascendente" },
    { value: "desc", label: "Descendente" },
  ];

  useEffect(() => {
    // Solo mostrar errores/avisos cuando la carga ya terminó
    if (loading) return;

    if (error) {
      messageApi.open({
        type: "error",
        content: `Error: ${error}`,
      });
    } else if (filteredWarehouses.length === 0) {
      messageApi.open({
        type: "info",
        content: "No hay almacenes disponibles",
      });
    }
  }, [error, filteredWarehouses, loading, messageApi]);

  if (loading) {
    return <LoadingDinamico variant="fullScreen" />;
  }

  return (
    <div className={styles.container}>
      {contextHolder}
      <header className={styles.header}>
        <h1 className={styles.title}>Gestión de Bodegas</h1>
        <p style={{ color: '#718096', margin: 0 }}>Administra el inventario físico de tus centros de distribución y puntos de venta.</p>
      </header>

      <div className={styles.menu}>
        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>Compañía:</span>
          <DropdownFilter
            id="companyFilter"
            label="Compañía"
            value={companyFilter}
            options={companyOptions}
            onChange={(e) => setCompanyFilter(e.target.value)}
          />
        </div>

        <div className={styles.filterGroup}>
          <span className={styles.filterLabel}>Ordenar por:</span>
          <DropdownFilter
            id="sortOrder"
            label="Orden"
            value={sortOrder}
            options={sortOptions}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>

        <div style={{ marginLeft: 'auto' }}>
          <DrawerCreateWarehouse
            onWarehouseCreated={() => {
              fetchWarehouses();
            }}
          />
        </div>
      </div>

      <div className={styles.bodegas_box}>
        {filteredWarehouses.map((warehouse) => (
          <div className={styles.bodega_item} key={warehouse.id}>
            <button
              className={styles.deleteBtn}
              title="Eliminar bodega"
              onClick={(e) => handleDelete(e, warehouse)}
            >
              <FontAwesomeIcon icon={faTrashAlt} />
            </button>
            <Link
              to={`../DetalleBodega/${warehouse.id}`}
              className={styles.bodega_item_link}>
              <div className={styles.bodega_item_bg}></div>
              
              <div className={styles.bodega_item_title}>
                <FontAwesomeIcon icon={faWarehouse} /> 
                <span>{warehouse.name}</span>
              </div>

              <div className={styles.info_box}>
                <div className={styles.bodega_item_date_box}>
                  <FontAwesomeIcon icon={faMapPin} /> 
                  <span>{warehouse.location}</span>
                </div>
                
                <div className={styles.bodega_item_date_box}>
                  <FontAwesomeIcon icon={faCalendarPlus} /> 
                  <span>Actualizado: <span className={styles.bodega_item_date}>{new Date(warehouse.updated_at).toLocaleDateString()}</span></span>
                </div>
              </div>

              <div className={styles.explore_link}>
                Ver inventario detallado <FontAwesomeIcon icon={faArrowLeft} style={{ transform: 'rotate(180deg)', fontSize: '0.8rem' }} />
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomeBodega;
