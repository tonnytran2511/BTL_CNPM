import { t } from "../i18n/language";
import type { HubSummary, VehicleSearchResult } from "@emobility/contracts";
import {
  vehicleTypeOptions,
  type VehicleFilterState,
} from "../models/vehicleFilter";
import { formatNumber, statusLabel } from "../utils/format";

interface Props {
  hub: HubSummary;
  filter: VehicleFilterState;
  result: VehicleSearchResult | null;
  loading: boolean;
  error: string;
  onType: (type: VehicleFilterState["type"]) => void;
  onMinBattery: (value: string) => void;
  onReset: () => void;
  onReserve: (vehicleId: string) => void;
  busyId: string | null;
  reserveError: string;
}
export function VehicleSearch(props: Props) {
  const { filter, result, hub } = props;
  return (
    <section
      className="vehicle-search"
      id="hub-rental-results"
      aria-labelledby="hub-rental-heading"
    >
      <div className="section-heading">
        <div>
          <h3 id="hub-rental-heading">
            {t("Xe có thể đặt tại")} {t(hub.name)}
          </h3>
        </div>
        <span className="muted">
          {result
            ? `${formatNumber(result.vehicles.length)}${t(" xe phù hợp")}`
            : ""}
        </span>
      </div>
      <div className="filter-bar">
        <label>
          {t("Loại xe")}
          <select
            value={filter.type}
            onChange={(e) =>
              props.onType(e.target.value as VehicleFilterState["type"])
            }
          >
            <option value="">{t("Tất cả loại")}</option>
            {vehicleTypeOptions.map((type) => (
              <option key={type} value={type}>
                {statusLabel(type)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Pin tối thiểu (%)")}
          <input
            type="number"
            inputMode="numeric"
            min={result?.minimumBatteryPercent ?? 0}
            max={100}
            placeholder={result ? `≥ ${result.minimumBatteryPercent}` : ""}
            value={filter.minBattery}
            onChange={(e) => props.onMinBattery(e.target.value)}
          />
        </label>
        <button className="secondary" onClick={props.onReset}>
          {t("Xóa bộ lọc")}
        </button>
      </div>
      {props.error && (
        <p className="notice error" role="alert">
          {t(props.error)}
        </p>
      )}
      {props.reserveError && (
        <p className="notice error" role="alert">
          {t(props.reserveError)}
        </p>
      )}
      {props.loading && !result && <p role="status">{t("Đang tìm xe…")}</p>}
      {result && result.vehicles.length === 0 && !props.error && (
        <p className="empty" role="status">
          {filter.type || filter.minBattery
            ? t("Không có xe phù hợp với bộ lọc hiện tại.")
            : t("Hub này hiện chưa có xe có thể đặt.")}
        </p>
      )}
      <ul className="vehicle-list">
        {result?.vehicles.map((vehicle) => (
          <li key={vehicle.id} className="vehicle-item">
            <div>
              <strong>{vehicle.code}</strong>
              <small>{statusLabel(vehicle.type)}</small>
            </div>
            <div>
              <span>{t(vehicle.hubName)}</span>
              <small>{vehicle.hubLocation}</small>
            </div>
            <div>
              <span>
                {t("Pin")} {formatNumber(vehicle.batteryPercent)}%
              </span>
              <progress
                aria-label={`${t("Pin")} ${vehicle.code}`}
                max={100}
                value={vehicle.batteryPercent}
              />
            </div>
            <div className="vehicle-actions">
              <span className={`badge ${vehicle.status}`}>
                {statusLabel(vehicle.status)}
              </span>
              <button
                type="button"
                className="primary compact"
                disabled={props.busyId !== null}
                onClick={() => props.onReserve(vehicle.id)}
              >
                {props.busyId === vehicle.id ? t("Đang đặt…") : t("Đặt xe")}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
