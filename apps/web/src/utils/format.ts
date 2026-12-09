import { locale, t } from "../i18n/language";
import type { Role } from "@emobility/contracts";
export const formatNumber = (value: number) =>
  new Intl.NumberFormat(locale()).format(value);
export const formatTime = (value: string) =>
  new Intl.DateTimeFormat(locale(), {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));
export const roleLabel = (role: Role) =>
  role === "operator" ? t("Người vận hành") : t("Sinh viên");
export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat(locale(), {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    active: t("Đang hoạt động"),
    inactive: t("Tạm ngừng"),
    available: t("Sẵn sàng"),
    reserved: t("Đã giữ chỗ"),
    in_use: t("Đang sử dụng"),
    charging: t("Đang sạc"),
    maintenance: t("Bảo trì"),
    redistributing: t("Đang điều chuyển"),
    occupied: t("Đang sử dụng"),
    failed: t("Có sự cố"),
    electric_bicycle: t("Xe đạp điện"),
    electric_motorcycle: t("Xe máy điện"),
  };
  return labels[status] ?? status;
}
