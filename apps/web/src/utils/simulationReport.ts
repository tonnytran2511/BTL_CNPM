import { t } from "../i18n/language";
import type { DemandSimulationResult } from "@emobility/contracts";

/** Format the completed run, independently of any subsequently edited form inputs. */
export function formatSimulationReport(result: DemandSimulationResult): string {
  const p = result.parameters;
  const rows = [
    t("BÁO CÁO MÔ PHỎNG TĂNG NHU CẦU"),
    `${t("Mô hình: ")}${result.modelVersion}`,
    `Hub: ${t(result.hub.name)}`,
    `Hub ID: ${result.hub.id}`,
    `Snapshot (UTC): ${result.snapshotCapturedAt}`,
    "",
    t("THAM SỐ LẦN CHẠY"),
    `${t("Thời lượng: ")}${p.horizonMinutes}${t(" phút")}`,
    `${t("Bước thời gian: ")}${p.stepMinutes}${t(" phút")}`,
    `Seed: ${p.seed}`,
    `${t("Nhu cầu ban đầu: ")}${p.baselineArrivalsPerStep}${t(" yêu cầu/bước")}`,
    `${t("Nhu cầu kịch bản: ")}${p.scenarioArrivalsPerStep}${t(" yêu cầu/bước")}`,
    `${t("Pin tối thiểu: ")}${result.limits.minimumBatteryPercent}%`,
    `${t("Giới hạn số bước: ")}${result.limits.maximumSteps}`,
    `${t("Giới hạn nhu cầu: ")}${result.limits.maximumArrivalsPerStep}${t(" yêu cầu/bước")}`,
    `${t("Xe đủ điều kiện đầu kỳ: ")}${result.initialEligibleVehicles}`,
    "",
    t("SO SÁNH KẾT QUẢ (ban đầu | kịch bản)"),
    `${t("Tổng yêu cầu: ")}${result.baseline.demand} | ${result.scenario.demand}`,
    `${t("Được phục vụ: ")}${result.baseline.served} | ${result.scenario.served}`,
    `${t("Không được phục vụ: ")}${result.baseline.unserved} | ${result.scenario.unserved}`,
    `${t("Xe còn lại: ")}${result.baseline.remainingVehicles} | ${result.scenario.remainingVehicles}`,
  ];
  for (const [label, run] of [
    [t("BAN ĐẦU"), result.baseline],
    [t("KỊCH BẢN"), result.scenario],
  ] as const) {
    rows.push(
      "",
      `${t("DIỄN BIẾN ")}${label}`,
      t("Phút\tNhu cầu\tPhục vụ\tKhông phục vụ\tXe còn lại"),
    );
    for (const step of run.timeline)
      rows.push(
        [
          step.elapsedMinutes,
          step.demand,
          step.served,
          step.unserved,
          step.availableVehicles,
        ].join("\t"),
      );
  }
  rows.push(
    "",
    t("PHẠM VI VÀ GIẢ ĐỊNH"),
    t(
      "Mỗi xe đủ điều kiện phục vụ tối đa một yêu cầu rời Hub. Chưa mô phỏng trả xe, sạc, hàng chờ hoặc điều chuyển. Nhu cầu được sinh theo mô hình giả lập, chưa phải dự báo thực tế. Baseline và kịch bản dùng cùng snapshot và seed. Không thay đổi dữ liệu vận hành.",
    ),
    "",
  );
  return rows.join("\n");
}
