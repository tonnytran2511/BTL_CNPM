import { t } from "../i18n/language";
import type { HubSummary } from "@emobility/contracts";
import { formatNumber, statusLabel } from "../utils/format";
export function HubCard({
  hub,
  onOpen,
  showDetails = true,
  onSelectRental,
  rentalSelected = false,
}: {
  hub: HubSummary;
  onOpen: (id: string) => void;
  showDetails?: boolean;
  onSelectRental?: (id: string) => void;
  rentalSelected?: boolean;
}) {
  return (
    <article className="hub-card">
      <div className="hub-card-top">
        <span className={`badge ${hub.status}`}>{statusLabel(hub.status)}</span>
        <span className="hub-symbol" aria-hidden="true">
          ↗
        </span>
      </div>
      <h3>{t(hub.name)}</h3>
      <p className="muted">{hub.location}</p>
      <dl className="resources">
        <div>
          <dt>{t("Xe sẵn sàng")}</dt>
          <dd>
            {formatNumber(hub.vehicles.available)}
            <small> / {formatNumber(hub.vehicles.total)}</small>
          </dd>
        </div>
        <div>
          <dt>{t("Chỗ đỗ trống")}</dt>
          <dd>
            {formatNumber(hub.parking.available)}
            <small> / {formatNumber(hub.parking.capacity)}</small>
          </dd>
        </div>
        <div>
          <dt>{t("Cổng sạc trống")}</dt>
          <dd>
            {formatNumber(hub.charging.available)}
            <small> / {formatNumber(hub.charging.total)}</small>
          </dd>
        </div>
      </dl>
      <div className="usage">
        <span>{t("Mức sử dụng chỗ đỗ")}</span>
        <strong>{formatNumber(hub.utilizationPercent)}%</strong>
      </div>
      <progress
        aria-label={`${t("Mức sử dụng chỗ đỗ ")}${t(hub.name)}`}
        max={100}
        value={hub.utilizationPercent}
      />
      <div className="hub-footer">
        <span>
          {hub.charging.failed > 0
            ? `${formatNumber(hub.charging.failed)}${t(" cổng sạc có sự cố")}`
            : t("Không có sự cố cổng sạc")}
        </span>
        {showDetails && (
          <button className="text-button" onClick={() => onOpen(hub.id)}>
            {t("Chi tiết ↗")}
          </button>
        )}
        {onSelectRental && (
          <button
            type="button"
            className="secondary"
            aria-pressed={rentalSelected}
            aria-controls={rentalSelected ? "hub-rental-results" : undefined}
            onClick={() => onSelectRental(hub.id)}
          >
            {t("Xem xe tại Hub")}
          </button>
        )}
      </div>
    </article>
  );
}
