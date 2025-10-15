import { IBatteryRepository } from "@/shared/interfaces/repositories/IBatteryRepository";
import { BatteryStatus, IBattery } from "@/shared/interfaces/entities/IBattery";
import { db } from "@/config/database";
import { DBTables } from "@/shared/interfaces/entities/enums/DBTables";

export class SqlLiteBatteryRepository implements IBatteryRepository {
  async createBattery(battery: IBattery): Promise<IBattery> {
    await db<IBattery>(DBTables.BATTERIES).insert(battery);
    return battery;
  }

  async findBatteryByUuid(uuid: string): Promise<IBattery | null> {
    const battery = await db<IBattery>(DBTables.BATTERIES).where('uuid', uuid).first();
    return battery || null;
  }

  async findBatteriesByStatus(status: BatteryStatus): Promise<IBattery[] | null> {
    const batteries = await db<IBattery>(DBTables.BATTERIES).where('status', status);
    return batteries || null;
  }

  async findBatteries(): Promise<IBattery[] | null> {
    const batteries = await db<IBattery>(DBTables.BATTERIES);
    return batteries || null;
  }

  async updateBatteryStatus(uuid: string, status: BatteryStatus): Promise<IBattery | null> {
    await db<IBattery>(DBTables.BATTERIES).where('uuid', uuid).update({ status });
    return this.findBatteryByUuid(uuid);
  }
}