import BaseModel from "./base.model";

export default class OrderStatusModel extends BaseModel {
  id: number;
  status: string;

  constructor(row: any) {
    super();

    this.id = row.ID;
    this.status = row.STATUS;
  }
}
