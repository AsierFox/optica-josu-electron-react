import { ipcMain } from 'electron';
import mysql from 'mysql2/promise';
import CustomerModel from '../models/customer.model';
import ExaminationModel, { EXAMINATION_CATEGORY } from '../models/examination.model';
import ExaminationTypeModel from '../models/examinationType.model';
import ModelParserService from '../models/modelParser.service';
import OrderModel from '../models/order.model';
import SaleByPeriodModel from '../models/orderByPeriod.model';
import OrderStatusModel from '../models/orderStatus.model';
import ProductModel, { PRODUCT_STOCK_TYPE } from '../models/product.model';
import ProductTypeModel from '../models/productType.model';
import ExaminationRepository from '../repositories/examination.repository';
import ProductRepository from '../repositories/product.repository';

export const TABLE_NAME = {
  customer: 'CUSTOMER',
  examination: 'EXAMINATION',
  examination_lente: 'EXAMINATION_LENTE',
  examination_lentilla: 'EXAMINATION_LENTILLA',
  examination_type: 'EXAMINATION_TYPE',
  order: '`ORDER`', // Las comillas son OBLIGATORIAS porque ORDER es un keyword de SQL
  order_item: 'ORDER_ITEM',
  order_status: 'ORDER_STATUS',
  product_type: 'PRODUCT_TYPE',
  product: 'PRODUCT',
  product_generico: 'PRODUCT_GENERICO',
  product_montura: 'PRODUCT_MONTURA',
  product_lente_lentilla: 'PRODUCT_LENTE_LENTILLA',
};

const CONNECTION_PARAMS = {
  host: "127.0.0.1",
  user: "root",
  password: "",
  database: "optica_josu_new",
};

async function query(sql: string, params: any[] = []) {
  const connection = await mysql.createConnection(CONNECTION_PARAMS);
  const [rows] = await connection.execute(sql, params);
  await connection.end();
  return [rows];
}

async function transaction<T>(callback: (connection: mysql.Connection) => Promise<T>) {
  const connection = await mysql.createConnection(CONNECTION_PARAMS);
  try {
    await connection.beginTransaction();

    const result = await callback(connection);

    await connection.commit();

    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    await connection.end();
  }
}

