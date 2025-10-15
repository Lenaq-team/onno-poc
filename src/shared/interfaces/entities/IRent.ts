import { RentStatus } from "@/shared/interfaces/entities/enums/RentStatus";

export interface IRent {
  uuid: string;
  userId: string;
  batteryUuid: string;
  startTime: Date;
  endTime: Date | null;
  status: RentStatus;
  totalAmount: number;
  paymentId: string | null;
}