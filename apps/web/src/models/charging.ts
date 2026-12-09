import { t } from "../i18n/language";
import type { ChargingSessionView } from "@emobility/contracts";
export const chargingSessionLabels: Record<
  ChargingSessionView["status"],
  string
> = {
  get scheduled() {
    return t("Đã giữ cổng");
  },
  get charging() {
    return t("Đang sạc");
  },
  get completed() {
    return t("Hoàn tất");
  },
  get cancelled() {
    return t("Đã hủy");
  },
  get interrupted() {
    return t("Gián đoạn");
  },
};
