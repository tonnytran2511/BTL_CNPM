import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { VehicleSearchResult } from "@emobility/contracts";
import { api } from "../api/client";
import { useVehicleSearch } from "./useVehicleSearch";

vi.mock("../api/client", () => ({ api: { vehicles: vi.fn() } }));
afterEach(cleanup);

it("waits for a Hub and ignores a late result from a previously selected Hub", async () => {
  let resolveFirst!: (result: VehicleSearchResult) => void;
  const firstRequest = new Promise<VehicleSearchResult>((resolve) => {
    resolveFirst = resolve;
  });
  const firstResult = { minimumBatteryPercent: 10, vehicles: [] };
  const secondResult = { minimumBatteryPercent: 20, vehicles: [] };
  const search = vi.mocked(api.vehicles);
  search.mockReturnValueOnce(firstRequest).mockResolvedValue(secondResult);
  const { result } = renderHook(() => useVehicleSearch("student-test"));

  expect(search).not.toHaveBeenCalled();
  act(() => result.current.setHubId("hub-a"));
  expect(result.current.loading).toBe(true);
  await act(async () => result.current.setHubId("hub-b"));
  expect(search.mock.calls.map(([query]) => query.hubId)).toEqual([
    "hub-a",
    "hub-b",
  ]);
  expect(result.current.result).toBe(secondResult);
  await act(async () => resolveFirst(firstResult));
  expect(result.current.result).toBe(secondResult);

  await act(async () => result.current.reset());
  expect(search.mock.lastCall?.[0].hubId).toBe("hub-b");
});
