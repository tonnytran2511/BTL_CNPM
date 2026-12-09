import { scenarioReason } from "../models/scenarioPresentation";
import { locale, t } from "../i18n/language";
import type { SavedSimulation } from "@emobility/contracts";
import { scenarioLabels } from "../models/scenarios";
import {
  availableResourceLabels,
  demandLabels,
  resourceLabels,
  scenarioMetrics,
} from "../models/scenarioPresentation";

const number = (value: number | null) =>
  value === null
    ? t("Chưa có dữ liệu")
    : new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(
        value,
      );
const rate = (value: number) =>
  new Intl.NumberFormat(locale(), { maximumFractionDigits: 20 }).format(value);
const change = (value: number | null) =>
  value === null
    ? t("Chưa đủ dữ liệu để so sánh")
    : value === 0
      ? t("Không thay đổi")
      : `${value > 0 ? t("Tăng") : t("Giảm")} ${number(Math.abs(value))}`;

/** Readable text report from the saved run, never from the current form. */
export function formatScenarioReport(saved: SavedSimulation) {
  const r = saved.result,
    p = r.parameters;
  const rows = [
    t("BÁO CÁO MÔ PHỎNG"),
    `${t("Tình huống: ")}${scenarioLabels[p.kind]}`,
    `Hub: ${t(r.hub.name)}`,
    `${t("Lưu lúc (UTC): ")}${saved.createdAt}`,
    `${t("Dữ liệu Hub được lấy lúc (UTC): ")}${r.snapshotCapturedAt}`,
    "",
    t("THIẾT LẬP LẦN CHẠY"),
    `${t("Thời gian mô phỏng: ")}${p.horizonMinutes}${t(" phút")}`,
    `${t("Khoảng cập nhật kết quả: ")}${p.stepMinutes}${t(" phút")}`,
    `${t("Mã ngẫu nhiên: ")}${p.seed}`,
    `${demandLabels[p.kind]}${t(" ban đầu: ")}${rate(p.baselineArrivalsPerStep)}${t(" yêu cầu mỗi khoảng ")}${p.stepMinutes}${t(" phút")}`,
  ];
  if (p.kind === "demand_surge")
    rows.push(
      `${demandLabels[p.kind]}${t(" khi tăng nhu cầu: ")}${rate(p.scenarioArrivalsPerStep)}${t(" yêu cầu mỗi khoảng ")}${p.stepMinutes}${t(" phút")}`,
      `${t("Pin tối thiểu để nhận thuê: ")}${r.limits.minimumBatteryPercent}%`,
    );
  if (p.kind === "parking_full")
    rows.push(
      `${t("Số chỗ đỗ bị chiếm thêm: ")}${p.additionalOccupiedSpaces}${t(" chỗ")}`,
    );
  if (p.kind === "charging_failure")
    rows.push(
      `${t("Số cổng giả định bị hỏng: ")}${p.failedChargingPointIds.length}${t(" cổng")}`,
      `${t("Thời gian sạc ước tính cho mỗi lượt: ")}${p.chargingServiceMinutes}${t(" phút")}`,
    );
  rows.push("", t("SO SÁNH KẾT QUẢ (ban đầu | khi có thay đổi)"));
  for (const metric of scenarioMetrics(p.kind))
    rows.push(
      `${metric.label}: ${number(r.baseline[metric.key])} | ${number(r.scenario[metric.key])}`,
    );
  rows.push(
    "",
    t("MỨC THAY ĐỔI SO VỚI BAN ĐẦU"),
    `${t("Yêu cầu được phục vụ: ")}${change(r.impact.served)}`,
  );
  if (p.kind === "charging_failure")
    rows.push(
      `${t("Yêu cầu còn chờ: ")}${change(r.impact.queued)}`,
      `${t("Thời gian chờ trung bình (phút): ")}${change(r.impact.meanWaitMinutes)}`,
    );
  else
    rows.push(
      `${t("Yêu cầu không được phục vụ: ")}${change(r.impact.unserved)}`,
    );
  for (const [label, run] of [
    [t("BAN ĐẦU"), r.baseline],
    [t("KHI CÓ THAY ĐỔI"), r.scenario],
  ] as const) {
    rows.push("", `${t("DIỄN BIẾN ")}${label}`);
    rows.push(
      p.kind === "charging_failure"
        ? `${t("Phút\tYêu cầu mới\tBắt đầu sạc\tCòn chờ\tSạc xong\t")}${availableResourceLabels[p.kind]}${t("\tCổng đang dùng")}`
        : `${t("Phút\tYêu cầu mới\tĐược phục vụ\tKhông phục vụ\t")}${availableResourceLabels[p.kind]}${p.kind === "parking_full" ? t("\tChỗ đang dùng/giữ") : ""}`,
    );
    for (const step of run.timeline)
      rows.push(
        (p.kind === "charging_failure"
          ? [
              step.elapsedMinutes,
              step.demand,
              step.served,
              step.queued,
              step.completed,
              step.availableResources,
              step.busyChargingPoints,
            ]
          : [
              step.elapsedMinutes,
              step.demand,
              step.served,
              step.unserved,
              step.availableResources,
              ...(p.kind === "parking_full" ? [step.occupiedParking] : []),
            ]
        )
          .map(number)
          .join("\t"),
      );
  }
  rows.push("", t("GỢI Ý XỬ LÝ"));
  if (!r.recommendations.length)
    rows.push(t("Chưa có thiếu hụt cần đề xuất xử lý trong lần mô phỏng này."));
  r.recommendations.forEach((item, index) => {
    rows.push(`${index + 1}. ${scenarioReason(item.reason)}`);
    if (item.kind !== "review_capacity")
      rows.push(
        `${t("   Có thể xem xét: ")}${item.quantity} ${resourceLabels[item.resource]}.`,
      );
    rows.push(
      t(
        "   Cần kiểm tra lại tình trạng Hub và tài nguyên trước khi thực hiện. Gợi ý chưa được áp dụng.",
      ),
    );
  });
  rows.push(
    "",
    t("PHẠM VI VÀ LƯU Ý"),
    t(
      "Hai trường hợp dùng cùng dữ liệu ban đầu và mã ngẫu nhiên. Số yêu cầu được tạo ngẫu nhiên quanh mức trung bình đã nhập, không phải số khách cố định. Mô phỏng không thay đổi hoạt động thực tế của Hub.",
    ),
  );
  if (p.kind === "demand_surge")
    rows.push(
      t(
        "Mỗi xe chỉ phục vụ một lượt rời Hub; chưa tính xe quay về hoặc được bổ sung trong thời gian mô phỏng.",
      ),
    );
  if (p.kind === "parking_full")
    rows.push(
      t(
        "Xe được nhận vào đỗ giữ chỗ đến hết thời gian mô phỏng. Chỗ đã có lịch hẹn trong khoảng này không được cấp thêm.",
      ),
    );
  if (p.kind === "charging_failure")
    rows.push(
      t(
        "Thời gian sạc là ước tính để so sánh, không phải tính toán công suất hay tăng pin thật. Lượt sạc đã có được giả định còn đủ thời gian sạc ước tính; nếu cổng hỏng, yêu cầu quay về hàng chờ.",
      ),
      t(
        "Chờ trung bình chỉ tính yêu cầu đã bắt đầu sạc, không gồm lượt sạc đã chạy từ trước. Thời gian đã chờ của các yêu cầu còn lại chưa phải thời gian đến lúc được phục vụ. Chưa có dữ liệu nghĩa là không có mẫu để tính.",
      ),
      t("Mức sử dụng được tính trên tổng số cổng lắp đặt, kể cả cổng hỏng."),
    );
  rows.push(
    t(
      "Kết quả phụ thuộc dữ liệu và giả định tại thời điểm chạy; chưa phải dự báo nhu cầu thực tế.",
    ),
    "",
    t("THÔNG TIN ĐỐI CHIẾU"),
    `${t("Mã báo cáo: ")}${saved.id}`,
    `${t("Mã Hub: ")}${r.hub.id}`,
    `${t("Phiên bản tính toán: ")}${r.modelVersion}`,
    `${t("Số lần cập nhật tối đa: ")}${r.limits.maximumSteps}`,
    `${t("Thời gian mô phỏng tối đa: ")}${r.limits.maximumHorizonMinutes}${t(" phút")}`,
    `${t("Nhu cầu trung bình tối đa mỗi khoảng cập nhật: ")}${r.limits.maximumArrivalsPerStep}${t(" yêu cầu")}`,
    `${t("Giới hạn tổng số yêu cầu: ")}${r.limits.maximumGeneratedRequests}`,
    "",
  );
  return rows.join("\n");
}
