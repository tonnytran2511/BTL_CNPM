import { changeLanguage, type Language } from "../i18n/language";

export function LanguageSwitch({ language }: { language: Language }) {
  return (
    <div
      className="language-switch"
      role="group"
      aria-label={language === "en" ? "Language" : "Ngôn ngữ"}
    >
      <button
        type="button"
        className="secondary"
        lang="vi"
        aria-label="Tiếng Việt"
        aria-pressed={language === "vi"}
        onClick={() => changeLanguage("vi")}
      >
        VI
      </button>
      <button
        type="button"
        className="secondary"
        lang="en"
        aria-label="English"
        aria-pressed={language === "en"}
        onClick={() => changeLanguage("en")}
      >
        EN
      </button>
    </div>
  );
}
