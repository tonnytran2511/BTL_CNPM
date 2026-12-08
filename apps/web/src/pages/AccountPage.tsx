import { t } from "../i18n/language";
import type { useAccountPage } from "../hooks/useAccountPage";

interface Props {
  model: ReturnType<typeof useAccountPage>;
  onLogout: () => void;
}

export function AccountPage({ model, onLogout }: Props) {
  const { profile, loading, busy } = model;
  return (
    <section className="service-page">
      <h1>{t("Tài khoản")}</h1>
      {loading && <p role="status">{t("Đang tải hồ sơ…")}</p>}
      {model.error && (
        <p role="alert" className="notice error">
          {t(model.error)}
        </p>
      )}
      {model.message && (
        <p role="status" className="notice">
          {t(model.message)}
        </p>
      )}
      {!loading && !profile && (
        <button className="secondary" onClick={model.retry}>
          {t("Thử lại")}
        </button>
      )}
      {profile && (
        <form className="service-form" onSubmit={model.save}>
          <fieldset disabled={busy || model.confirmDelete}>
            <div className="profile-picture">
              {profile.avatar ? (
                <img src={profile.avatar} alt={t("Ảnh đại diện")} />
              ) : (
                <span aria-hidden="true">
                  {profile.name.trim().slice(0, 1).toUpperCase() || "?"}
                </span>
              )}
              <label>
                {t("Ảnh đại diện")}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    void model.chooseAvatar(event.currentTarget.files?.[0])
                  }
                />
              </label>
              {profile.avatar && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => model.change("avatar", null)}
                >
                  {t("Bỏ ảnh")}
                </button>
              )}
            </div>
            <label>
              {t("Tên")}
              <input
                value={profile.name}
                onChange={(event) => model.change("name", event.target.value)}
                required
                maxLength={100}
                autoComplete="name"
              />
            </label>
            <label>
              {t("Trường đại học (tùy chọn)")}
              <input
                value={profile.university ?? ""}
                onChange={(event) =>
                  model.change("university", event.target.value)
                }
                maxLength={160}
              />
            </label>
            <label>
              {t("Mã số sinh viên (tùy chọn)")}
              <input
                value={profile.studentNumber ?? ""}
                onChange={(event) =>
                  model.change("studentNumber", event.target.value)
                }
                maxLength={40}
              />
            </label>
            <label>
              {t("Email trường hoặc cá nhân (tùy chọn)")}
              <input
                type="email"
                value={profile.contactEmail ?? ""}
                onChange={(event) =>
                  model.change("contactEmail", event.target.value)
                }
                maxLength={254}
              />
            </label>
            <label>
              {t("Số điện thoại")}
              <input
                type="tel"
                required
                autoComplete="tel"
                value={profile.phone ?? ""}
                onChange={(event) => model.change("phone", event.target.value)}
                maxLength={26}
              />
            </label>
            <button className="primary">{t("Lưu hồ sơ")}</button>
          </fieldset>
        </form>
      )}
      <div className="service-actions">
        <button className="secondary" disabled={busy} onClick={onLogout}>
          {t("Đăng xuất")}
        </button>
        {profile && !model.confirmDelete && (
          <button
            className="secondary danger-button"
            disabled={busy}
            onClick={() => model.setConfirmDelete(true)}
          >
            {t("Xóa tài khoản")}
          </button>
        )}
      </div>
      {model.confirmDelete && (
        <section
          className="notice error"
          aria-label={t("Xác nhận xóa tài khoản")}
        >
          <h2>{t("Xác nhận xóa tài khoản")}</h2>
          <p>
            {t(
              "Hồ sơ sẽ bị xóa và các phiên đăng nhập sẽ kết thúc. Bài hỗ trợ công khai bạn đã gửi vẫn được giữ lại. Thao tác này không thể hoàn tác.",
            )}
          </p>
          <div className="service-actions">
            <button
              className="secondary"
              disabled={busy}
              onClick={() => model.setConfirmDelete(false)}
            >
              {t("Quay lại")}
            </button>
            <button
              className="secondary danger-button"
              disabled={busy}
              onClick={() => void model.remove()}
            >
              {t("Xác nhận xóa tài khoản")}
            </button>
          </div>
        </section>
      )}
    </section>
  );
}
