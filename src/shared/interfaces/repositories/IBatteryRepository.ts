import { IBattery } from "@/shared/interfaces/entities/IBattery";
import { BatteryStatus } from "@/shared/interfaces/entities/IBattery";

export interface IBatteryRepository {
  createBattery(battery: IBattery): Promise<IBattery>;
  findBatteryByUuid(uuid: string): Promise<IBattery | null>;
  findBatteries(): Promise<IBattery[] | null>;
  findBatteriesByStatus(status: BatteryStatus): Promise<IBattery[] | null>;
  updateBatteryStatus(uuid: string, status: BatteryStatus): Promise<IBattery | null>;
}