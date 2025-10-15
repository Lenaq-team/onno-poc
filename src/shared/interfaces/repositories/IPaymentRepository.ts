import { IPayment } from "../entities/IPayment";

export interface IPaymentRepository {
  createPayment(payment: IPayment): Promise<IPayment>;
  // findPaymentByUserId(userId: string): Promise<IPayment | null>;
  // findPaymentByCustomerId(customerId: string): Promise<IPayment | null>;
  // findPaymentByCardId(cardId: string): Promise<IPayment | null>;
  // findPaymentByToken(token: string): Promise<IPayment | null>;
}