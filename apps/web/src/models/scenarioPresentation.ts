import { locale, t } from "../i18n/language";
import type {
  ScenarioKind,
  ScenarioRun,
  SimulationRecommendation,
} from "@emobility/contracts";
export interface ScenarioMetricLabel {
  key: keyof Omit<ScenarioRun, "timeline">;
  label: string;
}
export const resourceLabels: Record<
  SimulationRecommendation["resource"],
  string
> = {
  get vehicle() {
    return t("xe");
  },
  get parking_space() {
    return t("chỗ đỗ");
  },
  get charging_point() {
    return t("cổng sạc");
  },
};
export const demandLabels: Record<ScenarioKind, string> = {
  get demand_surge() {
    return t("Số lượt thuê trung bình");
  },
  get parking_full() {
    return t("Số xe đến đỗ trung bình");
  },
  get charging_failure() {
    return t("Số yêu cầu sạc trung bình");
  },
};
export const availableResourceLabels: Record<ScenarioKind, string> = {
  get demand_surge() {
    return t("Xe sẵn sàng");
  },
  get parking_full() {
    return t("Chỗ đỗ còn có thể nhận xe");
  },
  get charging_failure() {
    return t("Cổng sạc còn trống");
  },
};
export function scenarioMetrics(kind: ScenarioKind): ScenarioMetricLabel[] {
  const shared: ScenarioMetricLabel[] = [
    {
      key: "demand",
      label:
        kind === "charging_failure"
          ? t("Tổng yêu cầu sạc (gồm yêu cầu đã có)")
          : kind === "parking_full"
            ? t("Tổng số xe đến đỗ")
            : t("Tổng lượt yêu cầu thuê xe"),
    },
    {
      key: "served",
      label:
        kind === "charging_failure"
          ? t("Yêu cầu đã bắt đầu sạc")
          : kind === "parking_full"
            ? t("Xe được nhận vào đỗ")
            : t("Lượt thuê được phục vụ"),
    },
    {
      key: "initialResources",
      label: `${availableResourceLabels[kind]}${t(" lúc bắt đầu")}`,
    },
    {
      key: "remainingResources",
      label: `${availableResourceLabels[kind]}${t(" khi kết thúc")}`,
    },
  ];
  if (kind === "charging_failure")
    return [
      ...shared,
      { key: "queued", label: t("Yêu cầu còn chờ khi kết thúc") },
      { key: "completed", label: t("Lượt sạc đã hoàn thành") },
      {
        key: "chargingUtilizationPercent",
        label: t("Mức sử dụng cổng sạc (%)"),
      },
      {
        key: "meanWaitMinutes",
        label: t("Chờ trung bình trước khi bắt đầu sạc (phút)"),
      },
      {
        key: "waitingAtEndMinutes",
        label: t("Thời gian đã chờ của các yêu cầu còn lại (phút)"),
      },
    ];
  return [
    ...shared,
    {
      key: "unserved",
      label:
        kind === "parking_full"
          ? t("Xe không tìm được chỗ đỗ")
          : t("Lượt thuê không có xe phục vụ"),
    },
    ...(kind === "parking_full"
      ? [
          {
            key: "peakParking" as const,
            label: t("Số chỗ đỗ được sử dụng nhiều nhất"),
          },
        ]
      : []),
  ];
}

export function scenarioReason(reason: string) {
  const translated = t(reason);
  return locale() === "vi-VN"
    ? translated.replace(/snapshot/gi, "dữ liệu tại thời điểm mô phỏng")
    : translated;
}
