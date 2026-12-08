import { t } from "../i18n/language";
import { useReservationConfirmation } from "../hooks/useReservationConfirmation";
import type { VehicleReservationView } from "@emobility/contracts";
import { minutesLeft, reservationStatusLabel } from "../models/reservation";
import { formatDateTime, formatNumber, statusLabel } from "../utils/format";
import "./ReservationList.css";

interface Props {
  active: VehicleReservationView[];
  history: VehicleReservationView[];
  loaded: boolean;
  loading: boolean;
  error: string;
  cancelError: string;
  pickupError: string;
  busyId: string | null;
  now: number;
  onCancel: (reservationId: string) => void;
  onPickup: (reservationId: string) => void;
}

function Item({
  item,
  now,
  busyId,
  confirming,
  onAsk,
  onDismiss,
  onCancel,
  onPickup,
}: {
  item: VehicleReservationView;
  now: number;
  busyId: string | null;
  confirming: boolean;
  onAsk: () => void;
  onDismiss: () => void;
  onCancel: () => void;
  onPickup: () => void;
}) {
  const isActive = item.status === "active";
  const left = minutesLeft(item.expiresAt, now);
  const busy = busyId === item.id;
  return (
    <li className={`reservation-item ${item.status}`}>
      <div>
        <strong>{item.vehicle.code}</strong>
        <small>
          {statusLabel(item.vehicle.type)} · Pin{" "}
          {formatNumber(item.vehicle.batteryPercent)}%
        </small>
      </div>
      <div>
        <span>{t(item.hub.name)}</span>
        <small>{item.hub.location}</small>
      </div>
      <div>
        {isActive ? (
          <>
            <span>
              {t("Giữ đến ")}
              {formatDateTime(item.expiresAt)}
            </span>
            <small className={left <= 0 ? "overdue" : undefined}>
              {left > 0
                ? `${t("Còn ")}${formatNumber(left)}${t(" phút")}`
                : t("Đã quá hạn giữ xe")}
            </small>
          </>
        ) : (
          <>
            <span>
              {t("Đặt lúc ")}
              {formatDateTime(item.createdAt)}
            </span>
            {item.closedAt && (
              <small>
                {t("Kết thúc ")}
                {formatDateTime(item.closedAt)}
              </small>
            )}
          </>
        )}
      </div>
      <div className="reservation-actions">
        <span className={`badge ${item.status}`}>
          {reservationStatusLabel[item.status]}
        </span>
        {isActive && left > 0 && !confirming && (
          <button
            type="button"
            className="primary compact"
            disabled={busyId !== null}
            onClick={onPickup}
          >
            {busy ? t("Đang xử lý…") : t("Nhận xe")}
          </button>
        )}
        {isActive &&
          (confirming ? (
            <span className="reservation-confirm">
              <button
                type="button"
                className="primary compact"
                disabled={busyId !== null}
                onClick={onCancel}
              >
                {busy ? t("Đang hủy…") : t("Xác nhận hủy")}
              </button>
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={onDismiss}
              >
                {t("Giữ xe")}
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="secondary"
              disabled={busyId !== null}
              onClick={onAsk}
            >
              {t("Hủy đặt xe")}
            </button>
          ))}
      </div>
    </li>
  );
}

export function ReservationList(props: Props) {
  const confirmation = useReservationConfirmation(props.onCancel);
  const empty = props.loaded && !props.active.length && !props.history.length;
  const row = (item: VehicleReservationView) => (
    <Item
      key={item.id}
      item={item}
      now={props.now}
      busyId={props.busyId}
      confirming={confirmation.id === item.id}
      onAsk={() => confirmation.ask(item.id)}
      onDismiss={confirmation.dismiss}
      onCancel={() => confirmation.confirm(item.id)}
      onPickup={() => props.onPickup(item.id)}
    />
  );
  return (
    <section className="reservations" aria-label={t("Đặt xe của tôi")}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t("ĐẶT XE")}</p>
          <h2>{t("Đặt xe của tôi")}</h2>
        </div>
        <span className="muted">
          {props.loaded
            ? `${formatNumber(props.active.length)}${t(" xe đang giữ")}`
            : ""}
        </span>
      </div>
      {props.error && (
        <p className="notice error" role="alert">
          {t(props.error)}
        </p>
      )}
      {props.cancelError && (
        <p className="notice error" role="alert">
          {t(props.cancelError)}
        </p>
      )}
      {props.pickupError && (
        <p className="notice error" role="alert">
          {t(props.pickupError)}
        </p>
      )}
      {props.loading && !props.loaded && (
        <p role="status">{t("Đang tải lượt đặt xe…")}</p>
      )}
      {empty && !props.error && (
        <p className="empty">
          {t(
            "Bạn chưa đặt xe nào. Chọn Hub trong mục Mobility Hubs, rồi bấm “Đặt xe” cạnh xe bạn muốn.",
          )}
        </p>
      )}
      {props.active.length > 0 && (
        <ul className="reservation-list">{props.active.map(row)}</ul>
      )}
      {props.history.length > 0 && (
        <>
          <h3 className="reservation-history-title">{t("Lịch sử")}</h3>
          <ul className="reservation-list">{props.history.map(row)}</ul>
        </>
      )}
    </section>
  );
}
