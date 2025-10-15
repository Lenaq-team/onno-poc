import { v4 as uuidv4 } from 'uuid';
import { Logger } from 'winston';

import { IRentService } from "@/shared/interfaces/services/IRentService";
import { IGatewayProcessorAdapter } from "@/shared/interfaces/services/IGatewayProcessorAdapter";

import { IRentRepository } from "@/shared/interfaces/repositories/IRentRepository";
import { IBatteryRepository } from "@/shared/interfaces/repositories/IBatteryRepository";
import { IUserRepository } from "@/shared/interfaces/repositories/IUserRepository";
import { IPaymentRepository } from "@/shared/interfaces/repositories/IPaymentRepository";
import { ICardRepository } from "@/shared/interfaces/repositories/ICardRepository";

import { IRent } from '@/shared/interfaces/entities/IRent';
import { BatteryStatus } from '@/shared/interfaces/entities/IBattery';

import { RentStatus } from '@/shared/interfaces/entities/enums/RentStatus';
import { IPayment } from '@/shared/interfaces/entities/IPayment';

export class RentalService implements IRentService {
  private readonly FINE_AMOUNT = 5000;
  private readonly DAYS_OVERDUE_CHARGE = 2;

  constructor(
    private readonly rentRepository: IRentRepository,
    private readonly batteryRepository: IBatteryRepository,
    private readonly userRepository: IUserRepository,
    private readonly paymentRepository: IPaymentRepository,
    private readonly cardRepository: ICardRepository,
    private readonly gatewayProcessorAdapter: Partial<IGatewayProcessorAdapter>,
    private readonly logger: Logger
  ) {}

  private static generateUUID(): string {
    return uuidv4();
  }

  // Start new rent ***
  async startNewRent({
    userId,
    batteryUuid,
  }: {
    userId: string;
    batteryUuid: string;
  }): Promise<IRent> {
    this.logger.info("Starting new rent", { userId, batteryUuid });

    if (!userId || !batteryUuid) {
      this.logger.error("Invalid rent data", { userId, batteryUuid });
      throw new Error("Invalid rent data");
    }

    const user = await this.userRepository.findUserByUuid(userId);
    if (!user) {
      this.logger.error("User not found", { userId });
      throw new Error("User not found");
    }

    const activeRent = await this.rentRepository.findActiveRentByUserId(userId);
    if (activeRent) {
      this.logger.error("User already has an active rent", { userId });
      throw new Error("User already has an active rent");
    }

    if (!user.customerId || !user.hasCard) {
      this.logger.error("User does not have a valid card", { userId });
      throw new Error("User does not have a valid card");
    }

    const battery = await this.batteryRepository.findBatteryByUuid(batteryUuid);
    
    if (!battery) {
      this.logger.error("Battery not found", { batteryUuid });
      throw new Error("Battery not found");
    }

    if (battery.status !== BatteryStatus.AVAILABLE) {
      this.logger.error("Battery is not available", { batteryUuid });
      throw new Error("Battery is not available");
    }

    const rent = await this.rentRepository.createRent({
      uuid: RentalService.generateUUID(),
      userId,
      batteryUuid,
      status: RentStatus.ACTIVE,
      startTime: new Date(),
      endTime: null,
      paymentId: null,
      totalAmount: 0,
    });
    
    if (!rent) {
      this.logger.error("Failed to create rent", { userId, batteryUuid });
      throw new Error("Failed to create rent");
    }

    await this.batteryRepository.updateBatteryStatus(batteryUuid, BatteryStatus.IN_USE);

    this.logger.info("Rent created successfully", { userId, batteryUuid });
    return rent;
  }

