import BaseModel from './base.model';
import OrderModel from './order.model';

export enum PRODUCT_STOCK_TYPE {
  GENERICO = 'GENERICO',
  MONTURA = 'MONTURA',
  LENTE_LENTILLA = 'LENTE_LENTILLA',
};

export const GET_PRODUCT_DESCRIPTION_BY_STOCK_TYPE = (product: ProductModel | null): string | null => {
  switch (product?.stockType) {
    case PRODUCT_STOCK_TYPE.GENERICO:
      return product?.descripcion;
    case PRODUCT_STOCK_TYPE.MONTURA:
      return `${product?.proveedor} ${product?.firma} ${product?.referencia}`;
    case PRODUCT_STOCK_TYPE.LENTE_LENTILLA:
      return product?.numeroPedido;
  }
  return 'Producto desconocido, id: ' + product?.id;
};

export default abstract class ProductModel extends BaseModel {
  id!: string;
  typeId!: number | null;
  type!: string | null;
  stockType!: string | null;
  fechaCompra!: string | null;
  precioCompra!: number | null;
  precioVenta!: number | null;
  notes!: string | null;
  createdAt!: string | null;
  updatedAt!: string | null;

  hasOrder!: boolean;
  order!: OrderModel | null;

  constructor(row?: any) {
    super();

    if (!row) {
      return;
    }

    this.id = row.ID;
    this.typeId = row.PRODUCT_TYPE_ID;
    this.type = row.TYPE;
    this.stockType = row.STOCK_TYPE;
    this.fechaCompra = row.FECHA_COMPRA;
    this.precioCompra = row.PRECIO_COMPRA;
    this.precioVenta = row.PRECIO_VENTA;

    this.notes = row.NOTES;

    this.createdAt = row.CREATED_AT;
    this.updatedAt = row.UDPATED_AT;

    this.hasOrder = row.HAS_ORDER === 1;
    this.order = row.order ?? null;
  }

}
