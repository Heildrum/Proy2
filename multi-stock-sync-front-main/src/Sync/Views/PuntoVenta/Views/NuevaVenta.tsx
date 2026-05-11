import React, { useState, useMemo, useEffect, useCallback } from 'react'; // Importa useCallback
import { Typography, Input, Button, Table, InputNumber, Select, Divider, Spin, Alert, Grid, Modal, message } from 'antd'; // Importa Modal y message
import { SearchOutlined, DeleteOutlined, PlusOutlined, LoadingOutlined } from '@ant-design/icons';
// Este hook nos ayuda a traer la lista de todos los clientes que podemos usar.
import useClientes, { ClienteAPI } from '../Hooks/ClientesVenta'; // Este hook nos ayuda a traer la lista de todos los clientes que podemos usar.
// Asegúrate de que useProductosPorEmpresa aún recibe solo el ID de la bodega
import useProductosPorEmpresa, { ProductoAPI } from '../Hooks/ProductosVenta';
// Este hook maneja toda la información de la venta actual, como los productos, totales y... ¡el cliente seleccionado!
// Asegúrate de que este hook NO maneja internamente el warehouseId ahora
import useGestionNotaVentaActual, { ItemVenta } from '../Hooks/GestionNuevaVenta';
import useBodegasPorEmpresa, { BodegaAPI } from '../Hooks/ListaBodega';
import AgregarClienteDrawer from '../components/agregarClienteDrawer';
import { client } from '../Types/clienteTypes';
import { ColumnsType } from 'antd/es/table';
import styles from './NuevaVenta.module.css';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWarehouse, faBoxOpen } from "@fortawesome/free-solid-svg-icons";


const { Title } = Typography;
const { Search } = Input;
const { useBreakpoint } = Grid;

interface NuevaVentaProps {
  companyId: string | number | null;
}