  // Complete rent ***
  async completeRent({
    rentalId,
    batteryId,
  }: {
    rentalId: string;
    batteryId: string;
  }): Promise<{ rent: IRent; payment: IPayment }> {
    this.logger.info("Completing rent", { rentalId, batteryId });

    if (!rentalId || !batteryId) {
      this.logger.error("Invalid rent data", { rentalId, batteryId });
      throw new Error("Invalid rent data");
    }

    const rent = await this.rentRepository.findRentByUuid(rentalId);
    if (!rent) {
      this.logger.error("Rent not found", { rentalId });
      throw new Error("Rent not found");
    }

    if (rent.status !== RentStatus.ACTIVE) {
      this.logger.error("Rent is not active", { rentalId });
      throw new Error("Rent is not active");
    }

    const battery = await this.batteryRepository.findBatteryByUuid(batteryId);
    if (!battery) {
      this.logger.error("Battery not found", { batteryId });
      throw new Error("Battery not found");
    }

    if (battery.status !== BatteryStatus.IN_USE) {
      this.logger.error("Battery is not in use", { batteryId });
      throw new Error("Battery is not in use");
    }

    const endTime = new Date();
    const startTime = new Date(rent.startTime);
    const hours = Math.ceil((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60));
    const ratePerHour = 2000;
    const rentalAmount = hours * ratePerHour;

    rent.endTime = endTime;
    rent.status = RentStatus.COMPLETED;
    rent.totalAmount = rentalAmount;

    const user = await this.userRepository.findUserByUuid(rent.userId);

    if (!user || !user.customerId) {
      this.logger.error("Invalid user and customer id", { userId: rent.userId });
      throw new Error("Invalid user and customer id");
    }

    const cards = await (this.gatewayProcessorAdapter.getCustomerCards && this.gatewayProcessorAdapter.getCustomerCards(user.customerId));

    if (!cards || !cards.length) {
      this.logger.error("User does not have a valid card", { userId: rent.userId });
      throw new Error("User does not have a valid card");
    }

    const storedCard = await this.cardRepository.findCardByUserId(rent.userId);

    if (!storedCard || storedCard.cardId !== cards[0].id) {
      this.logger.error("User does not have a valid stored card", { userId: rent.userId });
      throw new Error("User does not have a valid stored card");
    }

    const storedCardToken = storedCard?.token;

    const mainCard = cards[0];
    const paymentMethod = mainCard.payment_method?.id || 'master';

    this.logger.info("Calling Gateway Processor Adapter service...", { storedPaymentMethod: storedCard?.paymentMethod, rentalAmount });
    this.logger.info("   - Card ID:", storedCard?.cardId);
    this.logger.info("   - Payment Method:", storedCard?.paymentMethod);
    this.logger.info("   - Last 4 digits:", storedCard?.lastFourDigits);

    const mercadoPagoPayment = await (this.gatewayProcessorAdapter.createPaymentWithStoredCard && this.gatewayProcessorAdapter.createPaymentWithStoredCard({
      cardId: storedCardToken!,
      customerId: user.customerId,
      amount: rentalAmount,
      description: `Battery rental by ${hours} hours`,
      paymentMethod: paymentMethod,
    }));

    await this.paymentRepository.createPayment({
      uuid: RentalService.generateUUID(),
      userId: rent.userId,
      customerId: rent.userId,
      cardId: mainCard.id,
      token: null,
      id: mercadoPagoPayment.id,
      status: mercadoPagoPayment.status,
      statusDetail: mercadoPagoPayment.status_detail,
      transactionAmount: mercadoPagoPayment.transaction_amount,
      description: mercadoPagoPayment.description,
      daysOverdue: null,
      email: user.email,
    });

    rent.paymentId = mercadoPagoPayment.id;

    const updatedRent = await this.rentRepository.updateRent(rent);
    await this.batteryRepository.updateBatteryStatus(batteryId, BatteryStatus.AVAILABLE);

    this.logger.info("Rental completed successfully", { rentalId, batteryId });
    return { rent: updatedRent!, payment: mercadoPagoPayment };
  }

  // Get rent by uuid ***
  async getRentByUuid(rentalId: string): Promise<IRent | null> {
    const rent = await this.rentRepository.findRentByUuid(rentalId);

    if (!rent) {
      this.logger.error("Rent not found", { rentalId });
      return null;
    }

    this.logger.info("Rent found", { rentalId });
    return rent;
  }

