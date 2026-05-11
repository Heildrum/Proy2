import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  InputNumber,
  Modal,
  Form,
  Input,
  Select,
  message,
  Space,
  Tooltip,
} from "antd";
import axiosInstance from "../../../../axiosConfig";
import {
  EditOutlined,
  PauseCircleOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import styles from "./EditarProducto.module.css";

const { Option } = Select;

// ✅ Interfaz del producto
interface ProductoML {
  id: string;
  title: string;
  price: number;
  available_quantity: number;
  status: string;
  thumbnail?: string;
  has_bids?: boolean;
  catalog_listing?: boolean;
  description?: { plain_text: string };
}

const EditarProductos = () => {
  const [modal, contextHolder] = Modal.useModal();
  const [productos, setProductos] = useState<ProductoML[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);
  const [productoEditando, setProductoEditando] = useState<ProductoML | null>(
    null,
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [form] = Form.useForm();

  const perPage = 50;
  const conexion = JSON.parse(
    localStorage.getItem("conexionSeleccionada") || "{}",
  );

  const fetchProductos = useCallback(
    async (page: number) => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const { data } = await axiosInstance.get<{
          products: ProductoML[];
          cantidad: number;
        }>(
          `${import.meta.env.VITE_API_URL}/mercadolibre/all-products/${conexion.client_id}`,
          {
            params: { offset: (page - 1) * perPage, limit: perPage },
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setProductos(data.products || []);
        setTotal(data.cantidad || 0);
      } catch (error) {
        console.error(error);
        message.error("Error al cargar productos.");
      } finally {
        setLoading(false);
      }
    },
    [conexion.client_id, perPage],
  );

  const handleEditar = (producto: ProductoML) => {
    setProductoEditando(producto);
    form.setFieldsValue(producto);
    setModalVisible(true);
  };

  const handleGuardar = async () => {
    try {
      const token = localStorage.getItem("token");
      const values = await form.validateFields();

      // ⛔ Eliminar campos no modificables
      if (productoEditando?.has_bids || productoEditando?.catalog_listing) {
        delete values.price;
      }

      if (productoEditando?.catalog_listing) {
        delete values.available_quantity;
      }

      await axiosInstance.put(
        `${import.meta.env.VITE_API_URL}/mercadolibre/update/${conexion.client_id}/${productoEditando?.id}`,
        values,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      message.success("Producto actualizado con éxito.");
      setModalVisible(false);
      fetchProductos(pagina);
    } catch (error) {
      console.error("❌ Error al actualizar producto:", error);
      message.error("Error al actualizar producto.");
    }
  };

  const toggleEstado = async (producto: ProductoML) => {
    const nuevoEstado = producto.status === "active" ? "paused" : "active";
    try {
      const token = localStorage.getItem("token");
      await axiosInstance.put(
        `${import.meta.env.VITE_API_URL}/mercadolibre/update/${conexion.client_id}/${producto.id}`,
        { status: nuevoEstado },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      message.success(
        `Producto ${nuevoEstado === "paused" ? "pausado" : "activado"} correctamente.`,
      );
      fetchProductos(pagina);
    } catch (error) {
      console.error("❌ Error al cambiar estado:", error);
      message.error("Error al cambiar estado del producto.");
    }
  };

  const mostrarDetalles = async (producto: ProductoML) => {
    console.log("Cargando detalles extra para:", producto.id);
    
    // 1. Mostrar un estado de carga inicial en el modal
    const instance = modal.info({
      title: producto.title || "Cargando detalles...",
      icon: <InfoCircleOutlined style={{ color: "#3182ce" }} />,
      content: (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p>Obteniendo descripción actualizada de Mercado Libre...</p>
        </div>
      ),
      width: 600,
      okText: "Cerrar",
    });

    try {
      // 2. Consultar el nuevo endpoint de detalles (que incluye descripción)
      const { data: res } = await axiosInstance.get(
        `${import.meta.env.VITE_API_URL}/mercadolibre/product-details/${conexion.client_id}/${producto.id}`
      );

      if (res.status === "success") {
        const fullData = res.data;
        
        // 3. Actualizar el contenido del modal con la data real
        instance.update({
          title: fullData.title,
          content: (
            <div style={{ marginTop: "1rem" }}>
              <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                <img
                  src={fullData.pictures?.[0]?.url || (fullData.thumbnail || "").replace("-I.jpg", "-O.jpg") || "/assets/img/no_image.jpg"}
                  alt={fullData.title}
                  style={{
                    maxWidth: "200px",
                    borderRadius: "1rem",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
              </div>
              <Space direction="vertical" style={{ width: "100%" }}>
                <p>
                  <strong>ID MercadoLibre:</strong>{" "}
                  <code style={{ background: "#f7fafc", padding: "2px 6px", borderRadius: "4px" }}>
                    {fullData.id}
                  </code>
                </p>
                <p>
                  <strong>Precio:</strong>{" "}
                  <span style={{ color: "#2d3748", fontWeight: 700 }}>
                    ${(fullData.price ?? 0).toLocaleString("es-CL")}
                  </span>
                </p>
                <p>
                  <strong>Stock:</strong>{" "}
                  <span style={{ color: (fullData.available_quantity ?? 0) < 5 ? "#e53e3e" : "#38a169", fontWeight: 700 }}>
                    {fullData.available_quantity ?? 0} unidades
                  </span>
                </p>
                <p>
                  <strong>Estado:</strong>{" "}
                  <span className={`${styles.statusBadge} ${fullData.status === "active" ? styles.statusActive : styles.statusPaused}`}>
                    {fullData.status === "active" ? "Activo" : "Pausado"}
                  </span>
                </p>
                <div style={{ marginTop: "1rem", borderTop: "1px solid #edf2f7", paddingTop: "1rem" }}>
                  <strong>Descripción:</strong>
                  <div style={{ 
                    marginTop: "0.5rem", 
                    color: "#4a5568", 
                    fontSize: '0.9rem',
                    maxHeight: '300px',
                    overflowY: 'auto'
                  }}>
                    {fullData.description?.plain_text || "Sin descripción disponible."}
                  </div>
                </div>
              </Space>
            </div>
          )
        });
      }
    } catch (error) {
      console.error("Error al cargar detalles extra:", error);
      instance.update({
        content: <p style={{ color: 'red' }}>Error al conectar con Mercado Libre para obtener la descripción.</p>
      });
    }
  };

  const handlePageChange = (page: number) => {
    setPagina(page);
  };

  useEffect(() => {
    if (conexion.client_id) {
      fetchProductos(pagina);
    } else {
      message.warning(
        "Por favor, selecciona una Conexión de Mercado Libre (Empresa) para ver sus productos.",
      );
    }
  }, [pagina, conexion.client_id, fetchProductos]);

  const productosFiltrados = productos.filter((p) =>
    p.title?.toLowerCase().includes(busqueda.toLowerCase()),
  );

  const columns: ColumnsType<ProductoML> = [
    {
      title: "Producto",
      dataIndex: "title",
      key: "title",
      width: "40%",
      render: (_: any, record) => (
        <div className={styles.productInfo}>
          <img
            src={record.thumbnail || "/assets/img/no_image.jpg"}
            alt={record.title}
            className={styles.thumbnail}
          />
          <Tooltip title="Ver detalles completo">
            <span
              className={styles.productTitle}
              onClick={() => mostrarDetalles(record)}
              style={{ cursor: "pointer" }}>
              {record.title}
            </span>
          </Tooltip>
        </div>
      ),
    },
    {
      title: "Precio",
      dataIndex: "price",
      key: "price",
      width: "15%",
      sorter: (a, b) => a.price - b.price,
      render: (text) => (
        <span className={styles.priceTag}>
          ${(text ?? 0).toLocaleString("es-CL")}
        </span>
      ),
    },
    {
      title: "Stock",
      dataIndex: "available_quantity",
      key: "stock",
      width: "12%",
      sorter: (a, b) => a.available_quantity - b.available_quantity,
      render: (stock) => (
        <span
          className={`${styles.stockBadge} ${(stock ?? 0) < 10 ? styles.stockLow : styles.stockGood}`}>
          {stock ?? 0} un.
        </span>
      ),
    },
    {
      title: "Estado",
      dataIndex: "status",
      key: "status",
      width: "12%",
      filters: [
        { text: "Activos", value: "active" },
        { text: "Pausados", value: "paused" },
      ],
      onFilter: (value: any, record) => record.status === value,
      render: (estado) => (
        <span
          className={`${styles.statusBadge} ${estado === "active" ? styles.statusActive : styles.statusPaused}`}>
          {estado === "active" ? "Activo" : "Pausado"}
        </span>
      ),
    },
    {
      title: "Acciones",
      key: "action",
      width: "15%",
      render: (_: any, record) => (
        <Space size="middle">
          <Tooltip title="Editar precio/stock">
            <button
              className={`${styles.actionBtn} ${styles.btnEdit}`}
              onClick={() => handleEditar(record)}>
              <EditOutlined />
            </button>
          </Tooltip>
          <Tooltip
            title={
              record.status === "active"
                ? "Pausar publicación"
                : "Reactivar publicación"
            }>
            <button
              className={`${styles.actionBtn} ${record.status === "active" ? styles.btnPause : styles.btnPlay}`}
              onClick={() => toggleEstado(record)}>
              {record.status === "active" ? (
                <PauseCircleOutlined />
              ) : (
                <CheckCircleOutlined />
              )}
            </button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      {contextHolder}
      <header className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Inventario MercadoLibre</h1>
          <p>
            Gestiona tus publicaciones activas, actualiza precios y controla el
            stock sincronizado.
          </p>
        </div>

        <div className={styles.searchWrapper}>
          <SearchOutlined
            style={{ color: "#a0aec0", fontSize: "1.2rem", margin: "0 10px" }}
          />
          <Input
            placeholder="Buscar por título o ID..."
            variant="borderless"
            onChange={(e) => setBusqueda(e.target.value)}
            allowClear
          />
        </div>
      </header>

      <div className={styles.tableContainer}>
        <Table
          dataSource={productosFiltrados}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagina,
            pageSize: perPage,
            total: total,
            showSizeChanger: false,
            onChange: handlePageChange,
          }}
          scroll={{ x: 'max-content' }}
        />
      </div>

      <Modal
        title="Editar Producto"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleGuardar}
        okText="Guardar cambios"
        okButtonProps={{
          disabled:
            productoEditando?.catalog_listing &&
            productoEditando?.has_bids &&
            !form.isFieldsTouched(),
        }}>
        <Form layout="vertical" form={form}>
          {(productoEditando?.has_bids ||
            productoEditando?.catalog_listing) && (
            <div style={{ marginBottom: 16 }}>
              <div
                style={{
                  backgroundColor: "#fffbe6",
                  border: "1px solid #ffe58f",
                  padding: 12,
                  borderRadius: 6,
                  color: "#614700",
                }}>
                <strong>⚠ Atención:</strong>
                <div style={{ marginTop: 4 }}>
                  {productoEditando.catalog_listing && productoEditando.has_bids
                    ? "Este producto no puede ser editado debido a restricciones de Mercado Libre."
                    : productoEditando.catalog_listing
                      ? "Este producto pertenece al catálogo oficial. No se puede modificar el precio ni el stock."
                      : productoEditando.has_bids
                        ? "Este producto tiene ofertas activas. No se puede modificar el precio."
                        : null}
                </div>
              </div>
            </div>
          )}

          <Form.Item
            label={
              productoEditando?.has_bids ||
              productoEditando?.catalog_listing ? (
                <span>
                  Precio&nbsp;
                  <span
                    style={{ color: "#999", cursor: "help" }}
                    title="No se puede modificar el precio por restricciones de Mercado Libre.">
                    🛈
                  </span>
                </span>
              ) : (
                "Precio"
              )
            }
            name="price"
            rules={[{ required: true, message: "Ingrese el precio" }]}>
            <InputNumber
              style={{ width: "100%" }}
              disabled={
                productoEditando?.has_bids || productoEditando?.catalog_listing
              }
            />
          </Form.Item>

          <Form.Item
            label={
              productoEditando?.catalog_listing ? (
                <span>
                  Stock disponible&nbsp;
                  <span
                    style={{ color: "#999", cursor: "help" }}
                    title="No se puede modificar el stock porque el producto pertenece al catálogo oficial.">
                    🛈
                  </span>
                </span>
              ) : (
                "Stock disponible"
              )
            }
            name="available_quantity"
            rules={[{ required: true, message: "Ingrese el stock" }]}>
            <InputNumber
              min={0}
              style={{ width: "100%" }}
              disabled={productoEditando?.catalog_listing}
            />
          </Form.Item>

          <Form.Item label="Estado del producto" name="status">
            <Select>
              <Option value="active">Activo</Option>
              <Option value="paused">Pausado</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default EditarProductos;
