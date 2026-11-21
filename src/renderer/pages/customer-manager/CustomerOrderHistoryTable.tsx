import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Popconfirm, Space, Table, TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import React, { useMemo } from 'react';
import OrderModel from '../../../main/models/order.model';
import { GET_PRODUCT_DESCRIPTION_BY_STOCK_TYPE } from '../../../main/models/product.model';
import util from '../../utils/util';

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
  // Cálculo de cuántas veces aparece cada ID de pedido
  const rowSpanMap = useMemo(() => {
    const countMap: Record<string, number> = {};
    orders.forEach((item) => {
      const id = String(item.id);
      countMap[id] = (countMap[id] || 0) + 1;
    });
    return countMap;
  }, [orders]);

  // Identificar cuál es la primera fila de cada grupo para aplicar el rowSpan
  const firstOccurrenceMap = useMemo(() => {
    const firstMap: Record<string, boolean> = {};
    const seen = new Set<string>();
    orders.forEach((item, index) => {
      const id = String(item.id);
      if (!seen.has(id)) {
        seen.add(id);
        firstMap[index] = true;
      } else {
        firstMap[index] = false;
      }
    });
    return firstMap;
  }, [orders]);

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
        (a.product?.precioVenta ?? 0) - (b.product?.precioVenta ?? 0),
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
    <Table<OrderModel>
      rowKey={(record, index) => `${record.id}-${index}`}
      bordered
      sticky
      scroll={{ x: 'max-content' }}
      columns={columns}
      dataSource={orders}
      pagination={{ pageSize: 25 }}
    />
  );
};

export default CustomerOrderHistoryTable;
