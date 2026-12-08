import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { createElement } from "react";
import { LoginForm } from "../components/LoginForm";
import { afterEach, expect, it } from "vitest";
import campusSeed from "../../../../database/seed.campus.json";
import { parkingLabels } from "../models/mobility";
import { changeLanguage, locale, t, useLanguage } from "./language";

it("localizes each seeded hub without changing its Vietnamese name", () => {
  const { hubs } = campusSeed;

  changeLanguage("en");
  for (const { name } of hubs) expect(t(name), name).not.toBe(name);
  expect(t("Hub ga Metro")).toBe("Metro Station Hub");
  expect(t("Hub thử nghiệm")).toBe("Hub thử nghiệm");
  expect(
    t(
      "Kịch bản còn 4 yêu cầu chưa được phục vụ. Snapshot ghi nhận tối đa 2 tài nguyên có thể xem xét với Hub Hub ga Metro; chưa tính thời gian di chuyển hoặc giữ tài nguyên.",
    ),
  ).toContain("at Metro Station Hub.");

  changeLanguage("vi");
  for (const { name } of hubs) expect(t(name)).toBe(name);
});

afterEach(() => {
  cleanup();
  changeLanguage("vi");
  document.documentElement.lang = "vi";
  localStorage.clear();
});

it("updates the active interface language, status labels, and browser preference", () => {
  const { result } = renderHook(useLanguage);
  expect(result.current).toBe("vi");
  expect(parkingLabels.checked_in).toBe("Đang đỗ");

  act(() => changeLanguage("en"));
  expect(result.current).toBe("en");
  expect(document.documentElement.lang).toBe("en");
  expect(localStorage.getItem("emobility.language")).toBe("en");
  expect(locale()).toBe("en-GB");
  expect(parkingLabels.checked_in).toBe("Parked");

  act(() => changeLanguage("vi"));
  expect(result.current).toBe("vi");
  expect(t("Tổng quan")).toBe("Tổng quan");
});

it("translates server notices at display time while preserving dynamic values", () => {
  const error = "Email hoặc mật khẩu không đúng.";
  const capacity = "Sức chứa tối đa cấu hình cho Hub là 42.";
  changeLanguage("en");
  expect(t(error)).toBe("Incorrect email or password.");
  expect(t(capacity)).toBe("The configured maximum hub capacity is 42.");
  expect(t(" Khu B ")).toBe(" Khu B ");
  changeLanguage("vi");
  expect(t(error)).toBe(error);
});

it("switches the login form in place and keeps the entered email", () => {
  function Login() {
    const language = useLanguage();
    return createElement(LoginForm, {
      language,
      appName: "Smart E-Mobility Hub",
      email: "student@example.test",
      password: "",
      busy: false,
      error: "Email hoặc mật khẩu không đúng.",
      onEmail() {},
      onPassword() {},
      onSubmit() {},
    });
  }

  render(createElement(Login));
  expect(
    screen.getByRole("heading", { name: "Chào mừng trở lại" }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "English" }));

  expect(screen.getByRole("heading", { name: "Welcome back" })).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("Email").value).toBe(
    "student@example.test",
  );
  expect(screen.getByRole("alert").textContent?.trim()).toBe(
    "Incorrect email or password.",
  );
  expect(
    screen
      .getByRole("button", { name: "English" })
      .getAttribute("aria-pressed"),
  ).toBe("true");

  fireEvent.click(screen.getByRole("button", { name: "Tiếng Việt" }));
  expect(screen.getByLabelText("Mật khẩu")).toBeTruthy();
});
