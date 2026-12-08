import { useEffect, useMemo, useState } from "react";
import type { VehicleSearchResult } from "@emobility/contracts";
import { api } from "../api/client";
import {
  emptyVehicleFilter,
  toSearchQuery,
  type VehicleFilterState,
} from "../models/vehicleFilter";

/** Loads rentable vehicles after Hub selection, and refreshes the selected Hub on each poll. */
export function useVehicleSearch(userId?: string, refreshKey?: string | null) {
  const [filter, setFilter] = useState<VehicleFilterState>(emptyVehicleFilter);
  const [version, setVersion] = useState(0); // tăng để tải lại sau khi đặt/hủy xe
  const query = useMemo(() => toSearchQuery(filter), [filter]);
  const [response, setResponse] = useState<{
    userId: string;
    query: typeof query;
    result: VehicleSearchResult | null;
    error: string;
  } | null>(null);
  const [selectionOwner, setSelectionOwner] = useState<string>();
  const enabled = Boolean(userId && userId === selectionOwner && query.hubId);
  const current =
    enabled && response?.userId === userId && response?.query === query
      ? response
      : null;
  useEffect(() => {
    setSelectionOwner(undefined);
    setFilter(emptyVehicleFilter);
    setResponse(null);
  }, [userId]);
  useEffect(() => {
    if (!enabled || !userId) return;
    const controller = new AbortController();
    void api
      .vehicles(query, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setResponse({ userId, query, result, error: "" });
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setResponse({
            userId,
            query,
            result: null,
            error: e instanceof Error ? e.message : "Không thể tìm xe.",
          });
      });
    return () => controller.abort();
  }, [enabled, query, userId, refreshKey, version]);
  return {
    filter: enabled ? filter : emptyVehicleFilter,
    result: current?.result ?? null,
    error: current?.error ?? "",
    loading: enabled && !current,
    setHubId: (hubId: string) => {
      setSelectionOwner(userId);
      setFilter((current) =>
        current.hubId === hubId && userId === selectionOwner
          ? current
          : { ...emptyVehicleFilter, hubId },
      );
    },
    setType: (type: VehicleFilterState["type"]) =>
      setFilter((f) => ({ ...f, type })),
    setMinBattery: (minBattery: string) =>
      setFilter((f) => ({ ...f, minBattery })),
    reset: () =>
      setFilter((current) => ({ ...emptyVehicleFilter, hubId: current.hubId })),
    reload: () => setVersion((v) => v + 1),
  };
}
