import { IPayment } from "@/shared/interfaces/entities/IPayment";

export interface IPaymentService {
  registerPaymentWithStoredCard(payment: Pick<
    IPayment,
    "cardId" | 
    "customerId" | 
    "transactionAmount" | 
    "description" | 
    "userId" | 
    "email" | 
    "daysOverdue" | 
    "token">
  ): Promise<IPayment>;
  registerPaymentWithToken(payment: Pick<
    IPayment,
    "token" | 
    "transactionAmount" | 
    "description" | 
    "email" | 
    "userId" | 
    "customerId" | 
    "cardId" | 
    "daysOverdue">): Promise<IPayment>;
  registerPaymentForMissingBattery(payment: Pick<
    IPayment,
    "cardId" |
    "customerId" |
    "transactionAmount" |
    "description" |
    "userId" |
    "email" |
    "daysOverdue" |
    "token">, batteryUuid: string): Promise<IPayment>;
  // findPaymentByUserId(userId: string): Promise<IPayment | null>;
  // findPaymentByCustomerId(customerId: string): Promise<IPayment | null>;
  // findPaymentByCardId(cardId: string): Promise<IPayment | null>;
  // findPaymentByToken(token: string): Promise<IPayment | null>;
}