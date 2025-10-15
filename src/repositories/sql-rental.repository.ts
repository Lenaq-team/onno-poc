import { IRentRepository } from "@/shared/interfaces/repositories/IRentRepository";
import { IRent } from "@/shared/interfaces/entities/IRent";
import { RentStatus } from "@/shared/interfaces/entities/enums/RentStatus";
import { db } from "@/config/database";
import { DBTables } from "@/shared/interfaces/entities/enums/DBTables";

export class SqlLiteRentRepository implements IRentRepository {
  async createRent(rent: IRent): Promise<IRent> {
    await db<IRent>(DBTables.RENTS).insert(rent);
    return rent;
  }

  async findRentByUuid(uuid: string): Promise<IRent | null> {
    const rent = await db<IRent>(DBTables.RENTS).where('uuid', uuid).first();
    return rent || null;
  }

  async findRentsByStatus(status: RentStatus): Promise<IRent[] | null> {
    const rents = await db<IRent>(DBTables.RENTS).where('status', status);
    return rents || null;
  }

  async findRentsByUserId(userId: string): Promise<IRent[] | null> {
    const rents = await db<IRent>(DBTables.RENTS).where('userId', userId);
    return rents || null;
  }

  async updateRentStatus(uuid: string, status: RentStatus): Promise<IRent | null> {
    await db<IRent>(DBTables.RENTS).where('uuid', uuid).update({ status });
    return await this.findRentByUuid(uuid);
  }

  async updateRent(rent: IRent): Promise<IRent | null> {
    await db<IRent>(DBTables.RENTS).where('uuid', rent.uuid).update(rent);
    return await this.findRentByUuid(rent.uuid);
  }

  async findActiveRentByUserId(userId: string): Promise<IRent | null> {
    const rent = await db<IRent>(DBTables.RENTS).where('userId', userId).where('status', RentStatus.ACTIVE).first();
    return rent || null;
  }
}