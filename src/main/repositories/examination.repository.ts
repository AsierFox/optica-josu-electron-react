import { PRODUCT_STOCK_TYPE } from '../../renderer/app/constants';
import { TABLE_NAME } from '../ipcHandlers/mysql';
import ExaminationModel, { EXAMINATION_CATEGORY } from '../models/examination.model';
import BaseRepository from './base.repository';

export default class ExaminationRepository extends BaseRepository {

  getQueryExaminationTableByCategory(category: EXAMINATION_CATEGORY): string {
    switch (category) {
      case EXAMINATION_CATEGORY.LENTE:
        return TABLE_NAME.examination_lente;
      case EXAMINATION_CATEGORY.LENTILLA:
        return TABLE_NAME.examination_lentilla;
    }
  }

  getQueryAllExaminationsByCategoryAndCustomerId(category: EXAMINATION_CATEGORY): string {
    const categoryJoinClause = category === EXAMINATION_CATEGORY.LENTE
      ? `INNER JOIN ${TABLE_NAME.examination_lente} e_lente ON (e_lente.examination_id = e.id)`
      : `INNER JOIN ${TABLE_NAME.examination_lentilla} e_lentilla ON (e_lentilla.examination_id = e.id)`;
    return `
      SELECT *,
        e.ID as ID
      FROM ${TABLE_NAME.examination} e
      ${categoryJoinClause}
      WHERE e.CUSTOMER_ID = ?`;
  }

  getExaminationParamsByCategory(category: EXAMINATION_CATEGORY, examinationId: any, examination: ExaminationModel) {
    switch (category) {
      case EXAMINATION_CATEGORY.LENTE:
        return [
          examinationId,
          examination.odEsfera ?? null,
          examination.odCilindro ?? null,
          examination.odEje ?? null,
          examination.odADD ?? null,
          examination.odAV ?? null,
          examination.odVP ?? null,
          examination.odVL ?? null,
          examination.odQueratometria ?? null,
          examination.oiEsfera ?? null,
          examination.oiCilindro ?? null,
          examination.oiEje ?? null,
          examination.oiADD ?? null,
          examination.oiAV ?? null,
          examination.oiVP ?? null,
          examination.oiVL ?? null,
          examination.oiQueratometria ?? null,
          examination.dipCerca ?? null,
          examination.dipLejos ?? null,
        ];
      case EXAMINATION_CATEGORY.LENTILLA:
        return [
          examinationId,
          examination.odGraduacion ?? null,
          examination.oiGraduacion ?? null,
          examination.odADD ?? null,
          examination.oiADD ?? null,
          examination.odPrisma ?? null,
          examination.oiPrisma ?? null,
        ];
    }
  }

  getExaminationInsertQuery(category: EXAMINATION_CATEGORY): string {
    let insertQuery = 'INSERT INTO ';
    switch (category) {
      case EXAMINATION_CATEGORY.LENTE:
        insertQuery += `${TABLE_NAME.examination_lente}
          (EXAMINATION_ID, OD_ESFERA, OD_CILINDRO, OD_EJE, OD_ADD, OD_AV, OD_VP, OD_VL, OD_QUERATOMETRIA,
            OI_ESFERA, OI_CILINDRO, OI_EJE, OI_ADD, OI_AV, OI_VP, OI_VL, OI_QUERATOMETRIA, DIP_CERCA, DIP_LEJOS)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        break;
      case EXAMINATION_CATEGORY.LENTILLA:
        insertQuery += `${TABLE_NAME.examination_lentilla}
          (EXAMINATION_ID, OD_GRADUACION, OI_GRADUACION, OD_ADD, OI_ADD, OD_PRISMA, OI_PRISMA)
          VALUES (?, ?, ?, ?, ?, ?, ?)`;
        break;
    }
    return insertQuery;
  }

  getExaminationUpdateQuery(category: EXAMINATION_CATEGORY) {
    let updateQuery = 'UPDATE ';
    switch (category) {
      case EXAMINATION_CATEGORY.LENTE:
        updateQuery += `${TABLE_NAME.examination_lente}
        SET
          EXAMINATION_ID = ?,
          OD_ESFERA = ?,
          OD_CILINDRO = ?,
          OD_EJE = ?,
          OD_ADD = ?,
          OD_AV = ?,
          OD_VP = ?,
          OD_VL = ?,
          OD_QUERATOMETRIA = ?,
          OI_ESFERA = ?,
          OI_CILINDRO = ?,
          OI_EJE = ?,
          OI_ADD = ?,
          OI_AV = ?,
          OI_VP = ?,
          OI_VL = ?,
          OI_QUERATOMETRIA = ?,
          DIP_CERCA = ?,
          DIP_LEJOS = ?
        WHERE EXAMINATION_ID = ?`;
        break;
      case EXAMINATION_CATEGORY.LENTILLA:
        updateQuery += `${TABLE_NAME.examination_lentilla}
          SET
          EXAMINATION_ID = ?,
          OD_GRADUACION = ?,
          OI_GRADUACION = ?,
          OD_ADD = ?,
          OI_ADD = ?,
          OD_PRISMA = ?,
          OI_PRISMA = ?
        WHERE EXAMINATION_ID = ?`;
        break;
    }
    return updateQuery;
  }

}
