import { v4 as uuidv4 } from 'uuid';
import { Logger } from 'winston';

import { IPaymentService } from "@/shared/interfaces/services/IPaymentService";
import { IGatewayProcessorAdapter } from '@/shared/interfaces/services/IGatewayProcessorAdapter';

import { IPaymentRepository } from '@/shared/interfaces/repositories/IPaymentRepository';
import { ICardRepository } from '@/shared/interfaces/repositories/ICardRepository';

import { IPayment } from '@/shared/interfaces/entities/IPayment';

export class PaymentService implements IPaymentService {
  constructor(
    private readonly paymentRepository: IPaymentRepository,
    private readonly cardRepository: ICardRepository,
    private readonly gatewayProcessorAdapter: Partial<IGatewayProcessorAdapter>,
    private readonly logger: Logger
  ) {}

  private static generateUUID(): string {
    return uuidv4();
  }

  // Register payment with stored card ***
  async registerPaymentWithStoredCard(payment: Pick<
    IPayment,
    "cardId" | 
    "customerId" | 
    "transactionAmount" | 
    "description" | 
    "userId" | 
    "email" | 
    "daysOverdue" | 
    "token">
  ): Promise<IPayment> {
    this.logger.info("Registering payment with stored card", { payment });

    const {
      cardId,
      customerId,
      transactionAmount,
      description,
      userId,
      email,
      daysOverdue,
      token,
    } = payment;

    if (!cardId || !customerId || !transactionAmount || !userId) {
      this.logger.error("Invalid payment data", { payment });
      throw new Error("Invalid payment data");
    }

    const card = await this.cardRepository.findCardByCardId(cardId);

    if (!card) {
      this.logger.error("Card not found", { cardId });
      throw new Error("Card not found");
    }

    this.logger.info("Calling Gateway Processor Adapter service...", { cardId, customerId, transactionAmount, description });

    const gatewayPayment = await (this.gatewayProcessorAdapter.createPaymentWithStoredCard && this.gatewayProcessorAdapter.createPaymentWithStoredCard({
      cardId,
      customerId,
      amount: transactionAmount,
      description: description || '',
      paymentMethod: card.paymentMethod
    }));

    if (!gatewayPayment) {
      this.logger.error("Failed to create payment with stored card", { payment });
      throw new Error("Failed to create payment with stored card");
    }

    this.logger.info("Payment processed successfully", { gatewayPayment });

    return this.paymentRepository.createPayment({
      uuid: PaymentService.generateUUID(),
      userId,
      customerId,
      cardId,
      token: token || null,
      id: gatewayPayment.body.id,
      status: gatewayPayment.body.status,
      statusDetail: gatewayPayment.body.status_detail,
      transactionAmount: gatewayPayment.body.transaction_amount,
      description: gatewayPayment.body.description,
      daysOverdue: daysOverdue || null,
      email: email || ''
    });
  }

  // Register payment with token ***
  async registerPaymentWithToken(payment: Pick<
    IPayment,
    "token" | 
    "transactionAmount" | 
    "description" | 
    "email" | 
    "userId" | 
    "customerId" | 
    "cardId" | 
    "daysOverdue">
  ): Promise<IPayment> {
    this.logger.info("Registering payment with token", { payment });

    const { token, transactionAmount, description, email, userId, customerId, cardId, daysOverdue } = payment;

    if (!token || !transactionAmount || !description || !email) {
      this.logger.error("Invalid payment data", { payment });
      throw new Error("Invalid payment data");
    }

    const card = await this.cardRepository.findCardByToken(token);

    if (!card) {
      this.logger.error("Card not found", { cardId });
      throw new Error("Card not found");
    }

    this.logger.info("Calling Gateway Processor Adapter service...", { token, transactionAmount, description, email });

    const gatewayPayment = await (this.gatewayProcessorAdapter.createPaymentWithToken && this.gatewayProcessorAdapter.createPaymentWithToken({
      token,
      amount: transactionAmount,
      description,
      email,
      paymentMethod: card.paymentMethod
    }));

    if (!gatewayPayment) {
      this.logger.error("Failed to create payment with token", { payment });
      throw new Error("Failed to create payment with token");
    }

    this.logger.info("Payment processed successfully", { gatewayPayment });

    return this.paymentRepository.createPayment({
      uuid: PaymentService.generateUUID(),
      userId,
      customerId,
      cardId,
      token: token || null,
      id: gatewayPayment.body.id,
      status: gatewayPayment.body.status,
      statusDetail: gatewayPayment.body.status_detail,
      transactionAmount: gatewayPayment.body.transaction_amount,
      description: gatewayPayment.body.description,
      daysOverdue: daysOverdue || null,
      email: email || ''
    });
  }

  async registerPaymentForMissingBattery(payment: Pick<
    IPayment,
    "cardId" |
    "customerId" |
    "transactionAmount" |
    "description" |
    "userId" |
    "email" |
    "daysOverdue" |
    "token">,
    batteryUuid: string
  ): Promise<IPayment> {
    const { cardId, customerId, transactionAmount, userId, email, daysOverdue, token } = payment;

    if (!customerId || !batteryUuid) {
      this.logger.error("Invalid payment data", { payment });
      throw new Error("Invalid payment data");
    }

    this.logger.info("Getting customer cards...", { customerId });
    const cards = await (this.gatewayProcessorAdapter.getCustomerCards && this.gatewayProcessorAdapter.getCustomerCards(customerId));

    if (!cards || !cards.length) {
      this.logger.error("Failed to get customer cards", { customerId });
      throw new Error("Failed to get customer cards");
    }

    const card = cards[0];
    const description = daysOverdue 
      ? `Charge for missing battery (${daysOverdue} days overdue)`
      : 'Charge for missing battery';

    this.logger.info("Calling Gateway Processor Adapter service...", { token, transactionAmount, description, email });
    const gatewayPayment = await (this.gatewayProcessorAdapter.createPaymentWithStoredCard && this.gatewayProcessorAdapter.createPaymentWithStoredCard({
      cardId: card.id,
      customerId,
      amount: transactionAmount,
      description,
      paymentMethod: card.paymentMethod
    }));
    
    if (!gatewayPayment) {
      this.logger.error("Failed to create payment with stored card", { payment });
      throw new Error("Failed to create payment with stored card");
    }

    this.logger.info("Payment processed successfully", { gatewayPayment });

    return this.paymentRepository.createPayment({
      uuid: PaymentService.generateUUID(),
      userId,
      customerId,
      cardId,
      token: token || null,
      id: gatewayPayment.body.id,
      status: gatewayPayment.body.status,
      statusDetail: gatewayPayment.body.status_detail,
      transactionAmount: gatewayPayment.body.transaction_amount,
      description: gatewayPayment.body.description,
      daysOverdue: daysOverdue || null,
      email: email || ''
    });
  }
}