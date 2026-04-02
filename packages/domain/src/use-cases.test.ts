import { describe, expect, it, vi } from "vitest";

import { createReadUseCases } from "./use-cases.js";

describe("createReadUseCases", () => {
  it("normalizes schedules into the shared result contract", async () => {
    const useCases = createReadUseCases({
      getSchedules: vi.fn(async () => [{ id: "1", name: "Culto", date: "2026-04-05" }]),
      getEvents: vi.fn(),
      searchLyrics: vi.fn(),
      searchTexts: vi.fn(),
      getAudios: vi.fn(),
      getVideos: vi.fn(),
      getImages: vi.fn(),
      getFiles: vi.fn()
    });

    const result = await useCases.getSchedules({ month: 4, year: 2026 });

    expect(result.ok).toBe(true);
    expect(result).toMatchObject({
      data: {
        items: [{ id: "1", title: "Culto", date: "2026-04-05" }]
      }
    });
  });

  it("returns a failure result when the gateway payload is invalid", async () => {
    const useCases = createReadUseCases({
      getSchedules: vi.fn(),
      getEvents: vi.fn(async () => ({ invalid: true })),
      searchLyrics: vi.fn(),
      searchTexts: vi.fn(),
      getAudios: vi.fn(),
      getVideos: vi.fn(),
      getImages: vi.fn(),
      getFiles: vi.fn()
    });

    const result = await useCases.getEvents({});

    expect(result.ok).toBe(false);
    expect(result.error).toBe("Events payload must be an array");
  });

  it("normalizes lyrics search items", async () => {
    const useCases = createReadUseCases({
      getSchedules: vi.fn(),
      getEvents: vi.fn(),
      searchLyrics: vi.fn(async () => [{ id: "10", title: "Graca", artist: "Aline" }]),
      searchTexts: vi.fn(),
      getAudios: vi.fn(),
      getVideos: vi.fn(),
      getImages: vi.fn(),
      getFiles: vi.fn()
    });

    const result = await useCases.searchLyrics({ text: "graca" });

    expect(result.ok).toBe(true);
    expect(result).toMatchObject({
      data: {
        items: [{ id: "10", title: "Graca", artist: "Aline" }]
      }
    });
  });

  it("normalizes texts search items", async () => {
    const useCases = createReadUseCases({
      getSchedules: vi.fn(),
      getEvents: vi.fn(),
      searchLyrics: vi.fn(),
      searchTexts: vi.fn(async () => [{ id: "22", name: "Avisos" }]),
      getAudios: vi.fn(),
      getVideos: vi.fn(),
      getImages: vi.fn(),
      getFiles: vi.fn()
    });

    const result = await useCases.searchTexts({ text: "avisos" });

    expect(result.ok).toBe(true);
    expect(result).toMatchObject({
      data: {
        items: [{ id: "22", title: "Avisos" }]
      }
    });
  });

  it("selects the correct media gateway and normalizes the items", async () => {
    const getVideos = vi.fn(async () => [{ id: "31", title: "Abertura" }]);

    const useCases = createReadUseCases({
      getSchedules: vi.fn(),
      getEvents: vi.fn(),
      searchLyrics: vi.fn(),
      searchTexts: vi.fn(),
      getAudios: vi.fn(),
      getVideos,
      getImages: vi.fn(),
      getFiles: vi.fn()
    });

    const result = await useCases.searchMedia({ query: "abertura", mediaType: "video" });

    expect(getVideos).toHaveBeenCalledWith({ query: "abertura", mediaType: "video" });
    expect(result.ok).toBe(true);
    expect(result).toMatchObject({
      data: {
        items: [{ id: "31", title: "Abertura", mediaType: "video" }]
      }
    });
  });
});
