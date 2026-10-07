import ExaminationModel, { EXAMINATION_CATEGORY } from "./examination.model";

export default class ExaminationLentillaModel extends ExaminationModel {
  examinationId!: string;

  // Ojo Derecho (OD)
  odGraduacion!: string | null;
  odADD!: string | null;
  odPrisma!: string | null;

  // Ojo Izquierdo (OI)
  oiGraduacion!: string | null;
  oiADD!: string | null;
  oiPrisma!: string | null;

  constructor(row?: any) {
    super(row);

    this.examinationId = row.EXAMINATION_ID;

    // Ojo Derecho
    this.odGraduacion = row.OD_GRADUACION;
    this.odADD = row.OD_ADD;
    this.odPrisma = row.OD_PRISMA;

    // Ojo Izquierdo
    this.oiGraduacion = row.OI_GRADUACION;
    this.oiADD = row.OI_ADD;
    this.oiPrisma = row.OI_PRISMA;
  }
}
