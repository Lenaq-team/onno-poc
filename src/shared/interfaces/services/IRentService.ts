import { IRent } from "@/shared/interfaces/entities/IRent";
import { RentStatus } from "@/shared/interfaces/entities/enums/RentStatus";
import { IPayment } from "@/shared/interfaces/entities/IPayment";

export interface IRentService {
  startNewRent({
    userId,
    batteryUuid,
  }: {
    userId: string;
    batteryUuid: string;
  }): Promise<IRent>;
  completeRent({
    rentalId,
    batteryId,
  }: {
    rentalId: string;
    batteryId: string;
  }): Promise<{ rent: IRent; payment: IPayment }>;
  getRentByUuid(rentalId: string): Promise<IRent | null>;
  getRentsByStatus(status: RentStatus): Promise<IRent[] | null>;
  chargeForMissingBattery(rentalId: string): Promise<{ rent: IRent; payment: IPayment } | null>;
  // cancelRent(uuid: string): Promise<IRent | null>;
}