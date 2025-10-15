import { IUserRepository } from "@/shared/interfaces/repositories/IUserRepository";
import { IUser } from "@/shared/interfaces/entities/IUser";
import { db } from "@/config/database";
import { DBTables } from "@/shared/interfaces/entities/enums/DBTables";

export class SqlLiteUserRepository implements IUserRepository {
  async createUser(user: IUser): Promise<IUser> {
    await db<IUser>(DBTables.USERS).insert(user);
    return user;
  }

  async findUserByUuid(uuid: string): Promise<IUser | null> {
    const user = await db<IUser>(DBTables.USERS).where('uuid', uuid).first();
    return user || null;
  }

  async findUserByCustomerId(customerId: string): Promise<IUser | null> {
    const user = await db<IUser>(DBTables.USERS).where('customerId', customerId).first();
    return user || null;
  }

  async findUserByEmail(email: string): Promise<IUser | null> {
    const user = await db<IUser>(DBTables.USERS).where('email', email).first();
    return user || null;
  }

  async updateUser(user: IUser): Promise<IUser> {
    await db<IUser>(DBTables.USERS).where('uuid', user.uuid).update(user);
    return user;
  }

  async updateUserCustomerId(uuid: string, customerId: string): Promise<IUser | null> {
    await db<IUser>(DBTables.USERS).where('uuid', uuid).update({ customerId });
    return this.findUserByUuid(uuid);
  }

  async deleteUser(uuid: string): Promise<void> {
    await db<IUser>(DBTables.USERS).where('uuid', uuid).del();
  }
}