import { IsIn, IsString } from 'class-validator';

export const PICKUP_STATUSES = [
  'Menunggu konfirmasi',
  'Dijadwalkan Jemput',
  'Selesai Dijemput',
  'Ditolak',
] as const;

export type PickupStatus = (typeof PICKUP_STATUSES)[number];

export class UpdatePickupStatusDto {
  @IsString()
  @IsIn(PICKUP_STATUSES)
  status: PickupStatus;
}
