import { t } from "../i18n/language";
import { serviceLinks } from "../models/serviceLinks";

export function ServiceMenu() {
  return (
    <nav className="service-menu" aria-label={t("Dịch vụ")}>
      {serviceLinks.map((item) => (
        <a href={item.href} key={item.page}>
          <span
            className={`service-icon service-icon-${item.page}`}
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <strong>{t(item.title)}</strong>
        </a>
      ))}
    </nav>
  );
}
