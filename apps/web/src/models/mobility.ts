import { t } from "../i18n/language";
import type {
  ElectricVehicleType,
  ParkingBooking,
  ChargingQueueEntry,
} from "@emobility/contracts";
export type MobilityStep =
  "vehicle" | "register" | "choose" | "parking" | "charging";
export const vehicleTypes: { value: ElectricVehicleType; label: string }[] = [
  {
    value: "electric_bicycle",
    get label() {
      return t("Xe đạp điện");
    },
  },
  {
    value: "electric_motorcycle",
    get label() {
      return t("Xe máy điện");
    },
  },
];
export const parkingLabels: Record<ParkingBooking["status"], string> = {
  get reserved() {
    return t("Đã đặt");
  },
  get checked_in() {
    return t("Đang đỗ");
  },
  get completed() {
    return t("Đã rời Hub");
  },
  get cancelled() {
    return t("Đã hủy");
  },
};
export const chargingLabels: Record<ChargingQueueEntry["status"], string> = {
  get queued() {
    return t("Đang chờ");
  },
  get allocated() {
    return t("Đã phân bổ");
  },
  get fulfilled() {
    return t("Đã hoàn tất");
  },
  get cancelled() {
    return t("Đã hủy");
  },
};
