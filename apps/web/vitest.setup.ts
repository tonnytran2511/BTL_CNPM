import { vi } from "vitest";

// Node 25 can expose its own localStorage placeholder before jsdom starts.
// Exercise the browser Storage supplied by jsdom, as on Node 22 and in Chromium.
const { jsdom } = globalThis as unknown as { jsdom: { window: Window } };
vi.stubGlobal("localStorage", jsdom.window.localStorage);
