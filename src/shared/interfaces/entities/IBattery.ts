export enum BatteryStatus {
  AVAILABLE = 'available',
  IN_USE = 'in_use',
  MAINTENANCE = 'maintenance',
  OUT_OF_ORDER = 'out_of_order',
}

export interface IBattery {
  uuid: string;
  name: string;
  status: BatteryStatus;
  value: number;
}