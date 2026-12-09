import { t } from "../i18n/language";
import type { HubSuggestion, HubSummary, TripView } from "@emobility/contracts";
import { formatDateTime, formatNumber, statusLabel } from "../utils/format";
import "./TripPanel.css";

interface Props {
  hubs: HubSummary[];
  active: TripView[];
  history: TripView[];
  loaded: boolean;
  loading: boolean;
  error: string;
  returnError: string;
  suggestions: HubSuggestion[];
  suggestionTripId: string | null;
  busyId: string | null;
  onReturn: (tripId: string, targetHubId: string) => void;
  targets: Record<string, string>;
  onTarget: (tripId: string, hubId: string) => void;
}

export function TripPanel(props: Props) {
  const activeHubs = props.hubs.filter((hub) => hub.status === "active");
  const empty = props.loaded && !props.active.length && !props.history.length;
  return (
    <section className="trips" aria-label={t("Chuyến thuê của tôi")}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t("CHUYẾN THUÊ")}</p>
          <h2>{t("Chuyến thuê của tôi")}</h2>
        </div>
        <span className="muted">
          {props.loaded
            ? props.active.length
              ? `${t("Đang thuê ")}${formatNumber(props.active.length)} xe`
              : t("Không có chuyến đang chạy")
            : ""}
        </span>
      </div>
      {props.error && (
        <p className="notice error" role="alert">
          {t(props.error)}
        </p>
      )}
      {props.loading && !props.loaded && (
        <p role="status">{t("Đang tải chuyến thuê…")}</p>
      )}
      {empty && !props.error && (
        <p className="empty">
          {t(
            "Chưa có chuyến thuê nào. Đặt xe rồi bấm “Nhận xe” ở phần “Đặt xe của tôi”.",
          )}
        </p>
      )}
      {props.active.map((current) => (
        <div className="trip-current" key={current.id}>
          <div>
            <strong>{current.vehicle.code}</strong>
            <small>{statusLabel(current.vehicle.type)}</small>
          </div>
          <div>
            <span>
              {t("Nhận tại ")}
              {t(current.sourceHub.name)}
            </span>
            <small>
              {t("Từ ")}
              {formatDateTime(current.startedAt)}
              {t(" · Pin lúc nhận")} {formatNumber(current.startBatteryPercent)}
              %
            </small>
          </div>
          <div className="trip-return">
            <label>
              {t("Trả xe tại Hub")}
              <select
                value={props.targets[current.id] ?? ""}
                disabled={props.busyId !== null}
                onChange={(event) =>
                  props.onTarget(current.id, event.target.value)
                }
              >
                <option value="">{t("Chọn Hub trả xe")}</option>
                {activeHubs.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {t(hub.name)}
                    {t(" (còn ")}
                    {formatNumber(hub.parking.available)}
                    {t(" chỗ)")}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="primary compact"
              disabled={!props.targets[current.id] || props.busyId !== null}
              onClick={() =>
                props.onReturn(current.id, props.targets[current.id])
              }
            >
              {props.busyId === current.id ? t("Đang trả xe…") : t("Trả xe")}
            </button>
          </div>
        </div>
      ))}
      {props.returnError && (
        <div className="notice error" role="alert">
          <p>{t(props.returnError)}</p>
          {props.suggestions.length > 0 && (
            <>
              <p>{t("Hub khác còn chỗ:")}</p>
              <ul className="trip-suggestions">
                {props.suggestions.map((hub) => (
                  <li key={hub.id}>
                    <button
                      type="button"
                      className="secondary"
                      disabled={
                        props.busyId !== null || !props.suggestionTripId
                      }
                      onClick={() =>
                        props.suggestionTripId &&
                        props.onTarget(props.suggestionTripId, hub.id)
                      }
                    >
                      {t(hub.name)}
                      {t(" · còn ")}
                      {formatNumber(hub.freeSpaces)}
                      {t(" chỗ")}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
      {props.history.length > 0 && (
        <>
          <h3 className="trip-history-title">{t("Lịch sử chuyến")}</h3>
          <ul className="trip-list">
            {props.history.map((trip) => (
              <li key={trip.id} className="trip-item">
                <div>
                  <strong>{trip.vehicle.code}</strong>
                  <small>{statusLabel(trip.vehicle.type)}</small>
                </div>
                <div>
                  <span>
                    {t(trip.sourceHub.name)} → {t(trip.targetHub?.name ?? "—")}
                  </span>
                  <small>
                    {formatDateTime(trip.startedAt)}
                    {trip.endedAt ? ` – ${formatDateTime(trip.endedAt)}` : ""}
                  </small>
                </div>
                <div>
                  <span>
                    Pin {formatNumber(trip.startBatteryPercent)}% →{" "}
                    {trip.endBatteryPercent === null
                      ? "—"
                      : `${formatNumber(trip.endBatteryPercent)}%`}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
