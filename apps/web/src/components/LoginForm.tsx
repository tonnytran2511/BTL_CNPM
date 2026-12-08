import { t, type Language } from "../i18n/language";
import { LanguageSwitch } from "./LanguageSwitch";
import type { FormEvent } from "react";
interface Props {
  language: Language;
  appName: string;
  email: string;
  password: string;
  busy: boolean;
  error: string;
  onEmail: (value: string) => void;
  onPassword: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
export function LoginForm(props: Props) {
  return (
    <main className="login-shell">
      <section className="login-intro">
        <span className="brand-mark" aria-hidden="true">
          ↗
        </span>
        <p className="eyebrow">{t("ĐHQG–HCM · DI CHUYỂN ĐIỆN")}</p>
        <h1>
          {t("Một mạng lưới.")}
          <br />
          {t("Nhiều điểm đến.")}
        </h1>
        <p>
          {t(
            "Kết nối hành trình với xe điện, chỗ đỗ và điểm sạc trong khu đô thị đại học.",
          )}
        </p>
        <div className="route-graphic" aria-hidden="true">
          <span>METRO</span>
          <i />
          <span>CAMPUS</span>
          <i />
          <span>{t("KÝ TÚC XÁ")}</span>
        </div>
      </section>
      <section className="login-card">
        <LanguageSwitch language={props.language} />
        <div className="service-actions">
          <a href="#/support">{t("Hỗ trợ")}</a>
          <a href="#/about">{t("Giới thiệu")}</a>
        </div>
        <p className="eyebrow">{props.appName}</p>
        <h2>{t("Chào mừng trở lại")}</h2>
        <p className="muted">{t("Đăng nhập để xem mạng lưới Mobility Hub.")}</p>
        <form onSubmit={props.onSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            value={props.email}
            onChange={(e) => props.onEmail(e.target.value)}
          />
          <label htmlFor="password">{t("Mật khẩu")}</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={256}
            value={props.password}
            onChange={(e) => props.onPassword(e.target.value)}
          />
          {props.error && (
            <p className="notice error" role="alert">
              {t(props.error)}
            </p>
          )}
          <button className="primary" type="submit" disabled={props.busy}>
            {props.busy ? t("Đang đăng nhập…") : t("Đăng nhập →")}
          </button>
        </form>
        <p className="login-note">
          {t("Dành cho sinh viên và đơn vị vận hành ĐHQG–HCM.")}
        </p>
      </section>
    </main>
  );
}
