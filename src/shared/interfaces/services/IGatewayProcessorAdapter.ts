export interface IGatewayProcessorAdapter {
  createCustomer(email: string, name: string): Promise<any | null>;
  addCardToCustomer(customerId: string, token: string): Promise<any | null>;
  createPaymentWithStoredCard({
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
  }): Promise<any | null>;
  createPaymentWithToken({
    token,
    amount,
    description,
    email,
    paymentMethod,
  }: {
    token: string;
    amount: number;
    description: string;
    email: string;
    paymentMethod: string;
  }): Promise<any | null>;
  getCustomer(customerId: string): Promise<any | null>;
  getCustomerCards(customerId: string): Promise<any | null>;
  findCustomerByEmail(email: string): Promise<any | null>;
}