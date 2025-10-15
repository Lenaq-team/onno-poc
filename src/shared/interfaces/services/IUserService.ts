import { IUser } from "@/shared/interfaces/entities/IUser";
import { ICard } from "@/shared/interfaces/entities/ICard";
import { IRent } from "@/shared/interfaces/entities/IRent";

export interface IUserService {
  registerUser(user: Pick<IUser, "email" | "name" | "phone">): Promise<IUser>;
  getUserByUuid(uuid: string): Promise<{ user: IUser, card: ICard | null } | null>;
  getRentsByUserId(userId: string): Promise<IRent[] | null>;
  updateUserCustomerId(userId: string): Promise<IUser | null>;
  addCardToCustomer(
    customerId: string, { 
      token,
      userId,
      cardholderName,
      cardholderEmail,
      identificationNumber,
      identificationType,
    }: {
      token: string;
      userId: string;
      cardholderName: string;
      cardholderEmail: string;
      identificationNumber: string;
      identificationType: string;
    }): Promise<{ user: IUser, card: ICard } | null>;
}