import React from "react";
import { Table, Alert, Button, Tag, Typography, Space } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEnviosProximos } from "../Hooks/useEnviosProximos";
import { Envio } from "../Types/EnviosProximos.Type";
import { LoadingDinamico } from "../../../../components/LoadingDinamico/LoadingDinamico";
import styles from "./EnviosProximos.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTruckLoading,
  faCalendarCheck,
  faExclamationTriangle,
  faBox,
  faHistory,
} from "@fortawesome/free-solid-svg-icons";

const { Title, Text } = Typography;

const columns: ColumnsType<Envio> = [
  {
    title: "Documento",
    dataIndex: "order_id",
    key: "order_id",
    render: (id) => (
      <Text strong style={{ color: "#3182ce" }}>
        #{id}
      </Text>
    ),
  },
  {
    title: "ID Envío",
    dataIndex: "shipping_id",
    key: "shipping_id",
    render: (id) => <Text type="secondary">{id}</Text>,
  },
  {
    title: "Fecha Límite",
    dataIndex: "fecha_envio_programada",
    key: "fecha_envio_programada",
    sorter: (a, b) =>
      new Date(a.fecha_envio_programada).getTime() -
      new Date(b.fecha_envio_programada).getTime(),
    render: (dateL: string) => {
      const [fecha] = dateL.split(" ");
      const [año, mes, dia] = fecha.split("-");
      const isToday =
        new Date(fecha).toDateString() === new Date().toDateString();
      return (
        <Space direction="vertical" size={0}>
          <Text strong>{`${dia}/${mes}/${año}`}</Text>
          {isToday && <Tag color="error">¡Hoy!</Tag>}
        </Space>
      );
    },
  },
  {
    title: "Producto",
    dataIndex: "nombre_producto",
    key: "title",
    ellipsis: true,
    render: (text, record) => (
      <Space direction="vertical" size={0}>
        <Text strong>{text}</Text>
        <Text type="secondary" style={{ fontSize: "0.8rem" }}>
          SKU: {record.sku || "N/A"}
        </Text>
      </Space>
    ),
  },
  {
    title: "Cantidad",
    dataIndex: "cantidad",
    key: "cantidad",
    align: "center",
    render: (q) => (
      <Tag color="blue" style={{ fontWeight: 700 }}>
        {q} uds
      </Tag>
    ),
  },
  {
    title: "Estado Actual",
    dataIndex: "shipment_status",
    key: "estado",
    render: (status: string) => {
      const displayText = status || "Pendiente";
      let color = "default";
      if (status?.toLowerCase().includes("transit")) color = "processing";
      if (status?.toLowerCase().includes("deliv")) color = "success";
      if (status?.toLowerCase().includes("canc")) color = "error";

      return (
        <Tag color={color} className={styles.tagBadge}>
          {displayText.toUpperCase()}
        </Tag>
      );
    },
  },
];

const getAlertType = (severity: string) => {
  switch (severity) {
    case "high":
      return "error";
    case "medium":
      return "warning";
    default:
      return "info";
  }
};

const EnviosProximos: React.FC = () => {
  const { data, loading, error, clearError, refetch } = useEnviosProximos();

  if (loading) {
    return <LoadingDinamico variant="fullScreen" />;
  }

  const stats = [
    {
      label: "Pendientes Hoy",
      value:
        data?.filter((e) =>
          e.fecha_envio_programada.includes(
            new Date().toISOString().split("T")[0],
          ),
        ).length || 0,
      icon: faExclamationTriangle,
      color: "#e53e3e",
    },
    {
      label: "Total Próximos",
      value: data?.length || 0,
      icon: faTruckLoading,
      color: "#3182ce",
    },
    {
      label: "En Preparación",
      value: data?.filter((e) => !e.shipment_status).length || 0,
      icon: faBox,
      color: "#38a169",
    },
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <Title className={styles.title}>Gestión Logística</Title>
          <Text type="secondary">
            Supervisión de despachos y entregas programadas.
          </Text>
        </div>
        <Button
          type="primary"
          icon={<FontAwesomeIcon icon={faHistory} style={{ marginRight: 8 }} />}
          size="large"
          shape="round"
          onClick={refetch}>
          Sincronizar Datos
        </Button>
      </header>

      <div className={styles.statsGrid}>
        {stats.map((stat, i) => (
          <div className={styles.statCard} key={i}>
            <div
              className={styles.statIcon}
              style={{ background: `${stat.color}15`, color: stat.color }}>
              <FontAwesomeIcon icon={stat.icon} />
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statLabel}>{stat.label}</span>
              <span className={styles.statValue}>{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.tableSection}>
        {error && (
          <Alert
            message={error.message}
            type={getAlertType(error.severity)}
            showIcon
            closable
            onClose={clearError}
            style={{ marginBottom: "20px", borderRadius: "12px" }}
          />
        )}

        <div className={styles.tableTitle}>
          <FontAwesomeIcon
            icon={faCalendarCheck}
            style={{ color: "#3182ce" }}
          />
          Próximos Despachos
        </div>

        <Table
          rowKey="order_id"
          columns={columns}
          dataSource={data}
          pagination={{ pageSize: 8 }}
          className="premium-table"
          locale={{
            emptyText: "No hay envíos programados para este periodo",
          }}
        />
      </div>
    </div>
  );
};

export default EnviosProximos;
