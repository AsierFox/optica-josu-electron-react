import BaseModel from "./base.model";

export enum EXAMINATION_CATEGORY {
  LENTE = 'LENTE',
  LENTILLA = 'LENTILLA'
}

export default class ExaminationModel extends BaseModel {
  id!: string;

  customerId!: number;
  examinationTypeId!: number | null;

  observaciones!: string | null;

  examinationDate!: string | null;

  createdAt!: string | null;
  updatedAt!: string | null;

  constructor(row?: any) {
    super();

    this.id = row.ID;

    this.customerId = row.CUSTOMER_ID;
    this.examinationTypeId = row.EXAMINATION_TYPE_ID;

    this.observaciones = row.OBSERVACIONES;

    this.examinationDate = row.EXAMINATION_DATE;

    this.createdAt = row.CREATED_AT;
    this.updatedAt = row.UPDATED_AT;
  }
}
