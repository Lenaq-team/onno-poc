export interface IUser {
  uuid: string;
  email: string;
  name: string;
  phone: string;
  customerId: string | null;
  hasCard: boolean;
  createdAt: Date;
}