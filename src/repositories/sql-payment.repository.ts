import { IPaymentRepository } from "@/shared/interfaces/repositories/IPaymentRepository";
import { IPayment } from "@/shared/interfaces/entities/IPayment";
import { db } from "@/config/database";
import { DBTables } from "@/shared/interfaces/entities/enums/DBTables";

export class SqlLitePaymentRepository implements IPaymentRepository {
  async createPayment(payment: IPayment): Promise<IPayment> {
    await db<IPayment>(DBTables.PAYMENTS).insert(payment);
    return payment;
  }
}