export const registerMysqlIPCHandlers = () => {

  ipcMain.handle('mysql-get-customers', async () : Promise<CustomerModel[]> => {
    try {
      const [rows] = await query(`
        SELECT * FROM ${TABLE_NAME.customer}`);
      return ModelParserService.parseCustomerModels(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-all-products', async () : Promise<ProductModel[]> => {
    try {
      const productRepository = new ProductRepository();
      const queryString = productRepository.getQueryAllProducts();
      const [rows] = await query(queryString);
      return ModelParserService.parseProductsModels(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-products-checking-orders-exists', async (_event, type: PRODUCT_STOCK_TYPE) : Promise<ProductModel[]> => {
    try {
      const productRepository = new ProductRepository();
      const queryString = productRepository.getQueryProductsByTypeCheckingOrders(type);
      const [rows] = await query(queryString);
      return ModelParserService.parseProductsModels(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-all-products-for-order', async (_event) : Promise<ProductModel[]> => {
    try {
      const productRepository = new ProductRepository();
      const queryString = productRepository.getQueryAllProducts();
      const [rows] = await query(queryString);
      return ModelParserService.parseProductsModels(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-product-types', async () : Promise<ProductTypeModel[]> => {
    try {
      const [rows] = await query(`SELECT * FROM ${TABLE_NAME.product_type}`);
      return ModelParserService.parseProductTypes(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-examination-types', async () : Promise<ExaminationTypeModel[]> => {
    try {
      const [rows] = await query(`SELECT * FROM ${TABLE_NAME.examination_type}`);
      return ModelParserService.parseProductTypes(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-customer-by-id', async (_event, customerId: number) : Promise<CustomerModel | null> => {
    try {
      const [rows] = await query(`SELECT * FROM ${TABLE_NAME.customer} WHERE ID = ?`, [customerId]);
      const customers = ModelParserService.parseCustomerModels(rows as any []);
      return customers.length > 0 ? customers[0] : null;
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-customer-examinations-by-customer-id-and-category', async (_event, customerId: number, category: EXAMINATION_CATEGORY) : Promise<ExaminationModel[]> => {
    try {
      const examinationRepository = new ExaminationRepository();
      const [rows] = await query(examinationRepository.getQueryAllExaminationsByCategoryAndCustomerId(category), [customerId]);
      return ModelParserService.parseExaminationModels(category, rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-orders-with-items-by-customer-id', async (_event, customerId: number) : Promise<OrderModel[]> => {
    try {
      const [rows] = await query(`
        SELECT
          p.*, pt.*, p_montura.*, p_lente_lentilla.*, p_generico.*,
          o.ID as ID,
          os.ID as ORDER_STATUS_ID,
          os.STATUS as ORDER_STATUS,
          o.FECHA_VENTA,
          oi.PRODUCT_ID,
          oi.PRECIO_VENTA,
          oi.CANTIDAD
        FROM ${TABLE_NAME.order} o
        INNER JOIN ${TABLE_NAME.order_status} os
            ON os.ID = o.ORDER_STATUS_ID
        INNER JOIN ${TABLE_NAME.order_item} oi
            ON oi.ORDER_ID = o.ID
        INNER JOIN ${TABLE_NAME.product} p
            ON p.ID = oi.PRODUCT_ID
        INNER JOIN ${TABLE_NAME.product_type} pt
            ON pt.ID = p.PRODUCT_TYPE_ID
        LEFT JOIN ${TABLE_NAME.product_montura} p_montura
            ON p_montura.product_id = p.ID
        LEFT JOIN ${TABLE_NAME.product_lente_lentilla} p_lente_lentilla
            ON p_lente_lentilla.product_id = p.ID
        LEFT JOIN ${TABLE_NAME.product_generico} p_generico
            ON p_generico.product_id = p.ID
        WHERE o.CUSTOMER_ID = ?
        ORDER BY o.FECHA_VENTA DESC`, [customerId]);
      return ModelParserService.parseOrdersModels(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-orders-by-product-id', async (_event, productId: number) : Promise<OrderModel[]> => {
    try {
      const [rows] = await query(`
        SELECT o.ID, o.ORDER_STATUS_ID, o.CUSTOMER_ID, o.FECHA_VENTA,
          os.STATUS as ORDER_STATUS
        FROM ${TABLE_NAME.order} o
        RIGHT JOIN ${TABLE_NAME.order_status} os ON os.ID = o.ORDER_STATUS_ID
        RIGHT JOIN ${TABLE_NAME.order_item} oi ON oi.ORDER_ID = o.ID
        WHERE oi.PRODUCT_ID = ?
        GROUP BY o.ID, o.ORDER_STATUS_ID, o.CUSTOMER_ID, o.FECHA_VENTA, os.STATUS
        ORDER BY o.FECHA_VENTA DESC`, [productId]);
      return ModelParserService.parseOrdersModels(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-orders-by-year-month', async (_event) : Promise<SaleByPeriodModel[]> => {
    try {
      const [rows] = await query(`
        SELECT
          COUNT(*) AS TOTAL,
          DATE_FORMAT(FECHA_VENTA, '%Y-%m') AS PERIOD
        FROM ${TABLE_NAME.order}
        GROUP BY YEAR(FECHA_VENTA), MONTH(FECHA_VENTA);`);
      return ModelParserService.parseSaleByPeriodModel(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-get-all-order-status', async (_event) : Promise<OrderStatusModel[]> => {
    try {
      const [rows] = await query(`SELECT * FROM ${TABLE_NAME.order_status}`);
      return ModelParserService.parseOrderStatusModels(rows as any []);
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-create-customer', async (_event, customer: CustomerModel): Promise<number> => {
    try {
      const params = [
        customer.nombre ?? null,
        customer.apellidos ?? null,
        customer.DNI ?? null,
        customer.fechaNacimiento ?? null,
        customer.telefono ?? null,
        customer.telefonoAdicional ?? null,
        customer.direccion ?? null,
        customer.ciudad ?? null,
        customer.codigoPostal ?? null,
        customer.notes ?? null,
      ];

      const [result] = await query(`INSERT INTO ${TABLE_NAME.customer}
        (NOMBRE, APELLIDOS, DNI, FECHA_NACIMIENTO, TELEFONO, TELEFONO_ADICIONAL, DIRECCION, CIUDAD, CODIGO_POSTAL, NOTES)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, params);
      // @ts-ignore - MySQL insert result contains insertId
      return result.insertId;
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-create-examination', async (_event, examination: ExaminationModel, category: EXAMINATION_CATEGORY): Promise<number> => {
    try {
      return await transaction(async (connection) => {
        const examinationRepository = new ExaminationRepository();

        // 1. Insertamos los datos en examination
        const productParams = [
          examination.customerId,
          examination.examinationTypeId ?? null,
          examination.observaciones ?? null,
          examination.examinationDate ?? null,
        ];

        const [examinationResult] = await connection.execute(`INSERT INTO ${TABLE_NAME.examination}
          (CUSTOMER_ID, EXAMINATION_TYPE_ID, OBSERVACIONES, EXAMINATION_DATE)
          VALUES (?, ?, ?, ?)`, productParams);

        // @ts-ignore - MySQL insert result contains insertId
        const examinationId = examinationResult.insertId;

        const specificExaminationParams = examinationRepository.getExaminationParamsByCategory(category, examinationId, examination);

        await connection.execute(examinationRepository.getExaminationInsertQuery(category), specificExaminationParams);

        // @ts-ignore - MySQL insert result contains insertId
        return examinationId;
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-create-product', async (_event, type: PRODUCT_STOCK_TYPE, product: ProductModel): Promise<void> => {
    try {
      return await transaction(async (connection) => {
        const productRepository = new ProductRepository();

        // 1. Insertamos los datos en product
        const productParams = [
          product.typeId,
          product.fechaCompra ?? null,
          product.precioCompra ?? null,
          product.precioVenta ?? null,
          product.notes ?? null,
        ];

        const [productResult] = await connection.execute(`INSERT INTO ${TABLE_NAME.product}
          (PRODUCT_TYPE_ID, FECHA_COMPRA, PRECIO_COMPRA, PRECIO_VENTA, NOTES)
          VALUES (?, ?, ?, ?, ?)`, productParams);

        // @ts-ignore - MySQL insert result contains insertId
        const productId = productResult.insertId;

        const specificProductParams = productRepository.getProductParamsByType(type, productId, product);

        await connection.execute(productRepository.getProductInsertQuery(type), specificProductParams);

        return productId;
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-create-order', async (_event, order: OrderModel) : Promise<number> => {
    try {
      return await transaction(async (connection) => {
        const sql = `INSERT INTO ${TABLE_NAME.order}
          (ORDER_STATUS_ID, CUSTOMER_ID, FECHA_VENTA)
          VALUES (
            ?,
            ?,
            ?
          )`;

        const values = [
          order.statusId,
          order.customerId,
          order.fechaVenta,
        ];

        const [result] = await connection.execute(sql, values);

        const orderItemsSql = `INSERT INTO ${TABLE_NAME.order_item}
          (ORDER_ID, PRODUCT_ID, CANTIDAD, PRECIO_VENTA)
          VALUES ${order.orderItems.map(() => '(?, ?, ?, ?)').join(', ')}`;

        // Aplanamos el array con .flat() para que reciba [val1, val2, val3, val4, val5...]
        const orderItemsValues = order.orderItems.flatMap((item) => ([
          // @ts-ignore - MySQL insert result contains insertId
          result.insertId,
          item.productId,
          item.cantidad,
          item.precioVenta,
        ]));

        await connection.execute(orderItemsSql, orderItemsValues);

        // @ts-ignore - MySQL insert result contains insertId
        return result.insertId;
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-update-customer', async (_event, customer: CustomerModel) : Promise<void> => {
    try {
      const sql = `UPDATE ${TABLE_NAME.customer}
        SET
          NOMBRE = ?,
          APELLIDOS = ?,
          DNI = ?,
          FECHA_NACIMIENTO = ?,
          TELEFONO = ?,
          TELEFONO_ADICIONAL = ?,
          DIRECCION = ?,
          CIUDAD = ?,
          CODIGO_POSTAL = ?,
          NOTES = ?
        WHERE ID = ?`;

      const values = [
        customer.nombre ?? null,
        customer.apellidos ?? null,
        customer.DNI ?? null,
        customer.fechaNacimiento ?? null,
        customer.telefono ?? null,
        customer.telefonoAdicional ?? null,
        customer.direccion ?? null,
        customer.ciudad ?? null,
        customer.codigoPostal ?? null,
        customer.notes ?? null,
        customer.id
      ];

      const [rows] = await query(sql, values);
      // @ts-ignore - MySQL insert result contains insertId
      return rows;
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-update-examination', async (_event, examination: ExaminationModel, category: EXAMINATION_CATEGORY) : Promise<void> => {
    try {
      return await transaction(async (connection) => {
        const examinationRepository = new ExaminationRepository();

        // 1. Actualizamos los datos en examination
        const examinationParams = [
          examination.customerId,
          examination.examinationTypeId ?? null,
          examination.observaciones ?? null,
          examination.examinationDate ?? null,
          examination.id
        ];

        const examinationSql = `UPDATE ${TABLE_NAME.examination}
          SET
            CUSTOMER_ID = ?,
            EXAMINATION_TYPE_ID = ?,
            OBSERVACIONES = ?,
            EXAMINATION_DATE = ?
          WHERE ID = ?`;

        await connection.execute(examinationSql, examinationParams);

        const specificExaminationParams = examinationRepository.getExaminationParamsByCategory(category, examination.id, examination)
          .concat(examination.id); // Agregamos el examinationId al final de los parámetros para la cláusula WHERE

        await connection.execute(examinationRepository.getExaminationUpdateQuery(category), specificExaminationParams);
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-update-product', async (_event, type: PRODUCT_STOCK_TYPE, product: ProductModel) : Promise<void> => {
    try {
      return await transaction(async (connection) => {
        const productRepository = new ProductRepository();

        // 1. Actualizamos los datos en product
        const productParams = [
          product.typeId,
          product.fechaCompra ?? null,
          product.precioCompra ?? null,
          product.precioVenta ?? null,
          product.notes ?? null,
          product.id,
        ];

        const productSql = `UPDATE ${TABLE_NAME.product}
          SET
            PRODUCT_TYPE_ID = ?,
            FECHA_COMPRA = ?,
            PRECIO_COMPRA = ?,
            PRECIO_VENTA = ?,
            NOTES = ?
          WHERE ID = ?`;

        await connection.execute(productSql, productParams);

        const specificProductParams = productRepository.getProductParamsByType(type, product.id, product)
          .concat(product.id); // Agregamos el productId al final de los parámetros para la cláusula WHERE

        await connection.execute(productRepository.getProductUpdateQuery(type), specificProductParams);
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-update-order', async (_event, order: OrderModel) : Promise<void> => {
    try {
      await transaction(async (connection) => {
        const updateOrderSql = `UPDATE ${TABLE_NAME.order}
          SET
            ORDER_STATUS_ID = ?,
            CUSTOMER_ID = ?,
            FECHA_VENTA = ?
          WHERE ID = ?`;

        const values = [
          order.statusId,
          order.customerId,
          order.fechaVenta,
          order.id
        ];

        await connection.execute(updateOrderSql, values);

        await connection.execute(`DELETE FROM ${TABLE_NAME.order_item} WHERE ORDER_ID = ?`, [order.id]);

        const orderItemsSql = `INSERT INTO ${TABLE_NAME.order_item}
          (ORDER_ID, PRODUCT_ID, CANTIDAD, PRECIO_VENTA)
          VALUES ${order.orderItems.map(() => '(?, ?, ?, ?)').join(', ')}`;

        // Aplanamos el array con .flat() para que reciba [val1, val2, val3, val4, val5...]
        const orderItemsValues = order.orderItems.flatMap((item) => ([
          order.id,
          item.productId,
          item.cantidad,
          item.precioVenta,
        ]));

        await connection.execute(orderItemsSql, orderItemsValues);
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-delete-examination', async (_event, examinationId: number, category: EXAMINATION_CATEGORY) : Promise<void> => {
    try {
      return await transaction(async (connection) => {
        const examinationRepository = new ExaminationRepository();

        const specificExaminationTable = examinationRepository.getQueryExaminationTableByCategory(category);
        const specificExaminationSql = `DELETE FROM ${specificExaminationTable} WHERE EXAMINATION_ID = ?`;

        await connection.execute(specificExaminationSql, [ examinationId ]);

        const productSql = `DELETE FROM ${TABLE_NAME.examination} WHERE ID = ?`;

        await connection.execute(productSql, [ examinationId ]);
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-delete-product', async (_event, type: PRODUCT_STOCK_TYPE, productId: number) : Promise<void> => {
    try {
      return await transaction(async (connection) => {
        const productRepository = new ProductRepository();

        const specificProductTable = productRepository.getQueryProductTableByType(type);
        const specificProductSql = `DELETE FROM ${specificProductTable} WHERE PRODUCT_ID = ?`;

        await connection.execute(specificProductSql, [ productId ]);

        const productSql = `DELETE FROM ${TABLE_NAME.product} WHERE ID = ?`;

        await connection.execute(productSql, [ productId ]);
      });
    } catch (error) {
      console.error('Database query error:', error);
      throw new Error('Database query failed');
    }
  });

  ipcMain.handle('mysql-delete-order', async (_event, orderId: number) : Promise<void> => {
    await transaction(async (connection) => {
      try {
        await connection.execute(`DELETE FROM ${TABLE_NAME.order_item} WHERE ORDER_ID = ?`, [orderId]);
        await connection.execute(`DELETE FROM ${TABLE_NAME.order} WHERE ID = ?`, [orderId]);
      } catch (error) {
        console.error('Database query error:', error);
        throw new Error('Database query failed');
      }
    });
  });

};
