import type { ReactNode } from "react";
import type { HubSummary } from "@emobility/contracts";
import { useHubDirectory } from "../hooks/useHubDirectory";
import { t } from "../i18n/language";
import { formatNumber } from "../utils/format";
import { HubCard } from "./HubCard";

export function HubDirectory({
  hubs,
  loaded,
  loading,
  onOpen,
  rentalHubId,
  onSelectRental,
  children,
}: {
  hubs: HubSummary[];
  loaded: boolean;
  loading: boolean;
  onOpen: (id: string) => void;
  rentalHubId: string;
  onSelectRental: (id: string) => void;
  children?: ReactNode;
}) {
  const directory = useHubDirectory(hubs);
  const showNameList = directory.searching || directory.expanded;
  return (
    <section className="hubs-section" aria-labelledby="hub-directory-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t("MẠNG LƯỚI")}</p>
          <h2 id="hub-directory-heading">{t("Các Mobility Hub")}</h2>
        </div>
        {loaded && (
          <span className="muted">
            {formatNumber(hubs.length)}
            {t(" điểm phục vụ")}
          </span>
        )}
      </div>
      {loaded && hubs.length > 0 && (
        <label className="hub-directory-search">
          {t("Tìm kiếm Hub")}
          <input
            type="search"
            value={directory.query}
            onChange={(event) => {
              directory.setQuery(event.target.value);
              onSelectRental("");
            }}
            placeholder={t("Nhập tên hoặc vị trí Hub")}
          />
        </label>
      )}
      {loading && <p role="status">{t("Đang tải các Hub…")}</p>}
      {loaded && hubs.length === 0 && (
        <p className="empty">{t("Chưa có Hub để hiển thị.")}</p>
      )}
      {directory.searching && directory.visibleHubs.length === 0 && (
        <p className="empty" role="status">
          {t("Không tìm thấy Hub phù hợp.")}
        </p>
      )}
      {showNameList ? (
        <ul className="hub-name-list" id="hub-directory-results">
          {directory.visibleHubs.map((hub) => {
            const selected = rentalHubId === hub.id;
            return (
              <li key={hub.id}>
                <button
                  type="button"
                  className="secondary hub-name-button"
                  aria-expanded={selected}
                  aria-controls={selected ? "hub-rental-results" : undefined}
                  onClick={() => onSelectRental(selected ? "" : hub.id)}
                >
                  {t(hub.name)}
                  <span aria-hidden="true">{selected ? "−" : "+"}</span>
                </button>
                {selected && (
                  <>
                    {children}
                    <button
                      type="button"
                      className="text-button"
                      onClick={() => onOpen(hub.id)}
                    >
                      {t("Chi tiết Hub ↗")}
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="hub-grid" id="hub-directory-results">
          {directory.visibleHubs.map((hub) => (
            <HubCard
              key={hub.id}
              hub={hub}
              onOpen={onOpen}
              onSelectRental={onSelectRental}
              rentalSelected={rentalHubId === hub.id}
            />
          ))}
        </div>
      )}
      {directory.canExpand && (
        <button
          className="secondary hub-directory-toggle"
          type="button"
          aria-controls="hub-directory-results"
          aria-expanded={directory.expanded}
          onClick={() => {
            onSelectRental("");
            directory.toggleExpanded();
          }}
        >
          {directory.expanded ? t("Thu gọn danh sách Hub") : t("Xem thêm Hub")}
        </button>
      )}
      {!showNameList && children}
    </section>
  );
}
