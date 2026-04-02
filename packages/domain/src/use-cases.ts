import { randomUUID } from "node:crypto";

import { AppError, type AppResult } from "@mcp-holyrics/shared";
import type {
  EventRecord,
  GetEventsInput,
  GetEventsResult,
  GetSchedulesInput,
  GetSchedulesResult,
  LyricsRecord,
  MediaRecord,
  ScheduleRecord,
  SearchLyricsInput,
  SearchLyricsResult,
  SearchMediaInput,
  SearchMediaResult,
  SearchTextsInput,
  SearchTextsResult,
  TextRecord
} from "@mcp-holyrics/tool-contracts";

export type HolyricsReadGateway = {
  getSchedules: (input: GetSchedulesInput) => Promise<unknown>;
  getEvents: (input: GetEventsInput) => Promise<unknown>;
  searchLyrics: (input: SearchLyricsInput) => Promise<unknown>;
  searchTexts: (input: SearchTextsInput) => Promise<unknown>;
  getAudios: (input: SearchMediaInput) => Promise<unknown>;
  getVideos: (input: SearchMediaInput) => Promise<unknown>;
  getImages: (input: SearchMediaInput) => Promise<unknown>;
  getFiles: (input: SearchMediaInput) => Promise<unknown>;
};

const createTraceId = () => randomUUID();

const ensureRecordArray = (value: unknown, errorMessage: string): Record<string, unknown>[] => {
  if (!Array.isArray(value)) {
    throw new AppError("INVALID_HOLYRICS_PAYLOAD", errorMessage, { value });
  }

  return value.filter(
    (item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null
  );
};

const asString = (value: unknown, fallback: string): string => {
  return typeof value === "string" && value.length > 0 ? value : fallback;
};

const normalizeSchedule = (item: Record<string, unknown>, index: number): ScheduleRecord => ({
  id: asString(item.id, `schedule-${index}`),
  title: asString(item.title ?? item.name, `Schedule ${index + 1}`),
  date: asString(item.date ?? item.datetime, "")
});

const normalizeEvent = (item: Record<string, unknown>, index: number): EventRecord => ({
  id: asString(item.id, `event-${index}`),
  title: asString(item.title ?? item.name, `Event ${index + 1}`),
  date: asString(item.date ?? item.datetime, "")
});

const normalizeLyrics = (item: Record<string, unknown>, index: number): LyricsRecord => ({
  id: asString(item.id, `lyrics-${index}`),
  title: asString(item.title ?? item.name, `Lyrics ${index + 1}`),
  ...(typeof item.artist === "string" ? { artist: item.artist } : {})
});

const normalizeText = (item: Record<string, unknown>, index: number): TextRecord => ({
  id: asString(item.id, `text-${index}`),
  title: asString(item.title ?? item.name, `Text ${index + 1}`)
});

const normalizeMedia =
  (mediaType: MediaRecord["mediaType"]) =>
  (item: Record<string, unknown>, index: number): MediaRecord => ({
    id: asString(item.id, `${mediaType}-${index}`),
    title: asString(item.title ?? item.name, `${mediaType} ${index + 1}`),
    mediaType
  });

const ok = <TData>(data: TData, traceId: string): AppResult<TData> => ({
  ok: true,
  data,
  error: null,
  warnings: [],
  traceId
});

const fail = <TError>(error: TError, traceId: string) => ({
  ok: false,
  data: null,
  error,
  warnings: [],
  traceId
}) as const satisfies AppResult<never, TError>;

export const createReadUseCases = (gateway: HolyricsReadGateway) => ({
  async getSchedules(input: GetSchedulesInput): Promise<GetSchedulesResult> {
    const traceId = createTraceId();

    try {
      const payload = await gateway.getSchedules(input);
      const items = ensureRecordArray(payload, "Schedules payload must be an array").map(
        normalizeSchedule
      );

      return ok({ items }, traceId);
    } catch (error) {
      return fail(error instanceof Error ? error.message : "Unknown error", traceId);
    }
  },

  async getEvents(input: GetEventsInput): Promise<GetEventsResult> {
    const traceId = createTraceId();

    try {
      const payload = await gateway.getEvents(input);
      const items = ensureRecordArray(payload, "Events payload must be an array").map(
        normalizeEvent
      );

      return ok({ items }, traceId);
    } catch (error) {
      return fail(error instanceof Error ? error.message : "Unknown error", traceId);
    }
  },

  async searchLyrics(input: SearchLyricsInput): Promise<SearchLyricsResult> {
    const traceId = createTraceId();

    try {
      const payload = await gateway.searchLyrics(input);
      const items = ensureRecordArray(payload, "Lyrics payload must be an array").map(
        normalizeLyrics
      );

      return ok({ items }, traceId);
    } catch (error) {
      return fail(error instanceof Error ? error.message : "Unknown error", traceId);
    }
  },

  async searchTexts(input: SearchTextsInput): Promise<SearchTextsResult> {
    const traceId = createTraceId();

    try {
      const payload = await gateway.searchTexts(input);
      const items = ensureRecordArray(payload, "Texts payload must be an array").map(
        normalizeText
      );

      return ok({ items }, traceId);
    } catch (error) {
      return fail(error instanceof Error ? error.message : "Unknown error", traceId);
    }
  },

  async searchMedia(input: SearchMediaInput): Promise<SearchMediaResult> {
    const traceId = createTraceId();

    try {
      const payload = await (() => {
        switch (input.mediaType) {
          case "audio":
            return gateway.getAudios(input);
          case "video":
            return gateway.getVideos(input);
          case "image":
            return gateway.getImages(input);
          case "file":
          default:
            return gateway.getFiles(input);
        }
      })();

      const items = ensureRecordArray(payload, "Media payload must be an array").map(
        normalizeMedia(input.mediaType ?? "file")
      );

      return ok({ items }, traceId);
    } catch (error) {
      return fail(error instanceof Error ? error.message : "Unknown error", traceId);
    }
  }
});
