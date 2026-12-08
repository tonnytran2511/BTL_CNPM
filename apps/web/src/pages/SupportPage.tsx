import type { HubSummary } from "@emobility/contracts";
import { t } from "../i18n/language";
import type { useSupportPage } from "../hooks/useSupportPage";
import { formatDateTime } from "../utils/format";

interface Props {
  model: ReturnType<typeof useSupportPage>;
  hubs: HubSummary[];
  signedIn: boolean;
}

export function SupportPage({ model, hubs, signedIn }: Props) {
  return (
    <section className="service-page">
      <div className="section-heading">
        <div>
          <h1>{t("Hỗ trợ")}</h1>
          <p>{t("Xem và gửi yêu cầu hỗ trợ tại các Hub trong khu đô thị.")}</p>
        </div>
        <div className="service-actions">
          <button
            className="secondary"
            disabled={model.loading || model.busy}
            onClick={model.refresh}
          >
            {t("Làm mới")}
          </button>
          {signedIn && !model.creating && (
            <button className="primary" onClick={() => model.setCreating(true)}>
              {t("Tạo mới")}
            </button>
          )}
        </div>
      </div>
      {!signedIn && (
        <p>
          <a href="#/">{t("Đăng nhập để tạo bài hỗ trợ")}</a>
        </p>
      )}
      {model.error && (
        <p role="alert" className="notice error">
          {t(model.error)}
        </p>
      )}
      {signedIn && model.creating && (
        <form className="service-form" onSubmit={model.publish}>
          <fieldset disabled={model.busy}>
            <label>
              {t("Vị trí Hub")}
              <select name="hubId" required defaultValue="">
                <option value="">{t("Chọn Hub")}</option>
                {hubs.map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {t(hub.name)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Nội dung hỗ trợ")}
              <textarea name="content" required maxLength={2000} rows={5} />
            </label>
            <p className="muted">
              {t(
                "Nội dung, Hub và thời gian đăng sẽ hiển thị công khai. Tránh ghi thông tin cá nhân vào nội dung.",
              )}
            </p>
            <div className="service-actions">
              <button className="primary" disabled={!hubs.length}>
                {t("Đăng công khai")}
              </button>
              <button
                className="secondary"
                type="button"
                onClick={() => model.setCreating(false)}
              >
                {t("Hủy")}
              </button>
            </div>
          </fieldset>
        </form>
      )}
      {model.loading && <p role="status">{t("Đang tải bài hỗ trợ…")}</p>}
      {!model.loading && !model.error && !model.posts.length && (
        <p>{t("Chưa có bài hỗ trợ.")}</p>
      )}
      <div className="support-posts">
        {model.posts.map((post) => (
          <article key={post.id}>
            <h2>{t(post.hubName)}</h2>
            <p className="muted">
              {post.hubLocation} ·{" "}
              <time dateTime={post.createdAt}>
                {formatDateTime(post.createdAt)}
              </time>
            </p>
            <p className="support-content">{post.content}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
