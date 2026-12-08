import type { HubSummary } from "@emobility/contracts";
import { t } from "../i18n/language";
import { HubCard } from "../components/HubCard";

interface Props {
  hubs: HubSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
  error: string;
}

export function HubMapPage({
  hubs,
  selectedId,
  onSelect,
  loading,
  error,
}: Props) {
  const selected = hubs.find((hub) => hub.id === selectedId);
  return (
    <section className="service-page">
      <h1>{t("Bản đồ")}</h1>
      <p>{t("Sơ đồ mạng lưới Hub tại Khu đô thị ĐHQG-HCM")}</p>
      <p className="muted">
        {t(
          "Các Hub trên sơ đồ không theo tỷ lệ địa lý. Chọn Hub để xem tài nguyên và mở vị trí trên bản đồ.",
        )}
      </p>
      {error && (
        <p className="notice error" role="alert">
          {t(error)}
        </p>
      )}
      {loading && <p role="status">{t("Đang tải các Hub…")}</p>}
      {!loading && !error && !hubs.length && (
        <p>{t("Chưa có Hub để hiển thị.")}</p>
      )}
      <div
        className="hub-map"
        role="group"
        aria-label={t("Sơ đồ mạng lưới Hub tại Khu đô thị ĐHQG-HCM")}
      >
        {hubs.map((hub) => (
          <button
            key={hub.id}
            type="button"
            className="secondary"
            aria-pressed={selectedId === hub.id}
            onClick={() => onSelect(hub.id)}
          >
            <span
              className={`hub-map-marker ${hub.status}`}
              aria-hidden="true"
            />
            {t(hub.name)}
          </button>
        ))}
      </div>
      {selected && (
        <div className="hub-map-detail">
          <HubCard hub={selected} onOpen={onSelect} showDetails={false} />
          <a
            className="text-button"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${selected.name.replace(/^Hub\s+/i, "")} ${selected.location}`)}`}
          >
            {t("Mở vị trí trên OpenStreetMap")}
          </a>
        </div>
      )}
    </section>
  );
}
