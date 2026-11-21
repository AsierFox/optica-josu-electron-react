import util from '../../renderer/utils/util';
import ProductTypeModel from '../models/productType.model';
import ProductRepository from '../repositories/product.repository';
import CustomerModel from './customer.model';
import ExaminationModel, { EXAMINATION_CATEGORY } from './examination.model';
import ExaminationLenteModel from './examinationLente.model';
import ExaminationLentillaModel from './examinationLentilla.model';
import ExaminationTypeModel from './examinationType.model';
import OrderModel from './order.model';
import OrderByPeriodModel from './orderByPeriod.model';
import OrderItemModel from './orderItem.model';
import OrderStatusModel from './orderStatus.model';
import ProductModel from './product.model';
import ProductGenericoModel from './productGenerico.model';
import ProductLenteLentillaModel from './productLenteLentilla.model';
import ProductMonturaModel from './productMontura.model';

export default class ModelParserService {

  static parseCustomerModels(rows: any[]): CustomerModel[] {
    return rows.map(row => new CustomerModel(row));
  }

  static parseExaminationModels(category: EXAMINATION_CATEGORY, rows: any[]): ExaminationModel[] {
    return rows.map(row => {
      if (category === EXAMINATION_CATEGORY.LENTE) {
        return new ExaminationLenteModel(row);
      }
      return new ExaminationLentillaModel(row);
    });
  }

  static parseProductsModels(rows: any[]): ProductModel[] {
    return rows.map(row => {
      if (ProductRepository.SPECIFIC_PRODUCT_TYPE_IDS.MONTURA.includes(row.PRODUCT_TYPE_ID)) {
        return new ProductMonturaModel(row);
      }
      if (ProductRepository.SPECIFIC_PRODUCT_TYPE_IDS.LENTE_LENTILLAS.includes(row.PRODUCT_TYPE_ID)) {
        return new ProductLenteLentillaModel(row);
      }
      return new ProductGenericoModel(row);
    });
  }

  static parseProductTypes(rows: any[]): ProductTypeModel[] {
    return rows.map(row => new ProductTypeModel(row));
  }

  static parseExaminationTypes(rows: any[]): ExaminationTypeModel[] {
    return rows.map(row => new ExaminationTypeModel(row));
  }

  static parseOrderStatusModels(rows: any[]): OrderStatusModel[] {
    return rows.map(row => new OrderStatusModel(row));
  }

  static parseOrdersModels(rows: any[]): OrderModel[] {
    const ordersGroupedByOrderId = util.groupBy(rows, 'ORDER_ID');
    const orderKeys = Object.keys(ordersGroupedByOrderId);
    const orders: OrderModel[] = [];

    orderKeys.forEach(orderKey => {
      const orderItemRows = ordersGroupedByOrderId[orderKey];

      // Por cada Order Item creamos un registro
      orderItemRows?.forEach(orderItemRow => {
        const newOrder = new OrderModel(orderItemRow);
        const newOrderItem = new OrderItemModel(orderItemRow);
        const newProduct = this.parseProductsModels([orderItemRow]);

        newOrder.orderItems = [newOrderItem];
        newOrderItem.product = newProduct?.length
          ? newProduct[0] : null;

        orders.push(newOrder);
      });
    });

    return orders;
  }

  static parseOrderByPeriodModel(rows: any[]): OrderByPeriodModel[] {
    return rows.map(row => new OrderByPeriodModel(row));
  }

}
