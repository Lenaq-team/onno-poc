import { IBattery } from "@/shared/interfaces/entities/IBattery";

export interface IBatteryService {
  getBatteries(): Promise<IBattery[] | null>;
}
