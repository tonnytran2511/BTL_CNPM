import { t } from "../i18n/language";
import type { HubDetail } from "@emobility/contracts";
import { formatNumber, statusLabel } from "../utils/format";
interface Props {
  detail: HubDetail | null;
  loading: boolean;
  error: string;
  onClose: () => void;
  onRetry: () => void;
}
export function HubDetailPanel({
  detail,
  loading,
  error,
  onClose,
  onRetry,
}: Props) {
  return (
    <section className="detail-panel" aria-label={t("Chi tiết Hub")}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t("THÔNG TIN TÀI NGUYÊN")}</p>
          <h2>{detail ? t(detail.name) : t("Chi tiết Hub")}</h2>
        </div>
        <button className="secondary" onClick={onClose}>
          {t("Đóng")}
        </button>
      </div>
      {loading && <p role="status">{t("Đang tải tài nguyên…")}</p>}
      {error && (
        <p className="notice error" role="alert">
          {t(error)}
          {detail && t(" Dữ liệu hiển thị là lần tải thành công gần nhất.")}
          <button className="secondary" onClick={onRetry} disabled={loading}>
            {t("Thử lại")}
          </button>
        </p>
      )}
      {detail && (
        <div className="detail-columns">
          <div>
            <h3>{t("Phương tiện")}</h3>
            {detail.vehicleList.length === 0 ? (
              <p>{t("Hub chưa có phương tiện.")}</p>
            ) : (
              <ul className="resource-list">
                {detail.vehicleList.map((vehicle) => (
                  <li key={vehicle.id}>
                    <div>
                      <strong>{vehicle.code}</strong>
                      <small>
                        {statusLabel(vehicle.type)} ·{" "}
                        {vehicle.hasOpenIncident
                          ? t("Có sự cố chưa xử lý")
                          : statusLabel(vehicle.status)}
                      </small>
                    </div>
                    <span>
                      {formatNumber(vehicle.batteryPercent)}%{t(" pin")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3>{t("Cổng sạc")}</h3>
            {detail.chargingPoints.length === 0 ? (
              <p>{t("Hub chưa có cổng sạc.")}</p>
            ) : (
              <ul className="resource-list">
                {detail.chargingPoints.map((point) => (
                  <li key={point.id}>
                    <strong>{point.code}</strong>
                    <span className={`badge ${point.status}`}>
                      {statusLabel(point.status)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="muted">
              {t("Chỗ đang đỗ: ")}
              {formatNumber(detail.parking.occupied)}
              {t(" · Chỗ đang giữ: ")}
              {formatNumber(detail.parking.held)}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
