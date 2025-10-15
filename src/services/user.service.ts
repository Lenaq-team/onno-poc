import { v4 as uuidv4 } from 'uuid';
import { Logger } from 'winston';

import { IUserService } from "@/shared/interfaces/services/IUserService";
import { IGatewayProcessorAdapter } from '@/shared/interfaces/services/IGatewayProcessorAdapter';

import { ICardRepository } from '@/shared/interfaces/repositories/ICardRepository';
import { IUserRepository } from "@/shared/interfaces/repositories/IUserRepository";
import { IRentRepository } from '@/shared/interfaces/repositories/IRentRepository';

import { IUser } from "@/shared/interfaces/entities/IUser";
import { ICard } from '@/shared/interfaces/entities/ICard';
import { IRent } from '@/shared/interfaces/entities/IRent';

export class UserService implements IUserService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly cardRepository: ICardRepository,
    private readonly rentRepository: IRentRepository,
    private readonly gatewayProcessorAdapter: Partial<IGatewayProcessorAdapter>,
    private readonly logger: Logger
  ) {}

  private static generateUUID(): string {
    return uuidv4();
  }

  async registerUser(user: Pick<IUser, "email" | "name" | "phone">): Promise<IUser> {
    this.logger.info("Registering user", { email: user.email });

    const existingUser = await this.userRepository.findUserByEmail(user.email);
    
    if (existingUser) {
      this.logger.error("User already exists", { email: user.email });
      throw new Error("User already exists");
    }

    const newUser = await this.userRepository.createUser({
      uuid: UserService.generateUUID(),
      email: user.email,
      name: user.name,
      phone: user.phone,
      customerId: null,
      hasCard: false,
      createdAt: new Date(),
    });
    
    if (!newUser) {
      this.logger.error("Failed to create user", { email: user.email });
      throw new Error("Failed to create user");
    }

    this.logger.info("User created successfully", { email: user.email });
    return newUser;
  }

  async getUserByUuid(uuid: string): Promise<{ user: IUser, card: ICard | null } | null> {
    this.logger.info("Getting user by uuid", { uuid });

    const user = await this.userRepository.findUserByUuid(uuid);
    if (!user) {
      this.logger.error("User not found", { uuid });
      return null;
    }

    const card = await this.cardRepository.findCardByUserId(uuid);

    this.logger.info("User found", { uuid });
    return { user, card };
  }

  async getRentsByUserId(userId: string): Promise<IRent[] | null> {
    const rents = await this.rentRepository.findRentsByUserId(userId);
    
    if (!rents) {
      this.logger.error("Rents not found", { userId });
      return null;
    }

    this.logger.info("Rents found", { userId });
    return rents;
  }

  async updateUserCustomerId(userId: string): Promise<IUser | null> {
    this.logger.info("Updating user customer id", { userId });

    const user = await this.userRepository.findUserByUuid(userId);
    if (!user) {
      this.logger.error("User not found", { userId });
      throw new Error("User not found");
    }

    const customer = await (this.gatewayProcessorAdapter.createCustomer && this.gatewayProcessorAdapter.createCustomer(user.email, user.name));
    
    if (!customer) {
      this.logger.error("Failed to create customer", { userId });
      throw new Error("Failed to create customer");
    }

    await this.userRepository.updateUserCustomerId(userId, customer.id);
    this.logger.info("User customer id updated successfully", { userId });
    return { ...user, customerId: customer.id };
  }

  async addCardToCustomer(
    customerId: string, {
      token,
      userId,
      cardholderName,
      cardholderEmail,
      identificationNumber,
      identificationType
    }: {
      token: string,
      userId: string,
      cardholderName: string,
      cardholderEmail: string,
      identificationNumber: string,
      identificationType: string
    }): Promise<{ user: IUser, card: ICard } | null> {
      this.logger.info('🎯 Request to add card to customer:');
      this.logger.info('   - Customer ID:', customerId);
      this.logger.info('   - User ID:', userId);
      this.logger.info('   - Token length:', token?.length);
      this.logger.info('   - Cardholder:', cardholderName);

      if (!token || !token.trim() || !userId || !userId.trim()) {
        this.logger.error("Token and userId are required", { userId, token });
        throw new Error("Token and userId are required");
      }

      const user = await this.userRepository.findUserByUuid(userId);
      if (!user) {
        this.logger.error("User not found", { userId });
        throw new Error("User not found");
      }

      this.logger.info("🔐 Calling MercadoPago service...X");
      const card = await (this.gatewayProcessorAdapter.addCardToCustomer && this.gatewayProcessorAdapter.addCardToCustomer(customerId, token));

      console.log(JSON.stringify({ card }));

      if (!card) {
        this.logger.error("Failed to add card to customer", { customerId, token });
        throw new Error("Failed to add card to customer");
      }

      this.logger.info("✅ Card added to customer successfully");
      this.logger.info("   - Card ID:", card.id);
      this.logger.info("   - Card last four digits:", card.last_four_digits);
      this.logger.info("   - Card expiration month:", card.expiration_month);
      this.logger.info("   - Card expiration year:", card.expiration_year);
      this.logger.info("   - Card payment method:", card.payment_method?.id || 'master');

      await this.userRepository.updateUser({
        ...user,
        hasCard: true,
      });

      const newCard = await this.cardRepository.createCard({
        uuid: UserService.generateUUID(),
        userId: userId,
        cardId: card.id,
        token: token,
        customerId: customerId,
        lastFourDigits: card.last_four_digits,
        expirationMonth: card.expiration_month,
        expirationYear: card.expiration_year,
        paymentMethod: card.payment_method?.id || 'master',
        cardholderName: cardholderName,
        cardholderEmail: cardholderEmail,
        identificationNumber: identificationNumber,
        identificationType: identificationType,
      });

      this.logger.info("✅ User updated successfully");
      this.logger.info("   - User ID:", userId);
      this.logger.info("   - User hasCard:", user.hasCard);
      this.logger.info("   - Card Record ID:", newCard.uuid);
      this.logger.info("   - Card ID:", newCard.cardId);
      this.logger.info("   - Card last four digits:", newCard.lastFourDigits);

      return { user, card: newCard };
    }
}