const NuevaVenta: React.FC<NuevaVentaProps> = ({ companyId }) => {
  const screens = useBreakpoint();
  const [drawerClienteVisible, setDrawerClienteVisible] = useState(false);
  const [textoBusquedaProducto, setTextoBusquedaProducto] = useState('');
  // Mantenemos el estado local para selectedWarehouseId
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | number | null>(null);

  // --- 1. Conseguimos la lista de clientes ---
  const { clientes, recargarClientes } = useClientes();

  // Cosas de Bodegas y Productos
  const { bodegas, cargandoBodegas, errorBodegas } = useBodegasPorEmpresa(companyId);
  // Pasamos el estado LOCAL selectedWarehouseId al hook de productos
  const { productos: productosDisponiblesAPI, cargandoProductos } = useProductosPorEmpresa(selectedWarehouseId);

  // De este hook sacamos la información de la nota de venta actual (SIN warehouseId ahora)
  const {
    notaVenta,
    subtotal,
    total,
    cargandoGuardado,
    errorGuardado,
    ventaGeneradaExitosa, // Obtenemos el estado de éxito de la generación (contiene el folio)
    showSuccessModal, // Obtenemos el estado del modal de éxito
    clearGuardadoState, // Obtenemos la función para limpiar estados de guardado

    agregarItem,
    actualizarCantidadItem,
    eliminarItem,
    establecerIdCliente,
    // establecerWarehouseId ya no viene de aquí
    guardarBorrador, // Ahora espera warehouseId como parámetro
    generarNotaVentaFinal, // Ahora espera warehouseId como parámetro
    limpiarNotaVenta,
  } = useGestionNotaVentaActual();


  // --- 2. Preparamos las opciones para los selectores ---
  const opcionesClientes = useMemo(() => {
    return clientes ? clientes.map((cliente: ClienteAPI) => ({
      value: String(cliente.id),
      label: `${cliente.nombres || cliente.razon_social || 'Sin Nombre'} (${cliente.rut})`,
    })) : [];
  }, [clientes]);

  const opcionesBodegas = useMemo(() => {
    if (!bodegas) return [];
    return bodegas.map((bodega: BodegaAPI) => ({
      value: String(bodega.id),
      label: `${bodega.name} (${bodega.location || 'Sin Ubicación'})`,
    }));
  }, [bodegas]);

  const productosDisponiblesFiltrados = useMemo(() => {
    if (!productosDisponiblesAPI) return [];
    return productosDisponiblesAPI.filter((producto: ProductoAPI) =>
      producto.title.toLowerCase().includes(textoBusquedaProducto.toLowerCase())
    );
  }, [productosDisponiblesAPI, textoBusquedaProducto]);

  // Tipamos columnasItems correctamente
  const columnasItems: ColumnsType<ItemVenta> = useMemo(() => {
    return [
      { title: 'Producto', dataIndex: 'nombre', key: 'nombre' },
      {
        title: 'Cantidad', dataIndex: 'cantidad', key: 'cantidad', width: screens.sm ? 120 : 80,
        render: (_text: number, record: ItemVenta) => (
          <InputNumber
            min={0} // Permite cantidad 0 para facilitar la eliminación
            precision={0} // Cantidades enteras
            value={record.cantidad}
            onChange={value => actualizarCantidadItem(record.key, value)}
          />
        ),
        sorter: (a: ItemVenta, b: ItemVenta) => a.cantidad - b.cantidad, // Tipado correcto
      },
      {
        title: 'P. Unitario', dataIndex: 'precioUnitario', key: 'precioUnitario',
        render: (text: number | null | undefined, _record: ItemVenta) => {
          return `$${text?.toFixed(2).replace(/\.00$/, '') || '0'}`; // Formato moneda sin decimales si es entero
        },
        sorter: (a: ItemVenta, b: ItemVenta) => a.precioUnitario - b.precioUnitario, // Tipado correcto
      },
      {
        title: 'Total Línea', dataIndex: 'total', key: 'total',
        render: (text: number) => `$${text?.toFixed(2).replace(/\.00$/, '') || '0'}` // Formato moneda
      },
      {
        title: 'Acción', key: 'accion', width: screens.sm ? 120 : 80,
        render: (_: unknown, record: ItemVenta) => (
          <Button icon={<DeleteOutlined />} danger onClick={() => eliminarItem(record.key)} size="small">
            {screens.md && "Eliminar"}
          </Button>
        ),
      },
    ];
  }, [actualizarCantidadItem, eliminarItem, screens]);

  // --- 3. Función para cuando el usuario elige un cliente ---
  const handleSeleccionarCliente = useCallback((valorIdCliente?: string | number | null) => {
    establecerIdCliente(valorIdCliente);
  }, [establecerIdCliente]);

  // Cosas de Bodegas
  const handleSeleccionarBodega = (valorIdBodega?: string | number | null | undefined) => {
    const nuevoIdBodega = valorIdBodega === undefined ? null : valorIdBodega;
    setSelectedWarehouseId(nuevoIdBodega); // Actualizamos el estado LOCAL
    setTextoBusquedaProducto(''); // Limpiar búsqueda de producto al cambiar bodega
  };

  // Manejar el éxito al agregar un nuevo cliente
  const handleClienteSuccess = useCallback((nuevoCliente: client) => { // Usar useCallback
    recargarClientes();
    if (nuevoCliente && nuevoCliente.id) {
      handleSeleccionarCliente(String(nuevoCliente.id));
    }
    setDrawerClienteVisible(false);
  }, [recargarClientes, handleSeleccionarCliente]); // Dependencia del useCallback

  // Efecto para seleccionar la bodega si solo hay una (usa estado LOCAL)
  useEffect(() => {
    if (!cargandoBodegas && !errorBodegas && bodegas && bodegas.length === 1) {
      setSelectedWarehouseId(bodegas[0].id); // Seteamos el estado LOCAL
    }
  }, [bodegas, cargandoBodegas, errorBodegas]); // Dependencias

  // --- Manejo de la generación final y el folio ---
  const handleGenerarNotaVentaFinal = async () => {
    try {
      // El hook ahora lanza errores y guarda la respuesta exitosa en su estado
      await generarNotaVentaFinal(selectedWarehouseId); // <-- Eliminamos la variable local
      // La lógica de mostrar el modal de éxito y limpiar la venta ahora está en el hook
      message.success('Nota de Venta generada con éxito'); // Opcional: Mostrar un mensaje adicional si prefieres
    } catch (error: any) {
      // El hook ya establece errorGuardado, podrías mostrar un mensaje adicional si quieres
      console.error("Error manejado en la vista al generar nota:", error);
      // El Alert del hook ya muestra el errorGuardado
      message.error(errorGuardado || 'Error al generar nota de venta.'); // Muestra un mensaje de error usando Ant Design
    }
  };
  const handleGuardarBorrador = async () => {
    try {
      // Pasamos el estado LOCAL selectedWarehouseId a la función del hook
      await guardarBorrador(selectedWarehouseId); // Llama a la función del hook
      message.success('Borrador guardado con éxito'); // Muestra mensaje de éxito de Ant Design
    } catch (error: any) {
      console.error("Error al guardar borrador:", error);
      message.error(errorGuardado || 'Error al guardar borrador.'); // Muestra mensaje de error de Ant Design
    }
  };

  return (
    <div className={styles.container}>
      {errorGuardado && (
        <Alert
          message={`Error al procesar venta: ${errorGuardado}`}
          type="error"
          showIcon
          style={{ marginBottom: '20px', borderRadius: '12px' }}
          onClose={clearGuardadoState}
          closable
        />
      )}

      <header className={styles.header}>
        <div>
          <Title className={styles.title}>Nueva Venta</Title>
          <Typography.Text type="secondary">Registra una transacción rápida o genera un presupuesto.</Typography.Text>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button 
            icon={<PlusOutlined />} 
            onClick={() => setDrawerClienteVisible(true)}
            shape="round"
          >
            Nuevo Cliente
          </Button>
          <Button 
            danger 
            icon={<DeleteOutlined />} 
            onClick={limpiarNotaVenta}
            shape="round"
            disabled={notaVenta.items.length === 0 && !notaVenta.idCliente}
          >
            Limpiar Todo
          </Button>
        </div>
      </header>

      <div className={styles.posLayout}>
        {/* LADO IZQUIERDO: CATÁLOGO */}
        <section className={styles.catalogSection}>
          <div className={styles.searchHeader}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Typography.Text strong>Punto de Bodega</Typography.Text>
              <Select
                showSearch
                placeholder="Escoger bodega..."
                onChange={handleSeleccionarBodega}
                value={selectedWarehouseId}
                options={opcionesBodegas}
                allowClear
                style={{ width: '100%' }}
                size="large"
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Typography.Text strong>Búsqueda de Artículo</Typography.Text>
              <Search
                placeholder="Nombre, SKU o Código..."
                onChange={(e) => setTextoBusquedaProducto(e.target.value)}
                loading={cargandoProductos}
                disabled={!selectedWarehouseId}
                size="large"
              />
            </div>
          </div>

          <Divider style={{ margin: '1rem 0' }} />

          <div className={styles.productGrid}>
            {cargandoProductos ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem' }}>
                <Spin indicator={<LoadingOutlined style={{ fontSize: 40 }} spin />} />
                <p style={{ marginTop: '1rem', color: '#718096' }}>Sincronizando productos...</p>
              </div>
            ) : !selectedWarehouseId ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: '#a0aec0' }}>
                <FontAwesomeIcon icon={faWarehouse} style={{ fontSize: '3rem', marginBottom: '1rem' }} />
                <p>Por favor, selecciona una bodega para ver los productos disponibles.</p>
              </div>
            ) : productosDisponiblesFiltrados.length > 0 ? (
              productosDisponiblesFiltrados.map((producto: ProductoAPI) => (
                <button
                  key={producto.id}
                  className={styles.productCard}
                  onClick={() => agregarItem({ id: producto.id, title: producto.title, price: producto.price })}
                  disabled={(producto.available_quantity || 0) <= 0 || !producto.price}
                >
                  <span className={styles.productTitle}>{producto.title}</span>
                  <div className={styles.productMeta}>
                    <span className={styles.productPrice}>$ {parseFloat(String(producto.price || 0))?.toLocaleString('es-CL')}</span>
                    <span className={styles.productStock}>{producto.available_quantity || 0} en stock</span>
                  </div>
                </button>
              ))
            ) : (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: '#a0aec0' }}>
                No se encontraron productos coincidentes.
              </div>
            )}
          </div>
        </section>

        {/* LADO DERECHO: CARRITO Y RESUMEN */}
        <aside className={styles.cartSection}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <Typography.Text strong style={{ fontSize: '1.2rem' }}>Resumen de Operación</Typography.Text>
            <Select
              showSearch
              placeholder="Asignar Cliente"
              onChange={handleSeleccionarCliente}
              value={notaVenta.idCliente}
              options={opcionesClientes}
              allowClear
              style={{ width: '100%' }}
              size="large"
              dropdownRender={(menu) => (
                <>
                  {menu}
                  <Divider style={{ margin: '8px 0' }} />
                  <Button type="text" block icon={<PlusOutlined />} onClick={() => setDrawerClienteVisible(true)}>
                    Registrar nuevo cliente
                  </Button>
                </>
              )}
            />
          </div>

          <div className={styles.cartTableContainer}>
            <Table
              dataSource={notaVenta.items}
              columns={columnasItems}
              pagination={false}
              size="small"
              rowKey="key"
              locale={{ emptyText: 'Tu carrito está vacío' }}
            />
          </div>

          <div className={styles.summaryBox}>
            <div className={styles.summaryRow}>
              <span>Subtotal Gravado</span>
              <span>$ {subtotal.toLocaleString('es-CL')}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Impuestos / Otros</span>
              <span>$ 0</span>
            </div>
            <div className={`${styles.summaryRow} styles.totalRow`}>
              <span>TOTAL</span>
              <span>$ {total.toLocaleString('es-CL')}</span>
            </div>
          </div>

          <div className={styles.actionButtons}>
            <Button
              type="primary"
              size="large"
              block
              style={{ height: '55px', fontSize: '1.1rem', fontWeight: 700 }}
              onClick={handleGenerarNotaVentaFinal}
              loading={cargandoGuardado}
              disabled={notaVenta.items.length === 0 || !notaVenta.idCliente || !selectedWarehouseId}
            >
              PROCEDER AL PAGO
            </Button>
            <Button
              block
              size="large"
              onClick={handleGuardarBorrador}
              loading={cargandoGuardado}
              disabled={notaVenta.items.length === 0 || !notaVenta.idCliente || !selectedWarehouseId}
            >
              Guardar como Borrador
            </Button>
          </div>
        </aside>
      </div>

      <AgregarClienteDrawer
        visible={drawerClienteVisible}
        onClose={() => setDrawerClienteVisible(false)}
        onSuccess={handleClienteSuccess}
      />

      <Modal
        title="¡Venta Exitosa!"
        open={showSuccessModal}
        onOk={() => { clearGuardadoState(); limpiarNotaVenta(); }}
        centered
        footer={[
          <Button key="ok" type="primary" size="large" onClick={() => { clearGuardadoState(); limpiarNotaVenta(); }}>
            Nueva Transacción
          </Button>,
        ]}
      >
        <div style={{ textAlign: 'center', padding: '1rem' }}>
          <FontAwesomeIcon icon={faBoxOpen} style={{ fontSize: '4rem', color: '#38a169', marginBottom: '1rem' }} />
          <p style={{ fontSize: '1.1rem' }}>El comprobante de venta ha sido generado.</p>
          {ventaGeneradaExitosa?.id && (
            <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '12px' }}>
              <Typography.Text strong>FOLIO DE CONTROL:</Typography.Text>
              <br />
              <Typography.Text code style={{ fontSize: '1.5rem' }}>{ventaGeneradaExitosa.id}</Typography.Text>
            </div>
          )}
        </div>
      </Modal>
    </div>

  );
};

export default NuevaVenta;
