export interface ICard {
  uuid: string;
  userId: string;
  cardId: string;
  token: string | null;
  customerId: string;
  lastFourDigits: string;
  expirationMonth: string;
  expirationYear: string;
  paymentMethod: string;
  cardholderName: string;
  cardholderEmail: string;
  identificationNumber: string;
  identificationType: string;
}