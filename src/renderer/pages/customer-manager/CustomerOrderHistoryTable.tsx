import {
  ClearOutlined,
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  Button,
  DatePicker,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  TableColumnsType,
} from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import React, { useMemo, useState } from 'react';
import OrderModel from '../../../main/models/order.model';
import { GET_PRODUCT_DESCRIPTION_BY_STOCK_TYPE } from '../../../main/models/product.model';
import util from '../../utils/util';

dayjs.extend(isBetween);

const { RangePicker } = DatePicker;

interface Props {
  orders: OrderModel[];
  onEditOrder: (orderId: number) => void;
  onDeleteOrder: (orderId: number) => void;
}

const CustomerOrderHistoryTable: React.FC<Props> = ({
  orders,
  onEditOrder,
  onDeleteOrder,
}) => {
  // Estados de los filtros
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [selectedProductType, setSelectedProductType] = useState<
    string | undefined
  >(undefined);
  const [descriptionSearch, setDescriptionSearch] = useState<string>('');

  // Obtener dinámicamente los tipos de producto únicos presentes en los pedidos
  const productTypeOptions = useMemo(() => {
    const types = new Set<string>();
    orders.forEach((order) => {
      const type = order.orderItems?.[0]?.product?.type;
      if (type) {
        types.add(type);
      }
    });
    return Array.from(types)
      .sort()
      .map((type) => ({ label: type, value: type }));
  }, [orders]);

  // Filtrado de pedidos antes de calcular el rowSpan
  const filteredOrders = useMemo(() => {
    const normalizedDesc = descriptionSearch.trim().toLowerCase();

    return orders.filter((order) => {
      // 1. Filtro por rango de fechas
      if (dateRange && dateRange[0] && dateRange[1]) {
        if (!order.fechaVenta) return false;
        const orderDate = dayjs(order.fechaVenta);
        const start = dateRange[0].startOf('day');
        const end = dateRange[1].endOf('day');
        if (!orderDate.isBetween(start, end, null, '[]')) {
          return false;
        }
      }

      // 2. Filtro por tipo de producto
      if (selectedProductType) {
        const productType = order.orderItems?.[0]?.product?.type;
        if (productType !== selectedProductType) {
          return false;
        }
      }

      // 3. Filtro por descripción del producto
      if (normalizedDesc) {
        const product = order.orderItems?.[0]?.product;
        const descValue = GET_PRODUCT_DESCRIPTION_BY_STOCK_TYPE(product);
        const descText =
          typeof descValue === 'string' || typeof descValue === 'number'
            ? String(descValue).toLowerCase()
            : '';
        if (!descText.includes(normalizedDesc)) {
          return false;
        }
      }

      return true;
    });
  }, [orders, dateRange, selectedProductType, descriptionSearch]);

  // Cálculo de cuántas veces aparece cada ID de pedido (sobre filteredOrders)
  const rowSpanMap = useMemo(() => {
    const countMap: Record<string, number> = {};
    filteredOrders.forEach((item) => {
      const id = String(item.id);
      countMap[id] = (countMap[id] || 0) + 1;
    });
    return countMap;
  }, [filteredOrders]);

  // Identificar cuál es la primera fila de cada grupo para aplicar el rowSpan
  const firstOccurrenceMap = useMemo(() => {
    const firstMap: Record<string, boolean> = {};
    const seen = new Set<string>();
    filteredOrders.forEach((item, index) => {
      const id = String(item.id);
      if (!seen.has(id)) {
        seen.add(id);
        firstMap[index] = true;
      } else {
        firstMap[index] = false;
      }
    });
    return firstMap;
  }, [filteredOrders]);

  const hasActiveFilters = Boolean(
    dateRange || selectedProductType || descriptionSearch.trim(),
  );

  const handleResetFilters = () => {
    setDateRange(null);
    setSelectedProductType(undefined);
    setDescriptionSearch('');
  };

  const columns: TableColumnsType<OrderModel> = [
    {
      title: 'ID Pedido',
      dataIndex: 'id',
      key: 'id',
      onCell: (_, index) => {
        const id = String(_?.id);
        const isFirst = index !== undefined && firstOccurrenceMap[index];
        return {
          rowSpan: isFirst ? rowSpanMap[id] : 0,
        };
      },
    },
    {
      title: 'Fecha de Venta',
      dataIndex: 'fechaVenta',
      key: 'fechaVenta',
      onCell: (_, index) => {
        const id = String(_?.id);
        const isFirst = index !== undefined && firstOccurrenceMap[index];
        return {
          rowSpan: isFirst ? rowSpanMap[id] : 0,
        };
      },
      sorter: (a: OrderModel, b: OrderModel) =>
        dayjs(a.fechaVenta).unix() - dayjs(b.fechaVenta).unix(),
      render: (value: string) =>
        // @ts-ignore
        value ? util.formatDateToYYYYMMDD(value) : null,
    },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      onCell: (_, index) => {
        const id = String(_?.id);
        const isFirst = index !== undefined && firstOccurrenceMap[index];
        return {
          rowSpan: isFirst ? rowSpanMap[id] : 0,
        };
      },
    },
    {
      title: 'Operaciones Pedido',
      onCell: (_, index) => {
        const id = String(_?.id);
        const isFirst = index !== undefined && firstOccurrenceMap[index];
        return {
          rowSpan: isFirst ? rowSpanMap[id] : 0,
        };
      },
      render: (_, record) => (
        <Space direction="vertical">
          <Button
            size="small"
            color="cyan"
            variant="dashed"
            icon={<EditOutlined />}
            onClick={() => onEditOrder(Number(record.id))}
          >
            Editar Pedido
          </Button>
          <Popconfirm
            title="¿Desea eliminar todo el pedido?"
            okText="Sí, eliminar"
            cancelText="No"
            okButtonProps={{ danger: true }}
            onConfirm={() => onDeleteOrder(Number(record.id))}
          >
            <Button danger size="small" icon={<DeleteOutlined />}>
              Eliminar Pedido
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
    {
      title: 'Tipo de Producto',
      key: 'type',
      render: (_, record) => record.orderItems?.[0]?.product?.type,
    },
    {
      title: 'Descripción del Producto',
      key: 'description',
      render: (_, record) =>
        GET_PRODUCT_DESCRIPTION_BY_STOCK_TYPE(record.orderItems?.[0]?.product),
    },
    {
      title: 'Precio Venta',
      key: 'precioVenta',
      sorter: (a: OrderModel, b: OrderModel) =>
        (a.orderItems?.[0]?.product?.precioVenta ?? 0) -
        (b.orderItems?.[0]?.product?.precioVenta ?? 0),
      render: (_, record) =>
        record.orderItems?.[0]?.product?.precioVenta
          ? `${util.priceInputFormatter(record.orderItems?.[0]?.product?.precioVenta)} €`
          : null,
    },
    {
      title: 'Cantidad',
      key: 'cantidad',
      sorter: (a: OrderModel, b: OrderModel) =>
        (a.orderItems?.[0]?.cantidad ?? 0) - (b.orderItems?.[0]?.cantidad ?? 0),
      render: (_, record) => record.orderItems?.[0]?.cantidad,
    },
  ];

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="middle">
      {/* Barra de filtros */}
      <Space wrap>
        <RangePicker
          format="YYYY-MM-DD"
          placeholder={['Fecha inicio', 'Fecha fin']}
          value={dateRange}
          onChange={(dates) => setDateRange(dates)}
          allowClear
        />

        <Select
          allowClear
          showSearch
          placeholder="Tipo de producto"
          style={{ minWidth: 210 }}
          options={productTypeOptions}
          value={selectedProductType}
          onChange={(value) => setSelectedProductType(value)}
          suffixIcon={<SearchOutlined />}
          optionFilterProp="label"
        />

        <Input
          allowClear
          placeholder="Buscar por descripción..."
          style={{ minWidth: 240 }}
          value={descriptionSearch}
          onChange={(e) => setDescriptionSearch(e.target.value)}
          prefix={<SearchOutlined />}
        />

        {hasActiveFilters && (
          <Button icon={<ClearOutlined />} onClick={handleResetFilters}>
            Limpiar filtros
          </Button>
        )}
      </Space>

      {/* Tabla */}
      <Table<OrderModel>
        rowKey={(record, index) => `${record.id}-${index}`}
        bordered
        sticky
        scroll={{ x: 'max-content' }}
        columns={columns}
        dataSource={filteredOrders}
        pagination={{
          pageSize: 25,
          position: ['bottomCenter'],
          showTotal: (total, range) =>
            `Mostrando ${range[1] - range[0] + 1} de un total de ${total} pedidos`,
        }}
      />
    </Space>
  );
};

export default CustomerOrderHistoryTable;
