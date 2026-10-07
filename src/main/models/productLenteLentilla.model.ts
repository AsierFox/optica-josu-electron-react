import ProductModel from './product.model';

export default class ProductLenteLentillaModel extends ProductModel {
  numeroPedido!: string | null;

  constructor(row?: any) {
    super(row);

    if (!row) {
      return;
    }

    this.numeroPedido = row.NUMERO_PEDIDO;
  }
}
