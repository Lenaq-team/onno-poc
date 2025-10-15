import { Logger } from "winston";
import { IBatteryService } from "@/shared/interfaces/services/IBatteryService";
import { IBatteryRepository } from "@/shared/interfaces/repositories/IBatteryRepository";
import { IBattery } from "@/shared/interfaces/entities/IBattery";

export class BatteryService implements IBatteryService {
  constructor(
    private readonly batteryRepository: IBatteryRepository,
    private readonly logger: Logger
  ) {}

  async getBatteries(): Promise<IBattery[] | null> {
    this.logger.info("Getting batteries");

    const batteries = await this.batteryRepository.findBatteries();
    if (!batteries) {
      this.logger.error("No batteries found");
      throw new Error("No batteries found");
    }

    this.logger.info("Batteries found");

    return batteries;
  }
}