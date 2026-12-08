import { t } from "../i18n/language";
import type { hubsNeedingAttention } from "../models/dashboard";

interface Props {
  items: ReturnType<typeof hubsNeedingAttention>;
  onOpen: (hubId: string) => void;
}

export function HubAttentionPanel({ items, onOpen }: Props) {
  if (!items.length) return null;
  return (
    <section className="hub-attention" aria-labelledby="hub-attention-heading">
      <h2 id="hub-attention-heading">{t("Hub cần chú ý")}</h2>
      <ul className="resource-list">
        {items.map((item) => (
          <li key={item.hubId}>
            <div>
              <strong>{t(item.name)}</strong>
              <small>{item.reasons.join(" · ")}</small>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => onOpen(item.hubId)}
            >
              {t("Chi tiết ↗")}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
