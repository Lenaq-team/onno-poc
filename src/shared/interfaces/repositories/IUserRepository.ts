import { IUser } from "@/shared/interfaces/entities/IUser";

export interface IUserRepository {
  createUser(user: IUser): Promise<IUser | null>;
  findUserByUuid(uuid: string): Promise<IUser | null>;
  findUserByCustomerId(customerId: string): Promise<IUser | null>;
  findUserByEmail(email: string): Promise<IUser | null>;
  updateUser(user: IUser): Promise<IUser | null>;
  updateUserCustomerId(uuid: string, customerId: string): Promise<IUser | null>;
  deleteUser(uuid: string): Promise<void>;
}