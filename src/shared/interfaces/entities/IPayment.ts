export interface IPayment {
  uuid: string;
  userId: string;
  customerId: string;
  cardId: string | null;
  token: string | null;
  id: string;
  status: string;
  statusDetail: string;
  transactionAmount: number;
  description: string;
  daysOverdue: number | null;
  email: string;
}