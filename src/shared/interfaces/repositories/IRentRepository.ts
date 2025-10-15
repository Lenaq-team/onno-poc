import { IRent } from "@/shared/interfaces/entities/IRent";
import { RentStatus } from "@/shared/interfaces/entities/enums/RentStatus";

export interface IRentRepository {
  createRent(rent: IRent): Promise<IRent>;
  findRentByUuid(uuid: string): Promise<IRent | null>;
  findRentsByStatus(status: RentStatus): Promise<IRent[] | null>;
  findActiveRentByUserId(userId: string): Promise<IRent | null>;
  findRentsByUserId(userId: string): Promise<IRent[] | null>;
  updateRentStatus(uuid: string, status: RentStatus): Promise<IRent | null>;
  updateRent(rent: IRent): Promise<IRent | null>;
}