import { useEffect, useSyncExternalStore } from "react";
import type { Role } from "@emobility/contracts";
import { serviceLinks } from "../models/serviceLinks";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
const readHash = () => window.location.hash;

/** Bookmarkable navigation without adding a router dependency. */
export function useAppPage(role?: Role) {
  const hash = useSyncExternalStore(subscribe, readHash);
  const service = serviceLinks.find((item) => item.href === hash);
  const operatorPage =
    role === "operator" &&
    (hash === "#/simulation" || hash === "#/simulation/guide"
      ? "simulation"
      : hash === "#/hubs/manage"
        ? "hub-management"
        : hash === "#/operations"
          ? "operations"
          : null);
  const page = service?.page || operatorPage || "home";
  useEffect(() => {
    document.getElementById("main")?.focus();
    window.scrollTo(0, 0);
  }, [page]);
  return page;
}
