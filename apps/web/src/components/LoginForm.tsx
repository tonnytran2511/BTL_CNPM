import type { FormEvent } from "react";
interface Props {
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
      <section className="login-card">
        <p className="login-app">{props.appName}</p>
        <h1>Đăng nhập</h1>
        <p className="muted">
          Sinh viên dùng để thuê xe, đỗ và sạc xe cá nhân. Người vận hành dùng
          để theo dõi Hub, xử lý sự cố và chạy mô phỏng.
        </p>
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
          <label htmlFor="password">Mật khẩu</label>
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
              {props.error}
            </p>
          )}
          <button className="primary" type="submit" disabled={props.busy}>
            {props.busy ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
        <p className="login-note">
          Tài khoản do nhóm vận hành cấp; hiện chưa có đăng ký hoặc lấy lại mật
          khẩu.
        </p>
      </section>
    </main>
  );
}
