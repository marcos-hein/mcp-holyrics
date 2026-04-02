import { describe, expect, it } from "vitest";

import { createToolRegistry, listTools } from "./index.js";

describe("mcp-server registry", () => {
  it("registers the phase 2 read tools", () => {
    const registry = createToolRegistry();

    expect(listTools()).toEqual([
      "get_schedules",
      "get_events",
      "search_lyrics",
      "search_texts",
      "search_media"
    ]);
    expect(typeof registry.get_schedules).toBe("function");
    expect(typeof registry.get_events).toBe("function");
    expect(typeof registry.search_lyrics).toBe("function");
    expect(typeof registry.search_texts).toBe("function");
    expect(typeof registry.search_media).toBe("function");
  });
});
