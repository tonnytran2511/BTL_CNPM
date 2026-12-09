import { t } from "../i18n/language";
import { ScrollableHistory } from "./ScrollableHistory";
import type { HubSummary } from "@emobility/contracts";
import type { useMobility } from "../hooks/useMobility";
import {
  vehicleTypes,
  parkingLabels,
  chargingLabels,
} from "../models/mobility";
import { formatDateTime as formatTime } from "../utils/format";
type Props = {
  model: ReturnType<typeof useMobility>;
  hubs: HubSummary[];
  mode?: "register" | "parking";
};
export function MobilityPanel({ model: m, hubs, mode }: Props) {
  const step = mode ?? m.step;
  const selectedParkingHub = hubs.find(
    (hub) => hub.id === m.parkingHubId && hub.status === "active",
  );
  const showParkingForm =
    step === "parking" && selectedParkingHub !== undefined;
  const hubOptions = hubs.map((h) => (
    <option key={h.id} value={h.id} disabled={h.status !== "active"}>
      {t(h.name)}
      {h.status !== "active" ? t(" (ngừng hoạt động)") : ""}
    </option>
  ));
  const vehicleOptions = m.vehicles.map((v) => (
    <option key={v.id} value={v.id}>
      {v.code} · {v.batteryPercent ?? t("Chưa rõ")}%{t(" pin")}
    </option>
  ));
  return (
    <section
      className="mobility-section"
      aria-label={t("Xe cá nhân, đỗ và sạc")}
    >
      <section
        className="mobility-region mobility-registration"
        aria-label={t("Đăng ký xe và chọn dịch vụ")}
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("XE CÁ NHÂN")}</p>
            {mode ? (
              <h1>{t(mode === "register" ? "Đăng ký xe" : "Đặt chỗ")}</h1>
            ) : (
              <h2>{t("Đỗ xe & yêu cầu sạc")}</h2>
            )}
          </div>
          <button
            className="secondary"
            disabled={m.busy || m.loading}
            onClick={m.refresh}
          >
            {t("Làm mới")}
          </button>
        </div>
        {m.loading && <p role="status">{t("Đang tải xe và lịch đỗ…")}</p>}
        {m.error && (
          <p className="notice error" role="alert">
            {t(m.error)}
          </p>
        )}
        {m.message && (
          <p className="notice" role="status">
            {t(m.message)}
          </p>
        )}
        {!m.loading && !mode && (
          <div className="mobility-flow">
            <p className="eyebrow">
              {step === "register" || step === "vehicle"
                ? t("BƯỚC 1 · ĐĂNG KÝ XE")
                : step === "choose"
                  ? t("BƯỚC 2 · CHỌN DỊCH VỤ")
                  : t("BƯỚC 3 · NHẬP THÔNG TIN")}
            </p>
            {step === "vehicle" && (
              <>
                <h3>{t("Bạn đã đăng ký xe cá nhân chưa?")}</h3>
                <p className="muted">
                  {t("Chọn tình trạng đăng ký xe để tiếp tục.")}
                </p>
                <div className="mobility-choices">
                  <button
                    className="mobility-choice"
                    disabled={m.busy}
                    onClick={() => m.selectStep("choose")}
                  >
                    <strong>{t("Đã có xe đăng ký →")}</strong>
                    <span>
                      {t("Sử dụng xe đã đăng ký để chọn dịch vụ đỗ hoặc sạc.")}
                    </span>
                  </button>
                  <button
                    className="mobility-choice"
                    disabled={m.busy}
                    onClick={() => m.selectStep("register")}
                  >
                    <strong>{t("Chưa đăng ký xe →")}</strong>
                    <span>
                      {t(
                        "Đăng ký thông tin xe cá nhân trước khi chọn dịch vụ.",
                      )}
                    </span>
                  </button>
                </div>
              </>
            )}
            {step === "choose" && (
              <>
                <h3>{t("Bạn muốn đặt chỗ đỗ hay yêu cầu sạc?")}</h3>
                <p className="muted">
                  {t("Chọn dịch vụ để tiếp tục với xe đã đăng ký.")}
                </p>
                <div className="mobility-choices">
                  <button
                    className="mobility-choice"
                    disabled={m.busy}
                    onClick={() => m.selectStep("parking")}
                  >
                    <strong>{t("Đặt chỗ đỗ →")}</strong>
                    <span>{t("Chọn Hub và thời gian đỗ phù hợp.")}</span>
                  </button>
                  <button
                    className="mobility-choice"
                    disabled={m.busy}
                    onClick={() => m.selectStep("charging")}
                  >
                    <strong>{t("Yêu cầu sạc →")}</strong>
                    <span>{t("Gửi yêu cầu cho xe đã check-in tại Hub.")}</span>
                  </button>
                </div>
                <button
                  className="secondary"
                  disabled={m.busy}
                  onClick={() => m.selectStep("register")}
                >
                  {t("Đăng ký thêm xe")}
                </button>
              </>
            )}
            {(step === "register" || step === "choose") && (
              <button
                className="secondary"
                disabled={m.busy}
                onClick={() => m.selectStep("vehicle")}
              >
                {t("← Quay lại bước 1")}
              </button>
            )}
            {(step === "parking" || step === "charging") && (
              <button
                className="secondary"
                disabled={m.busy}
                onClick={() => m.selectStep("choose")}
              >
                {t("← Quay lại chọn dịch vụ")}
              </button>
            )}
          </div>
        )}
        {step === "parking" && !selectedParkingHub && (
          <section aria-labelledby="parking-choose-title">
            <h2 id="parking-choose-title">{t("Chọn Hub trước khi đặt chỗ")}</h2>
            {!hubs.some((hub) => hub.status === "active") && (
              <p>{t("Chưa có Hub để hiển thị.")}</p>
            )}
            <div className="service-grid">
              {hubs
                .filter((hub) => hub.status === "active")
                .map((hub) => (
                  <button
                    key={hub.id}
                    className="mobility-choice"
                    disabled={m.busy}
                    onClick={() => m.selectParkingHub(hub.id)}
                  >
                    <strong>{t(hub.name)}</strong>
                    <span>{hub.location}</span>
                    <span>
                      {t("Chỗ đỗ trống")} {hub.parking.available}/
                      {hub.parking.capacity}
                    </span>
                  </button>
                ))}
            </div>
          </section>
        )}
        {showParkingForm && (
          <div className="service-actions">
            <strong>{t(selectedParkingHub.name)}</strong>
            <button
              type="button"
              className="secondary"
              disabled={m.busy}
              onClick={() => m.selectParkingHub("")}
            >
              {t("Chọn Hub khác")}
            </button>
          </div>
        )}
        <div className="mobility-forms mobility-step-form">
          {!m.loading && step === "register" && (
            <form onSubmit={m.register}>
              <h3>{t("Đăng ký xe cá nhân")}</h3>
              <fieldset disabled={m.busy || m.loading}>
                <label>
                  {t("Mã xe / biển số")}
                  <input name="code" required maxLength={40} />
                </label>
                <label>
                  {t("Loại xe")}
                  <select name="type">
                    {vehicleTypes.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Pin hiện tại (%)")}
                  <input
                    name="battery"
                    type="number"
                    min="0"
                    max="100"
                    required
                  />
                </label>
                <button className="primary">{t("Đăng ký xe")}</button>
              </fieldset>
            </form>
          )}
          {!m.loading && showParkingForm && (
            <form onSubmit={m.reserve}>
              <h3>{t("Thông tin đặt chỗ đỗ")}</h3>
              <fieldset disabled={m.busy || m.loading || !m.vehicles.length}>
                <label>
                  {t("Xe của tôi")}
                  <select name="vehicle" required>
                    <option value="">{t("Chọn xe")}</option>
                    {vehicleOptions}
                  </select>
                </label>
                <input type="hidden" name="hub" value={selectedParkingHub.id} />
                <label>
                  {t("Bắt đầu")}
                  <input type="datetime-local" name="start" required />
                </label>
                <label>
                  {t("Kết thúc")}
                  <input type="datetime-local" name="end" required />
                </label>
                <button className="primary">{t("Đặt chỗ")}</button>
              </fieldset>
              {!m.vehicles.length && (
                <p>
                  <a href="#/vehicles/register">
                    {t("Đăng ký xe để đặt chỗ.")}
                  </a>
                </p>
              )}
            </form>
          )}
          {!m.loading && step === "charging" && (
            <form onSubmit={m.charge}>
              <h3>{t("Thông tin yêu cầu sạc")}</h3>
              <p>{t("Xe cần check-in tại Hub trước khi gửi yêu cầu.")}</p>
              <fieldset disabled={m.busy || m.loading || !m.vehicles.length}>
                <label>
                  Xe
                  <select name="vehicle" required>
                    <option value="">{t("Chọn xe")}</option>
                    {vehicleOptions}
                  </select>
                </label>
                <label>
                  {t("Hub đang đỗ")}
                  <select name="hub" required>
                    <option value="">{t("Chọn Hub")}</option>
                    {hubOptions}
                  </select>
                </label>
                <label>
                  {t("Pin mục tiêu (%)")}
                  <input
                    name="target"
                    type="number"
                    min="1"
                    max="100"
                    required
                  />
                </label>
                <label>
                  {t("Cần xe lúc (tùy chọn)")}
                  <input name="requiredBy" type="datetime-local" />
                </label>
                <button className="primary">{t("Gửi yêu cầu sạc")}</button>
              </fieldset>
            </form>
          )}
        </div>
        {showParkingForm && (
          <details className="availability">
            <summary>{t("Tra cứu chỗ đỗ theo thời gian")}</summary>
            <form onSubmit={m.checkAvailability}>
              <fieldset disabled={m.busy}>
                <input type="hidden" name="hub" value={selectedParkingHub.id} />
                <label>
                  {t("Bắt đầu")}
                  <input type="datetime-local" name="start" required />
                </label>
                <label>
                  {t("Kết thúc")}
                  <input type="datetime-local" name="end" required />
                </label>
                <button className="secondary">{t("Kiểm tra chỗ")}</button>
              </fieldset>
            </form>
          </details>
        )}
        <h3>{t("Xe đã đăng ký")}</h3>
        {m.vehicles.length ? (
          <ul>
            {m.vehicles.map((v) => (
              <li key={v.id}>
                {v.code} — {vehicleTypes.find((t) => t.value === v.type)?.label}{" "}
                — {t("pin ")}
                {v.batteryPercent ?? t("chưa rõ")}%
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">{t("Bạn chưa đăng ký xe.")}</p>
        )}
      </section>
      {mode !== "register" && (
        <section
          className="mobility-region mobility-history"
          aria-label={t("Lịch đỗ và yêu cầu sạc")}
        >
          <h3>{t("Lịch đỗ của tôi")}</h3>
          {!m.bookings.length && (
            <p className="empty">{t("Chưa có lịch đỗ.")}</p>
          )}
          <ScrollableHistory
            label={t("Lịch đỗ của tôi")}
            count={m.bookings.length}
          >
            {m.bookings.map((b) => (
              <article key={b.id}>
                <strong>
                  {b.vehicleCode} · {t(b.hubName)} · {b.spaceCode}
                </strong>
                <p>
                  {formatTime(b.startsAt)} → {formatTime(b.endsAt)}
                </p>
                <p>{parkingLabels[b.status]}</p>
                <div className="mobility-actions">
                  {b.status === "reserved" && (
                    <>
                      <button
                        className="secondary"
                        disabled={m.busy}
                        onClick={() => m.transition(b.id, "cancel")}
                      >
                        {t("Hủy lịch")}
                      </button>
                      <button
                        className="primary"
                        disabled={m.busy}
                        onClick={() => m.transition(b.id, "check-in")}
                      >
                        Check-in
                      </button>
                    </>
                  )}
                  {b.status === "checked_in" && (
                    <button
                      className="primary"
                      disabled={m.busy}
                      onClick={() => m.transition(b.id, "check-out")}
                    >
                      Check-out
                    </button>
                  )}
                </div>
              </article>
            ))}
          </ScrollableHistory>
          <h3>{t("Yêu cầu sạc")}</h3>
          <p className="muted">
            {t(
              "Danh sách theo thời điểm gửi. Người vận hành phân bổ cổng và cập nhật phiên sạc cho xe cá nhân đủ điều kiện.",
            )}
          </p>
          {!m.queue.length && (
            <p className="empty">{t("Chưa có yêu cầu sạc.")}</p>
          )}
          <ScrollableHistory label={t("Yêu cầu sạc")} count={m.queue.length}>
            {m.queue.map((q) => (
              <article key={q.id}>
                <strong>
                  {q.vehicleCode} · {t(q.hubName)}
                </strong>
                <p>
                  {t("Mục tiêu ")}
                  {q.targetBatteryPercent}% · {chargingLabels[q.status]}
                </p>
                <p>
                  {t("Gửi ")}
                  {formatTime(q.createdAt)}
                  {q.requiredBy
                    ? `${t(" · Cần xe ")}${formatTime(q.requiredBy)}`
                    : ""}
                </p>
              </article>
            ))}
          </ScrollableHistory>
        </section>
      )}
    </section>
  );
}
