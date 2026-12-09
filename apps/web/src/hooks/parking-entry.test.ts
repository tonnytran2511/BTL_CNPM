import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { HubSummary, User } from "@emobility/contracts";
import { mobilityApi } from "../api/mobility";
import { MobilityPanel } from "../components/MobilityPanel";
import { useMobility } from "./useMobility";

vi.mock("../api/mobility", () => ({
  mobilityApi: {
    vehicles: vi.fn(),
    bookings: vi.fn(),
    queue: vi.fn(),
    reserve: vi.fn(),
  },
}));

afterEach(cleanup);

it("exposes the booking form only after a hub is selected and submits to that hub", async () => {
  const user: User = {
    id: "student",
    name: "Student",
    email: "student@example.test",
    role: "student",
  };
  const hub: HubSummary = {
    id: "hub-a",
    name: "Hub A",
    location: "Campus",
    status: "active",
    parking: { capacity: 8, occupied: 2, held: 0, available: 6 },
    vehicles: { available: 1, total: 2, lowBattery: 0 },
    charging: { available: 1, total: 2, failed: 0, occupied: 1 },
    utilizationPercent: 25,
  };
  vi.mocked(mobilityApi.vehicles).mockResolvedValue([
    {
      id: "vehicle-a",
      code: "TEST-01",
      type: "electric_bicycle",
      batteryPercent: 80,
    },
  ]);
  vi.mocked(mobilityApi.bookings).mockResolvedValue([]);
  vi.mocked(mobilityApi.queue).mockResolvedValue([]);
  const refreshed = vi.fn(async () => {});
  function Parking() {
    return createElement(MobilityPanel, {
      model: useMobility(user, refreshed),
      hubs: [hub],
      mode: "parking",
    });
  }

  render(createElement(Parking));
  await screen.findByText("TEST-01", { exact: false });
  expect(screen.queryByLabelText("Xe của tôi")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Hub A/ }));
  const reserve = screen.getByRole("button", { name: /^Đặt chỗ$/ });
  const form = reserve.closest("form")!;
  fireEvent.change(screen.getByLabelText("Xe của tôi"), {
    target: { value: "vehicle-a" },
  });
  fireEvent.change(form.querySelector('[name="start"]')!, {
    target: { value: "2030-01-01T10:00" },
  });
  fireEvent.change(form.querySelector('[name="end"]')!, {
    target: { value: "2030-01-01T11:00" },
  });
  fireEvent.submit(form);
  expect(mobilityApi.reserve).toHaveBeenCalledWith(
    expect.objectContaining({ hubId: "hub-a", privateVehicleId: "vehicle-a" }),
    expect.any(String),
  );
  await screen.findByText("Đã đặt chỗ đỗ.");
  fireEvent.click(screen.getByRole("button", { name: "Chọn Hub khác" }));
  expect(screen.queryByLabelText("Xe của tôi")).toBeNull();
});