  // Get rents by status ***
  async getRentsByStatus(status: RentStatus): Promise<IRent[] | null> {
    const rents = await this.rentRepository.findRentsByStatus(status);
    return rents;
  }

  // Charge for missing battery ***
  async chargeForMissingBattery(rentalId: string): Promise<{ rent: IRent; payment: IPayment } | null> {
    const rent = await this.rentRepository.findRentByUuid(rentalId);

    if (!rent) {
      this.logger.error("Rent not found", { rentalId });
      return null;
    }

    if (rent.status !== RentStatus.ACTIVE) {
      this.logger.error("Rent is not active", { rentalId });
      return null;
    }

    const battery = await this.batteryRepository.findBatteryByUuid(rent.batteryUuid);
    if (!battery) {
      this.logger.error("Battery not found", { batteryUuid: rent.batteryUuid });
      return null;
    }

    if (battery.status !== BatteryStatus.IN_USE) {
      this.logger.error("Battery is not in use", { batteryUuid: rent.batteryUuid });
      return null;
    }

    // Calculate amount to charge
    const totalAmount = battery.value + (this.FINE_AMOUNT * this.DAYS_OVERDUE_CHARGE);

    const user = await this.userRepository.findUserByUuid(rent.userId);
    
    if (!user || !user.customerId) {
      this.logger.error("Invalid user and customer id", { userId: rent.userId });
      throw new Error("Invalid user and customer id");
    }

    const cards = await (this.gatewayProcessorAdapter.getCustomerCards && this.gatewayProcessorAdapter.getCustomerCards(user.customerId));

    if (!cards || !cards.length) {
      this.logger.error("User does not have a valid card", { userId: rent.userId });
      return null;
    }

    const storedCard = await this.cardRepository.findCardByUserId(rent.userId);

    if (!storedCard || storedCard.cardId !== cards[0].id) {
      this.logger.error("User does not have a valid stored card", { userId: rent.userId });
      throw new Error("User does not have a valid stored card");
    }

    const storedCardToken = storedCard?.token;

    const mainCard = cards[0];
    const paymentMethod = mainCard.payment_method?.id || 'master';

    this.logger.info("Calling Gateway Processor Adapter service...(charge for missing battery)", { paymentMethod, totalAmount });
    this.logger.info("   - Card ID:", mainCard.id);
    this.logger.info("   - Payment Method:", paymentMethod);
    this.logger.info("   - Last 4 digits:", mainCard.last_four_digits);

    const mercadoPagoPayment = await (this.gatewayProcessorAdapter.createPaymentWithStoredCard && this.gatewayProcessorAdapter.createPaymentWithStoredCard({
      cardId: storedCardToken!,
      customerId: user.customerId,
      amount: totalAmount,
      description: `Charge for missing battery (${this.DAYS_OVERDUE_CHARGE} days overdue)`,
      paymentMethod: paymentMethod,
    }));

    await this.paymentRepository.createPayment({
      uuid: RentalService.generateUUID(),
      userId: rent.userId,
      customerId: rent.userId,
      cardId: mainCard.id,
      token: null,
      id: mercadoPagoPayment.id,
      status: mercadoPagoPayment.status,
      statusDetail: mercadoPagoPayment.status_detail,
      transactionAmount: mercadoPagoPayment.transaction_amount,
      description: mercadoPagoPayment.description,
      daysOverdue: null,
      email: user.email,
    });

    rent.paymentId = mercadoPagoPayment.id;
    rent.status = RentStatus.CHARGED_FOR_MISSING_BATTERY;
    rent.totalAmount = totalAmount;
    
    const updatedRent = await this.rentRepository.updateRent(rent);
    await this.batteryRepository.updateBatteryStatus(rent.batteryUuid, BatteryStatus.OUT_OF_ORDER);

    return { rent: updatedRent!, payment: mercadoPagoPayment };
  }
}