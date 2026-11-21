// Disable no-unused-vars, broken for spread args
/* eslint no-unused-vars: off */
import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import CustomerModel from './models/customer.model';
import ExaminationModel, { EXAMINATION_CATEGORY } from './models/examination.model';
import ExaminationTypeModel from './models/examinationType.model';
import OrderModel from './models/order.model';
import OrderByPeriodModel from './models/orderByPeriod.model';
import OrderStatusModel from './models/orderStatus.model';
import ProductModel, { PRODUCT_STOCK_TYPE } from './models/product.model';
import ProductMonturaModel from './models/productMontura.model';
import ProductTypeModel from './models/productType.model';

export type Channels = 'ipc-example';

const electronHandler = {
  ipcGeneric: {
    fetchAddressCoordinates: (city: string): Promise<any> => ipcRenderer.invoke('fetch-address-coordinates', city),
  },
  ipcMysql: {
    // CUSTOMER
    getCustomers: (): Promise<CustomerModel[]> => ipcRenderer.invoke('mysql-get-customers'),
    getCustomerById: (customerId: number): Promise<CustomerModel | null> => ipcRenderer.invoke('mysql-get-customer-by-id', customerId),

    createCustomer: (customer: CustomerModel): Promise<number> => ipcRenderer.invoke('mysql-create-customer', customer),
    updateCustomer: (customer: CustomerModel): Promise<void> => ipcRenderer.invoke('mysql-update-customer', customer),

    // PRODUCT MONTURAS
    getAllProducts: (): Promise<ProductMonturaModel[]> => ipcRenderer.invoke('mysql-get-all-products'),
    getProductsCheckingOrders: (type: PRODUCT_STOCK_TYPE): Promise<ProductModel[]> => ipcRenderer.invoke('mysql-get-products-checking-orders-exists', type),
    getAllProductsForOrder: (): Promise<ProductMonturaModel[]> => ipcRenderer.invoke('mysql-get-all-products-for-order'),
    getProductTypes: (): Promise<ProductTypeModel[]> => ipcRenderer.invoke('mysql-get-product-types'),

    createProduct: (type: PRODUCT_STOCK_TYPE, product: ProductMonturaModel): Promise<number> => ipcRenderer.invoke('mysql-create-product', type, product),
    updateProduct: (type: PRODUCT_STOCK_TYPE, product: ProductMonturaModel): Promise<void> => ipcRenderer.invoke('mysql-update-product', type, product),
    deleteProduct: (type: PRODUCT_STOCK_TYPE, productId: number): Promise<void> => ipcRenderer.invoke('mysql-delete-product', type, productId),

    // EXAMINATION
    getExaminationTypes: (): Promise<ExaminationTypeModel[]> => ipcRenderer.invoke('mysql-get-examination-types'),
    getCustomerExaminationsByCustomerIdAndCategory: (customerId: number, category: EXAMINATION_CATEGORY): Promise<ExaminationModel[]> => ipcRenderer.invoke('mysql-get-customer-examinations-by-customer-id-and-category', customerId, category),

    createExaminationByCategory: (examination: ExaminationModel, category: EXAMINATION_CATEGORY): Promise<number> => ipcRenderer.invoke('mysql-create-examination', examination, category),
    updateExaminationByCategory: (examination: ExaminationModel, category: EXAMINATION_CATEGORY): Promise<void> => ipcRenderer.invoke('mysql-update-examination', examination, category),
    deleteExaminationByCategory: (examinationId: number, category: EXAMINATION_CATEGORY): Promise<void> => ipcRenderer.invoke('mysql-delete-examination', examinationId, category),

    // ORDER
    getOrdersWithItemsByCustomerId: (customerId: number): Promise<OrderModel[]> => ipcRenderer.invoke('mysql-get-orders-with-items-by-customer-id', customerId),
    getOrdersByProductId: (productId: number): Promise<OrderModel[]> => ipcRenderer.invoke('mysql-get-orders-by-product-id', productId),
    getOrdersByYearAndMonth: (): Promise<OrderByPeriodModel[]> => ipcRenderer.invoke('mysql-get-orders-by-year-month'),
    getAllOrderStatus: (): Promise<OrderStatusModel[]> => ipcRenderer.invoke('mysql-get-all-order-status'),

    createOrder: (order: OrderModel): Promise<number> => ipcRenderer.invoke('mysql-create-order', order),
    updateOrder: (order: OrderModel): Promise<void> => ipcRenderer.invoke('mysql-update-order', order),
    deleteOrder: (orderId: number): Promise<void> => ipcRenderer.invoke('mysql-delete-order', orderId),
  },
  ipcRenderer: {
    sendMessage(channel: Channels, ...args: unknown[]) {
      ipcRenderer.send(channel, ...args);
    },
    on(channel: Channels, func: (...args: unknown[]) => void) {
      const subscription = (_event: IpcRendererEvent, ...args: unknown[]) =>
        func(...args);
      ipcRenderer.on(channel, subscription);

      return () => {
        ipcRenderer.removeListener(channel, subscription);
      };
    },
    once(channel: Channels, func: (...args: unknown[]) => void) {
      ipcRenderer.once(channel, (_event, ...args) => func(...args));
    },
  },
};

contextBridge.exposeInMainWorld('electron', electronHandler);

export type ElectronHandler = typeof electronHandler;
