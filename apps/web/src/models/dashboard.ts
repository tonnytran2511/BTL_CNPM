import { t } from "../i18n/language";
import type { HubSummary, NetworkOverview } from "@emobility/contracts";
export interface Stat {
  label: string;
  value: number;
  hint: string;
}

export function hubsNeedingAttention(hubs: HubSummary[]) {
  return hubs
    .filter((hub) => hub.status === "active")
    .map((hub) => {
      const problems = [
        hub.parking.capacity > 0 &&
          hub.parking.available === 0 &&
          t("Hết chỗ đỗ"),
        hub.charging.total > 0 &&
          hub.charging.available === 0 &&
          t("Hết cổng sạc trống"),
        hub.vehicles.available === 0 && t("Không có xe sẵn sàng"),
      ].filter((reason): reason is string => typeof reason === "string");
      const lastParkingSpace = hub.parking.available === 1;
      return {
        hubId: hub.id,
        name: hub.name,
        problemCount: problems.length,
        reasons: lastParkingSpace
          ? [...problems, t("Chỉ còn một chỗ đỗ")]
          : problems,
      };
    })
    .filter((item) => item.reasons.length > 0)
    .sort((a, b) => b.problemCount - a.problemCount);
}

export function dashboardStats(
  hubs: HubSummary[],
  overview: NetworkOverview | null,
): Stat[] {
  if (overview)
    return [
      {
        label: t("Xe sẵn sàng"),
        value: overview.totals.availableVehicles,
        hint: t("Trong các Hub đang hoạt động"),
      },
      {
        label: t("Chỗ đỗ còn trống"),
        value: overview.totals.availableParking,
        hint: t("Đã tính chỗ đang giữ"),
      },
      {
        label: t("Cổng sạc khả dụng"),
        value: overview.totals.availableCharging,
        hint: t("Sẵn sàng phục vụ"),
      },
      {
        label: t("Cổng sạc cần xử lý"),
        value: overview.totals.failedCharging,
        hint: t("Đang ghi nhận sự cố"),
      },
    ];
  return [
    {
      label: t("Hub đang hoạt động"),
      value: hubs.length,
      hint: t("Các điểm phục vụ hiện tại"),
    },
    {
      label: t("Xe sẵn sàng"),
      value: hubs.reduce((s, h) => s + h.vehicles.available, 0),
      hint: t("Xem mức pin tại từng Hub"),
    },
    {
      label: t("Chỗ đỗ còn trống"),
      value: hubs.reduce((s, h) => s + h.parking.available, 0),
      hint: t("Tình trạng hiện tại"),
    },
    {
      label: t("Cổng sạc khả dụng"),
      value: hubs.reduce((s, h) => s + h.charging.available, 0),
      hint: t("Các cổng đang sẵn sàng"),
    },
  ];
}
