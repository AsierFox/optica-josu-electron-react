import { PRODUCT_STOCK_TYPE } from '../../renderer/app/constants';
import { TABLE_NAME } from '../ipcHandlers/mysql';
import { EXAMINATION_CATEGORY } from '../models/examination.model';
import BaseRepository from './base.repository';

export default class ExaminationRepository extends BaseRepository {

  getQueryAllExaminationsByCategoryAndCustomerId(category: EXAMINATION_CATEGORY): string {
    const categoryJoinClause = category === EXAMINATION_CATEGORY.LENTE
      ? `LEFT JOIN ${TABLE_NAME.examination_lente} e_lente ON (e_lente.examination_id = e.id)`
      : `LEFT JOIN ${TABLE_NAME.examination_lentilla} e_lentilla ON (e_lentilla.examination_id = e.id)`;
    return `
      SELECT *,
        e.ID as ID
      FROM ${TABLE_NAME.examination} e
      ${categoryJoinClause}
      WHERE e.CUSTOMER_ID = ?`;
  }

  getProductInsertQuery(type: PRODUCT_STOCK_TYPE) {
    let insertQuery = 'INSERT INTO ';
    switch (type) {
      case PRODUCT_STOCK_TYPE.MONTURA:
        insertQuery += `${TABLE_NAME.product_montura}
          (PRODUCT_ID, PROVEEDOR, FIRMA, REFERENCIA, MODELO, COLOR, CALIBRE_PUENTE)
          VALUES (?, ?, ?, ?, ?, ?, ?)`;
        break;
      case PRODUCT_STOCK_TYPE.LENTE_LENTILLA:
        insertQuery += `${TABLE_NAME.product_lente_lentilla}
          (PRODUCT_ID, NUMERO_PEDIDO, OD_GRADUACION, OI_GRADUACION, OD_ADICION, OI_ADICION, OD_PRISMA, OI_PRISMA)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        break;
      case PRODUCT_STOCK_TYPE.GENERICO:
      default:
        // Productos Genéricos
        insertQuery += `${TABLE_NAME.product_generico}
          (PRODUCT_ID, DESCRIPTION)
          VALUES (?, ?)`;
      break;
    }
    return insertQuery;
  }

  getProductUpdateQuery(type: PRODUCT_STOCK_TYPE) {
    let insertQuery = 'UPDATE ';
    switch (type) {
      case PRODUCT_STOCK_TYPE.MONTURA:
        insertQuery += `${TABLE_NAME.product_montura}
          SET
            PRODUCT_ID = ?,
            PROVEEDOR = ?,
            FIRMA = ?,
            REFERENCIA = ?,
            MODELO = ?,
            COLOR = ?,
            CALIBRE_PUENTE = ?
          WHERE PRODUCT_ID = ?`;
        break;
      case PRODUCT_STOCK_TYPE.LENTE_LENTILLA:
        insertQuery += `${TABLE_NAME.product_lente_lentilla}
          SET
            PRODUCT_ID = ?,
            NUMERO_PEDIDO = ?,
            OD_GRADUACION = ?,
            OI_GRADUACION = ?,
            OD_ADICION = ?,
            OI_ADICION = ?,
            OD_PRISMA = ?,
            OI_PRISMA = ?
          WHERE PRODUCT_ID = ?`;
        break;
      case PRODUCT_STOCK_TYPE.GENERICO:
      default:
        // Productos Genéricos
        insertQuery += `${TABLE_NAME.product_generico}
          SET
            PRODUCT_ID = ?,
            DESCRIPTION = ?
          WHERE PRODUCT_ID = ?`;
      break;
    }
    return insertQuery;
  }

}
