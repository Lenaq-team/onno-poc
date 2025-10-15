import { IGatewayProcessorAdapter } from "@/shared/interfaces/services/IGatewayProcessorAdapter";
import { MercadoPagoConfig, Customer, Payment } from 'mercadopago';

export class MercadoPagoAdapterService implements Partial<IGatewayProcessorAdapter> {
  private readonly mercadoPagoClient: MercadoPagoConfig;
  private readonly customerClient: Customer;
  private readonly paymentClient: Payment;
  
  constructor(accessToken: string, timeout: number = 5000) {
    this.mercadoPagoClient = new MercadoPagoConfig({
      accessToken,
      options: { timeout: timeout }
    });
    this.customerClient = new Customer(this.mercadoPagoClient);
    this.paymentClient = new Payment(this.mercadoPagoClient);
  }

  async createCustomer(email: string, name: string): Promise<any> {
    const fullName = name.split(' ');
    const firstName = fullName[0] || '';
    const lastName = fullName.slice(1).join(' ') || 'Usuario';

    const customer = await this.customerClient.create({
      body: {
        email: email,
        first_name: firstName,
        last_name: lastName,
      }
    });

    return customer;
  }

  async addCardToCustomer(customerId: string, token: string): Promise<any> {
    const card = await this.customerClient.createCard({
      customerId: customerId,
      body: {
        token: token,
      }
    });

    return card;
  }

  async createPaymentWithStoredCard({
    cardId,
    customerId,
    amount,
    description,
    paymentMethod,
  }: {
    cardId: string;
    customerId: string;
    amount: number;
    description: string;
    paymentMethod: string;
  }): Promise<any> {
    try {
      const payment = await this.paymentClient.create({
        body: {
          transaction_amount: amount,
          token: cardId,
          description: description,
          installments: 1,
          payment_method_id: paymentMethod,
          payer: {
            type: 'customer',
            id: customerId,
          },
        }
      });

      return payment;
    } catch (error) {
      console.log(error);
      console.log('HERE XX');
      throw error;
    }
  }

  async createPaymentWithToken({
    token,
    amount,
    description,
    email,
    paymentMethod = 'master',
  }: {
    token: string;
    amount: number;
    description: string;
    email: string;
    paymentMethod: string;
  }): Promise<any> {
    try {
      const payment = await this.paymentClient.create({
        body: {
          transaction_amount: amount,
          token: token,
          description: description,
          installments: 1,
          payment_method_id: paymentMethod,
          payer: {
            email: email,
          },
        }
      });

      return payment;
    } catch (error) {
      console.log(error);
      console.log('HERE YY');
      throw error;
    }
  }

  async getCustomer(customerId: string): Promise<any> {
    const customer = await this.customerClient.get({
      customerId: customerId,
    });
    return customer;
  }

  async getCustomerCards(customerId: string): Promise<any> {
    const customer = await this.customerClient.get({
      customerId: customerId,
    });
    return customer.cards || [];
  }
}