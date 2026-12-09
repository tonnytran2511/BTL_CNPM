import { useState } from "react";
import type { HubSummary } from "@emobility/contracts";
import { english } from "../i18n/english";

const previewCount = 2;

function normalizeSearch(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function useHubDirectory(hubs: HubSummary[]) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const normalizedQuery = normalizeSearch(query);
  const searching = normalizedQuery.length > 0;
  const terms = normalizedQuery.split(" ");
  const visibleHubs = searching
    ? hubs.filter(({ name, location }) => {
        const englishName = english.get(name) ?? "";
        const searchable = normalizeSearch(
          `${name} ${englishName} ${location}`,
        );
        return terms.every((term) => searchable.includes(term));
      })
    : expanded
      ? hubs
      : hubs.slice(0, previewCount);

  return {
    query,
    setQuery,
    searching,
    visibleHubs,
    expanded,
    canExpand: !searching && hubs.length > previewCount,
    toggleExpanded: () => setExpanded((current) => !current),
  };
}
