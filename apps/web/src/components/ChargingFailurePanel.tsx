import { t } from "../i18n/language";
import type { useChargingFailures } from "../hooks/useChargingFailures";
export function ChargingFailurePanel({
  model: m,
}: {
  model: ReturnType<typeof useChargingFailures>;
}) {
  return (
    <section
      className="mobility-section mobility-region mobility-history"
      aria-label={t("Sự cố cổng sạc")}
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t("NGƯỜI VẬN HÀNH")}</p>
          <h2>{t("Sự cố cổng sạc")}</h2>
        </div>
        <button
          className="secondary"
          disabled={m.busy || m.loading}
          onClick={m.refresh}
        >
          {t("Làm mới")}
        </button>
      </div>
      <p>
        {t(
          "Báo hỏng sẽ dừng phiên liên quan. Yêu cầu còn cần sạc giữ thời điểm chờ cũ để phân bổ sang cổng khác; cổng hỏng chỉ mở lại sau xác nhận sửa xong.",
        )}
      </p>
      {m.error && (
        <p role="alert" className="notice error">
          {t(m.error)}
        </p>
      )}
      {m.message && (
        <p role="status" className="notice">
          {t(m.message)}
        </p>
      )}
      {m.loading && <p role="status">{t("Đang tải cổng sạc…")}</p>}
      <label>
        {t("Chọn cổng sạc")}
        <select
          value={m.selectedId}
          disabled={m.busy || m.loading}
          onChange={(e) => m.setSelectedId(e.target.value)}
        >
          <option value="">{t("Chọn cổng tại Hub")}</option>
          {m.points.map((p) => (
            <option key={p.id} value={p.id}>
              {t(p.hubName)} · {p.code} ·{" "}
              {p.status === "failed"
                ? t("Hỏng")
                : p.status === "occupied"
                  ? t("Đang được giữ/sử dụng")
                  : t("Còn trống")}
            </option>
          ))}
        </select>
      </label>
      {!m.points.length && !m.loading && (
        <p className="empty">{t("Chưa có cổng sạc.")}</p>
      )}
      {m.selected && (
        <div className="mobility-list mobility-list-vertical">
          <article>
            <strong>
              {t(m.selected.hubName)} · {m.selected.code}
            </strong>
            {m.selected.sessionId && (
              <p>
                {m.selected.vehicleCode} ·{" "}
                {m.selected.sessionStatus === "charging"
                  ? t("Đang sạc")
                  : t("Chờ bắt đầu")}{" "}
                · pin {m.selected.batteryPercent ?? t("chưa rõ")}% →{" "}
                {m.selected.targetBatteryPercent}%
              </p>
            )}
            {m.selected.status === "failed" ? (
              <div>
                <p>
                  {t(
                    "Cổng đang hỏng. Hãy sửa và kiểm tra an toàn trước khi xác nhận.",
                  )}
                </p>
                {m.selected.openIncidentDescription && (
                  <p>
                    {t("Sự cố: ")}
                    {m.selected.openIncidentDescription}
                  </p>
                )}
                <button
                  className="primary"
                  disabled={m.busy || m.loading}
                  onClick={m.recover}
                >
                  {t("Xác nhận đã sửa xong")}
                </button>
              </div>
            ) : (
              <form
                key={`${m.selected.id}:${m.selected.sessionId ?? ""}`}
                data-point-id={m.selected.id}
                data-session-id={m.selected.sessionId ?? ""}
                onSubmit={m.report}
              >
                <fieldset disabled={m.busy || m.loading}>
                  <label>
                    {t("Mô tả sự cố")}
                    <input name="description" required maxLength={2000} />
                  </label>
                  {m.selected.sessionStatus === "charging" && (
                    <label>
                      {t("Pin thực tế đã đạt (%)")}
                      <input
                        name="battery"
                        type="number"
                        required
                        min={m.selected.batteryPercent ?? 0}
                        max="100"
                      />
                      <small>
                        {t(
                          "Nhập pin đang quan sát, không tự giả định đã đạt mục tiêu.",
                        )}
                      </small>
                    </label>
                  )}
                  <button className="primary">
                    {t("Báo hỏng cổng và xử lý phiên")}
                  </button>
                </fieldset>
              </form>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
